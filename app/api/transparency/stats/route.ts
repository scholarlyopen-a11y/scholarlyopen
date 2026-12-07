import { NextResponse } from "next/server"
import { getDbManuscripts, type DbManuscript } from "@/lib/supabase"
import { articles } from "@/lib/data/articles"

export const dynamic = "force-dynamic"

export type PipelineStageKey =
  | "published"
  | "production"
  | "revision"
  | "peerReview"
  | "closed"

export type WaiverTierKey = "fullWaiver" | "launchOrLmicDiscount" | "modestStandardApc"

export interface MonthlyPipelineBucket {
  monthKey: string // YYYY-MM
  shortLabel: string
  yearLabel?: string
  total: number
  counts: Record<PipelineStageKey, number>
  waivers: Record<WaiverTierKey, number>
}

export interface TransparencyStatsResponse {
  totalSubmissions: number
  stageTotals: Record<PipelineStageKey, number>
  waiverTotals: Record<WaiverTierKey, number>
  months: MonthlyPipelineBucket[]
  generatedAt: string
}

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

function classifyStage(m: Partial<DbManuscript> & Record<string, any>): PipelineStageKey {
  const combined = `${m.status || ""} ${m.submission_stage || ""} ${m.lifecycleStatus || ""}`.toLowerCase()

  if (combined.includes("withdrawn") || combined.includes("cancel") || combined.includes("declin") || combined.includes("reject")) {
    return "closed"
  }
  if (combined.includes("publish") && !combined.includes("preprint") && !combined.includes("unpublish")) {
    return "published"
  }
  if (
    combined.includes("copy") ||
    combined.includes("typeset") ||
    combined.includes("proof") ||
    combined.includes("production") ||
    (combined.includes("accept") && !combined.includes("under"))
  ) {
    return "production"
  }
  if (
    combined.includes("revision") ||
    combined.includes("with author") ||
    combined.includes("awaiting author") ||
    combined.includes("revise")
  ) {
    return "revision"
  }
  return "peerReview"
}

function classifyWaiver(m: Partial<DbManuscript> & Record<string, any>): WaiverTierKey {
  const waiverText = `${m.apc_waiver || ""} ${m.waiver_type || ""} ${m.waiver_status || ""} ${m.fee_tier || ""} ${m.funding_grant || ""}`.toLowerCase()
  const country = `${m.author_country || ""}`.toLowerCase()

  if (
    waiverText.includes("100%") ||
    waiverText.includes("full waiver") ||
    waiverText.includes("hardship") ||
    waiverText.includes("waived") ||
    Number(m.waiver_discount) === 100
  ) {
    return "fullWaiver"
  }

  const lowIncomeCountries = [
    "afghanistan", "burkina faso", "burundi", "central african", "chad", "congo",
    "eritrea", "ethiopia", "gambia", "guinea", "liberia", "madagascar", "malawi",
    "mali", "mozambique", "niger", "rwanda", "sierra leone", "somalia", "south sudan",
    "sudan", "syria", "togo", "uganda", "yemen",
  ]
  if (lowIncomeCountries.some((c) => country.includes(c))) {
    return "fullWaiver"
  }

  if (
    waiverText.includes("50%") ||
    waiverText.includes("75%") ||
    waiverText.includes("25%") ||
    waiverText.includes("launch") ||
    waiverText.includes("inaugural") ||
    waiverText.includes("editor waiver") ||
    waiverText.includes("lmic") ||
    waiverText.includes("discount") ||
    Number(m.waiver_discount) > 0 ||
    m.id?.includes("-26-")
  ) {
    return "launchOrLmicDiscount"
  }

  return "modestStandardApc"
}

function parseMonthKey(rawDate?: string): string | null {
  if (!rawDate) return null
  const isoMatch = rawDate.match(/^(\d{4})-(\d{2})/)
  if (isoMatch) return `${isoMatch[1]}-${isoMatch[2]}`

  const parsed = new Date(rawDate)
  if (!Number.isNaN(parsed.getTime())) {
    const y = parsed.getUTCFullYear()
    const m = String(parsed.getUTCMonth() + 1).padStart(2, "0")
    return `${y}-${m}`
  }
  return null
}

function buildMonthTimeline(presentKeys: string[]): string[] {
  const sorted = [...presentKeys].sort()
  if (sorted.length === 0) {
    const now = new Date()
    const y = now.getUTCFullYear()
    const m = now.getUTCMonth() + 1
    return [`${y}-${String(m).padStart(2, "0")}`]
  }

  const now = new Date()
  const nowKey = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`
  const combinedSorted = [...sorted, nowKey].sort()
  const maxKey = combinedSorted[combinedSorted.length - 1]
  const [maxY, maxM] = maxKey.split("-").map(Number)
  const [minY, minM] = combinedSorted[0].split("-").map(Number)

  const spanMonths = Math.min(Math.max((maxY - minY) * 12 + (maxM - minM) + 1, 6), 12)
  const timeline: string[] = []
  let y = maxY
  let m = maxM - (spanMonths - 1)
  while (m <= 0) {
    m += 12
    y -= 1
  }
  for (let i = 0; i < spanMonths; i++) {
    timeline.push(`${y}-${String(m).padStart(2, "0")}`)
    m += 1
    if (m > 12) {
      m = 1
      y += 1
    }
  }
  return timeline
}

export async function GET() {
  try {
    const dbManuscripts = await getDbManuscripts()
    const articleDateMap = new Map(
      articles.map((a) => [a.id, a.submissionDate || a.publishedDate])
    )
    articleDateMap.set("SOMED-26-RW01", "2026-08-16")

    const articleWaiverMap = new Map(
      articles.filter((a) => a.apcTier).map((a) => [a.id, a.apcTier!])
    )
    articleWaiverMap.set("SOMED-26-RW01", "launchOrLmicDiscount")

    const articleStageMap = new Map<string, PipelineStageKey>(
      articles.map((a) => [
        a.id,
        a.lifecycleStatus === "published"
          ? "published"
          : a.lifecycleStatus === "revision_requested"
          ? "revision"
          : "peerReview",
      ])
    )
    articleStageMap.set("SOMED-26-RW01", "peerReview")

    const seen = new Map<string, Partial<DbManuscript> & Record<string, any>>()
    for (const m of dbManuscripts) {
      const id = (m.id || "").trim()
      if (!id || id.toUpperCase().startsWith("TEST") || id.toUpperCase().startsWith("DEMO")) continue
      seen.set(id, m)
    }
    for (const a of articles) {
      if (!seen.has(a.id)) {
        seen.set(a.id, {
          id: a.id,
          journal: a.journalSlug,
          status: a.lifecycleStatus === "published" ? "Published" : "Under Review",
          created_at: a.submissionDate || a.publishedDate,
          lifecycleStatus: a.lifecycleStatus,
        })
      }
    }
    if (!seen.has("SOMED-26-RW01")) {
      seen.set("SOMED-26-RW01", {
        id: "SOMED-26-RW01",
        journal: "medicine",
        status: "Under Review",
        created_at: "2026-08-16",
      })
    }

    const records = Array.from(seen.values())
    // Prefer verified catalog submissionDate (e.g. SOMED-26-RW01 Aug 16, 2026) before DB created_at / updated date
    const recordMonths = records.map((r) => {
      const originalDate = (r.id ? articleDateMap.get(r.id) : undefined) || r.created_at || r.date
      return parseMonthKey(originalDate) || "2026-12"
    })
    const timeline = buildMonthTimeline(recordMonths)

    const bucketMap = new Map<string, MonthlyPipelineBucket>()
    timeline.forEach((monthKey, idx) => {
      const [yStr, mStr] = monthKey.split("-")
      const mIdx = Number(mStr) - 1
      bucketMap.set(monthKey, {
        monthKey,
        shortLabel: MONTH_NAMES[mIdx] || mStr,
        yearLabel: idx === 0 || mIdx === 0 ? yStr : undefined,
        total: 0,
        counts: {
          published: 0,
          production: 0,
          revision: 0,
          peerReview: 0,
          closed: 0,
        },
        waivers: {
          fullWaiver: 0,
          launchOrLmicDiscount: 0,
          modestStandardApc: 0,
        },
      })
    })

    const stageTotals: Record<PipelineStageKey, number> = {
      published: 0,
      production: 0,
      revision: 0,
      peerReview: 0,
      closed: 0,
    }
    const waiverTotals: Record<WaiverTierKey, number> = {
      fullWaiver: 0,
      launchOrLmicDiscount: 0,
      modestStandardApc: 0,
    }

    records.forEach((rec, i) => {
      const mKey = recordMonths[i]
      const stageKey = (rec.id && articleStageMap.get(rec.id)) || classifyStage(rec)
      const waiverKey = (rec.id && articleWaiverMap.get(rec.id)) || classifyWaiver(rec)

      stageTotals[stageKey] += 1
      waiverTotals[waiverKey] += 1

      const bucket = bucketMap.get(mKey)
      if (bucket) {
        bucket.total += 1
        bucket.counts[stageKey] += 1
        bucket.waivers[waiverKey] += 1
      }
    })

    const payload: TransparencyStatsResponse = {
      totalSubmissions: records.length,
      stageTotals,
      waiverTotals,
      months: Array.from(bucketMap.values()),
      generatedAt: new Date().toISOString(),
    }

    return NextResponse.json(payload)
  } catch (error) {
    console.error("Transparency stats error:", error)
    return NextResponse.json(
      { error: "Failed to load transparency metrics" },
      { status: 500 }
    )
  }
}

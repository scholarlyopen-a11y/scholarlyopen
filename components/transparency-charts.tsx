"use client"

import { useEffect, useState } from "react"
import type {
  PipelineStageKey,
  TransparencyStatsResponse,
  WaiverTierKey,
} from "@/app/api/transparency/stats/route"
import { APC_COST_ALLOCATION, APC_MODEL_SUMMARY } from "@/lib/data/apc-pricing"

const STAGE_SERIES: { key: PipelineStageKey; label: string; color: string }[] = [
  { key: "published", label: "Published", color: "#0f766e" },
  { key: "production", label: "Production", color: "#0284c7" },
  { key: "revision", label: "Author Revision", color: "#d97706" },
  { key: "peerReview", label: "Peer Review", color: "#4f46e5" },
  { key: "closed", label: "Closed / Withdrawn", color: "#94a3b8" },
]

const WAIVER_SERIES: { key: WaiverTierKey; label: string; color: string }[] = [
  { key: "fullWaiver", label: "Full Waiver (100%)", color: "#0f766e" },
  { key: "launchOrLmicDiscount", label: "Inaugural / Partial Waiver (50%–75%)", color: "#0284c7" },
  { key: "modestStandardApc", label: "Standard APC", color: "#d97706" },
]

export function TransparencyCharts() {
  const [stats, setStats] = useState<TransparencyStatsResponse | null>(null)
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    fetch("/api/transparency/stats", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: TransparencyStatsResponse | null) => {
        if (active && data && Array.isArray(data.months)) {
          setStats(data)
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const months = stats?.months || []
  const maxBar = Math.max(3, ...months.map((m) => m.total))
  const totalSubmissions = stats?.totalSubmissions ?? 0
  const hoveredBucket = months.find((m) => m.monthKey === hoveredMonth) || null

  return (
    <div id="transparency" className="space-y-8">
      {/* Card 1: Original Monthly Editorial Pipeline Column Chart */}
      <div className="rounded-2xl border border-border bg-card p-6 md:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h3 className="text-xl font-bold tracking-tight text-primary">
              Editorial Pipeline by Month
            </h3>
            <p className="text-sm text-muted-foreground mt-0.5">
              Live manuscript intake and current status ({totalSubmissions} total).
            </p>
          </div>
          {hoveredBucket ? (
            <span className="text-xs font-sans tabular-nums font-semibold text-primary bg-muted px-3 py-1 rounded-full">
              {hoveredBucket.shortLabel} {hoveredBucket.monthKey.slice(0, 4)} · {hoveredBucket.total}
            </span>
          ) : null}
        </div>

        {/* Minimal inline legend */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-6 text-xs text-muted-foreground">
          {STAGE_SERIES.map((s) => (
            <div key={s.key} className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
              <span>{s.label}</span>
              {stats ? (
                <span className="font-sans tabular-nums font-semibold text-primary">
                  {stats.stageTotals[s.key]}
                </span>
              ) : null}
            </div>
          ))}
        </div>

        {/* Clean Proportional Column Chart */}
        <div className="overflow-x-auto">
          <div className="min-w-[460px]">
            <div
              className="grid gap-3 items-end border-b border-border px-2 pt-6 pb-0"
              style={{
                gridTemplateColumns: `repeat(${Math.max(months.length, 6)}, minmax(0, 1fr))`,
                height: "156px",
              }}
            >
              {(months.length > 0 ? months : Array.from({ length: 6 })).map((m, idx) => {
                if (!m || typeof m !== "object") {
                  return <div key={idx} className="h-2" />
                }
                const bucket = m as TransparencyStatsResponse["months"][number]
                const barHeightPct = bucket.total > 0 ? Math.max((bucket.total / maxBar) * 100, 22) : 0

                return (
                  <div
                    key={bucket.monthKey}
                    onMouseEnter={() => setHoveredMonth(bucket.monthKey)}
                    onMouseLeave={() => setHoveredMonth(null)}
                    className="h-full flex flex-col justify-end items-center group"
                    title={`${bucket.monthKey}: ${bucket.total} submission(s)`}
                  >
                    {bucket.total > 0 ? (
                      <>
                        <span className="text-[11px] font-sans tabular-nums font-semibold text-primary mb-1">
                          {bucket.total}
                        </span>
                        <div
                          className="w-8 sm:w-9 rounded-t-md overflow-hidden flex flex-col-reverse transition-opacity group-hover:opacity-90"
                          style={{ height: `${barHeightPct}%` }}
                        >
                          {STAGE_SERIES.map((s) => {
                            const cnt = bucket.counts[s.key] || 0
                            if (cnt <= 0) return null
                            return (
                              <div
                                key={s.key}
                                style={{
                                  height: `${(cnt / bucket.total) * 100}%`,
                                  backgroundColor: s.color,
                                }}
                              />
                            )
                          })}
                        </div>
                      </>
                    ) : (
                      <div className="w-8 sm:w-9 h-[2px] rounded-full bg-border/60" />
                    )}
                  </div>
                )
              })}
            </div>

            {/* X-axis month labels */}
            <div
              className="grid gap-3 px-2 pt-2.5 text-center text-[11px] text-muted-foreground"
              style={{
                gridTemplateColumns: `repeat(${Math.max(months.length, 6)}, minmax(0, 1fr))`,
              }}
            >
              {months.map((bucket) => (
                <div key={`lbl-${bucket.monthKey}`} className="leading-tight">
                  <span className="block font-medium text-foreground/80">{bucket.shortLabel}</span>
                  {bucket.yearLabel ? (
                    <span className="block text-[10px] text-muted-foreground">{bucket.yearLabel}</span>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Simple, Elegant Waiver & APC Split */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Waivers & Fee-Equity */}
        <div className="rounded-2xl border border-border bg-card p-6 md:p-7 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold tracking-tight text-foreground">
              Waivers &amp; Fee-Tier Share
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              Fee status across current submissions (blinded from peer review).
            </p>

            {/* Clean proportional bar */}
            <div className="h-3 w-full rounded-full overflow-hidden flex bg-muted my-5">
              {totalSubmissions > 0 && stats
                ? WAIVER_SERIES.map((w) => {
                    const count = stats.waiverTotals[w.key] || 0
                    const pct = (count / totalSubmissions) * 100
                    if (pct <= 0) return null
                    return (
                      <div
                        key={w.key}
                        style={{ width: `${pct}%`, backgroundColor: w.color }}
                        className="h-full"
                      />
                    )
                  })
                : null}
            </div>

            <div className="space-y-2.5">
              {WAIVER_SERIES.map((w) => {
                const count = stats?.waiverTotals[w.key] ?? 0
                const pct = totalSubmissions > 0 ? Math.round((count / totalSubmissions) * 100) : 0
                return (
                  <div
                    key={w.key}
                    className="flex items-center justify-between text-sm py-1.5 border-b border-border/50 last:border-0"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: w.color }} />
                      <span className="text-foreground font-medium">{w.label}</span>
                    </div>
                    <span className="font-sans tabular-nums text-xs text-muted-foreground">
                      <strong className="text-primary">{count}</strong> · {pct}%
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          <p className="mt-5 text-xs text-muted-foreground">
            Low-income &amp; hardship waivers are 100% covered and firewalled from editorial decisions.
          </p>
        </div>

        {/* Simple Cost Allocation */}
        <div className="rounded-2xl border border-border bg-card p-6 md:p-7 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold tracking-tight text-primary">
              APC Cost Allocation
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              Allocation per paid APC ({APC_MODEL_SUMMARY.standardRange}; Launch: {APC_MODEL_SUMMARY.launchRange}).
            </p>

            {/* Stacked bar */}
            <div className="h-3 w-full rounded-full overflow-hidden flex bg-muted my-5">
              {APC_COST_ALLOCATION.map((item) => (
                <div
                  key={item.label}
                  style={{ width: `${item.share}%`, backgroundColor: item.color }}
                  className="h-full"
                />
              ))}
            </div>

            <div className="space-y-2.5">
              {APC_COST_ALLOCATION.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between text-sm py-1.5 border-b border-border/50 last:border-0"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="text-foreground font-medium">{item.label}</span>
                  </div>
                  <span className="font-sans tabular-nums text-xs font-semibold text-primary">{item.share}%</span>
                </div>
              ))}
            </div>
          </div>

          <p className="mt-5 text-xs text-muted-foreground">
            * Applies strictly to paid submissions (5% pool); waived &amp; launch reviews earn ORCID verification &amp; waiver vouchers.
          </p>
        </div>
      </div>
    </div>
  )
}

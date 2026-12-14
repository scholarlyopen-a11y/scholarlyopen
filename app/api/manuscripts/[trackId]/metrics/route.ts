import { NextResponse } from "next/server"
import { readEditorialData, writeEditorialData } from "@/lib/editorial-storage"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

type ArticleMetric = {
  abstractViews: number
  pdfDownloads: number
}

type ArticleMetrics = Record<string, ArticleMetric>

const fallbackMetrics: ArticleMetrics = {
  "SOMED-26-RW01": { abstractViews: 0, pdfDownloads: 0 },
  "SOCHEM-26-RW101": { abstractViews: 0, pdfDownloads: 0 },
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ trackId: string }> },
) {
  const { trackId } = await context.params
  const metrics = await readEditorialData<ArticleMetrics>("article-metrics.json", fallbackMetrics)
  return NextResponse.json(metrics[trackId] || { abstractViews: 0, pdfDownloads: 0 }, {
    headers: { "Cache-Control": "no-store" },
  })
}

export async function POST(
  request: Request,
  context: { params: Promise<{ trackId: string }> },
) {
  const { trackId } = await context.params
  let kind: "abstractView" | "pdfDownload" = "abstractView"
  try {
    const body = await request.json() as { kind?: "abstractView" | "pdfDownload" }
    if (body.kind === "pdfDownload") kind = "pdfDownload"
  } catch {}

  const metrics = await readEditorialData<ArticleMetrics>("article-metrics.json", fallbackMetrics)
  const current = metrics[trackId] || { abstractViews: 0, pdfDownloads: 0 }
  const next: ArticleMetric = {
    abstractViews: current.abstractViews + (kind === "abstractView" ? 1 : 0),
    pdfDownloads: current.pdfDownloads + (kind === "pdfDownload" ? 1 : 0),
  }

  await writeEditorialData<ArticleMetrics>("article-metrics.json", {
    ...metrics,
    [trackId]: next,
  })

  return NextResponse.json(next, {
    headers: { "Cache-Control": "no-store" },
  })
}

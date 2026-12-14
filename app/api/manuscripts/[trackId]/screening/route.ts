import { NextResponse } from "next/server"
import { samLeeArticleFullText } from "@/lib/data/fulltext/somed-26-rw01"
import { ScreeningRunner } from "@/lib/screening-runner"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function POST(
  _request: Request,
  context: { params: Promise<{ trackId: string }> },
) {
  const { trackId } = await context.params
  if (trackId !== "SOMED-26-RW01") {
    return NextResponse.json({ error: "Screening is not configured for this manuscript" }, { status: 404 })
  }

  const textParts = [
    samLeeArticleFullText.title,
    samLeeArticleFullText.abstract.background,
    samLeeArticleFullText.abstract.objective,
    samLeeArticleFullText.abstract.methods,
    samLeeArticleFullText.abstract.results,
    samLeeArticleFullText.abstract.conclusions,
    ...samLeeArticleFullText.sections.flatMap((section) => [section.title, ...section.paragraphs]),
  ]

  const result = await new ScreeningRunner().run(textParts.join("\n"))
  return NextResponse.json(result, {
    headers: { "Cache-Control": "no-store" },
  })
}

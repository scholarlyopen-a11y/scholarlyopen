import { NextResponse } from "next/server"
import mammoth from "mammoth"
import { prepareManuscriptHtml } from "@/lib/manuscript-html"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const manuscriptUrls: Record<string, string> = {
  "SOMED-26-RW01":
    "https://lfnwqbzcwticwdjowsmv.supabase.co/storage/v1/object/public/manuscripts/SOMED-26-RW01/revision_1796085935910_SOMED-26-RW01_Round_2_Revised_Manuscript_TRACKED.docx",
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ trackId: string }> },
) {
  const { trackId } = await context.params
  const sourceUrl = manuscriptUrls[trackId]

  if (!sourceUrl) {
    return NextResponse.json({ error: "Manuscript not found" }, { status: 404 })
  }

  const response = await fetch(sourceUrl, { cache: "no-store" })
  if (!response.ok) {
    return NextResponse.json(
      { error: "Unable to load the revised manuscript" },
      { status: 502 },
    )
  }

  const result = await mammoth.convertToHtml(
    { buffer: Buffer.from(await response.arrayBuffer()) },
    {
      ignoreEmptyParagraphs: false,
      transformDocument: mammoth.transforms.paragraph(
        (paragraph) => {
          if (paragraph.styleName === "Table of Contents") {
            return { ...paragraph, styleName: "Normal" }
          }
          return paragraph
        },
      ),
    },
  )

  const convertedHtml = prepareManuscriptHtml(result.value)
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${trackId} Revised Manuscript</title>
    <style>
      :root { color-scheme: light; }
      body { margin: 0; background: #f1f5f9; color: #172033; font-family: Calibri, "Segoe UI", Arial, sans-serif; }
      main { max-width: 900px; margin: 24px auto; min-height: calc(100vh - 48px); background: #fff; box-sizing: border-box; padding: 56px 64px; box-shadow: 0 10px 35px rgba(15,23,42,.12); }
      p { line-height: 1.55; margin: 0 0 10px; }
      h1, h2, h3, h4 { line-height: 1.25; margin: 18px 0 10px; }
      sup { position: relative; top: -.5em; vertical-align: baseline; font-size: 75%; line-height: 0; }
      .manuscript-toc { margin: 0 0 28px; padding: 14px 18px; border: 1px solid #dbe3ec; border-radius: 10px; background: #f8fafc; font-size: 14px; }
      .manuscript-toc summary { cursor: pointer; font-weight: 700; }
      .manuscript-toc ol { margin: 10px 0 0; padding: 0; list-style: none; }
      .manuscript-toc li { margin: 5px 0; }
      .manuscript-toc li[data-level="2"] { padding-left: 14px; }
      .manuscript-toc li[data-level="3"], .manuscript-toc li[data-level="4"] { padding-left: 28px; }
      .manuscript-toc a, .article-citation { color: #075985; text-decoration: underline; text-underline-offset: 2px; }
      .article-citation { font-weight: 600; }
      h1[id], h2[id], h3[id], h4[id], li[id] { scroll-margin-top: 20px; }
      table { border-collapse: collapse; width: 100%; margin: 16px 0; font-size: 13px; }
      th, td { border: 1px solid #cbd5e1; padding: 8px; vertical-align: top; overflow-wrap: anywhere; }
      th p, td p { margin: 0; }
      th { background: #f8fafc; }
      img { max-width: 100%; height: auto; }
      ins { text-decoration: underline; }
      del { display: none; }
      @media (max-width: 700px) { main { margin: 0; min-height: 100vh; padding: 28px 22px; } }
    </style>
  </head>
  <body><main>${convertedHtml}</main></body>
</html>`

  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      "X-Content-Type-Options": "nosniff",
    },
  })
}

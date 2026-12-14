import { NextResponse } from "next/server"
import mammoth from "mammoth"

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
      table { border-collapse: collapse; width: 100%; margin: 16px 0; font-size: 13px; }
      th, td { border: 1px solid #cbd5e1; padding: 8px; vertical-align: top; }
      th { background: #f8fafc; }
      img { max-width: 100%; height: auto; }
      ins { text-decoration: underline; }
      del { display: none; }
      @media (max-width: 700px) { main { margin: 0; min-height: 100vh; padding: 28px 22px; } }
    </style>
  </head>
  <body><main>${result.value}</main></body>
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

export interface ManuscriptSection {
  id: string
  title: string
  level: number
}

const superscriptDigits: Record<string, string> = {
  "⁰": "0",
  "¹": "1",
  "²": "2",
  "³": "3",
  "⁴": "4",
  "⁵": "5",
  "⁶": "6",
  "⁷": "7",
  "⁸": "8",
  "⁹": "9",
}

function getText(markup: string): string {
  return markup
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .trim()
}

function makeSectionId(title: string, usedIds: Set<string>): string {
  const base = `section-${title
    .toLowerCase()
    .replace(/&amp;/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}`
  let id = base
  let suffix = 2
  while (usedIds.has(id)) {
    id = `${base}-${suffix}`
    suffix += 1
  }
  usedIds.add(id)
  return id
}

function escapeText(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
}

function linkCitations(markup: string, referenceCount: number): string {
  const citationPattern =
    /<sup\b([^>]*)>([0-9⁰¹²³⁴⁵⁶⁷⁸⁹]+(?:[,;˒⁻–-][0-9⁰¹²³⁴⁵⁶⁷⁸⁹]+)*)<\/sup>|([⁰¹²³⁴⁵⁶⁷⁸⁹]+(?:[,;˒⁻–-][⁰¹²³⁴⁵⁶⁷⁸⁹]+)*)/g

  const linkNumbers = (text: string) =>
    text.replace(/[0-9⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (token) => {
      const number = Number(
        Array.from(token, (digit) => superscriptDigits[digit] || digit).join(""),
      )
      if (number < 1 || number > referenceCount) return token
      return `<a class="article-citation" href="#ref-${number}" aria-label="Reference ${number}">${token}</a>`
    })

  return markup.replace(
    citationPattern,
    (_match, attributes: string | undefined, tagged: string | undefined, unicode: string | undefined) =>
      tagged
        ? `<sup${attributes}>${linkNumbers(tagged)}</sup>`
        : `<sup>${linkNumbers(unicode || "")}</sup>`,
  )
}

export function prepareManuscriptHtml(sourceHtml: string): string {
  let html = sourceHtml
    .replace(/(<\/sup>)∗(?=;)/, "$1<sup>∗</sup>")
    .replace(/<table>\s*<\/table>/gi, "")
    .replace(/<p>\s*<strong>\s*References\s*<\/strong>\s*<\/p>/gi, "<h2><strong>References</strong></h2>")
    .replace(/<p>\s*<strong>([\s\S]*?)<\/strong>\s*<\/p>/gi, (paragraph, content: string) => {
      const title = getText(content)
      const numberedHeading = title.match(/^(\d+(?:\.\d+)*)\.\s+/)
      if (numberedHeading) {
        const level = Math.min(numberedHeading[1].split(".").length, 4)
        return `<h${level}><strong>${content}</strong></h${level}>`
      }
      if (/^(Declarations|References)$/i.test(title)) {
        return `<h2><strong>${content}</strong></h2>`
      }
      return paragraph
    })

  const headings = [...html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)]
  const introduction = headings.find((heading) => {
    const title = getText(heading[2]).replace(/^\d+(?:\.\d+)*\.?\s*/, "")
    return title.toLowerCase() === "introduction"
  })
  if (introduction?.index !== undefined) {
    html = html.slice(introduction.index)
  }

  const usedIds = new Set<string>()
  const sections: ManuscriptSection[] = []
  html = html.replace(
    /<h([1-6])\b([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (_heading, level: string, attributes: string, content: string) => {
      const title = getText(content)
      const id = makeSectionId(title, usedIds)
      sections.push({ id, title, level: Number(level) })
      const cleanAttributes = attributes.replace(/\s+id=(["']).*?\1/gi, "")
      return `<h${level}${cleanAttributes} id="${id}">${content}</h${level}>`
    },
  )

  const referencesHeading = /<h[1-6]\b[^>]*id="section-references"[^>]*>/i.exec(html)
  let referenceCount = 0
  if (referencesHeading) {
    const listStart = html.indexOf("<ol", referencesHeading.index + referencesHeading[0].length)
    const listEnd = html.indexOf("</ol>", listStart)
    if (listStart >= 0 && listEnd >= 0) {
      const referenceList = html.slice(listStart, listEnd + "</ol>".length)
      const indexedList = referenceList.replace(/<li\b([^>]*)>/gi, (_item, attributes: string) => {
        referenceCount += 1
        const cleanAttributes = attributes.replace(/\s+id=(["']).*?\1/gi, "")
        return `<li${cleanAttributes} id="ref-${referenceCount}">`
      })
      html = `${html.slice(0, listStart)}${indexedList}${html.slice(listEnd + "</ol>".length)}`
      html = `${linkCitations(html.slice(0, listStart), referenceCount)}${html.slice(listStart)}`
    }
  }

  const contents = `<nav class="manuscript-toc" aria-label="Article contents"><details><summary>Contents</summary><ol>${sections
    .map(
      (section) =>
        `<li data-level="${section.level}"><a href="#${section.id}">${escapeText(section.title)}</a></li>`,
    )
    .join("")}</ol></details></nav>`

  return `${contents}${html}`
}

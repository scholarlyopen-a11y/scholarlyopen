import { notFound } from "next/navigation"
import Link from "next/link"
import {
  Calendar, FileText, Users, ExternalLink, ArrowLeft,
  Quote, Tag, BookOpen, Check, Globe, Send, Mail,
  AlertCircle, ShieldCheck, Clock, CheckCircle2
} from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ArticleReadingPane } from "@/components/article-reading-pane"
import { articles, isSampleArticle } from "@/lib/data/articles"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { slugify } from "@/lib/utils"
import mammoth from "mammoth"
import { ManuscriptTriageScorecard } from "@/components/manuscript-triage-scorecard"
import { ArticleMetricsStrip } from "@/components/article-metrics-strip"
import { prepareManuscriptHtml } from "@/lib/manuscript-html"

function OrcidMark() {
  return (
    <svg
      viewBox="0 0 72 72"
      className="h-full w-full"
      role="img"
      aria-label="ORCID iD"
    >
      <circle cx="36" cy="36" r="36" fill="#A6CE39" />
      <g fill="#FFFFFF" transform="translate(18.868966 12.910345)">
        <polygon points="5.03734929 39.1250878 0.695429861 39.1250878 0.695429861 9.14431787 5.03734929 9.14431787 5.03734929 22.6930505 5.03734929 39.1250878" />
        <path d="M11.409257,9.14431787 L23.1380784,9.14431787 C34.303014,9.14431787 39.2088191,17.0664074 39.2088191,24.1486995 C39.2088191,31.846843 33.1470485,39.1530811 23.1944669,39.1530811 L11.409257,39.1530811 L11.409257,9.14431787 Z M15.7511765,35.2620194 L22.6587756,35.2620194 C32.49858,35.2620194 34.7541226,27.8438084 34.7541226,24.1486995 C34.7541226,18.1301509 30.8915059,13.0353795 22.4332213,13.0353795 L15.7511765,13.0353795 L15.7511765,35.2620194 Z" />
        <path d="M5.71401206,2.90182329 C5.71401206,4.441452 4.44526937,5.72914146 2.86638958,5.72914146 C1.28750978,5.72914146 0.0187670918,4.441452 0.0187670918,2.90182329 C0.0187670918,1.33420133 1.28750978,0.0745051096 2.86638958,0.0745051096 C4.44526937,0.0745051096 5.71401206,1.36219458 5.71401206,2.90182329 Z" />
      </g>
    </svg>
  )
}

interface ArticlePageProps {
  params: Promise<{
    journalSlug: string
    articleId: string
  }>
  searchParams?: Promise<{
    preview?: string
  }>
}

export async function generateStaticParams() {
  return articles.map((article) => ({
    journalSlug: article.journalSlug,
    articleId: article.id,
  }))
}

export async function generateMetadata({ params }: ArticlePageProps) {
  const { journalSlug, articleId } = await params
  const article = articles.find((a) => a.id === articleId && a.journalSlug === journalSlug)
  if (!article) return {}

  const isSample = isSampleArticle(article)
  const isProof = Boolean(article.isUnpublishedProof)
  const isUnderReview = article.lifecycleStatus === "under_review" || article.lifecycleStatus === "revision_requested"

  // Format journal name nicely from slug
  const journalName = journalSlug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
    .replace("And", "&")

  const titleText = isUnderReview
    ? `[Preprint Under Review] ${article.title} | Scholarly Open: ${journalName}`
    : isProof
      ? `[Confidential Proof] ${article.title} | Scholarly Open`
      : isSample
        ? `[Format Preview] ${article.title} | Scholarly Open`
        : `${article.title} | Scholarly Open`
  const descText = article.abstract.slice(0, 160) + (article.abstract.length > 160 ? "..." : "")

  const pdfFullUrl = `https://www.scholarlyopen.org${article.pdfUrl || `/manuscripts/${article.id}-revised-manuscript.pdf`}`
  const articleFullUrl = `https://www.scholarlyopen.org/journals/${journalSlug}/articles/${article.id}`

  return {
    title: titleText,
    description: descText,
    robots: (isSample || isProof) ? {
      index: false,
      follow: false,
      nocache: true,
      googleBot: {
        index: false,
        follow: false,
        noimageindex: true,
        "max-video-preview": -1,
        "max-image-preview": "none",
        "max-snippet": -1,
      },
    } : {
      index: true,
      follow: true,
    },
    openGraph: {
      title: titleText,
      description: descText,
      type: "article",
      url: articleFullUrl,
      publishedTime: article.publishedDate,
      authors: article.authors,
    },
    twitter: {
      card: "summary_large_image",
      title: titleText,
      description: descText,
    },
    alternates: {
      canonical: articleFullUrl,
    },
    // Google Scholar and Academic Search Engine Citation Tags (omitted for unreleased proofs)
    other: (!isSample && !isProof) ? {
      "citation_title": article.title,
      "citation_author": article.authors.join("; "),
      "citation_publication_date": article.publishedDate.replace(/-/g, "/"),
      "citation_journal_title": `Scholarly Open: ${journalName}`,
      "citation_volume": "1",
      "citation_issue": "1",
      "citation_pdf_url": pdfFullUrl,
      "citation_fulltext_html_url": articleFullUrl,
      "citation_language": "en",
      "DC.title": article.title,
      "DC.creator": article.authors.join("; "),
      "DC.date": article.publishedDate,
      "DC.type": "Text.Serial.Article",
      "DC.format": "text/html",
      "DC.language": "eng",
    } : {},
  }
}

export default async function ArticleDetailPage({ params }: ArticlePageProps) {
  const { journalSlug, articleId } = await params
  const article = articles.find((a) => a.id === articleId && a.journalSlug === journalSlug)

  if (!article) {
    notFound()
  }

  const isSample = isSampleArticle(article)
  const isUnderReview = article.lifecycleStatus === "under_review" || article.lifecycleStatus === "revision_requested"
  const readerSource = article.id === "SOMED-26-RW01"
    ? `/api/manuscripts/${article.trackId || article.id}/view`
    : article.pdfUrl || null

  let revisedHtml: string | null = null
  if (article.id === "SOMED-26-RW01") {
    try {
      const response = await fetch(article.pdfUrl!, { cache: "no-store" })
      if (response.ok) {
        const converted = await mammoth.convertToHtml({
          buffer: Buffer.from(await response.arrayBuffer()),
        })
        revisedHtml = prepareManuscriptHtml(converted.value)
      }
    } catch {
      revisedHtml = null
    }
  }

  const articleTypeLabels: Record<string, string> = {
    research: "Research Article",
    review: "Review Article",
    methodology: "Methodology Paper",
    editorial: "Editorial",
    perspective: "Perspective Article",
  }

  // Format journal name nicely from slug
  const journalName = journalSlug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
    .replace("And", "&")
  const formatArticleDate = (date: string) =>
    new Intl.DateTimeFormat("en", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${date}T00:00:00Z`))
  const revisedDateLabel = article.revisedDate ? formatArticleDate(article.revisedDate) : null
  const submissionDateLabel = article.submissionDate
    ? formatArticleDate(article.submissionDate)
    : formatArticleDate(article.publishedDate)
  const hasPdfFile = Boolean(article.pdfUrl?.split("?")[0].toLowerCase().endsWith(".pdf"))
  const firstAuthorAffiliations = article.authorAffiliationNumbers?.[0]?.join(",")
  const secondAuthorAffiliations = article.authorAffiliationNumbers?.[1]?.join(",")

  const citationString = isUnderReview
    ? `${article.authors.join(", ")} (${article.publishedDate.split("-")[0]}). ${article.title}. [Preprint, under peer review, Round ${article.reviewRound || 1}] Scholarly Open: ${journalName}. Track: ${article.trackId || article.id}.`
    : isSample
      ? `${article.authors.join(", ")} (${article.publishedDate.split("-")[0]}). ${article.title}. Scholarly Open: ${journalName} [Demonstration Layout Preview · Inaugural Volume in Formation].`
      : `${article.authors.join(", ")} (${article.publishedDate.split("-")[0]}). ${article.title}. Scholarly Open: ${journalName}, DOI: ${article.doi}.`

  // Only emit ScholarlyArticle JSON-LD for real publications to prevent Google Scholar indexing mock entries
  const jsonLd = !isSample && !isUnderReview ? {
    "@context": "https://schema.org",
    "@type": "ScholarlyArticle",
    "headline": article.title,
    "abstract": article.abstract,
    "datePublished": article.publishedDate,
    "author": article.authors.map((name) => ({
      "@type": "Person",
      "name": name,
    })),
    "publisher": {
      "@type": "Organization",
      "name": "Scholarly Open",
      "url": "https://www.scholarlyopen.org",
    },
    "identifier": [
      {
        "@type": "PropertyValue",
        "propertyID": "doi",
        "value": article.doi,
      },
    ],
    "keywords": article.keywords.join(", "),
    "mainEntityOfPage": `https://www.scholarlyopen.org/journals/${journalSlug}/articles/${article.id}`,
  } : null

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}

      <main className="flex-1 py-10 md:py-14">
        <div className="container max-w-5xl mx-auto px-4">
          <>
            {/* Navigation link back to Journal */}
              <div className="mb-6 flex items-center justify-between">
                <Button variant="ghost" size="sm" asChild className="text-muted-foreground hover:text-primary pl-0">
                  <Link href={`/journals/${journalSlug}`}>
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to {journalName} Journal
                  </Link>
                </Button>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline" asChild className="text-xs">
                    <Link href={`/submit?journal=${journalSlug}`}>
                      <Send className="h-3.5 w-3.5 mr-1.5" />
                      Submit to this Journal
                    </Link>
                  </Button>
                </div>
              </div>

              {/* Option A: Demonstration Layout Preview & Call for Papers Banner */}
              {isSample && (
                <div className="mb-8 rounded-2xl border border-amber-500/30 bg-amber-500/10 dark:bg-amber-500/5 p-5 sm:p-6 shadow-sm">
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
                    <div className="space-y-2 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className="bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-500/40 text-[11px] font-bold uppercase tracking-wider">
                          <AlertCircle className="h-3 w-3 mr-1 inline" />
                          Demonstration Format Preview · Call for Papers
                        </Badge>
                        <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                          Inaugural Volume In Formation
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed">
                        This entry is an illustrative sample showcasing the open-access publication layout, typography, and citation metadata for <strong>Scholarly Open: {journalName}</strong>. Peer-reviewed research submissions are actively invited for the inaugural issue.
                      </p>
                      <p className="text-xs text-muted-foreground font-medium flex items-center gap-1.5 pt-0.5">
                        <Check className="h-3.5 w-3.5 text-primary shrink-0" />
                        <span>Inaugural APC fee waivers and priority editorial evaluation are currently active for founding submissions.</span>
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0 w-full md:w-auto">
                      <Button asChild size="sm" className="w-full font-semibold shadow-sm">
                        <Link href={`/submit?journal=${journalSlug}`}>
                          <Send className="h-3.5 w-3.5 mr-1.5" />
                          Submit Your Manuscript
                        </Link>
                      </Button>
                      <Button asChild variant="outline" size="sm" className="w-full text-xs">
                        <Link href="/author-guidelines">
                          Author Guidelines
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content (Left Column) */}
                <div className="lg:col-span-2 space-y-8">
                  {/* Header Card */}
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[11px] leading-5">
                      <span className="font-semibold uppercase tracking-wider text-foreground">
                        {articleTypeLabels[article.articleType] || "Research Article"}
                      </span>
                      {isUnderReview && (
                        <>
                          <span aria-hidden="true" className="text-border">•</span>
                          <span className="inline-flex items-center gap-1.5 font-medium text-blue-700 dark:text-blue-300">
                            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                            Preprint · {article.reviewStatusText || `Under Peer Review · Round ${article.reviewRound || 1}`}
                          </span>
                          <span aria-hidden="true" className="text-border">•</span>
                          <span className="text-muted-foreground">
                            Track: {article.trackId || article.id}
                          </span>
                        </>
                      )}
                      {isUnderReview && revisedDateLabel && (
                        <>
                          <span aria-hidden="true" className="text-border">•</span>
                          <span className="text-muted-foreground">Revised {revisedDateLabel}</span>
                        </>
                      )}
                      {isSample && (
                        <Badge variant="outline" className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30 text-xs font-semibold">
                          Layout Preview
                        </Badge>
                        )}
                    </div>

                    <h1 className="text-xl sm:text-2xl md:text-[28px] font-bold tracking-tight text-foreground leading-tight">
                      {article.title}
                    </h1>

                    <div className="flex items-center gap-2 pt-2 text-sm font-medium text-muted-foreground">
                      {isUnderReview && article.peerReviewMode !== "single-blind" && article.peerReviewMode !== "open" ? (
                        <>
                          <ShieldCheck className="h-4 w-4 shrink-0 text-slate-400" />
                          <span className="italic">
                            [Authors redacted for double-blind peer review · {article.authors.length} contributing authors]
                          </span>
                        </>
                      ) : (
                        <>
                          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 text-[12px] leading-5 text-foreground">
                            {isUnderReview && article.id === "SOMED-26-RW01" ? (
                              <>
                                <span>
                                  Sam Lee, Ph.D.<sup className="ml-0.5 align-super text-[9px] leading-none" aria-label="Corresponding author and affiliations">{`${firstAuthorAffiliations ? `${firstAuthorAffiliations},` : ""}*`}</sup><sup className="ml-1 inline-flex items-baseline gap-1 align-super">
                                  <a
                                    href="https://orcid.org/0009-0009-6801-4031"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex h-4 w-4 items-center justify-center hover:opacity-80"
                                    aria-label="Sam Lee ORCID"
                                  >
                                    <OrcidMark />
                                  </a>
                                  <a
                                    href="mailto:Applied.EBM.Institute@proton.me"
                                    className="inline-flex h-4 w-4 items-center justify-center text-muted-foreground hover:text-primary"
                                    aria-label="Email corresponding author Sam Lee"
                                    title="Corresponding author"
                                  >
                                    <Mail className="h-3.5 w-3.5" />
                                  </a>
                                  </sup>
                                </span>
                                <span aria-hidden="true" className="text-slate-500 dark:text-slate-400">•</span>
                                <span>
                                  Frankie Lee, Ph.D.{secondAuthorAffiliations && <sup className="ml-0.5 align-super text-[9px] leading-none" aria-label={`Affiliation${secondAuthorAffiliations.includes(",") ? "s" : ""} ${secondAuthorAffiliations}`}>{secondAuthorAffiliations}</sup>}<sup className="ml-1 inline-flex align-super">
                                    <a
                                      href="https://orcid.org/0009-0003-3787-3908"
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex h-4 w-4 items-center justify-center hover:opacity-80"
                                      aria-label="Frankie Lee ORCID"
                                    >
                                      <OrcidMark />
                                    </a>
                                  </sup>
                                </span>
                              </>
                            ) : (
                              <span>{article.authors.join(" • ")}</span>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                    {article.affiliations && (
                      <div className="space-y-1 text-xs leading-relaxed text-muted-foreground">
                        {article.affiliations.map((affiliation, index) => (
                          <p key={affiliation}>
                            <sup className="mr-1">{index + 1}</sup>
                            {affiliation}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* DOI and Quick links */}
                  {!isUnderReview && (
                  <Card className="bg-muted/30 border-border">
                    <CardContent className="p-4 sm:p-6 flex flex-wrap items-center justify-between gap-4">
                      <div className="space-y-1">
                        <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Digital Object Identifier</span>
                        <div className="flex items-center gap-2">
                          {isSample ? (
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs sm:text-sm text-muted-foreground font-medium">
                                DOI: Assigned via Crossref upon acceptance
                              </span>
                              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                                Crossref Deposit Active Upon Publication
                              </span>
                            </div>
                          ) : isUnderReview ? (
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs sm:text-sm text-muted-foreground font-medium">
                                DOI: Assigned upon acceptance
                              </span>
                              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                                Preprint Track: {article.trackId || article.id}
                              </span>
                            </div>
                          ) : (
                            <a
                              href={`https://doi.org/${article.doi}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:underline font-mono text-sm sm:text-base font-semibold flex items-center gap-1"
                            >
                              https://doi.org/{article.doi}
                              <ExternalLink className="h-3.5 w-3.5 inline" />
                            </a>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {article.pdfUrl ? (
                          <Button asChild variant="default" size="sm">
                            <a href="#reading-pane">
                              <BookOpen className="h-4 w-4 mr-2" />
                              Read Article
                            </a>
                          </Button>
                        ) : (
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/submit?journal=${journalSlug}`}>
                              <Send className="h-4 w-4 mr-2" />
                              Submit to Volume 1
                            </Link>
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                  )}

                  {/* Abstract Section */}
                  <div className="space-y-3 pt-2">
                    <h2 className="text-lg font-bold tracking-tight text-foreground flex items-center gap-2">
                      <BookOpen className="h-5 w-5 text-primary" />
                      Abstract
                    </h2>
                    <div className="max-w-none text-[15px] leading-7 text-muted-foreground bg-card py-1">
                      <p className="whitespace-pre-line">{article.abstract}</p>
                    </div>
                  </div>

                  {article.id === "SOMED-26-RW01" && revisedHtml ? (
                    <ArticleReadingPane
                      html={revisedHtml}
                      title="Full text of revised article"
                      heading="Full text: revised article"
                    />
                  ) : readerSource && (
                    <ArticleReadingPane
                      src={readerSource}
                      title={isUnderReview ? `Revised Round ${article.reviewRound || 1} manuscript reading pane` : "Article reading pane"}
                      heading={isUnderReview ? "Full text: revised article" : "Article"}
                    />
                  )}

                  {/* Keywords */}
                  <div className="space-y-3 pt-2">
                    <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                      <Tag className="h-4 w-4 text-primary" />
                      Subject Keywords
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {article.keywords.map((kw) => (
                        <Link href={`/topics/${slugify(kw)}`} key={kw}>
                          <Badge
                            variant="outline"
                            className="px-3 py-1 text-xs hover:bg-primary/10 hover:border-primary/30 transition-all cursor-pointer"
                          >
                            {kw}
                          </Badge>
                        </Link>
                      ))}
                    </div>
                  </div>

                  {/* Citation Box */}
                  <Card className="border-border">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base font-bold flex items-center gap-2">
                        <Quote className="h-4 w-4 text-primary" />
                        How to Cite {isSample ? "(Demonstration Format)" : ""}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm">
                      <div className="p-4 bg-muted/50 rounded-xl font-mono text-xs text-foreground select-all break-words leading-relaxed border border-border">
                        {citationString}
                      </div>
                      {isSample && (
                        <p className="text-[11px] text-muted-foreground">
                          *Illustrative citation format demonstrating how accepted articles in this journal are attributed and archived.
                        </p>
                      )}
                    </CardContent>
                  </Card>

                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3">
                    <div>
                      <div className="text-sm font-bold text-foreground">
                        {isUnderReview ? "Preprint in" : "Published in"} {journalName}
                      </div>
                      <div className="mt-0.5 text-[11px] text-muted-foreground">
                        A peer-reviewed open access journal published by Scholarly Open.
                      </div>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/journals/${journalSlug}`}>
                        Visit Journal
                      </Link>
                    </Button>
                  </div>
                </div>

                {/* Sidebar (Right Column) */}
                <div className="space-y-6 lg:mt-0">
                  <ArticleMetricsStrip
                    trackId={article.trackId || article.id}
                    doi={article.doi}
                    reviewRound={isUnderReview ? article.reviewRound : undefined}
                    accessLabel={isUnderReview ? "Open" : "CC BY"}
                    referenceCount={30}
                    license="CC BY"
                    showPdfDownloads={hasPdfFile}
                  />
                  {isUnderReview && (
                    <Card className="border-border">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-bold">
                          Peer-Review Roadmap
                        </CardTitle>
                        <CardDescription className="text-xs">
                          Preprint posted {formatArticleDate(article.publishedDate)} · CC BY 4.0
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="rounded-lg border border-border p-3">
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Handling Editor</div>
                          {article.handlingEditorSlug ? (
                            <Link href={`/editors/${article.handlingEditorSlug}`} className="mt-1 block text-xs font-bold text-foreground hover:text-primary">
                              {article.handlingEditor}
                            </Link>
                          ) : (
                            <div className="mt-1 text-xs font-bold text-foreground">{article.handlingEditor}</div>
                          )}
                        </div>
                        <div className="academic-roadmap-grid">
                          {[
                            { title: "Submission", date: `Submitted · ${submissionDateLabel}`, complete: true },
                            { title: "Editorial triage", date: "Completed · 15 Aug 2026", complete: true },
                            { title: "Round 1 review", date: "Completed · 10 Oct 2026", complete: true },
                            { title: "Round 1 revision", date: "Submitted · 20 Oct 2026", complete: true },
                            { title: "Round 2 revision", date: `Revised · ${revisedDateLabel || submissionDateLabel}`, complete: true },
                            { title: "Round 2 review", date: "In progress", complete: false, active: true },
                            { title: "Final decision", date: "Pending", complete: false }
                          ].map((step, index) => (
                            <div key={step.title} className="relative flex items-start gap-3 text-left">
                              <div className={`absolute -left-8 z-10 h-5 w-5 rounded-full border-2 ${
                                step.complete
                                  ? "border-emerald-600 bg-emerald-600 shadow-[0_0_0_4px_rgba(16,185,129,0.12)]"
                                  : step.active
                                    ? "border-blue-500 bg-white dark:bg-slate-900 shadow-[0_0_0_4px_rgba(59,130,246,0.12)]"
                                    : "border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                              }`}>
                                {step.complete && <CheckCircle2 className="absolute inset-0 m-auto h-3 w-3 text-white" />}
                                {step.active && <span className="absolute inset-0 m-auto h-1.5 w-1.5 animate-pulse rounded-full bg-blue-500" />}
                              </div>
                              <div className="min-w-0">
                                <div className="text-[10.5px] font-semibold leading-tight text-slate-800 dark:text-slate-200">
                                  {index + 1}. {step.title}
                                </div>
                                <div className={`mt-0.5 text-[9px] leading-snug ${
                                  step.active ? "font-semibold text-blue-700 dark:text-blue-300" : "text-muted-foreground"
                                }`}>
                                  {step.date}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                        {article.pdfUrl && (
                          <Button size="sm" variant="default" asChild className="w-full text-xs">
                            <a href="#reading-pane">
                              <BookOpen className="mr-1.5 h-3.5 w-3.5" />
                              Read Revised Article
                            </a>
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  )}

                  {isUnderReview && (
                    <ManuscriptTriageScorecard trackId={article.trackId || article.id} />
                  )}

                  {/* Call for Papers Card */}
                  {isSample && (
                    <Card className="border-primary/20 bg-primary/5 shadow-sm">
                      <CardHeader className="pb-3">
                        <div className="flex items-center gap-2">
                          <BookOpen className="h-4 w-4 text-primary" />
                          <CardTitle className="text-sm font-bold text-foreground">Call for Papers: Volume 1</CardTitle>
                        </div>
                        <CardDescription className="text-xs">
                          Scholarly Open: {journalName} is currently accepting submissions for its inaugural volume.
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3 text-xs text-muted-foreground">
                        <ul className="space-y-1.5 text-[11px]">
                          <li className="flex items-center gap-1.5">
                            <Check className="h-3.5 w-3.5 text-primary shrink-0" />
                            <span>Rigorous double-blind peer review</span>
                          </li>
                          <li className="flex items-center gap-1.5">
                            <Check className="h-3.5 w-3.5 text-primary shrink-0" />
                            <span>Official Crossref DOI assignment</span>
                          </li>
                          <li className="flex items-center gap-1.5">
                            <Check className="h-3.5 w-3.5 text-primary shrink-0" />
                            <span>Inaugural APC fee waivers available</span>
                          </li>
                          <li className="flex items-center gap-1.5">
                            <Check className="h-3.5 w-3.5 text-primary shrink-0" />
                            <span>Global open-access distribution (CC BY 4.0)</span>
                          </li>
                        </ul>
                        <Button asChild size="sm" className="w-full text-xs font-semibold mt-2">
                          <Link href={`/submit?journal=${journalSlug}`}>
                            <Send className="h-3.5 w-3.5 mr-1.5" />
                            Submit to this Journal
                          </Link>
                        </Button>
                      </CardContent>
                    </Card>
                  )}

              </div>
            </div>
          </>
        </div>
      </main>

      <div className="border-t border-border">
        <div className="container mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-2 px-4 py-4 text-[11px] text-muted-foreground">
          <a
            href="https://creativecommons.org/licenses/by/4.0/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0"
            aria-label="Creative Commons Attribution 4.0 International"
          >
            <img
              src="https://licensebuttons.net/l/by/4.0/88x31.png"
              alt="Creative Commons Attribution 4.0 International"
              className="h-[23px] w-[64px]"
            />
          </a>
          <span>CC BY 4.0. Copyright retained by the authors.</span>
          <span aria-hidden="true">·</span>
          <Link href="/open-access" className="font-medium text-primary hover:underline">
            Open Access Policy
          </Link>
        </div>
      </div>

      <Footer />
    </div>
  )
}

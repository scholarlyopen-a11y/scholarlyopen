"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Calendar, ExternalLink, FileText, Users, Clock, ShieldCheck, Globe, Activity, FileCheck, ArrowRight } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/lib/language-context"
import { slugify } from "@/lib/utils"
import { type Article, isSampleArticle } from "@/lib/data/articles"

export type { Article }
export { isSampleArticle }

interface ArticleCardProps {
  article: Article
  journalSlug: string
}

export function ArticleCard({ article, journalSlug }: ArticleCardProps) {
  const { t } = useLanguage()
  const isSample = isSampleArticle(article)
  const isUnderReview = article.lifecycleStatus === "under_review" || article.lifecycleStatus === "revision_requested"

  const articleTypeLabels: Record<string, string> = {
    research: "Research Article",
    review: "Review Article",
    methodology: "Methodology Paper",
    editorial: "Editorial",
    perspective: "Perspective Article",
  }

  return (
    <Card className={`transition-all duration-200 border-border hover:border-primary/30 ${
      isUnderReview ? "bg-muted/15 shadow-2xs" : ""
    }`}>
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-center justify-between gap-2.5 pb-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
              {articleTypeLabels[article.articleType] || "Research Article"}
            </span>
            <span className="text-border">•</span>
            {isUnderReview ? (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-blue-700 dark:text-blue-300">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500"></span>
                {article.reviewStatusText || "Under Peer Review · Round 1"}
              </span>
            ) : isSample ? (
              <span className="text-[11px] text-amber-700 dark:text-amber-400 font-medium">Inaugural Volume In Formation</span>
            ) : (
              <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">Version of Record</span>
            )}
            {isUnderReview && (
              <>
                <span className="text-border">•</span>
                <span className="text-[11px] font-mono text-muted-foreground">
                  Track: {article.trackId || article.id}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Calendar className="h-3 w-3 text-muted-foreground/70" />
            <span>
              {isUnderReview 
                ? `Submitted ${article.submissionDate || article.publishedDate}`
                : isSample 
                ? "Inaugural Volume" 
                : article.publishedDate}
            </span>
          </div>
        </div>

        <CardTitle className="text-base sm:text-lg font-bold leading-snug hover:text-primary transition-colors mt-1">
          <Link href={`/journals/${journalSlug}/articles/${article.id}`}>
            {article.title}
          </Link>
        </CardTitle>

        <CardDescription className="flex items-center gap-1.5 pt-0.5 text-xs">
          {isUnderReview && article.peerReviewMode !== "single-blind" && article.peerReviewMode !== "open" ? (
            <span className="italic text-muted-foreground flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              Authors hidden (double-blind review)
            </span>
          ) : (
            <span className="text-foreground/80 flex flex-wrap items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              <span>{article.authors.join(", ")}</span>
              {isUnderReview && article.peerReviewMode === "single-blind" && (
                <Badge variant="outline" className="text-[10px] font-medium bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/30">
                  Open Preprint · Single-Blind
                </Badge>
              )}
            </span>
          )}
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-0">
        <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 mb-3 leading-relaxed">
          {article.abstract}
        </p>

        <div className="flex flex-wrap gap-1.5 mb-3.5">
          {article.keywords.slice(0, 3).map((keyword) => (
            <Link href={`/topics/${slugify(keyword)}`} key={keyword}>
              <span className="inline-block px-2 py-0.5 rounded text-[11px] bg-secondary/50 hover:bg-secondary text-secondary-foreground transition-colors cursor-pointer">
                {keyword}
              </span>
            </Link>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2.5 border-t border-border/70 text-xs">
          <div className="flex flex-wrap items-center gap-2.5 text-muted-foreground">
            {isUnderReview && article.handlingEditor && (
              <span className="flex items-center gap-1 text-[11.5px]">
                <span className="text-muted-foreground/70">Editor:</span>
                {article.handlingEditorSlug ? (
                  <Link href={`/editors/${article.handlingEditorSlug}`} className="font-medium text-foreground hover:text-primary transition-colors">
                    {article.handlingEditor}
                  </Link>
                ) : (
                  <span className="font-medium text-foreground">{article.handlingEditor}</span>
                )}
              </span>
            )}
            {isUnderReview && article.handlingEditor && <span className="text-border">•</span>}
            <span className="font-mono text-[11px]">
              {isUnderReview ? (article.openScienceBadges?.preprintDoi || article.trackId || article.id) : article.doi}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {article.pdfUrl && (
              <Button variant="outline" size="sm" asChild className="h-7 text-xs px-2.5">
                <a href={isUnderReview && article.id === "SOCHEM-26-RW101" && article.peerReviewMode !== "single-blind" ? "/manuscripts/SOCHEM-26-RW101-manuscript-blinded.docx" : article.pdfUrl} target="_blank" rel="noopener noreferrer">
                  <FileText className="h-3.5 w-3.5 mr-1" />
                  {isUnderReview ? (article.peerReviewMode === "single-blind" ? "Open Preprint" : "Blinded Manuscript") : "Manuscript"}
                </a>
              </Button>
            )}

            <Button variant="default" size="sm" asChild className="h-7 text-xs font-semibold px-3">
              <Link href={`/journals/${journalSlug}/articles/${article.id}`}>
                {isUnderReview ? "Track Review & Read" : "Read Article"}
                <ArrowRight className="h-3 w-3 ml-1" />
              </Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function ArticleList({ articles, journalSlug }: { articles: Article[]; journalSlug: string }) {
  const publishedArticles = articles.filter(a => a.lifecycleStatus === "published" || (!a.lifecycleStatus && !a.isUnpublishedProof))
  const underReviewArticles = articles.filter(a => a.lifecycleStatus === "under_review" || a.lifecycleStatus === "revision_requested")

  // Default active tab to "under_review" if no published articles exist yet, otherwise "published"
  const defaultTab = publishedArticles.length > 0 ? "published" : underReviewArticles.length > 0 ? "under_review" : "published"
  const [activeTab, setActiveTab] = useState<"published" | "under_review">(defaultTab)
  const [sectionFilter, setSectionFilter] = useState<"all" | "research" | "review" | "perspective">("all")

  useEffect(() => {
    if (typeof window === "undefined") return
    const typeParam = new URLSearchParams(window.location.search).get("type")
    if (typeParam === "research" || typeParam === "review" || typeParam === "perspective") {
      setSectionFilter(typeParam)
    }
  }, [])

  const currentStream = activeTab === "under_review" ? underReviewArticles : publishedArticles

  const filterByType = (list: Article[], kind: "all" | "research" | "review" | "perspective") => {
    if (kind === "all") return list
    if (kind === "research") return list.filter(a => a.articleType === "research" || a.articleType === "methodology")
    if (kind === "review") return list.filter(a => a.articleType === "review")
    return list.filter(a => a.articleType === "perspective" || a.articleType === "editorial")
  }

  const filteredStream = filterByType(currentStream, sectionFilter)
  const sectionTabs: { id: "all" | "research" | "review" | "perspective"; label: string; count: number }[] = [
    { id: "all", label: "All", count: currentStream.length },
    { id: "research", label: "Research", count: filterByType(currentStream, "research").length },
    { id: "review", label: "Reviews", count: filterByType(currentStream, "review").length },
    { id: "perspective", label: "Perspectives", count: filterByType(currentStream, "perspective").length },
  ]

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
          Articles &amp; Preprints
        </h3>

        <div className="flex items-center gap-2 shrink-0">
          <Button variant="default" size="sm" asChild className="font-semibold text-xs shadow-xs">
            <Link href={`/submit?journal=${journalSlug}`}>
              Submit Manuscript
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild className="text-xs">
            <Link href={`/journals/${journalSlug}/articles`}>
              Archives
              <ExternalLink className="h-3.5 w-3.5 ml-1" />
            </Link>
          </Button>
        </div>
      </div>

      {/* Unified Compact Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 border-b border-border pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("under_review")}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "under_review"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Under Review</span>
            <span className={`px-1.5 rounded-full text-[10px] font-bold ${
              activeTab === "under_review" ? "bg-white/20 text-white" : "bg-muted-foreground/20 text-foreground"
            }`}>
              {underReviewArticles.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("published")}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "published"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <FileCheck className="w-3.5 h-3.5" />
            <span>Published</span>
            <span className={`px-1.5 rounded-full text-[10px] font-bold ${
              activeTab === "published" ? "bg-white/20 text-white" : "bg-muted-foreground/20 text-foreground"
            }`}>
              {publishedArticles.length}
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Article type filter">
          {sectionTabs.map((tab) => {
            const isActive = sectionFilter === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSectionFilter(tab.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  isActive
                    ? "bg-foreground text-background border-foreground"
                    : "bg-background text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                <span>{tab.label}</span>
                <span className={`text-[10px] font-mono ${
                  isActive ? "text-background/80" : "text-muted-foreground"
                }`}>
                  {tab.count}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Active Tab View */}
      {activeTab === "under_review" ? (
        <div className="space-y-4">
          {filteredStream.length > 0 ? (
            <div className="grid gap-6">
              {filteredStream.map((article) => (
                <ArticleCard key={article.id} article={article} journalSlug={journalSlug} />
              ))}
            </div>
          ) : underReviewArticles.length > 0 ? (
            <div className="text-center py-8 px-6 bg-muted/20 rounded-2xl border border-dashed border-border max-w-xl mx-auto space-y-3">
              <p className="text-sm font-medium text-foreground">No items in this section yet under active review.</p>
              <Button onClick={() => setSectionFilter("all")} size="sm" variant="outline" className="text-xs font-semibold">
                Show All Active Submissions ({underReviewArticles.length})
              </Button>
            </div>
          ) : (
            <div className="text-center py-10 px-6 bg-muted/20 rounded-2xl border border-dashed border-border max-w-xl mx-auto space-y-3">
              <Clock className="w-8 h-8 text-muted-foreground/60 mx-auto" />
              <h4 className="text-base font-bold text-foreground">No Submissions Currently Under Review</h4>
              <p className="text-xs text-muted-foreground">
                Be the first to submit your manuscript for rapid editorial triage and open preprint indexing.
              </p>
              <Button asChild size="sm" className="text-xs font-semibold">
                <Link href={`/submit?journal=${journalSlug}`}>Submit Manuscript</Link>
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredStream.length > 0 ? (
            <div className="grid gap-6">
              {filteredStream.map((article) => (
                <ArticleCard key={article.id} article={article} journalSlug={journalSlug} />
              ))}
            </div>
          ) : publishedArticles.length > 0 ? (
            <div className="text-center py-8 px-6 bg-muted/20 rounded-2xl border border-dashed border-border max-w-xl mx-auto space-y-3">
              <p className="text-sm font-medium text-foreground">No published articles match this section filter yet.</p>
              <Button onClick={() => setSectionFilter("all")} size="sm" variant="outline" className="text-xs font-semibold">
                Show All Published Articles ({publishedArticles.length})
              </Button>
            </div>
          ) : (
            <div className="space-y-4 text-center py-12 px-6 bg-muted/20 rounded-2xl border border-dashed border-border max-w-2xl mx-auto">
              <h3 className="text-xl font-bold tracking-tight text-foreground">Inaugural Volume in Formation</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Peer-reviewed research and scholarly perspectives are currently progressing through peer review. Check the <strong>Under Active Review</strong> tab to inspect live submissions currently undergoing evaluation.
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <Button onClick={() => setActiveTab("under_review")} size="sm" variant="outline" className="font-semibold text-xs">
                  View Active Preprints ({underReviewArticles.length})
                </Button>
                <Button asChild size="sm" className="font-semibold text-xs">
                  <Link href={`/submit?journal=${journalSlug}`}>Submit Your Manuscript</Link>
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

"use client"

import { useState } from "react"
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
          {isUnderReview ? (
            <span className="italic text-muted-foreground flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              [Authors redacted for double-blind peer review · {article.authors.length} contributing authors]
            </span>
          ) : (
            <span className="text-foreground/80 flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              {article.authors.join(", ")}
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
                <a href={isUnderReview && article.id === "SOCHEM-26-RW101" ? "/manuscripts/SOCHEM-26-RW101-manuscript-blinded.docx" : article.pdfUrl} target="_blank" rel="noopener noreferrer">
                  <FileText className="h-3.5 w-3.5 mr-1" />
                  {isUnderReview ? "Blinded Manuscript" : "Manuscript"}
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

  return (
    <div className="space-y-6">
      {/* Header and Dual-Stream Filter Tabs */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              Articles & Preprints
            </h3>
            <Badge variant="outline" className="text-[10px] font-medium text-muted-foreground border-border">
              Open Access
            </Badge>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
            Peer-reviewed research articles and manuscripts currently under editorial evaluation.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button variant="default" size="sm" asChild className="font-semibold text-xs shadow-xs">
            <Link href={`/submit?journal=${journalSlug}`}>
              Submit a Manuscript
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild className="text-xs">
            <Link href={`/journals/${journalSlug}/articles`}>
              All Archives
              <ExternalLink className="h-3.5 w-3.5 ml-1" />
            </Link>
          </Button>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="flex items-center gap-2 border-b border-border pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("under_review")}
          className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === "under_review"
              ? "bg-primary text-primary-foreground shadow-xs"
              : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Under Review</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
            activeTab === "under_review" ? "bg-white/20 text-white" : "bg-muted-foreground/20 text-foreground"
          }`}>
            {underReviewArticles.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("published")}
          className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === "published"
              ? "bg-primary text-primary-foreground shadow-xs"
              : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
          }`}
        >
          <FileCheck className="w-3.5 h-3.5" />
          <span>Published Articles</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
            activeTab === "published" ? "bg-white/20 text-white" : "bg-muted-foreground/20 text-foreground"
          }`}>
            {publishedArticles.length}
          </span>
        </button>
      </div>

      {/* Active Tab View */}
      {activeTab === "under_review" ? (
        <div className="space-y-4">
          {/* Sober International Standard Policy Note */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1 py-1 text-xs text-muted-foreground border-b border-border/60 pb-3">
            <span className="flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-muted-foreground/80 shrink-0" />
              <span>Preprints under active double-blind peer review · Open access under CC BY 4.0</span>
            </span>
            <Link href="/open-access" className="text-primary hover:underline inline-flex items-center gap-1 font-medium text-[11px] shrink-0">
              Transparency Policy <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {underReviewArticles.length > 0 ? (
            <div className="grid gap-6">
              {underReviewArticles.map((article) => (
                <ArticleCard key={article.id} article={article} journalSlug={journalSlug} />
              ))}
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
          {publishedArticles.length > 0 ? (
            <div className="grid gap-6">
              {publishedArticles.map((article) => (
                <ArticleCard key={article.id} article={article} journalSlug={journalSlug} />
              ))}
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

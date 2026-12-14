"use client"

import { useEffect, useState } from "react"
import { ExternalLink, LoaderCircle, RefreshCcw } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface ScreeningResult {
  tool: "statcheck" | "metacheck" | "regcheck"
  status: "passed" | "attention" | "error" | "unavailable"
  summary: string
  findings: Array<{ label: string; value: string }>
}

interface TriageData {
  generatedAt: string
  rAvailable: boolean
  overallStatus: "ready" | "attention" | "unavailable"
  triageScore: number
  screenings: ScreeningResult[]
  initialAssessment: {
    source: "llm" | "deterministic-fallback"
    verdict: "suitable-for-peer-review" | "revision-needed" | "major-concern"
    summary: string
    checklist: Array<{ criterion: string; status: "met" | "partial" | "unclear"; note: string }>
    disclaimer: "AI-generated assessment: not a final verdict"
  }
}

export function ManuscriptTriageScorecard({ trackId }: { trackId: string }) {
  const [data, setData] = useState<TriageData | null>(null)
  const [loading, setLoading] = useState(true)

  const run = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/manuscripts/${trackId}/screening`, { method: "POST", cache: "no-store" })
      setData(response.ok ? await response.json() : null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void run() }, [trackId])

  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-bold">
          Manuscript Triage Scorecard
        </CardTitle>
        <CardDescription className="text-xs">
          Detects local R and runs installed StatCheck, MetaCheck, or RegCheck packages; otherwise offers manual launch options.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {loading ? (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <LoaderCircle className="h-4 w-4 animate-spin" /> Running local checks...
          </div>
        ) : data ? (
          <>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-border bg-muted/20 p-3">
                <div className="text-lg font-bold">{data.triageScore}</div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Triage Score</div>
              </div>
              <div className="rounded-lg border border-border bg-muted/20 p-3">
                <div className="text-lg font-bold">{data.rAvailable ? "Local R" : "Fallback"}</div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Execution Mode</div>
              </div>
            </div>

            {data.screenings.map((screening) => (
              <div key={screening.tool} className="rounded-lg border border-border p-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold capitalize">{screening.tool}</span>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase">{screening.status}</span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{screening.summary}</p>
              </div>
            ))}

            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3">
              <div className="text-xs font-bold">Initial Editorial Assessment</div>
              <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{data.initialAssessment.summary}</p>
              <p className="mt-2 text-[10px] font-bold text-amber-800 dark:text-amber-300">
                {data.initialAssessment.disclaimer}
              </p>
              <p className="mt-1 text-[9px] text-muted-foreground">
                Checklist basis: R2 Zenodo DOI 10.5281/zenodo.17911972
              </p>
            </div>

            {!data.rAvailable && (
              <div className="space-y-2">
                <p className="text-[11px] text-muted-foreground">
                  Rscript or R packages are unavailable. Launch the corresponding external service manually:
                </p>
                {[
                  ["StatCheck", "https://statcheck.io"],
                  ["MetaCheck", "https://metacheckserve.metacheck.src.surf-hosted.nl"],
                  ["RegCheck", "https://regcheck.app"],
                ].map(([name, url]) => (
                  <a
                    key={name}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-xs font-semibold hover:border-primary/40"
                  >
                    Open {name} <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ))}
              </div>
            )}

            <Button type="button" variant="outline" size="sm" className="w-full text-xs" onClick={run}>
              <RefreshCcw className="mr-1.5 h-3.5 w-3.5" /> Run Again
            </Button>
          </>
        ) : (
          <Button type="button" variant="outline" size="sm" className="w-full text-xs" onClick={run}>
            <RefreshCcw className="mr-1.5 h-3.5 w-3.5" /> Retry Screening
          </Button>
        )}
      </CardContent>
    </Card>
  )
}

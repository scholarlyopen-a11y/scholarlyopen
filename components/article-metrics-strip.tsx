"use client"

import { useEffect, useState } from "react"

interface ArticleMetricsStripProps {
  trackId: string
  doi?: string
  reviewRound?: number
  accessLabel?: string
  referenceCount?: number
  license?: string
  showPdfDownloads?: boolean
}

type InternalMetrics = {
  abstractViews: number
  pdfDownloads: number
}

type CitationMetrics = {
  openAlexCitations: number | null
  openAlexByYear: number[]
  dataciteCitations: number | null
  dataciteByYear: number[]
  altmetricReady: boolean
}

function compactNumber(value: number): string {
  return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(value)
}

function extractDoi(value?: string): string | null {
  if (!value) return null
  const match = value.match(/10\.\d{4,9}\/[-._;()/:A-Z0-9]+/i)
  return match ? match[0].replace(/[.,;]+$/, "") : null
}

function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) {
    return <span className="text-[10px] text-muted-foreground">No yearly trend</span>
  }
  const width = 86
  const height = 24
  const max = Math.max(...values, 1)
  const points = values.map((value, index) => {
    const x = values.length === 1 ? width : (index / (values.length - 1)) * width
    const y = height - (value / max) * (height - 3) - 1
    return `${x.toFixed(1)},${y.toFixed(1)}`
  }).join(" ")

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Citation counts by year">
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function ArticleMetricsStrip({
  trackId,
  doi,
  reviewRound,
  accessLabel,
  referenceCount,
  license,
  showPdfDownloads = true,
}: ArticleMetricsStripProps) {
  const [internal, setInternal] = useState<InternalMetrics>({ abstractViews: 0, pdfDownloads: 0 })
  const [citations, setCitations] = useState<CitationMetrics>({
    openAlexCitations: null,
    openAlexByYear: [],
    dataciteCitations: null,
    dataciteByYear: [],
    altmetricReady: false,
  })
  const [loadingCitation, setLoadingCitation] = useState(true)
  const normalizedDoi = extractDoi(doi)

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        await fetch(`/api/manuscripts/${trackId}/metrics`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ kind: "abstractView" }),
        })
        const response = await fetch(`/api/manuscripts/${trackId}/metrics`, { cache: "no-store" })
        if (response.ok && active) setInternal(await response.json())
      } catch {
        if (active) setInternal({ abstractViews: 0, pdfDownloads: 0 })
      }
    }
    void load()
    return () => { active = false }
  }, [trackId])

  useEffect(() => {
    if (!normalizedDoi) {
      setLoadingCitation(false)
      return
    }

    let active = true
    setLoadingCitation(true)
    const fetchCitations = async () => {
      const doiUrl = `https://doi.org/${normalizedDoi}`
      const [openAlexResult, dataciteResult] = await Promise.allSettled([
        fetch(`https://api.openalex.org/works/${encodeURIComponent(doiUrl)}`, { cache: "no-store" }).then((r) => r.ok ? r.json() : null),
        fetch(`https://api.datacite.org/dois/${encodeURIComponent(normalizedDoi)}`, { cache: "no-store" }).then((r) => r.ok ? r.json() : null),
      ])

      let openAlexCitations: number | null = null
      let openAlexByYear: number[] = []
      let dataciteCitations: number | null = null
      let dataciteByYear: number[] = []

      if (openAlexResult.status === "fulfilled" && openAlexResult.value) {
        openAlexCitations = Number(openAlexResult.value.cited_by_count || 0)
        openAlexByYear = (openAlexResult.value.counts_by_year || [])
          .map((item: { cited_by_count?: number }) => Number(item.cited_by_count || 0))
      }

      if (dataciteResult.status === "fulfilled" && dataciteResult.value?.data?.attributes) {
        const attributes = dataciteResult.value.data.attributes
        dataciteCitations = Number(attributes.citationCount || attributes.citation_count || 0)
        dataciteByYear = (attributes.citationCountByYear || attributes.citationCountByYear?.counts || [])
          .map((item: unknown) => Number(typeof item === "number" ? item : (item as { total?: number }).total || 0))
      }

      if (active) {
        setCitations({
          openAlexCitations,
          openAlexByYear,
          dataciteCitations,
          dataciteByYear,
          altmetricReady: true,
        })
        setLoadingCitation(false)
      }
    }

    void fetchCitations()
    return () => { active = false }
  }, [normalizedDoi])

  useEffect(() => {
    if (!normalizedDoi) return
    const existing = document.querySelector<HTMLScriptElement>('script[data-altmetric-badge="true"]')
    if (!existing) {
      const script = document.createElement("script")
      script.src = "https://d1bxh8uas1mnw7.cloudfront.net/assets/embed.js"
      script.async = true
      script.dataset.altmetricBadge = "true"
      document.head.appendChild(script)
    }
  }, [normalizedDoi])

  useEffect(() => {
    if (!showPdfDownloads) return
    const trackPdfDownload = (event: MouseEvent) => {
      const target = event.target as HTMLElement
      const link = target.closest<HTMLAnchorElement>("a")
      if (!link) return
      const href = link.href.toLowerCase()
      if (!/(\\.pdf($|[?#])|download)/.test(href) && !link.hasAttribute("download")) return
      void fetch(`/api/manuscripts/${trackId}/metrics`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "pdfDownload" }),
      })
    }
    document.addEventListener("click", trackPdfDownload)
    return () => document.removeEventListener("click", trackPdfDownload)
  }, [showPdfDownloads, trackId])

  const metric = (label: string, value: string, spark?: number[]) => (
    <div className="flex items-center gap-2 border-b border-border px-3 py-2.5">
      <div>
        <div className="text-[14px] font-bold leading-none text-foreground">{value}</div>
        <div className="mt-1 text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      </div>
      {spark && spark.length > 0 && <div className="ml-auto text-sky-600"><Sparkline values={spark} /></div>}
    </div>
  )

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <div className="text-[11px] font-bold text-foreground">Article Metrics</div>
        <div className="text-[9px] font-medium text-muted-foreground">
          {normalizedDoi ? "Live citation data" : "Waiting for DOI"}
        </div>
      </div>
      <div className="grid grid-cols-2">
        {metric("Abstract Views", compactNumber(internal.abstractViews))}
        {showPdfDownloads && metric("PDF Downloads", compactNumber(internal.pdfDownloads))}
        {reviewRound !== undefined && metric("Review Round", String(reviewRound))}
        {accessLabel && metric("Access Status", accessLabel)}
        {referenceCount !== undefined && metric("References", String(referenceCount))}
        {license && metric("License", license)}
        {normalizedDoi ? (
          <>
            {metric(
              "OpenAlex Citations",
              loadingCitation ? "Loading..." : citations.openAlexCitations === null ? "Not listed" : compactNumber(citations.openAlexCitations),
              loadingCitation ? [] : citations.openAlexByYear,
            )}
            {metric(
              "DataCite Citations",
              loadingCitation ? "Loading..." : citations.dataciteCitations === null ? "Not listed" : compactNumber(citations.dataciteCitations),
              loadingCitation ? [] : citations.dataciteByYear,
            )}
            <div className="col-span-2 flex items-center border-b border-border px-3 py-2">
              <div
                className="altmetric-embed"
                data-badge-type="donut"
                data-badge-popover="right"
                data-doi={normalizedDoi}
              />
            </div>
          </>
        ) : (
          <>
            {metric("Citations", "Pending DOI")}
            <div className="col-span-2 flex items-center border-b border-border px-3 py-2">
              <span className="text-[10px] font-medium text-muted-foreground">Altmetric: awaiting DOI</span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

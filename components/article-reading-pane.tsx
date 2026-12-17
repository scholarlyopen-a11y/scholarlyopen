"use client"

import { useState, type ReactNode } from "react"
import { Minus, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ArticleReadingPaneProps {
  src?: string
  html?: string
  children?: ReactNode
  title: string
  heading: string
}

export function ArticleReadingPane({ src, html, children, title, heading }: ArticleReadingPaneProps) {
  const [zoom, setZoom] = useState(100)

  const updateZoom = (amount: number) => {
    setZoom((current) => Math.min(150, Math.max(75, current + amount)))
  }

  return (
    <div id="reading-pane" className="space-y-3 scroll-mt-24">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold tracking-tight text-foreground">{heading}</h2>
        <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => updateZoom(-10)}
            disabled={zoom <= 75}
            aria-label="Zoom out"
          >
            <Minus className="h-4 w-4" />
          </Button>
          <span className="min-w-12 text-center text-xs font-semibold tabular-nums" aria-live="polite">
            {zoom}%
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => updateZoom(10)}
            disabled={zoom >= 150}
            aria-label="Zoom in"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <div className={html
        ? "overflow-visible"
        : "h-[min(80vh,900px)] min-h-[480px] overflow-auto rounded-xl border border-border bg-slate-100 p-2 sm:p-4 dark:bg-slate-950"}>
        {src ? (
          <iframe
            title={title}
            src={src}
            className="h-full border-0 bg-white"
            style={{ width: "100%", zoom: zoom / 100 }}
            loading="lazy"
          />
        ) : html ? (
          <div
            className="article-reading-document origin-top-left rounded-xl border border-border bg-white p-6 shadow-sm sm:p-10"
            style={{ width: "100%", zoom: zoom / 100 }}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        ) : (
          <div
            className="min-h-full origin-top-left rounded-sm bg-white p-6 shadow-sm sm:p-8"
            style={{ width: "100%", zoom: zoom / 100 }}
          >
            {children}
          </div>
        )}
      </div>
    </div>
  )
}

"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { ArrowRight, Beaker, Sprout, UsersRound, Stethoscope } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Badge } from "@/components/ui/badge"
import { useLanguage } from "@/lib/language-context"
import { HeroGlobe } from "@/components/hero-globe"
import { MagneticLockBlanket } from "@/components/magnetic-lock-blanket"
import { APC_COST_ALLOCATION, APC_MODEL_SUMMARY } from "@/lib/data/apc-pricing"

const COMPACT_ALLOCATION_LABELS: Record<string, string> = {
  "Editorial Office & Publishing Operations": "Editorial Ops",
  "Production, Typesetting & Indexing": "Production & XML",
  "Operating Reserve & Growth Surplus": "Operating Reserve",
  "Platform & Integrity Infrastructure": "Platform & Integrity",
  "Global Waivers & Equity Reserve": "LMIC Waivers",
  "Reviewer & Editor Recognition Pool*": "Reviewer Pool",
}

export default function HomePage() {
  const { t } = useLanguage()
  const [editorCount, setEditorCount] = useState<number | string>("12")

  useEffect(() => {
    let isMounted = true
    async function syncLiveEditorCount() {
      try {
        const res = await fetch(`/api/editorial360/editors?t=${Date.now()}`)
        if (!res.ok) return
        const data = await res.json()
        if (!isMounted || !data.success || !Array.isArray(data.editors)) return

        const approved = data.editors.filter((e: any) => e.jmApproved === true || e.status === "Active Handling Editor")
        const baseFounding = [
          "mohamed r. eletmany",
          "weihua gong",
          "sam lee",
          "justice kofi boakye-appiah",
          "william h. harrison"
        ]
        const onboardedDistinct = approved.filter((e: any) =>
          !baseFounding.some(b => (e.name || "").toLowerCase().includes(b))
        )
        const totalCount = baseFounding.length + onboardedDistinct.length
        if (totalCount >= 12) {
          setEditorCount(totalCount)
        }
      } catch (e) {
        // Fallback remains 12
      }
    }
    syncLiveEditorCount()
    return () => { isMounted = false }
  }, [])

  const features = [
    {
      title: t("features.openAccess.title"),
      description: t("features.openAccess.description"),
    },
    {
      title: t("features.peerReview.title"),
      description: t("features.peerReview.description"),
    },
    {
      title: t("features.rapidPublication.title"),
      description: t("features.rapidPublication.description"),
    },
    {
      title: t("features.editorialBoard.title"),
      description: t("features.editorialBoard.description"),
    },
  ]

  const journals = [
    {
      title: t("journals.med.title"),
      description: t("journals.med.description"),
      icon: Stethoscope,
      href: "/journals/medicine",
      type: "Gold OA",
      typeColor: "bg-accent text-accent-foreground",
    },
    {
      title: t("journals.chem.title"),
      description: t("journals.chem.description"),
      icon: Beaker,
      href: "/journals/chemistry",
      type: "Gold OA",
      typeColor: "bg-accent text-accent-foreground",
    },
    {
      title: t("journals.env.title"),
      description: t("journals.env.description"),
      icon: Sprout,
      href: "/journals/environmental-science",
      type: "Gold OA",
      typeColor: "bg-accent text-accent-foreground",
    },
    {
      title: t("journals.ss.title"),
      description: t("journals.ss.description"),
      icon: UsersRound,
      href: "/journals/social-sciences-humanities",
      type: "Gold OA",
      typeColor: "bg-accent text-accent-foreground",
    },
  ]

  const stats = [
    { value: "4", label: t("stats.journals") },
    { value: "100%", label: t("stats.openAccess") },
    { value: "Double-Blind", label: t("stats.peerReview") },
    { value: "100%", label: t("stats.waivers") },
    { value: String(editorCount), label: t("stats.editors") },
  ]

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero Section - Scholarly Open Leafy Green Theme */}
        <section className="relative overflow-hidden bg-primary">
          {/* Decorative Pattern */}
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <div className="absolute top-0 left-0 w-96 h-96 bg-accent rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
          </div>
          <MagneticLockBlanket />
          <div className="relative mx-auto max-w-7xl px-4 py-20 lg:px-8 lg:py-24">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-accent mb-4">
                  4 Flagship Journals · Sustainable Gold OA
                </p>
                <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl text-primary-foreground text-balance">
                  {t("hero.title")}
                </h1>
                <p className="mt-6 text-lg text-primary-foreground/85 leading-relaxed max-w-2xl">
                  {t("hero.subtitle")}
                </p>
                <div className="mt-10 flex flex-col sm:flex-row gap-4">
                  <Button size="lg" variant="accent" asChild className="font-semibold">
                    <Link href="/submit">
                      {t("hero.cta.submit")}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild className="border-primary-foreground/40 bg-primary-foreground/5 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
                    <Link href="/about">{t("hero.cta.learn")}</Link>
                  </Button>
                </div>
              </div>
              <div className="flex items-center justify-center relative">
                <HeroGlobe />
              </div>
            </div>
          </div>
        </section>

        {/* Stats Bar */}
        <section className="border-b border-border bg-muted/50">
          <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6 lg:gap-8">
              {stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-2xl font-bold text-primary lg:text-3xl">{stat.value}</div>
                  <div className="mt-1 text-sm text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Journals Section */}
        <section className="py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10 lg:mb-12">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-balance text-primary">
                {t("journals.title")}
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                {t("journals.subtitle")}
              </p>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              {journals.map((journal) => (
                <Card key={journal.title} className="relative overflow-hidden border-border hover:border-primary/50 transition-colors group">
                  <CardHeader>
                    <div className="flex items-center justify-between gap-4">
                      <journal.icon className="h-5 w-5 text-primary" />
                      <Badge className={journal.typeColor}>{journal.type}</Badge>
                    </div>
                    <CardTitle className="mt-3 group-hover:text-primary transition-colors">{journal.title}</CardTitle>
                    <CardDescription className="text-base">{journal.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Link
                      href={journal.href}
                      className="inline-flex items-center text-sm font-medium text-primary hover:text-primary/80 transition-colors"
                    >
                      {t("journals.viewJournal")}
                      <ArrowRight className="ml-1 h-4 w-4" />
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16 lg:py-20 bg-muted/30">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10 lg:mb-12">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-balance text-primary">
                {t("features.title")}
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                {t("features.subtitle")}
              </p>
            </div>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => (
                <div key={feature.title} className="border-t-2 border-primary/20 pt-4">
                  <h3 className="text-lg font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Open Access & Two-Track Review Model */}
        <section className="py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
              <div>
                <span className="text-sm font-medium text-accent uppercase tracking-wider">{t("oaModels.subtitle")}</span>
                <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl text-balance text-primary">
                  {t("oaModels.title")}
                </h2>
                <p className="mt-4 text-lg text-muted-foreground">
                  {t("oaModels.description")}
                </p>

                <div className="mt-8 space-y-6">
                  <div className="border-l-2 border-primary pl-4">
                    <div className="flex items-center gap-2.5">
                      <h3 className="font-semibold text-foreground">{t("oaModels.track1.title")}</h3>
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                        Default
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {t("oaModels.track1.description")}
                    </p>
                  </div>

                  <div className="border-l-2 border-border pl-4">
                    <div className="flex items-center gap-2.5">
                      <h3 className="font-semibold text-foreground">{t("oaModels.track2.title")}</h3>
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                        Optional
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {t("oaModels.track2.description")}
                    </p>
                  </div>
                </div>

                <div className="mt-8 flex items-center gap-5">
                  <Button variant="accent" asChild className="font-semibold">
                    <Link href="/open-access">
                      {t("oaModels.learnMore")}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                  <Link href="/apc-fees" className="text-sm font-medium text-primary hover:underline">
                    {t("oaModels.viewApc")}
                  </Link>
                </div>
              </div>

              <div className="relative">
                <div className="rounded-2xl border border-border bg-card p-7 sm:p-8 shadow-sm">
                  <div className="flex items-baseline justify-between gap-4 border-b border-border pb-6">
                    <div>
                      <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Launch APC · 50% Off
                      </span>
                      <div className="mt-1 text-3xl font-bold tracking-tight text-primary tabular-nums">
                        €490–€740
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        vs. <span className="line-through">{APC_MODEL_SUMMARY.commercialBenchmark}</span> commercial OA
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-primary">€0</div>
                      <div className="text-xs text-muted-foreground">Submission fee</div>
                    </div>
                  </div>

                  <div className="mt-6">
                    <div className="flex items-center justify-between text-xs font-medium text-muted-foreground mb-3">
                      <span>APC Allocation</span>
                      <span>100% Accounted</span>
                    </div>
                    <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted" role="img" aria-label="APC Cost Allocation">
                      {APC_COST_ALLOCATION.map((item) => (
                        <div
                          key={item.label}
                          style={{ width: `${item.share}%`, backgroundColor: item.color }}
                          title={`${COMPACT_ALLOCATION_LABELS[item.label] || item.label}: ${item.share}%`}
                          className="h-full"
                        />
                      ))}
                    </div>

                    <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3">
                      {APC_COST_ALLOCATION.map((item) => (
                        <div key={item.label} className="flex items-center justify-between gap-2 text-sm">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="h-2.5 w-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: item.color }}
                            />
                            <span className="text-muted-foreground truncate">
                              {COMPACT_ALLOCATION_LABELS[item.label] || item.label}
                            </span>
                          </div>
                          <span className="font-sans tabular-nums font-semibold text-primary shrink-0">
                            {item.share}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-7 pt-5 border-t border-border flex items-center justify-between gap-3 text-xs">
                    <span className="text-muted-foreground">100% LMIC &amp; hardship waivers</span>
                    <Link
                      href="/open-access#transparency"
                      className="font-medium text-primary hover:underline inline-flex items-center gap-1 shrink-0"
                    >
                      Transparency
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="bg-secondary text-foreground">
          <div className="mx-auto max-w-7xl px-4 py-16 lg:px-8 lg:py-20">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-balance text-primary">
                {t("cta.title")}
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                {t("cta.subtitle")}
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" asChild>
                  <Link href="/submit">
                    {t("cta.submit")}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-300">
                  <Link href="/author-guidelines">{t("cta.guidelines")}</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}


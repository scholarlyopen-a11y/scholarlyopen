"use client"

import Link from "next/link"
import { ArrowRight, Beaker, Stethoscope, Sprout, UsersRound } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useLanguage } from "@/lib/language-context"

import { JOURNAL_APC_CATALOG } from "@/lib/data/apc-pricing"

const journals = [
  {
    slug: "medicine",
    titleKey: "journals.med.title",
    descriptionKey: "journals.med.description",
    fallbackDesc: "Clinical trials, translational medicine, evidence syntheses, diagnostics, and public health.",
    icon: Stethoscope,
    href: "/journals/medicine",
  },
  {
    slug: "chemistry",
    titleKey: "journals.chem.title",
    descriptionKey: "journals.chem.description",
    fallbackDesc: "Fundamental and applied research spanning organic, inorganic, analytical, and materials chemistry.",
    icon: Beaker,
    href: "/journals/chemistry",
  },
  {
    slug: "environmental-science",
    titleKey: "journals.env.title",
    descriptionKey: "journals.env.description",
    fallbackDesc: "Climate resilience, remediation, ecology, hydrology, and environmental sustainability science.",
    icon: Sprout,
    href: "/journals/environmental-science",
  },
  {
    slug: "social-sciences-humanities",
    titleKey: "journals.ss.title",
    descriptionKey: "journals.ss.description",
    fallbackDesc: "Empirical, theoretical, and policy research across sociology, economics, education, law, and humanities.",
    icon: UsersRound,
    href: "/journals/social-sciences-humanities",
  },
]

export default function JournalsIndexPage() {
  const { t } = useLanguage()

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <section className="bg-muted/30 border-b border-border">
          <div className="mx-auto max-w-7xl px-4 py-16 lg:px-8 lg:py-20">
            <div className="max-w-3xl">
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl text-balance text-primary">
                {t("nav.journals")}
              </h1>
              <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
                Explore our 4 flagship peer-reviewed Gold Open Access journals, each featuring dedicated sections for Original Research, Evidence Reviews &amp; Syntheses, and Perspectives.
              </p>
            </div>
          </div>
        </section>

        <section className="py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="grid gap-6 md:grid-cols-2">
              {journals.map((journal) => {
                const apcInfo = JOURNAL_APC_CATALOG.find((c) => c.slug === journal.slug)
                const titleText = journal.titleKey ? t(journal.titleKey) : ""
                const descText = journal.descriptionKey ? t(journal.descriptionKey) : journal.fallbackDesc
                return (
                  <Card key={journal.href} className="border-border hover:border-primary/50 transition-colors flex flex-col justify-between">
                    <CardHeader>
                      <div className="flex items-start justify-between gap-4">
                        <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                          <journal.icon className="h-6 w-6 text-primary" />
                        </div>
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <Badge className="bg-accent text-accent-foreground font-semibold">Gold OA</Badge>
                          {apcInfo && (
                            <Badge variant="outline" className="text-[11px] tabular-nums text-primary border-primary/30">
                              Launch €{apcInfo.launchApcEur}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <CardTitle className="mt-4 text-xl font-bold">{titleText}</CardTitle>
                      <CardDescription className="mt-2 text-sm text-muted-foreground leading-normal">{descText}</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0 space-y-4">
                      {/* Direct Section Links */}
                      <div className="flex flex-wrap gap-1.5 text-[11px]">
                        <Link href={`${journal.href}?type=research`} className="px-2.5 py-1 rounded-md bg-muted hover:bg-muted/80 text-foreground font-medium transition-colors">
                          Original Research
                        </Link>
                        <Link href={`${journal.href}?type=review`} className="px-2.5 py-1 rounded-md bg-muted hover:bg-muted/80 text-foreground font-medium transition-colors">
                          Evidence Reviews &amp; Syntheses
                        </Link>
                        <Link href={`${journal.href}?type=perspective`} className="px-2.5 py-1 rounded-md bg-muted hover:bg-muted/80 text-foreground font-medium transition-colors">
                          Perspectives
                        </Link>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/60">
                        <Link href={journal.href} className="inline-flex items-center text-sm font-semibold text-primary hover:text-primary/80 transition-colors">
                          View Journal
                          <ArrowRight className="ml-1.5 h-4 w-4" />
                        </Link>
                        <Link href="/apc-fees" className="text-xs text-muted-foreground hover:text-primary transition-colors">
                          100% LMIC Waivers
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}

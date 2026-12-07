"use client"

import Link from "next/link"
import { ArrowRight, Check, HelpCircle, Info, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { useLanguage } from "@/lib/language-context"
import {
  APC_MODEL_SUMMARY,
  JOURNAL_APC_CATALOG,
} from "@/lib/data/apc-pricing"
import { TransparencyCharts } from "@/components/transparency-charts"

const waiverEligibility = [
  {
    category: "Low-Income Countries",
    discount: "100% Waiver",
    description: "Automatic 100% APC waiver for corresponding authors based in World Bank-classified low-income countries.",
  },
  {
    category: "Lower-Middle-Income Countries",
    discount: "50% Waiver",
    description: "Automatic 50% APC discount for authors from World Bank-classified lower-middle-income economies.",
  },
  {
    category: "Financial Hardship & Founding Equity",
    discount: "Case-by-Case up to 100%",
    description: "Discretionary full or partial waivers for researchers without institutional funding, grant support, or early-career scholars.",
  },
  {
    category: "Editorial Board & Accredited Reviewers",
    discount: "25% – 100% Voucher",
    description: "Editorial Board Members receive a 25% discount; referees earn a 25% APC Waiver Voucher per verified review (stackable up to 100%).",
  },
]

export default function APCFeesPage() {
  const { t } = useLanguage()

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-muted/30 border-b border-border">
          <div className="mx-auto max-w-7xl px-4 py-16 lg:px-8 lg:py-20">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary mb-4">
                <ShieldCheck className="h-3.5 w-3.5" />
                Gold Open Access · Sustainable Low APCs · CC BY 4.0
              </div>
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl text-balance text-primary">
                {t("nav.apcFees")}
              </h1>
              <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
                Scholarly Open publishes every article immediately open access under a {APC_MODEL_SUMMARY.license} license. Our standardized modest APCs ({APC_MODEL_SUMMARY.standardRange}, or {APC_MODEL_SUMMARY.launchRange} during our 50% Inaugural Launch Discount) are 65–75% lower than commercial publishers — sustaining infrastructure, full global waivers, and APC-gated reviewer recognition.
              </p>
            </div>
          </div>
        </section>

        {/* How Low Sustainable APCs Work */}
        <section className="py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="max-w-3xl mb-12">
              <h2 className="text-3xl font-bold tracking-tight text-primary">How Our APC Model Works</h2>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                Instead of charging commercial fees of {APC_MODEL_SUMMARY.commercialBenchmark}, we operate leanly so modest, sustainable APCs cover real publishing costs while cross-subsidizing 100% fee waivers and quality-gated academic recognition.
              </p>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              <div className="p-6 rounded-lg bg-primary/5 border border-primary/20">
                <div className="flex items-center gap-2 text-primary font-semibold">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary shrink-0">
                    <Info className="h-4 w-4 text-primary" />
                  </div>
                  Only Payable Upon Acceptance
                </div>
                <p className="mt-3 text-base text-muted-foreground leading-relaxed">
                  {APC_MODEL_SUMMARY.submissionFee}. APCs are invoiced strictly after peer review acceptance. Authors never pay to submit or to have our Editorial Office blind their files.
                </p>
              </div>
              <div className="p-6 rounded-lg bg-muted/50 border border-border">
                <div className="flex items-center gap-2 font-semibold text-foreground">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary shrink-0">
                    <Info className="h-4 w-4 text-primary" />
                  </div>
                  What the Modest APC Covers
                </div>
                <p className="mt-3 text-base text-muted-foreground leading-relaxed">
                  Covers editorial triage, internal double-blinding, similarity forensics, XML/PDF production, Crossref DOI minting, archival, sustainable operations, and our 10% Global Waivers Reserve.
                </p>
              </div>
              <div className="p-6 rounded-lg bg-muted/50 border border-border">
                <div className="flex items-center gap-2 font-semibold text-foreground">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary shrink-0">
                    <Info className="h-4 w-4 text-primary" />
                  </div>
                  APC-Gated Reviewer Recognition
                </div>
                <p className="mt-3 text-base text-muted-foreground leading-relaxed">
                  When an author&apos;s institution or grant pays a standard APC, a 5% Recognition Pool* funds quality-gated reviewer &amp; editor honoraria (€15–€25). On waived or launch papers, reviewers earn ORCID verification and stackable 25% APC Waiver Vouchers.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Standardized 11-Journal APC Schedule */}
        <section className="py-16 lg:py-20 bg-muted/30 border-y border-border">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="text-3xl font-bold tracking-tight text-primary">Standardized APC Schedule</h2>
              <p className="mt-4 text-muted-foreground">
                One transparent fee table across our 4 core journals — with an automatic <strong>Inaugural 50% Launch Discount</strong> for founding submissions.
              </p>
            </div>

            <div className="mb-10 rounded-xl border-2 border-primary/20 bg-background p-6 max-w-3xl mx-auto shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-primary flex items-center gap-2">
                  <span>Inaugural 50% Launch Discount Active</span>
                  <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                    All 4 Core Journals
                  </span>
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Launch fees range from <strong>€490 to €740 EUR</strong> across all 4 journals (standard rates: €980–€1,480 EUR). Stackable 25% Board/Editor waivers reduce Medicine to €550 EUR.
                </p>
              </div>
              <Button asChild size="sm" className="shrink-0">
                <Link href="/submit">
                  Submit Now
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>

            {/* Clean Unified Comparison Table */}
            <div className="rounded-2xl border border-border bg-background overflow-hidden shadow-xs mb-12">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border bg-muted/50 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      <th className="py-3.5 px-5">Journal</th>
                      <th className="py-3.5 px-4">Discipline Tier</th>
                      <th className="py-3.5 px-4 text-right">Standard APC</th>
                      <th className="py-3.5 px-4 text-right">50% Launch APC</th>
                      <th className="py-3.5 px-5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-sm">
                    {JOURNAL_APC_CATALOG.map((journal) => (
                      <tr key={journal.slug} className="hover:bg-muted/30 transition-colors">
                        <td className="py-3.5 px-5">
                          <Link
                            href={`/journals/${journal.slug}`}
                            className="font-semibold text-foreground hover:text-primary transition-colors"
                          >
                            {journal.name}
                          </Link>
                          <div className="text-xs text-muted-foreground mt-0.5">
                            {journal.category} · {journal.highlights.slice(0, 2).join(" · ")}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="inline-flex rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                            {journal.tier}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right tabular-nums text-muted-foreground line-through">
                          €{journal.standardApcEur} EUR
                        </td>
                        <td className="py-3.5 px-4 text-right tabular-nums font-bold text-primary">
                          €{journal.launchApcEur} EUR
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <Link
                            href={`/submit?journal=${journal.slug}`}
                            className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
                          >
                            Submit
                            <ArrowRight className="h-3 w-3" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Tier Cards Summary */}
            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  tier: "Humanities & Social Sciences",
                  standard: "€980",
                  launch: "€490",
                  journals: "Social Sciences & Humanities",
                  features: [
                    "Gold Open Access (CC BY 4.0)",
                    "Internal Editorial Office manuscript blinding",
                    "Crossref DOI, ORCID & XML/PDF typesetting",
                    "100% LMIC & hardship waiver eligibility",
                  ],
                },
                {
                  tier: "Chemistry & Environmental Sciences",
                  standard: "€1,180",
                  launch: "€590",
                  journals: "Chemistry · Environmental Science",
                  features: [
                    "Gold Open Access (CC BY 4.0)",
                    "Unlimited figures, spectra & dataset links",
                    "Internal Editorial Office manuscript blinding",
                    "100% LMIC & hardship waiver eligibility",
                  ],
                },
                {
                  tier: "Medical & Clinical Sciences",
                  standard: "€1,480",
                  launch: "€740",
                  journals: "Medicine (Original Research · Evidence Reviews · Perspectives)",
                  features: [
                    "Gold Open Access (CC BY 4.0)",
                    "CONSORT / PRISMA / STROBE reporting audits",
                    "Internal Editorial Office manuscript blinding",
                    "+25% Board/Editor waiver reduces to ~€550 EUR",
                  ],
                },
              ].map((card) => (
                <Card key={card.tier} className="flex flex-col">
                  <CardHeader>
                    <CardTitle className="text-base">{card.tier}</CardTitle>
                    <p className="text-xs text-muted-foreground">{card.journals}</p>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col">
                    <div className="mb-5">
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-bold text-primary">{card.launch}</span>
                        <span className="text-sm text-muted-foreground">EUR Launch (50% off)</span>
                      </div>
                      <div className="text-xs text-muted-foreground line-through mt-0.5">
                        Standard: {card.standard} EUR
                      </div>
                    </div>
                    <ul className="space-y-2.5 flex-1">
                      {card.features.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>

            <p className="mt-8 text-sm text-muted-foreground text-center">
              All fees exclude VAT where applicable. Institutional agreements and country waivers are applied prior to invoicing.
            </p>
          </div>
        </section>

        {/* Live Editorial & Waiver Transparency Charts */}
        <section className="py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="max-w-2xl mb-8">
              <h2 className="text-3xl font-bold tracking-tight text-primary">Transparency &amp; Sustainability</h2>
              <p className="mt-3 text-muted-foreground">
                Live anonymized editorial counts, fee waivers, and APC cost breakdown.
              </p>
            </div>
            <TransparencyCharts />
          </div>
        </section>

        {/* Waivers & Discounts */}
        <section className="py-16 lg:py-20 bg-muted/30 border-t border-border">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="max-w-2xl mb-12">
              <h2 className="text-3xl font-bold tracking-tight text-primary">Fee Waivers & Discounts</h2>
              <p className="mt-4 text-muted-foreground">
                We are committed to ensuring ability to pay never creates a barrier to rigorous scientific publication.
              </p>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              {waiverEligibility.map((waiver) => (
                <div key={waiver.category} className="p-6 rounded-lg bg-background border border-border">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold">{waiver.category}</h3>
                    <span className="text-sm font-medium text-primary bg-primary/10 px-3 py-1 rounded-full">
                      {waiver.discount}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{waiver.description}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 p-6 rounded-lg bg-background border border-border">
              <div className="flex items-start gap-3">
                <HelpCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold">How to Apply for a Waiver</h4>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Waiver requests may be indicated at submission inside editorial360 or by writing to your journal&apos;s Editorial Office upon acceptance.
                    Waiver status is strictly firewalled from peer review decisions.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Payment Information */}
        <section className="py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-2">
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-primary">Payment Methods</h2>
                <p className="mt-4 text-muted-foreground mb-8">
                  We offer flexible payment options to accommodate individual and institutional requirements.
                </p>
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-muted/30 border border-border">
                    <h4 className="font-medium">Invoice on Acceptance</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      Formal invoice issued upon manuscript acceptance. Payment payable via SEPA bank transfer or international wire. Card payments available upon request.
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/30 border border-border">
                    <h4 className="font-medium">Bank Transfer</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      Invoice payment via SEPA or international wire transfer. Bank details provided on the official invoice upon acceptance.
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/30 border border-border">
                    <h4 className="font-medium">Institutional Agreements</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      Check if your university library or department holds a centralized billing agreement with Scholarly Open.
                    </p>
                  </div>
                </div>
              </div>
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-primary">Funder Compliance</h2>
                <p className="mt-4 text-muted-foreground mb-8">
                  Full Gold Open Access under CC BY 4.0 aligns with major international research funders.
                </p>
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-muted/30 border border-border">
                    <h4 className="font-medium">Plan S / cOAlition S</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      Full author copyright retention, immediate open access with CC BY 4.0, and transparent cost allocation support Plan S principles.
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/30 border border-border">
                    <h4 className="font-medium">Research Funder Policies</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      Low sustainable APCs comply with grant reimbursement caps across European, UKRI, NIH, and national science agencies.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-secondary text-secondary-foreground">
          <div className="mx-auto max-w-7xl px-4 py-16 lg:px-8 lg:py-20">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {t("apc.questionsTitle")}
              </h2>
              <p className="mt-4 text-lg text-secondary-foreground/80">
                {t("apc.questionsDesc")}
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" asChild>
                  <Link href="/submit">
                    {t("nav.submitManuscript")}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/contact">
                    {t("nav.contact")}
                  </Link>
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

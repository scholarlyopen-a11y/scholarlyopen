import { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Unlock, Globe, RefreshCw, FileText, Scale, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"

export const metadata: Metadata = {
  title: "Open Access Policy | Scholarly Open",
  description: "Learn about Scholarly Open's commitment to open access publishing, licensing options, and how we make research freely available worldwide.",
}

const benefits = [
  {
    icon: Globe,
    title: "Global Reach",
    description: "Open access articles reach a wider audience, including researchers, practitioners, policymakers, and the general public worldwide.",
  },
  {
    icon: RefreshCw,
    title: "Increased Citations",
    description: "Studies show that open access articles receive more citations and have greater research impact than subscription-only content.",
  },
  {
    icon: FileText,
    title: "Immediate Access",
    description: "Research is available immediately upon publication with no embargo period, accelerating the pace of scientific discovery.",
  },
  {
    icon: Users,
    title: "Public Benefit",
    description: "Publicly funded research becomes publicly available, maximizing the societal return on investment in science.",
  },
]

const models = [
  {
    title: "Sustainable Gold OA",
    badge: "Default Model",
    description: "Every article publishes immediately open access under CC BY 4.0. Fair APCs (€980–€1,480 EUR; Launch: €490–€740 EUR) sustain infrastructure, LMIC/hardship waivers, and paid-cycle reviewer recognition.",
    features: [
      "Immediate open access upon publication (CC BY 4.0)",
      "Full copyright retained by authors",
      "Strict Double-Blind review (blinded internally by Editorial Office)",
      "100% low-income & hardship fee waivers",
      "Live submission & waiver transparency",
    ],
  },
  {
    title: "Open Preprints",
    badge: "Optional Track",
    description: "Authors may post or opt into an open CC BY 4.0 preprint during evaluation. Because author names appear publicly on the preprint, peer review operates transparently as Single-Blind while reviewers remain anonymous.",
    features: [
      "Immediate dissemination prior to final decision",
      "Authors attributed openly on preprint record",
      "Reviewers remain strictly confidential",
      "Promotes cleanly into the peer-reviewed Version of Record",
    ],
  },
]

export default function OpenAccessPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-muted/30 border-b border-border">
          <div className="mx-auto max-w-7xl px-4 py-16 lg:px-8 lg:py-20">
            <div className="max-w-3xl">
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl text-balance text-primary">
                Open Access Policy
              </h1>
              <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
                Scholarly Open is committed to open access publishing. We believe that scientific knowledge should be freely available to everyone, everywhere, to accelerate research and benefit society.
              </p>
            </div>
          </div>
        </section>

        {/* What is Open Access */}
        <section className="py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
              <div>
                <span className="text-sm font-medium text-primary uppercase tracking-wider">About Open Access</span>
                <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl text-primary">
                  Knowledge Without Barriers
                </h2>
                <p className="mt-4 text-muted-foreground leading-relaxed">
                  Open access (OA) means that research outputs are distributed online, free of cost and free of most copyright and licensing restrictions. Anyone can read, download, copy, distribute, print, search, or link to the full text of these articles.
                </p>
                <p className="mt-4 text-muted-foreground leading-relaxed">
                  We support the principles of the Budapest Open Access Initiative (2002) and believe that removing access barriers to scholarly literature accelerates research, enriches education, and enables new forms of collaboration.
                </p>
              </div>
              <div className="flex items-center justify-center">
                <div className="relative">
                  <div className="h-48 w-48 rounded-full bg-primary/10 flex items-center justify-center">
                    <Unlock className="h-24 w-24 text-primary" />
                  </div>
                  <div className="absolute -bottom-4 -right-4 bg-background border border-border rounded-lg p-4 shadow-lg">
                    <p className="text-sm font-medium">Free to Read</p>
                    <p className="text-sm font-medium">Free to Reuse</p>
                    <p className="text-sm font-medium">Free to Share</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Benefits */}
        <section className="py-16 lg:py-20 bg-muted/30">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="max-w-2xl mb-12">
              <h2 className="text-3xl font-bold tracking-tight text-primary">Benefits of Open Access</h2>
              <p className="mt-4 text-muted-foreground">
                Open access publishing offers significant advantages for authors, readers, and society.
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {benefits.map((benefit) => (
                <div key={benefit.title} className="bg-background rounded-lg border border-border p-6">
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4 text-primary">
                    <benefit.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold">{benefit.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{benefit.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* OA Models */}
        <section className="py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="max-w-2xl mb-12">
              <h2 className="text-3xl font-bold tracking-tight text-primary">Our Open Access Model</h2>
              <p className="mt-4 text-muted-foreground">
                All Scholarly Open journals publish using a Gold open access model, ensuring every article is freely available from the moment it is published.
              </p>
            </div>
            <div className="grid gap-8 lg:grid-cols-2">
              {models.map((model) => (
                <Card key={model.title} className="relative overflow-hidden">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-3">
                      <CardTitle className="text-2xl">{model.title}</CardTitle>
                      <span className="text-xs font-medium text-primary bg-primary/10 px-3 py-1 rounded-full shrink-0">
                        {model.badge}
                      </span>
                    </div>
                    <CardDescription className="text-base mt-2">{model.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {model.features.map((feature, index) => (
                        <li key={index} className="flex items-center gap-2 text-sm">
                          <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Factual Open Access Model Comparison */}
            <div className="mt-16 pt-12 border-t border-border">
              <div className="max-w-2xl mb-8">
                <h3 className="text-2xl font-bold tracking-tight">Comparing Open Access Models</h3>
                <p className="mt-2 text-muted-foreground">
                  How fees, funding, workflows, and indexing compare across open access models.
                </p>
              </div>
              <div className="rounded-2xl border border-border bg-background overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-border bg-muted/50 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        <th className="py-3.5 px-5">Aspect</th>
                        <th className="py-3.5 px-5">Diamond OA</th>
                        <th className="py-3.5 px-5 text-primary bg-primary/5">Sustainable Gold OA (Scholarly Open)</th>
                        <th className="py-3.5 px-5">Commercial Gold OA</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {[
                        ["Publication Fee", "€0 (grant/society funded)", "€490–€740 Launch · €980–€1,480 Std", "€2,200–€5,500+"],
                        ["Reader Access", "Free · CC BY / CC BY-NC", "Free · CC BY 4.0 (author copyright)", "Free · CC BY or hybrid"],
                        ["Unfunded / LMIC", "€0 for all authors", "100% waivers via APC reserve", "Country-tier waivers (varies)"],
                        ["Operations Funding", "Institutional grant / volunteers", "Paid APCs + 5% recognition pool*", "APCs + library subscriptions"],
                        ["Peer Review", "Varies by journal", "Double-blind default · Single-blind preprints", "Single- or double-blind"],
                        ["Indexing", "Established DOAJ / Scopus", "Crossref & ORCID live · DOAJ/Scopus pending", "DOAJ, Scopus, WoS, PubMed"],
                        ["Key Trade-off", "Free, but risks shutting down once host funds end", "Lower fee ops; indexing in progress", "Broad indexing at high cost"],
                      ].map(([aspect, dia, sg, com]) => (
                        <tr key={aspect} className="hover:bg-muted/20 transition-colors">
                          <td className="py-3.5 px-5 font-medium text-foreground align-top">{aspect}</td>
                          <td className="py-3.5 px-5 text-muted-foreground align-top">{dia}</td>
                          <td className="py-3.5 px-5 font-semibold text-primary bg-primary/5 align-top">{sg}</td>
                          <td className="py-3.5 px-5 text-muted-foreground align-top">{com}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="px-5 py-3 text-xs text-muted-foreground border-t border-border bg-muted/20">
                  * Applies strictly to paid submissions; waived &amp; launch reviews earn ORCID verification &amp; waiver vouchers.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Licensing */}
        <section className="py-16 lg:py-20 bg-muted/30">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-2">
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-primary">Licensing</h2>
                <p className="mt-4 text-muted-foreground mb-8">
                  We use Creative Commons licenses to define how published content can be reused, ensuring clarity for both authors and readers.
                </p>
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-background border-2 border-primary">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary shrink-0">
                        <Scale className="h-4 w-4 text-primary" />
                      </div>
                      <h4 className="font-semibold">CC BY 4.0 (Default)</h4>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      This license allows others to distribute, remix, adapt, and build upon your work, even commercially, as long as they credit you for the original creation. This is the most accommodating license offered and is recommended for maximum dissemination.
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-background border border-border">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary shrink-0">
                        <Scale className="h-4 w-4 text-primary" />
                      </div>
                      <h4 className="font-semibold">CC BY-NC 4.0</h4>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Similar to CC BY, but limits reuse to non-commercial purposes. Available upon request in specific circumstances.
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-background border border-border">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary shrink-0">
                        <Scale className="h-4 w-4 text-primary" />
                      </div>
                      <h4 className="font-semibold">CC BY-NC-ND 4.0</h4>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      The most restrictive license, allowing only non-commercial redistribution with no derivatives. Available in exceptional cases.
                    </p>
                  </div>
                </div>
              </div>
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-primary">Author Rights</h2>
                <p className="mt-4 text-muted-foreground mb-8">
                  At Scholarly Open, authors retain copyright of their work. Here&apos;s what this means for you:
                </p>
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-background border border-border">
                    <h4 className="font-semibold">Copyright Retention</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      Authors retain full copyright ownership of their work. We only request a license to publish.
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-background border border-border">
                    <h4 className="font-semibold">Self-Archiving</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      Authors may deposit the published version in institutional repositories and other platforms immediately upon publication.
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-background border border-border">
                    <h4 className="font-semibold">Reuse</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      Authors may reuse their work in future publications, presentations, and teaching materials without seeking permission.
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-background border border-border">
                    <h4 className="font-semibold">Third-Party Permissions</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      For figures or text from third-party sources, authors are responsible for obtaining appropriate permissions.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Funder Compliance */}
        <section className="py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="max-w-3xl mx-auto text-center">
              <h2 className="text-3xl font-bold tracking-tight text-primary">Funder Compliance</h2>
              <p className="mt-4 text-muted-foreground">
                Funder policies vary. Check your funder’s rules before submitting.
              </p>
              <div className="mt-8 grid gap-4 sm:grid-cols-2 max-w-xl mx-auto">
                <div className="p-4 rounded-lg bg-muted/50 border border-border">
                  <p className="font-medium">Plan S Alignment</p>
                  <p className="text-sm text-muted-foreground">Working toward Plan S compliance</p>
                </div>
                <div className="p-4 rounded-lg bg-muted/50 border border-border">
                  <p className="font-medium">CC BY 4.0 Licensing</p>
                  <p className="text-sm text-muted-foreground">Immediate open access rights</p>
                </div>
              </div>
              <p className="mt-6 text-sm text-muted-foreground">
                Research funder eligibility and open access reimbursement policies vary. Review our full fee schedule, cost breakdown, and live{" "}
                <Link href="/apc-fees#transparency" className="text-primary font-medium underline underline-offset-2">
                  Publishing &amp; Waiver Transparency Dashboard
                </Link>.
              </p>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-secondary text-secondary-foreground">
          <div className="mx-auto max-w-7xl px-4 py-16 lg:px-8 lg:py-20">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-primary">
                Publish Open Access With Us
              </h2>
              <p className="mt-4 text-lg text-secondary-foreground/80">
                Join the open access movement and make your research freely available to the world.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" asChild>
                  <Link href="/submit">
                    Submit Your Research
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/apc-fees">View APC Information</Link>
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

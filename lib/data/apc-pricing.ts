export interface JournalApcEntry {
  slug: string
  name: string
  shortName: string
  category: string
  email: string
  standardApcEur: number
  launchApcEur: number
  tier: "Humanities & Policy" | "Natural & Physical Sciences" | "Medical & Clinical"
  highlights: string[]
}

export const APC_MODEL_SUMMARY = {
  standardRange: "€980–€1,480 EUR",
  launchRange: "€490–€740 EUR",
  launchDiscountPercent: 50,
  commercialBenchmark: "€3,000–€5,500+ EUR",
  license: "CC BY 4.0",
  submissionFee: "€0 (Never any submission fees)",
  reviewDefault: "Strict Double-Blind (Editorial Office handles blinding internally)",
  preprintException: "Single-Blind Peer Review when published as an Open Preprint",
} as const

export const JOURNAL_APC_CATALOG: JournalApcEntry[] = [
  {
    slug: "medicine",
    name: "Scholarly Open: Medicine",
    shortName: "Medicine",
    category: "Medical & Health",
    email: "editor.med@scholarlyopen.org",
    standardApcEur: 1480,
    launchApcEur: 740,
    tier: "Medical & Clinical",
    highlights: ["CONSORT / PRISMA / STROBE checks", "Clinical ethics & IRB audit", "100% LMIC & hardship waivers"],
  },
  {
    slug: "chemistry",
    name: "Scholarly Open: Chemistry",
    shortName: "Chemistry",
    category: "Physical Sciences",
    email: "editor.chem@scholarlyopen.org",
    standardApcEur: 1180,
    launchApcEur: 590,
    tier: "Natural & Physical Sciences",
    highlights: ["Spectra & CIF data archiving", "Chemical nomenclature checks", "100% LMIC & hardship waivers"],
  },
  {
    slug: "environmental-science",
    name: "Scholarly Open: Environmental Science",
    shortName: "Environmental Science",
    category: "Earth & Environmental",
    email: "editor.environsci@scholarlyopen.org",
    standardApcEur: 1180,
    launchApcEur: 590,
    tier: "Natural & Physical Sciences",
    highlights: ["Policy & climate syntheses", "Geospatial dataset linking", "100% LMIC & hardship waivers"],
  },
  {
    slug: "social-sciences-humanities",
    name: "Scholarly Open: Social Sciences & Humanities",
    shortName: "Social Sciences & Humanities",
    category: "Humanities & Social Sciences",
    email: "editor.socsci@scholarlyopen.org",
    standardApcEur: 980,
    launchApcEur: 490,
    tier: "Humanities & Policy",
    highlights: ["Qualitative & mixed-methods focus", "DOI & ORCID metadata", "100% LMIC & hardship waivers"],
  },
]

export interface CostAllocationItem {
  label: string
  share: number
  color: string
  description: string
}

export const APC_COST_ALLOCATION: CostAllocationItem[] = [
  {
    label: "Editorial Office & Publishing Operations",
    share: 35,
    color: "#0f766e",
    description: "Managing editors, manuscript triage, internal blinding, reviewer coordination, admin & legal compliance.",
  },
  {
    label: "Production, Typesetting & Indexing",
    share: 20,
    color: "#2563eb",
    description: "JATS XML/HTML/PDF formatting, Crossref DOIs, ORCID metadata, and permanent archival.",
  },
  {
    label: "Operating Reserve & Growth Surplus",
    share: 15,
    color: "#7c3aed",
    description: "Publisher sustainability margin, indexing expansion, and organizational contingency reserve.",
  },
  {
    label: "Platform & Integrity Infrastructure",
    share: 15,
    color: "#0ea5e9",
    description: "editorial360 hosting, storage, email infrastructure, and plagiarism/integrity screening.",
  },
  {
    label: "Global Waivers & Equity Reserve",
    share: 10,
    color: "#d97706",
    description: "Cross-subsidizes approved LMIC and financial-hardship waivers sustainably.",
  },
  {
    label: "Reviewer & Editor Recognition Pool*",
    share: 5,
    color: "#16a34a",
    description: "Funds quality-gated micro-honoraria strictly on paid submissions.",
  },
]

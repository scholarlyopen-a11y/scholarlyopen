// Official 4 Core Flagship Journals Contact & Sender Mapping for Scholarly Open and editorial360

export interface OfficialJournal {
  name: string
  shortName: string
  email: string
  category?: string
  slug?: string
}

export const OFFICIAL_JOURNALS: OfficialJournal[] = [
  {
    name: "Scholarly Open: Medicine",
    shortName: "Medicine",
    email: "editor.med@scholarlyopen.org",
    category: "Medical & Health",
    slug: "medicine",
  },
  {
    name: "Scholarly Open: Chemistry",
    shortName: "Chemistry",
    email: "editor.chem@scholarlyopen.org",
    category: "Physical Sciences",
    slug: "chemistry",
  },
  {
    name: "Scholarly Open: Environmental Science",
    shortName: "Environmental Science",
    email: "editor.environsci@scholarlyopen.org",
    category: "Earth & Environmental",
    slug: "environmental-science",
  },
  {
    name: "Scholarly Open: Social Sciences & Humanities",
    shortName: "Social Sciences & Humanities",
    email: "editor.socsci@scholarlyopen.org",
    category: "Humanities & Social Sciences",
    slug: "social-sciences-humanities",
  },
]

export const JOURNAL_REPLY_TO_MAP: Record<string, string> = {
  // 1. Social Sciences & Humanities
  "Scholarly Open: Social Sciences & Humanities": "editor.socsci@scholarlyopen.org",
  "Social Sciences & Humanities": "editor.socsci@scholarlyopen.org",
  "Social Sciences": "editor.socsci@scholarlyopen.org",
  "Scholarly Open: Social Sciences Open": "editor.socsci@scholarlyopen.org",

  // 2. Biology (legacy routing preserved)
  "Scholarly Open: Biology": "editor.bio@scholarlyopen.org",
  "Biology": "editor.bio@scholarlyopen.org",
  "Scholarly Open: Biology & Life Sciences": "editor.bio@scholarlyopen.org",
  "Biology & Life Sciences": "editor.bio@scholarlyopen.org",

  // 3. Chemistry
  "Scholarly Open: Chemistry": "editor.chem@scholarlyopen.org",
  "Chemistry": "editor.chem@scholarlyopen.org",
  "Scholarly Open: Chemistry & Materials Science": "editor.chem@scholarlyopen.org",
  "Chemistry & Materials Science": "editor.chem@scholarlyopen.org",

  // 4. Medicine
  "Scholarly Open: Medicine": "editor.med@scholarlyopen.org",
  "Medicine": "editor.med@scholarlyopen.org",
  "Scholarly Open: Medicine & Health Sciences": "editor.med@scholarlyopen.org",
  "Medicine & Health Sciences": "editor.med@scholarlyopen.org",

  // 5. Engineering (legacy routing preserved)
  "Scholarly Open: Engineering": "editor.engg@scholarlyopen.org",
  "Engineering": "editor.engg@scholarlyopen.org",
  "Scholarly Open: Engineering & Applied Sciences": "editor.engg@scholarlyopen.org",
  "Engineering & Applied Sciences": "editor.engg@scholarlyopen.org",

  // 6. Environmental Science
  "Scholarly Open: Environmental Science": "editor.environsci@scholarlyopen.org",
  "Environmental Science": "editor.environsci@scholarlyopen.org",
  "Scholarly Open: Environmental Science & Sustainability": "editor.environsci@scholarlyopen.org",
  "Environmental Science & Sustainability": "editor.environsci@scholarlyopen.org",

  // 7–11. Legacy specialty routes preserved for backward compatibility
  "Scholarly Open: Clinical AI & Digital Health": "editor.caidh@scholarlyopen.org",
  "Clinical AI & Digital Health": "editor.caidh@scholarlyopen.org",
  "Scholarly Open: AI Safety & Governance": "editor.aisg@scholarlyopen.org",
  "AI Safety & Governance": "editor.aisg@scholarlyopen.org",
  "Scholarly Open: Quantum Engineering": "editor.qe@scholarlyopen.org",
  "Quantum Engineering": "editor.qe@scholarlyopen.org",
  "Scholarly Open: Synthetic Biology & Bio-Design": "editor.sbbd@scholarlyopen.org",
  "Synthetic Biology & Bio-Design": "editor.sbbd@scholarlyopen.org",
  "Scholarly Open: Space Resources & Orbital Economy": "editor.sroe@scholarlyopen.org",
  "Space Resources & Orbital Economy": "editor.sroe@scholarlyopen.org",
}

export const DEFAULT_EDITORIAL_EMAIL = "editorial@scholarlyopen.org"

/**
 * Returns the designated sender / reply-to email for a given journal.
 * Matches exact name, shortName, or aliases before falling back to default.
 */
export function getJournalReplyTo(journalName?: string): string {
  if (!journalName) return DEFAULT_EDITORIAL_EMAIL
  const trimmed = journalName.trim()
  if (JOURNAL_REPLY_TO_MAP[trimmed]) {
    return JOURNAL_REPLY_TO_MAP[trimmed]
  }

  // Exact match against OFFICIAL_JOURNALS
  const found = OFFICIAL_JOURNALS.find(
    j => j.name.toLowerCase() === trimmed.toLowerCase() ||
         j.shortName.toLowerCase() === trimmed.toLowerCase()
  )
  if (found) return found.email

  // Case-insensitive / partial match fallback
  const lower = trimmed.toLowerCase()
  for (const [key, email] of Object.entries(JOURNAL_REPLY_TO_MAP)) {
    if (lower.includes(key.toLowerCase()) || key.toLowerCase().includes(lower)) {
      return email
    }
  }

  return DEFAULT_EDITORIAL_EMAIL
}

/**
 * Resolves full OfficialJournal object by name or alias
 */
export function getOfficialJournal(journalName?: string): OfficialJournal | undefined {
  if (!journalName) return undefined
  const email = getJournalReplyTo(journalName)
  return OFFICIAL_JOURNALS.find(j => j.email === email)
}

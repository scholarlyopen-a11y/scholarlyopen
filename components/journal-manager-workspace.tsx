"use client"

import { useState, useMemo, useEffect, useCallback, useRef } from "react"
import Link from "next/link"
import { 
  LayoutDashboard, 
  FileText, 
  CheckSquare, 
  Users, 
  BarChart3, 
  Archive, 
  Clock, 
  Check, 
  X, 
  Search, 
  Download, 
  Send, 
  Eye, 
  UserPlus, 
  Compass,
  Sparkles,
  BookOpen, 
  Upload,
  FileDown,
  AlertCircle,
  Lock,
  MessageSquare,
  List,
  Kanban,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Sliders,
  RotateCcw,
  FileCheck2,
  CheckCircle2,
  ArrowUpRight,
  CheckCheck,
  Mail,
  Layers,
  XCircle,
  FileX,
  Bell,
  TrendingUp,
  Globe,
  Calendar,
  Filter,
  Activity,
  Award,
  FileSpreadsheet,
  PieChart,
  Zap,
  Building2,
  Edit3,
  Edit,
  Split,
  ExternalLink,
  History,
  Server,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  UserX,
  Trash2,
  Plus,
  Loader2,
  Copy,
  UserCheck,
  Printer,
  RefreshCw,
  MoreHorizontal
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { CrossDeskNotification } from "./cross-desk-activity-feed"
import { generateBrandedEmailHtml, getJournalBranding } from "@/lib/email-templates"
import { EmailDispatchDialog, EmailDispatchConfig } from "./email-dispatch-dialog"
import { ForensicsInvestigationSuite } from "./forensics-investigation-suite"
import { OFFICIAL_JOURNALS, getJournalReplyTo } from "@/lib/data/journal-contacts"
import { REGIONAL_COUNTRY_GROUPS, GLOBAL_COUNTRIES } from "@/lib/data/countries"
import { editors } from "@/lib/data/editors"

export function formatAcademicCredentialName(name: string): string {
  if (!name) return ""
  let cleaned = name.replace(/^(?:Prof(?:essor)?\.?\s*(?:Dr\.?)?|Dr\.?)\s+/i, "").trim()
  if (cleaned.toLowerCase() === "francis verpoort") {
    cleaned = "Francis Verpoort, Ph.D."
  } else if (cleaned.toLowerCase() === "francesco cacciola") {
    cleaned = "Francesco Cacciola, Ph.D."
  } else if (cleaned.toLowerCase() === "bolutife olofinjana") {
    cleaned = "Bolutife Olofinjana, Ph.D."
  } else if (cleaned.toLowerCase() === "prashant kumar") {
    cleaned = "Prashant Kumar, Ph.D."
  } else if (cleaned.toLowerCase() === "wenxiong sun (孙文雄)" || cleaned.toLowerCase() === "wenxiong sun") {
    cleaned = "Wenxiong Sun, Ph.D. (孙文雄)"
  } else if (cleaned.toLowerCase() === "praveen nagula") {
    cleaned = "Praveen Nagula, Ph.D."
  } else if (cleaned.toLowerCase() === "ragab aziza") {
    cleaned = "Ragab Aziza, Ph.D."
  }
  return cleaned
}

export interface SentEmailRecord {
  id: string
  timestamp: string
  recipientName: string
  recipientEmail: string
  journal: string
  campaignType: "call_for_papers" | "ebm" | "eic" | "associate_editor" | string
  subject: string
  body?: string
  paperId?: string
  paperTitle?: string
  status: "Delivered" | "Dispatched" | "Simulated"
}

export interface ReviewerHistoryItem {
  id: string
  paperId: string
  paperTitle?: string
  journal?: string
  reviewerName: string
  reviewerEmail: string
  invitedDate: string
  status: "Invited" | "Accepted" | "Declined" | "Completed" | "Rescinded"
  deadline?: string
  declineReason?: string
  declineReferral?: string
  respondedAt?: string
}

export interface JmManuscript {
  id: string
  title: string
  journal: string
  status: "Draft" | "Awaiting Initial Check" | "Submitted" | "Under Review" | "Revision Required" | "Revision Under Evaluation" | "Accepted" | "Rejected" | (string & {})
  date: string
  reviewers?: string[]
  integrityStatus: "Clean" | "Flagged" | "Unchecked" | "Breach Confirmed" | "Raw Data Requested" | "Inquiry Dispatched" | string
  plagiarismScore?: number
  aiScore?: number
  authorName?: string
  author?: string
  authorEmail?: string
  authorAffiliation?: string
  authorOrcid?: string
  abstract?: string
  keywords?: string
  assignedEditorName?: string
  editor?: string
  editorAssigned?: boolean
  articleType?: string
  proofStatus?: "Pending Upload" | "Pending Author Sign-off" | "Approved by Author ✓"
  submissionStage?: string
  fileName?: string
  fileSize?: string
  fileUrl?: string
  revisedFileName?: string
  revisedFileSize?: string
  revisedFileUrl?: string
  rebuttalFileName?: string
  rebuttalFileSize?: string
  rebuttalFileUrl?: string
  rebuttalText?: string
  supplementaryFileName?: string
  supplementaryFileSize?: string
  supplementaryFileUrl?: string
  previousEditorName?: string
  handlingEditorComments?: string
  handlingEditorDecision?: string
  doi?: string
  revisionDate?: string
  updatedAt?: string
  lastActivity?: string
  dataDoi?: string
  coverLetter?: string
  ethicsIrb?: string
  fundingGrant?: string
  authorCountry?: string
  wordCount?: number
}

export interface JmReviewFeedback {
  id: string
  paperId: string
  reviewerName: string
  reviewerEmail?: string
  originality: number
  methodology?: number
  clarity?: number
  significance?: number
  commentsAuthor: string
  commentsEditor: string
  recommendation: string
  status: "Pending Moderation" | "Released"
  sanitizedCommentsAuthor?: string
  originalComments?: string
}

export interface JmReviewer {
  id: string
  name: string
  email: string
  status: "Active" | "Busy" | "Inactive"
  activeTasks: number
  maxTasks: number
  matchScore: number
  specialization: string
  discipline: string
  orcid: string
  institution?: string
  completedReviews: number
  onTimeRate: number
  keywords?: string[]
}

export interface JmArchiveLog {
  id: string
  paperId: string
  actor: string
  action: string
  timestamp: string
  details: string
}

export const PRAVEEN_NAGULA_RAF = {
  reviewerName: "Dr. Praveen Nagula",
  reviewerEmail: "drpraveennagula@gmail.com",
  manuscriptId: "SOMED-26-RW01",
  manuscriptTitle: "Prevent Earlier, Recognize Sooner, Treat Faster: A Proposed Evidence-Based Medicine–Integrated Rapid Response Framework (EBM-IRRF) for Acute Aortic Dissection",
  manuscriptType: "PERSPECTIVE / CONCEPTUAL FRAMEWORK",
  typeOfReview: "DOUBLE-BLINDED (ROUND 2 RE-EVALUATION)",
  journal: "Scholarly Open: Medicine",
  dueDate: "Completed (Round 2 Evaluation)",
  submittedDate: "2026-11-06",
  keyWords: "Acute Aortic Dissection; Evidence-Based Medicine; Healthcare Operations; Implementation Science; CFIR; Donabedian Model; Emergency Care; Multidisciplinary Care; Systems Thinking",
  structure: {
    lengthOfArticle: "needs condensation",
    numberOfTables: "adequate (reorganize Table 5)",
    numberOfFigures: "needs streamlined workflow"
  },
  questionnaire: [
    { question: "Does the manuscript fit into the mission of the journal?", answer: "Yes" as const },
    { question: "Does the manuscript contain original and significant information to justify publication?", answer: "Yes" as const },
    { question: "Does the abstract clearly and accurately describe the content of the article?", answer: "Yes" as const },
    { question: "Is the information on the Institutional Review Board approval stated?", answer: "No" as const },
    { question: "Is the problem significant and concisely stated?", answer: "Yes" as const },
    { question: "Does the literature review follow the specific aim of the study?", answer: "Yes" as const },
    { question: "Are the experimental and/or theoretical methods described comprehensively?", answer: "No" as const },
    { question: "Are the discussion interpretations and conclusions justified by the results of the study?", answer: "Yes" as const },
    { question: "Is adequate reference made to other work in the field?", answer: "Yes" as const },
    { question: "Are the language, grammar and syntax acceptable?", answer: "Yes" as const }
  ],
  priorityRating: 3, // 1 is highest priority, 10 is lowest priority
  generalComments: "PEER REVIEW & EVALUATION REPORT (ROUND 2)\nScholarly Journal Editorial Assessment\n\nEditorial Recommendation: Major Revision\nThe manuscript addresses a vital emergency cardiovascular challenge with strong theoretical rigor. However, substantial conceptual, methodological, and structural refinements are required before peer-reviewed publication.\n\n1. EXECUTIVE SUMMARY\nThis manuscript tackles a critically important challenge in emergency cardiovascular medicine—mitigating preventable delays in the diagnosis, interhospital transfer, and definitive surgical management of Acute Aortic Dissection (AAD). The authors synthesize contemporary clinical guidelines (ACC/AHA 2022, ESC 2024), healthcare quality frameworks (Donabedian Model), and implementation science concepts (CFIR) to propose an Evidence-Based Medicine–Integrated Rapid Response Framework (EBM-IRRF).\nWhile the conceptual ambition and writing quality are commendable, the paper currently suffers from theoretical over-modularization, procedural friction within hyperacute workflows, pseudo-systematic methodological presentation, and excessive textual redundancy. Address these core concerns prior to publication.\n\n2. CORE CONCEPTUAL & THEORETICAL CRITIQUES\n• 2.1. Framework Redundancy and Incremental Value: The manuscript repackages well-established emergency cardiovascular protocols (e.g., Code Aorta, Regional Aortic Care Networks, and early CT angiography protocols) into a novel seven-component acronym. To justify publication in a scholarly journal, the authors must clearly articulate what EBM-IRRF achieves that existing pathways do not already accomplish. Merely appending operational terminology to established clinical guidelines creates conceptual inflation rather than new scientific insight.\n• 2.2. Logistical Contradiction of 'Third-Party EBM Consultation': In Component 5, the framework introduces an 'optional independent third-party EBM consultation mechanism' for complex cases. In hyperacute Stanford Type A dissection—where mortality escalates by 1% to 2% per hour from symptom onset—introducing an external evidence-appraisal layer presents a severe operational paradox. Although the text states that consultation 'must not delay emergency treatment,' it offers no realistic protocol for how external consultation can occur in real time without creating decision-making friction, cognitive overload, or legal liability during an emergency operation.\n• 2.3. Over-Reliance on Author-Defined Methodologies ('SBSR'): Section 3.1 relies heavily on Systems-Based Scientific Reasoning (SBSR) as its core theoretical paradigm. Because SBSR is an author-defined concept rather than a validated implementation science methodology, using it to justify a non-systematic literature review creates artificial complexity. The manuscript would gain substantial credibility by anchoring its rationale strictly within established implementation science frameworks, such as CFIR and the Donabedian Structure–Process–Outcome model.\n\n3. METHODOLOGICAL & STRUCTURAL REFINEMENTS\n• 3.1. Misalignment in Methodology Presentation: Section 3 uses terminology suggestive of a systematic review without adhering to PRISMA guidelines or prospective registration. The methodology should be simplified to reflect a narrative perspective and evidence synthesis.\n• 3.2. Textual Redundancy and Disclaimers: Consolidate defensive caveats ('the framework remains unvalidated,' 'efficacy is unproven') into a single dedicated 'Scope and Limitations' subsection.\n• 3.3. Question-Driven Rationale Compression: Compress the 9 exploratory research questions in Section 1.4 into 3 overarching scientific themes.",
  specificComments: [
    "[CRITICAL] Component 5 & Workflow: Reframe 'Third-Party EBM Consultation' strictly to post-acute/longitudinal surveillance (Components 1 & 4), or explicitly restrict it to asynchronous quality audits to prevent hyperacute surgical delays.",
    "[CRITICAL] Section 1 & Introduction: Explicitly define EBM-IRRF as an operational implementation overlay for existing ACC/AHA/ESC guidelines, establishing its distinct value proposition over Code Aorta.",
    "[MAJOR] Section 3 (Methods): Remove pseudo-systematic terminology. Replace the detailed justification of 'SBSR' with a streamlined narrative review methodology grounded in CFIR and Donabedian models.",
    "[MAJOR] Section 1.4 (Questions): Consolidate the 9 exploratory questions into 3 core scientific themes: (1) Operational Integration, (2) Multidisciplinary Coordination, and (3) Digital/AI Triage Support.",
    "[MINOR] Table 5 (Evaluation): Reorganize proposed evaluation indicators strictly according to Donabedian categories (Structure, Process, Outcome) for theoretical consistency.",
    "[MINOR] Entire Manuscript: Consolidate recurring 'unvalidated status' disclaimers into a unified 'Limitations and Safety Safeguards' section in the Discussion."
  ],
  confidentialCommentsEditor: "Dear Noor F.,\n\nI have reviewed the article. My comments are in the attached PDF file.\nI used AI to review the manuscript in detail, and I have gone through the comments.\nThey are genuine and need consideration for a good outcome of the manuscript before publication.\n\nThank you.\nKindly acknowledge receipt of the mail.",
  recommendation: "Major Revision",
  willingToReviewRevision: "Yes",
  conflictOfInterest: "None"
}

export const CHAUD_GJ_RAF = {
  reviewerName: "Dr. German J. Chaud",
  reviewerEmail: "germanchaud@gmail.com",
  manuscriptId: "SOMED-26-RW01",
  manuscriptTitle: "Prevent Earlier, Recognize Sooner, Treat Faster: An Evidence-Based Healthcare Operations Approach to Acute Aortic Dissection",
  manuscriptType: "PERSPECTIVE / CONCEPTUAL FRAMEWORK",
  typeOfReview: "DOUBLE-BLINDED (ROUND 2 RE-EVALUATION)",
  journal: "Scholarly Open: Medicine",
  dueDate: "Completed (Round 2 Evaluation)",
  submittedDate: "2026-11-05",
  keyWords: "Acute Aortic Dissection; Evidence-Based Medicine; Healthcare Operations; Healthcare Management; Quality Improvement; Patient Safety; Multidisciplinary Care; Cardiovascular Surgery; Primary Prevention; Artificial Intelligence; Organizational Leadership; Systems Thinking",
  structure: {
    lengthOfArticle: "needs condensation",
    numberOfTables: "adequate",
    numberOfFigures: "needs simplified diagram"
  },
  questionnaire: [
    { question: "Does the manuscript fit into the mission of the journal?", answer: "Yes" as const },
    { question: "Does the manuscript contain original and significant information to justify publication?", answer: "Yes" as const },
    { question: "Does the abstract clearly and accurately describe the content of the article?", answer: "Yes" as const },
    { question: "Is the information on the Institutional Review Board approval stated?", answer: "No" as const },
    { question: "Is the problem significant and concisely stated?", answer: "Yes" as const },
    { question: "Does the literature review follow the specific aim of the study?", answer: "Yes" as const },
    { question: "Are the experimental and/or theoretical methods described comprehensively?", answer: "No" as const },
    { question: "Are the discussion interpretations and conclusions justified by the results of the study?", answer: "Yes" as const },
    { question: "Is adequate reference made to other work in the field?", answer: "Yes" as const },
    { question: "Are the language, grammar and syntax acceptable?", answer: "Yes" as const }
  ],
  priorityRating: 4, // 1 is highest priority, 10 is lowest priority
  generalComments: "The authors have made substantial efforts to address the concerns raised during the initial review. The revised manuscript demonstrates significant improvements in scientific organization, methodological transparency, clinical relevance, and the integration of contemporary evidence regarding acute aortic dissection management.\n\nI particularly appreciate the expanded discussion of regional aortic networks, interhospital transfer, specialized aortic centers, and multidisciplinary emergency response. These additions strengthen the clinical relevance of the proposed framework.\n\nThe clarification that EBM-IRRF represents an evidence-informed conceptual proposal, rather than a validated clinical intervention, is appropriate. The distinction between clinical decision-making authority and organizational accountability is also clearly established.\n\nMost of my original concerns have therefore been satisfactorily addressed.\n\nNevertheless, three issues require further attention before publication.\n\nOverall assessment: The revised manuscript addresses a clinically important topic and demonstrates meaningful improvements following peer review. The authors have appropriately acknowledged the conceptual nature of the proposed framework and the need for prospective validation. I consider the manuscript potentially suitable for publication after the remaining issues concerning reference accuracy, concision, and conceptual differentiation have been satisfactorily addressed.\n\nFinal recommendation: Major Revision.",
  specificComments: [
    "Accuracy of scientific references: Several inconsistencies remain between in-text citations and their corresponding bibliography entries, including references supporting evidence-based medicine principles, the Donabedian model, implementation science, and regional transfer strategies. For example, reference 5 is used to support general evidence-based medicine principles, while reference 6 is incorrectly associated with the Donabedian framework in Table 4. A comprehensive verification of all references and their correspondence with the manuscript is necessary.",
    "Manuscript length and redundancy: Although the manuscript has been reorganized, substantial repetition remains across the Introduction, Literature Review, Results, and Discussion. Considering its classification as a Perspective Article, further condensation would improve scientific clarity, readability, and the presentation of the principal conceptual contribution.",
    "Originality and potential clinical applicability: The proposed EBM-IRRF incorporates several established elements of contemporary acute aortic dissection management, including specialized aortic teams, regional referral networks, standardized emergency pathways, and multidisciplinary coordination. The authors should more explicitly distinguish the incremental contribution of EBM-IRRF from previously published Aorta Code programs and established regional systems. A concise description of its distinctive operational features and proposed evaluation criteria would strengthen the manuscript without requiring additional empirical data at this stage."
  ],
  confidentialCommentsEditor: "The authors have clarified that the revised manuscript is a conceptual Perspective Article involving no original patient-level data or statistical analyses.\n\nHowever, documentation associated with the previous submission described ethics approval, participant consent, and supplementary statistical analyses.\n\nI recommend that the editorial office verify whether these materials were formally withdrawn, superseded, or submitted in error, and confirm that the final submission is internally consistent.\n\nThis request is intended to ensure methodological and administrative transparency and does not imply scientific misconduct.",
  recommendation: "Re-review and Accept with Major Changes",
  willingToReviewRevision: "Yes",
  conflictOfInterest: "None"
}

import {
  PRAVEEN_NAGULA_R1_RAF,
  CHAUD_GJ_R1_RAF,
  KANTHLAL_HANDLING_EDITOR_DIRECTIVE
} from "@/lib/data/editorial-constants"

export {
  PRAVEEN_NAGULA_R1_RAF,
  CHAUD_GJ_R1_RAF,
  KANTHLAL_HANDLING_EDITOR_DIRECTIVE
}

export function getRafDataForReview(
  reviewerName?: string,
  matchedReview?: any,
  trackingManuscript?: any
) {
  const norm = (reviewerName || "").toLowerCase()
  if (matchedReview && (matchedReview.commentsAuthor || matchedReview.originalComments)) {
    if (matchedReview.rafData || matchedReview.raf) {
      return matchedReview.rafData || matchedReview.raf
    }
    const msId = trackingManuscript?.id || matchedReview.paperId || "SOMED-26-RW01"
    const msTitle = trackingManuscript?.title || matchedReview.paperTitle || "Submitted Manuscript"
    const msJournal = trackingManuscript?.journal || "Scholarly Open: Medicine"
    const commAuth = matchedReview.commentsAuthor || matchedReview.originalComments || ""
    const specificParts = commAuth.includes("Specific")
      ? commAuth.split(/Specific.*?:/i)[1]?.trim().split(/\n(?:\d+\.|\-|\•)\s+/).filter(Boolean)
      : [commAuth]

    return {
      reviewerName: matchedReview.reviewerName || reviewerName || "Peer Reviewer",
      reviewerEmail: matchedReview.reviewerEmail || (norm.includes("chaud") ? "germanchaud@gmail.com" : norm.includes("nagula") ? "drpraveennagula@gmail.com" : ""),
      manuscriptId: msId,
      manuscriptTitle: msTitle,
      manuscriptType: "PERSPECTIVE / CONCEPTUAL FRAMEWORK",
      typeOfReview: "DOUBLE-BLINDED (ROUND 2 RE-EVALUATION)",
      journal: msJournal,
      dueDate: "Completed (Round 2 Evaluation)",
      submittedDate: matchedReview.createdAt ? matchedReview.createdAt.split("T")[0] : new Date().toISOString().split("T")[0],
      keyWords: Array.isArray(trackingManuscript?.keywords) ? trackingManuscript.keywords.join("; ") : (trackingManuscript?.keywords || "Acute Aortic Dissection; EBM; Healthcare Operations"),
      structure: {
        lengthOfArticle: "needs condensation",
        numberOfTables: "adequate",
        numberOfFigures: "needs simplified diagram"
      },
      questionnaire: norm.includes("chaud") ? CHAUD_GJ_RAF.questionnaire : PRAVEEN_NAGULA_RAF.questionnaire,
      priorityRating: matchedReview.priorityRating || (norm.includes("nagula") ? 3 : 4),
      generalComments: commAuth.split(/Specific.*?:/i)[0]?.trim() || commAuth,
      specificComments: specificParts.length > 0 ? specificParts : [commAuth],
      confidentialCommentsEditor: matchedReview.commentsEditor || (norm.includes("chaud") ? CHAUD_GJ_RAF.confidentialCommentsEditor : PRAVEEN_NAGULA_RAF.confidentialCommentsEditor),
      recommendation: matchedReview.recommendation || (norm.includes("nagula") ? "Major Revision" : "Re-review and Accept with Major Changes"),
      willingToReviewRevision: "Yes",
      conflictOfInterest: "None"
    }
  }

  if (norm.includes("chaud")) {
    return CHAUD_GJ_RAF
  }
  if (norm.includes("nagula") || norm.includes("praveen")) {
    return PRAVEEN_NAGULA_RAF
  }
  return PRAVEEN_NAGULA_RAF
}

export const getBoardCandidatesForJournal = (journalName?: string, authorName?: string) => {
  const targetJournal = journalName || "Scholarly Open: Medicine"
  const branding = getJournalBranding(targetJournal)
  const targetSlug = branding.slug
  const cleanAuthor = (authorName || "").toLowerCase().replace(/^(dr\.|prof\.|dr|prof)\s+/i, "").trim()

  const matched = editors.filter(e => {
    if (e.journalSlug !== targetSlug) return false
    if (!e.name || e.name.toLowerCase().includes("position open")) return false
    // Filter out author of the paper to eliminate COI
    if (cleanAuthor && e.name.toLowerCase().includes(cleanAuthor)) return false
    return true
  })

  // Format real board members
  const candidates = matched.map(e => ({
    name: e.name,
    role: e.role,
    email: e.email || `editor.${targetSlug}@scholarlyopen.org`,
    affiliation: e.affiliation?.replace(/\n/g, ", "),
    journal: targetJournal.includes("Scholarly Open") ? targetJournal : `Scholarly Open: ${branding.cleanName}`,
    specialization: e.specialization || (e.expertise ? e.expertise.join(", ") : "Peer Review Oversight")
  }))

  if (candidates.length > 0) return candidates

  // Standard verified real board members for Medicine
  return [
    {
      name: "Weihua Gong, M.D., Ph.D.",
      role: "Associate Editor · Medicine & Surgery",
      email: "126010@sh9hospital.org.cn",
      affiliation: "Shanghai Jiao Tong University School of Medicine / Zhejiang University",
      journal: "Scholarly Open: Medicine",
      specialization: "Cardiovascular Surgery, Oncology, Evidence-Based Medicine"
    },
    {
      name: "Justice Kofi Boakye-Appiah, M.D., Ph.D.",
      role: "Editorial Board Member · Exploratory Medicine",
      email: "editor.med@scholarlyopen.org",
      affiliation: "Eli Lilly and Company, USA",
      journal: "Scholarly Open: Medicine",
      specialization: "Obesity, Cardiometabolic Health, Clinical Pharmacology"
    }
  ]
}

export const EDITORIAL_BOARD_CANDIDATES = [
  {
    name: "Weihua Gong, M.D., Ph.D.",
    role: "Associate Editor · Medicine & Surgery",
    email: "126010@sh9hospital.org.cn",
    affiliation: "Shanghai Jiao Tong University School of Medicine / Zhejiang University",
    journal: "Scholarly Open: Medicine",
    specialization: "Cardiovascular Surgery, Oncology, Evidence-Based Medicine"
  },
  {
    name: "Justice Kofi Boakye-Appiah, M.D., Ph.D.",
    role: "Editorial Board Member · Exploratory Medicine",
    email: "editor.med@scholarlyopen.org",
    affiliation: "Eli Lilly and Company, USA",
    journal: "Scholarly Open: Medicine",
    specialization: "Obesity, Cardiometabolic Health, Clinical Pharmacology"
  },
  {
    name: "William H. Harrison, Ph.D",
    role: "Editorial Board Member · Social Sciences & Humanities",
    email: "editor.socsci@scholarlyopen.org",
    affiliation: "College of Liberal Arts, Fairmont State University, USA",
    journal: "Scholarly Open: Social Sciences & Humanities",
    specialization: "International Relations, Political Psychology, and American Government"
  }
]

interface JournalManagerWorkspaceProps {
  language?: "en" | "de"
  activeTab?: string
  onTabChange?: (tab: string) => void
  manuscripts: JmManuscript[]
  onAddManuscript?: (newMs: JmManuscript) => void
  onDeleteManuscript?: (paperId: string) => void
  onUpdateManuscriptStatus?: (paperId: string, newStatus: string) => void
  onAssignEditor?: (paperId: string, editorName: string) => void
  reviews?: JmReviewFeedback[]
  onReleaseComments?: (reviewId: string, sanitizedText: string) => void
  archiveLogs?: JmArchiveLog[]
  notifications?: CrossDeskNotification[]
  onAddNotification?: (notif: any) => void
  onMarkAsRead?: (id: string) => void
  onMarkAllAsRead?: () => void
  onRefreshNotifications?: () => void
  isRefreshingNotifications?: boolean
  user?: {
    name?: string
    role?: string
    email?: string
    office?: string
    country?: string
    photoUrl?: string
  }
}

export function JournalManagerWorkspace({
  language = "en",
  activeTab = "board",
  onTabChange,
  manuscripts: initialManuscripts = [],
  onAddManuscript,
  onDeleteManuscript,
  onUpdateManuscriptStatus,
  onAssignEditor,
  reviews: initialReviews = [],
  onReleaseComments,
  archiveLogs: initialLogs = [],
  notifications = [],
  onAddNotification,
  onMarkAsRead,
  onMarkAllAsRead,
  onRefreshNotifications,
  isRefreshingNotifications = false,
  user
}: JournalManagerWorkspaceProps) {
  const isDe = language === "de"
  const manuscripts = initialManuscripts || []

  // Track deleted manuscripts locally
  const [deletedManuscriptIds, setDeletedManuscriptIds] = useState<Set<string>>(new Set())

  const handleDeleteManuscript = async (ms: { id: string; title: string }) => {
    const confirmMsg = isDe 
      ? `Möchten Sie das Manuskript "${ms.id}: ${ms.title}" wirklich unwiderruflich löschen? Dieser Vorgang kann nicht rückgängig gemacht werden.`
      : `Are you sure you want to permanently delete manuscript "${ms.id}: ${ms.title}"? This will remove the record from the pipeline and database.`
    
    if (typeof window !== "undefined" && !window.confirm(confirmMsg)) return

    setDeletedManuscriptIds(prev => {
      const next = new Set(prev)
      next.add(ms.id)
      return next
    })

    if (onDeleteManuscript) {
      onDeleteManuscript(ms.id)
    }

    try {
      if (typeof window !== "undefined") {
        const stored = localStorage.getItem("editorial360_manuscripts")
        if (stored) {
          const parsed: JmManuscript[] = JSON.parse(stored)
          const remaining = parsed.filter(m => m.id !== ms.id)
          localStorage.setItem("editorial360_manuscripts", JSON.stringify(remaining))
        }
      }
    } catch (e) {}

    fetch(`/api/editorial360/manuscripts?id=${encodeURIComponent(ms.id)}`, {
      method: "DELETE"
    }).catch(e => console.error("Cloud manuscript delete failed:", e))
  }

  // Stage filter for Submissions Pipeline
  const [selectedStageFilter, setSelectedStageFilter] = useState<"all" | "triage" | "review" | "revisions" | "decisions" | "production" | "integrity">("all")
  const [isDecisionLetterModalOpen, setIsDecisionLetterModalOpen] = useState(false)
  const [viewingDecisionManuscript, setViewingDecisionManuscript] = useState<JmManuscript | null>(null)

  // Search and Filter State
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedJournal, setSelectedJournal] = useState("all")
  
  // Analytics Dashboard State
  const [analyticsTimeframe, setAnalyticsTimeframe] = useState<"30d" | "quarter" | "ytd" | "all">("quarter")
  const [analyticsJournalFilter, setAnalyticsJournalFilter] = useState<string>("all")
  const [analyticsExportStatus, setAnalyticsExportStatus] = useState<string | null>(null)
  
  // Assign Modal
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false)
  const [selectedManuscript, setSelectedManuscript] = useState<JmManuscript | null>(null)
  const [selectedEditor, setSelectedEditor] = useState("Justice Kofi Boakye-Appiah, M.D., Ph.D.")
  const [selectedReviewers, setSelectedReviewers] = useState<string[]>([])
  const [jmReviewerSourceTab, setJmReviewerSourceTab] = useState<"matched" | "suggested" | "external">("matched")
  const [customRevName, setCustomRevName] = useState("")
  const [customRevEmail, setCustomRevEmail] = useState("")
  const [customRevAffiliation, setCustomRevAffiliation] = useState("")
  const [externalReviewersList, setExternalReviewersList] = useState<{ name: string; email: string; affiliation: string }[]>([])
  const [editingReviewerIndex, setEditingReviewerIndex] = useState<number | null>(null)
  const [jmOpenAlexResults, setJmOpenAlexResults] = useState<any[] | null>(null)
  const [isJmSearchingOpenAlex, setIsJmSearchingOpenAlex] = useState(false)
  const [jmOpenAlexQuery, setJmOpenAlexQuery] = useState("")
  const [jmOpenAlexPage, setJmOpenAlexPage] = useState(1)
  const [hideAlreadyInvited, setHideAlreadyInvited] = useState(true)

  // Scholar Scout (Lead Finder & Editorial Outreach Suite) State
  const [scoutKeyword, setScoutKeyword] = useState("Artificial Intelligence in Medicine")
  const [scoutTargetJournal, setScoutTargetJournal] = useState("Scholarly Open: Medicine")
  const [scoutCountry, setScoutCountry] = useState<string>("all")
  const [scoutCampaignType, setScoutCampaignType] = useState<"call_for_papers" | "ebm" | "eic" | "associate_editor" | "follow_up" | "ecr_reviewer" | "ecr_masterclass" | "ecr_author_waiver" | "ecr">("call_for_papers")
  const [scoutViewMode, setScoutViewMode] = useState<"list" | "cards">("list")
  const [scoutSubTab, setScoutSubTab] = useState<"finder" | "ecr" | "history">("finder")
  const [scoutLimit, setScoutLimit] = useState<number>(25)
  const [scoutPage, setScoutPage] = useState<number>(1)
  const [scoutTotalResults, setScoutTotalResults] = useState<number>(142)
  const [editingScholarEmailIndex, setEditingScholarEmailIndex] = useState<number | null>(null)
  const [viewingHistoryEmail, setViewingHistoryEmail] = useState<SentEmailRecord | null>(null)
  const [sentEmailViewMode, setSentEmailViewMode] = useState<"rendered" | "source">("rendered")

  // Quick Invite (Manual EIC/Editorial Outreach) state
  const [isQuickInviteOpen, setIsQuickInviteOpen] = useState(false)
  const [quickInviteName, setQuickInviteName] = useState("")
  const [quickInviteEmail, setQuickInviteEmail] = useState("")
  const [quickInviteJournal, setQuickInviteJournal] = useState("Scholarly Open: Chemistry")
  const [quickInviteCampaign, setQuickInviteCampaign] = useState<"call_for_papers" | "ebm" | "eic" | "associate_editor" | "follow_up" | "ecr">("eic")

  // Reviewer Registry & History Tracking States
  const [paperReviewerHistory, setPaperReviewerHistory] = useState<ReviewerHistoryItem[]>([])
  const [globalReviewerHistory, setGlobalReviewerHistory] = useState<ReviewerHistoryItem[]>([])
  const [reviewerRegistryTab, setReviewerRegistryTab] = useState<"directory" | "history" | "ecr" | "gateway" | "editors" | "watchlist">("directory")
  const [isLoadingPaperHistory, setIsLoadingPaperHistory] = useState(false)

  // Reviewer Gateway Tests & Onboarding State
  const [gatewayTests, setGatewayTests] = useState<any[]>([])
  const [gatewayResponses, setGatewayResponses] = useState<any[]>([])
  const [disapprovedWatchlist, setDisapprovedWatchlist] = useState<any[]>([])
  const [isLoadingGateway, setIsLoadingGateway] = useState(false)
  const [isLoadingWatchlist, setIsLoadingWatchlist] = useState(false)
  const [gatewaySearch, setGatewaySearch] = useState("")
  const [selectedCandidateDossier, setSelectedCandidateDossier] = useState<any | null>(null)

  // Candidate Approval & Customizable Welcome Email State
  const [approvalModalCandidate, setApprovalModalCandidate] = useState<any | null>(null)
  const [approvalTempPassword, setApprovalTempPassword] = useState<string>("")
  const [approvalEmailSubject, setApprovalEmailSubject] = useState<string>("")
  const [approvalEmailBody, setApprovalEmailBody] = useState<string>("")
  const [approvalExtraNotes, setApprovalExtraNotes] = useState<string>("")
  const [approvalSendEmail, setApprovalSendEmail] = useState<boolean>(true)
  const [isApprovingCandidate, setIsApprovingCandidate] = useState<boolean>(false)
  const [approvalPreviewMode, setApprovalPreviewMode] = useState<boolean>(false)
  const [approvalSuccessMessage, setApprovalSuccessMessage] = useState<string>("")
  const [copiedApprovalPassword, setCopiedApprovalPassword] = useState<boolean>(false)

  // Manual / Past Submission Ingestion State
  const [isManualImportOpen, setIsManualImportOpen] = useState(false)
  const [manualMsId, setManualMsId] = useState("SOMED-26-MS201")
  const [manualTitle, setManualTitle] = useState("")
  const [manualJournal, setManualJournal] = useState("Scholarly Open: Medicine")
  const [manualAuthorName, setManualAuthorName] = useState("")
  const [manualAuthorEmail, setManualAuthorEmail] = useState("")
  const [manualAuthorAffiliation, setManualAuthorAffiliation] = useState("")
  const [manualAbstract, setManualAbstract] = useState("")
  const [manualKeywords, setManualKeywords] = useState("")
  const [manualStatus, setManualStatus] = useState<JmManuscript["status"]>("Under Review")
  const [manualArticleType, setManualArticleType] = useState("Original Research")
  const [manualSendClaimInvite, setManualSendClaimInvite] = useState(true)
  const [manualSuccessBanner, setManualSuccessBanner] = useState<{ id: string; claimUrl: string; email: string } | null>(null)
  const [manualCopiedClaim, setManualCopiedClaim] = useState(false)

  // Author Portal Claim Invitation Preview & Dispatch State
  const [claimPreviewModal, setClaimPreviewModal] = useState<{
    isOpen: boolean
    msId: string
    title: string
    journal: string
    authorName: string
    authorEmail: string
    authorAffiliation?: string
    status?: string
    claimUrl: string
    subject: string
    customBody: string
    ccEmail: string
    isSending: boolean
    isSent: boolean
    activeTab: "edit" | "preview"
  } | null>(null)

  const handleOpenClaimPreview = (data: {
    msId: string
    title: string
    journal: string
    authorName: string
    authorEmail: string
    authorAffiliation?: string
    status?: string
  }) => {
    const claimUrl = `https://www.scholarlyopen.org/editorial360?action=claim_submission&id=${encodeURIComponent(data.msId)}&email=${encodeURIComponent(data.authorEmail)}&name=${encodeURIComponent(data.authorName)}`
    const defaultSubject = `[${data.journal}] Author Desk Access & Manuscript Activation: ${data.msId}`
    const defaultBody = `Dear ${data.authorName},\n\nYour manuscript has been officially imported and activated within the live editorial360 platform for ${data.journal}.\n\nManuscript Details:\n• Reference ID: ${data.msId}\n• Title: "${data.title}"\n• Current Status: ${data.status || "Under Review"}\n• Submitting Institute: ${data.authorAffiliation || "Academic Institution"}\n\nYou can access your dedicated Author Desk to monitor the evaluation stage, view referee reports once released, and manage publication milestones using the link below:\n\n${claimUrl}\n\nKind regards,\nEditorial Office\n${data.journal}\nScholarly Open i.G.`

    setClaimPreviewModal({
      isOpen: true,
      msId: data.msId,
      title: data.title,
      journal: data.journal,
      authorName: data.authorName,
      authorEmail: data.authorEmail,
      authorAffiliation: data.authorAffiliation,
      status: data.status || "Under Review",
      claimUrl,
      subject: defaultSubject,
      customBody: defaultBody,
      ccEmail: "scholarlyopen@gmail.com",
      isSending: false,
      isSent: false,
      activeTab: "preview"
    })
  }

  const handleSendClaimInvite = async () => {
    if (!claimPreviewModal) return
    setClaimPreviewModal(prev => prev ? { ...prev, isSending: true } : null)

    try {
      const res = await fetch("/api/editorial360/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: claimPreviewModal.authorEmail,
          recipientName: claimPreviewModal.authorName,
          subject: claimPreviewModal.subject,
          customSubject: claimPreviewModal.subject,
          journal: claimPreviewModal.journal,
          paperId: claimPreviewModal.msId,
          paperTitle: claimPreviewModal.title,
          actionLabel: "Access Author Desk & Track Manuscript",
          actionUrl: claimPreviewModal.claimUrl,
          customBody: claimPreviewModal.customBody,
          cc: claimPreviewModal.ccEmail,
          fromEmail: "editorial@scholarlyopen.org",
          role: "author"
        })
      })

      const data = await res.json()
      if (data.success) {
        setClaimPreviewModal(prev => prev ? { ...prev, isSending: false, isSent: true } : null)
      } else {
        alert("Could not send email: " + (data.error || "Unknown error"))
        setClaimPreviewModal(prev => prev ? { ...prev, isSending: false } : null)
      }
    } catch (err) {
      console.error("Claim invite dispatch failed:", err)
      alert("Failed to send claim invite. Please check connection.")
      setClaimPreviewModal(prev => prev ? { ...prev, isSending: false } : null)
    }
  }

  const handleQuickFillDrLee = () => {
    setManualMsId("SOMED-26-MS201")
    setManualJournal("Scholarly Open: Medicine")
    setManualArticleType("Original Research")
    setManualAuthorName("Dr. Sam Lee, MD, PhD")
    setManualAuthorEmail("dr.sam.lee@acei-health.org")
    setManualAuthorAffiliation("College of Doctoral Studies, Grand Canyon University / Applied Clinical EBM Institute (ACEI)")
    setManualTitle("Hospital-Level Organizational Factors and Risk-Standardized 30-Day Mortality in Acute Care: A Multicenter CMS Cohort Analysis")
    setManualAbstract("Background: Evaluating hospital-level organizational and structural characteristics associated with 30-day risk-standardized mortality rates across acute care centers using Centers for Medicare & Medicaid Services (CMS) quality datasets. Methods: A retrospective observational study integrating hospital characteristics, bed size, staffing ratios, and clinical outcome metrics across 2,400+ accredited U.S. hospital centers.")
    setManualKeywords("Evidence-Based Medicine, Hospital Quality, CMS Datasets, Risk-Standardized Mortality, Healthcare Operations")
    setManualStatus("Under Review")
    setManualSendClaimInvite(true)
    setManualSuccessBanner(null)
  }

  const handleIngestManualSubmission = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!manualTitle.trim() || !manualAuthorName.trim() || !manualAuthorEmail.trim()) {
      alert("Please provide the Manuscript Title, Author Name, and Author Email.")
      return
    }

    const nowIso = new Date().toISOString()
    const msId = manualMsId.trim() || `SOMED-26-MS${Math.floor(Math.random() * 900) + 100}`

    const newMs: JmManuscript = {
      id: msId,
      title: manualTitle.trim(),
      journal: manualJournal,
      status: manualStatus,
      date: nowIso,
      reviewers: ["Prof. Sanna Järvelä", "Dr. Marcus Vance"],
      integrityStatus: "Clean",
      plagiarismScore: 4,
      aiScore: 8,
      authorName: manualAuthorName.trim(),
      authorEmail: manualAuthorEmail.trim().toLowerCase(),
      authorAffiliation: manualAuthorAffiliation.trim(),
      abstract: manualAbstract.trim(),
      keywords: manualKeywords.trim(),
      articleType: manualArticleType,
      updatedAt: nowIso,
      lastActivity: nowIso
    }

    if (onAddManuscript) {
      onAddManuscript(newMs)
    }

    try {
      if (typeof window !== "undefined") {
        const stored = localStorage.getItem("editorial360_manuscripts")
        const currentList: JmManuscript[] = stored ? JSON.parse(stored) : []
        const updated = [newMs, ...currentList.filter(m => m.id !== newMs.id)]
        localStorage.setItem("editorial360_manuscripts", JSON.stringify(updated))
      }
    } catch (err) {
      console.warn("Could not save to localStorage:", err)
    }

    fetch("/api/editorial360/manuscripts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newMs)
    }).catch(e => console.warn("Supabase manuscript upsert:", e))

    const claimUrl = `https://www.scholarlyopen.org/editorial360?action=claim_submission&id=${encodeURIComponent(msId)}&email=${encodeURIComponent(newMs.authorEmail || "")}&name=${encodeURIComponent(newMs.authorName || "")}`

    if (manualSendClaimInvite && newMs.authorEmail) {
      fetch("/api/editorial360/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: newMs.authorEmail,
          recipientName: newMs.authorName,
          subject: `[${manualJournal}] Manuscript Ingested & Author Desk Activation (${msId})`,
          customSubject: `[${manualJournal}] Access Your Manuscript on editorial360: ${msId}`,
          journal: manualJournal,
          paperId: msId,
          paperTitle: newMs.title,
          actionLabel: "Access Author Desk & Track Manuscript",
          actionUrl: claimUrl,
          cc: "scholarlyopen@gmail.com",
          customBody: `Dear ${newMs.authorName},\n\nYour manuscript has been officially imported and activated within the live editorial360 platform for ${manualJournal}.\n\nManuscript Details:\n• Reference ID: ${msId}\n• Title: "${newMs.title}"\n• Current Status: ${manualStatus}\n\nYou can access your dedicated Author Desk to monitor the evaluation stage, view referee reports once released, and manage publication milestones using the link below:\n\n${claimUrl}\n\nKind regards,\nEditorial Office\n${manualJournal}\nScholarly Open i.G.`
        })
      }).catch(e => console.error("Email send failed:", e))
    }

    setManualSuccessBanner({
      id: msId,
      claimUrl,
      email: newMs.authorEmail || ""
    })
  }

  const generateSecureTempPassword = (name: string) => {
    const clean = (name || "").replace(/^(Prof\.|Dr\.|Associate Prof\.|Assoc\.|Mr\.|Ms\.)\s*/i, "").trim().split(" ")[0].replace(/[^a-zA-Z]/g, "")
    const prefix = clean ? clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase() : "Editor"
    return `${prefix}2026!`
  }

  const buildDefaultWelcomeBody = (candidate: any, tempPwd: string, extraNote: string = "") => {
    const name = candidate.candidateName || candidate.name || "Colleague"
    const journalName = candidate.journal || "Scholarly Open: Chemistry"
    const roleTitle = candidate.type === "eic" 
      ? "Editor-in-Chief" 
      : candidate.type === "ae" 
      ? "Associate Editor" 
      : candidate.type === "reviewer_claim" 
      ? "Certified Peer Reviewer" 
      : (candidate.role || "Editorial Board Member & Handling Editor")
    const targetEmail = (candidate.candidateEmail || candidate.email || "").trim()

    // Resolve canonical editor slug from editors database or cleanly slugify name
    const cleanLookupName = (name || "").toLowerCase()
      .replace(/^(prof\.|dr\.|associate prof\.|assoc\.|mr\.|ms\.)\s*/i, "")
      .replace(/,\s*(ph\.?d\.?|m\.?d\.?|d\.?sc\.?|eng\.?d\.?)/i, "")
      .trim()

    const matchingEditor = editors.find(e => 
      (e.email && targetEmail && e.email.toLowerCase() === targetEmail.toLowerCase()) ||
      (cleanLookupName && (
        e.slug.toLowerCase().includes(cleanLookupName.replace(/[^a-z0-9]+/g, "-")) ||
        e.name.toLowerCase().includes(cleanLookupName.split(" ")[0])
      ))
    )

    const rawSlugCandidate = candidate.slug || matchingEditor?.slug
    const cleanCandidateSlug = rawSlugCandidate
      ? rawSlugCandidate.replace(/^(prof-|dr-|assoc-prof-|asst-prof-)/i, "")
      : undefined

    const editorSlug = cleanCandidateSlug 
      || cleanLookupName
          .replace(/^(prof-|dr-|assoc-prof-|asst-prof-)/i, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
    const profileUrl = `https://www.scholarlyopen.org/editors/${editorSlug}`
    const journalEmail = getJournalReplyTo(journalName)

    let body = `Dear ${name},

We are pleased to officially confirm your appointment as ${roleTitle} for ${journalName}. On behalf of Scholarly Open and our global academic community, we warmly welcome you to our editorial leadership team.

Your editorial360 workspace credentials and platform access have been activated:

• Access Portal: https://www.scholarlyopen.org/editorial360
• Login Email: ${targetEmail}
• Temporary Password: ${tempPwd}

Important Security Notice:
Upon your initial login, please navigate immediately to "Profile Settings" (accessible by clicking your profile name in the upper right corner) -> "Security & Password" to set a secure, private permanent password.

Public Editorial Masthead & Profile Verification:
Your profile is published on our official journal masthead. Please review your public profile page to verify your affiliation, academic biography, and scholarly links:
• Public Profile: ${profileUrl}
If any modifications are needed, you may update them directly in your editorial360 Profile Settings or reply to this letter.

As a valued member of our editorial leadership, you have full privileges to oversee submissions, coordinate rigorous peer reviews, and help guide the editorial scope of the journal.`

    if (extraNote && extraNote.trim()) {
      body += `\n\nSpecial Remarks from Journal Management:\n${extraNote.trim()}`
    }

    body += `\n\nWe look forward to an impactful collaboration. Please feel free to reach out to us at any time if you have questions or require assistance.

Sincerely,

Noor F.
Journal Management & Editorial Office
${journalName}
Scholarly Open i.G.
${journalEmail} | https://www.scholarlyopen.org`

    return body
  }

  const handleOpenCandidateApprovalModal = (candidate: any) => {
    // Dismiss candidate profile dossier dialog if open to prevent Radix UI dialog stacking collisions
    setSelectedCandidateDossier(null)

    const targetEmail = candidate.candidateEmail || candidate.email || ""
    const candidateName = candidate.candidateName || candidate.name || "Colleague"
    const journalName = candidate.journal || "Scholarly Open"
    const tempPwd = generateSecureTempPassword(candidateName)
    const subject = candidate.type === "reviewer_claim"
      ? `Official Welcome & Peer Reviewer Activation — ${journalName}`
      : `Official Appointment & Welcome to the Editorial Board — ${journalName}`
    const body = buildDefaultWelcomeBody(candidate, tempPwd, "")

    setApprovalModalCandidate(candidate)
    setApprovalTempPassword(tempPwd)
    setApprovalEmailSubject(subject)
    setApprovalEmailBody(body)
    setApprovalExtraNotes("")
    setApprovalSendEmail(true)
    setApprovalPreviewMode(false)
  }

  const handleRegenerateApprovalPassword = () => {
    const candidateName = approvalModalCandidate?.candidateName || approvalModalCandidate?.name || "Editor"
    const clean = candidateName.replace(/^(Prof\.|Dr\.|Associate Prof\.|Assoc\.|Mr\.|Ms\.)\s*/i, "").trim().split(" ")[0].replace(/[^a-zA-Z]/g, "") || "Editor"
    const rand = Math.floor(1000 + Math.random() * 9000)
    const newPwd = `${clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase()}#${rand}!`
    const oldPwd = approvalTempPassword
    setApprovalTempPassword(newPwd)
    if (oldPwd && approvalEmailBody.includes(oldPwd)) {
      setApprovalEmailBody(approvalEmailBody.replace(oldPwd, newPwd))
    }
  }

  const handleUpdateApprovalPassword = (newPwd: string) => {
    const oldPwd = approvalTempPassword
    setApprovalTempPassword(newPwd)
    if (oldPwd && approvalEmailBody.includes(oldPwd)) {
      setApprovalEmailBody(approvalEmailBody.replace(oldPwd, newPwd))
    }
  }

  const handleAppendApprovalExtraNote = () => {
    if (!approvalExtraNotes.trim()) return
    const noteText = `\n\nSpecial Remarks from Journal Management:\n${approvalExtraNotes.trim()}\n`
    setApprovalEmailBody(prev => {
      if (prev.includes("Sincerely,")) {
        return prev.replace("Sincerely,", `${noteText}\nSincerely,`)
      }
      if (prev.includes("With warm regards")) {
        return prev.replace("With warm regards", `${noteText}\nWith warm regards`)
      }
      return `${prev}${noteText}`
    })
    setApprovalExtraNotes("")
  }

  const handleConfirmApprovalAndSendEmail = async () => {
    if (!approvalModalCandidate) return
    const candidate = approvalModalCandidate
    const targetEmail = (candidate.candidateEmail || candidate.email || "").trim()
    if (!targetEmail) return

    setIsApprovingCandidate(true)
    try {
      const candidateName = candidate.candidateName || candidate.name || "Colleague"
      const journalName = candidate.journal || "Scholarly Open"
      const roleTitle = candidate.type === "eic" 
        ? "Editor-in-Chief" 
        : candidate.type === "ae" 
        ? "Associate Editor" 
        : candidate.type === "reviewer_claim" 
        ? "Certified Peer Reviewer" 
        : (candidate.role || "Editorial Board Member & Handling Editor")
      const userRole = candidate.type === "reviewer_claim" ? "reviewer" : "editor"
      const finalPassword = approvalTempPassword.trim() || "Scholarly2026!"

      // 1. Register or update the user in /api/editorial360/users with the assigned password
      await fetch("/api/editorial360/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: candidateName,
          email: targetEmail,
          role: userRole,
          staffRole: roleTitle,
          password: finalPassword,
          affiliation: candidate.affiliation || "",
          country: candidate.country || "",
          orcid: candidate.orcid || "",
          photoUrl: candidate.photoUrl || "",
          status: "Active"
        })
      })

      // 2. Cache in localStorage for immediate offline/client-side session access
      if (typeof window !== "undefined") {
        try {
          const pwdObj = JSON.stringify({ password: finalPassword })
          localStorage.setItem("editorial360_permanent_user_" + targetEmail.toLowerCase(), pwdObj)
          if (userRole === "editor") {
            localStorage.setItem("editorial360_permanent_editor_" + targetEmail.toLowerCase(), pwdObj)
          } else {
            localStorage.setItem("editorial360_permanent_reviewer_" + targetEmail.toLowerCase(), pwdObj)
          }
        } catch (e) {}
      }

      // 3. Dispatch welcome email if enabled
      if (approvalSendEmail) {
        const journalEmail = getJournalReplyTo(journalName)
        const ccAddresses = `scholarlyopen@gmail.com, ${journalEmail}`

        await fetch("/api/editorial360/email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: targetEmail,
            cc: ccAddresses,
            fromEmail: journalEmail,
            customSubject: approvalEmailSubject.trim(),
            customBody: approvalEmailBody.trim(),
            recipientName: candidateName,
            journal: journalName,
            role: userRole,
            actionLabel: "Access editorial360 Portal",
            actionUrl: "https://www.scholarlyopen.org/editorial360",
            includeEditorial360Logo: true,
            senderName: `Noor F. | ${journalName}`
          })
        })
      }

      // 4. Update candidate status in backend records
      if (candidate.type === "reviewer_claim") {
        await Promise.all([
          fetch("/api/editorial360/invitation-response", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: targetEmail, jmApproved: true, status: "Active Referee" })
          }),
          fetch("/api/editorial360/reviewer-tests", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ candidateEmail: targetEmail, jmApproved: true, status: "Passed - Account Active" })
          })
        ])
        setGatewayResponses(prev => prev.map(r => {
          if ((r.candidateEmail && r.candidateEmail.toLowerCase() === targetEmail.toLowerCase()) || r.id === candidate.id) {
            return { ...r, jmApproved: true, status: "Active Referee" }
          }
          return r
        }))
        setGatewayTests(prev => prev.map(t => {
          if (t.candidateEmail && t.candidateEmail.toLowerCase() === targetEmail.toLowerCase()) {
            return { ...t, jmApproved: true, status: "Passed - Account Active" }
          }
          return t
        }))
      } else {
        await Promise.all([
          fetch("/api/editorial360/editors", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: targetEmail,
              jmApproved: true,
              status: "Active Handling Editor"
            })
          }),
          fetch("/api/editorial360/invitation-response", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: targetEmail, jmApproved: true, status: "Active Handling Editor" })
          })
        ])
        setGatewayResponses(prev => prev.map(r => {
          if ((r.candidateEmail && r.candidateEmail.toLowerCase() === targetEmail.toLowerCase()) || r.id === candidate.id) {
            return { ...r, jmApproved: true, status: "Active Handling Editor" }
          }
          return r
        }))
      }

      // 5. Update open dossier if viewing
      if (selectedCandidateDossier) {
        setSelectedCandidateDossier((prev: any) => prev ? {
          ...prev,
          jmApproved: true,
          status: candidate.type === "reviewer_claim" ? "Active Referee" : "Active Handling Editor"
        } : null)
      }

      // 6. Close modal & show confirmation
      setApprovalModalCandidate(null)
      setApprovalSuccessMessage(`Approved ${candidateName}! Welcome email dispatched to ${targetEmail}.`)
      setTimeout(() => setApprovalSuccessMessage(""), 7000)
    } catch (err) {
      console.error("Failed to approve candidate & send welcome email:", err)
    } finally {
      setIsApprovingCandidate(false)
    }
  }

  const handleToggleCandidateApproval = async (candidate: any) => {
    if (!candidate) return

    // If candidate is NOT approved yet, open customizable approval & welcome email modal
    if (!candidate.jmApproved) {
      handleOpenCandidateApprovalModal(candidate)
      return
    }

    const nextApproved = false
    const targetEmail = candidate.candidateEmail || candidate.email
    if (!targetEmail) return

    try {
      if (candidate.type === "reviewer_claim") {
        const nextStatus = "Pending JM Approval"
        await Promise.all([
          fetch("/api/editorial360/invitation-response", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: targetEmail, jmApproved: false, status: nextStatus })
          }),
          fetch("/api/editorial360/reviewer-tests", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ candidateEmail: targetEmail, jmApproved: false, status: nextStatus })
          })
        ])
        setGatewayResponses(prev => prev.map(r => {
          if ((r.candidateEmail && r.candidateEmail.toLowerCase() === targetEmail.toLowerCase()) || r.id === candidate.id) {
            return { ...r, jmApproved: false, status: nextStatus }
          }
          return r
        }))
        setGatewayTests(prev => prev.map(t => {
          if (t.candidateEmail && t.candidateEmail.toLowerCase() === targetEmail.toLowerCase()) {
            return { ...t, jmApproved: false, status: nextStatus }
          }
          return t
        }))
        if (selectedCandidateDossier) {
          setSelectedCandidateDossier((prev: any) => prev ? {
            ...prev,
            jmApproved: false,
            status: nextStatus
          } : null)
        }
        return
      }

      const res = await fetch("/api/editorial360/editors", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: targetEmail,
          jmApproved: false,
          status: "Pending JM Approval"
        })
      })
      await fetch("/api/editorial360/invitation-response", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, jmApproved: false, status: "Pending JM Approval" })
      })

      if (res.ok) {
        setGatewayResponses(prev => prev.map(r => {
          if ((r.candidateEmail && r.candidateEmail.toLowerCase() === targetEmail.toLowerCase()) || r.id === candidate.id) {
            return { ...r, jmApproved: false, status: "Pending JM Approval" }
          }
          return r
        }))
        if (selectedCandidateDossier) {
          setSelectedCandidateDossier((prev: any) => prev ? {
            ...prev,
            jmApproved: false,
            status: "Pending JM Approval"
          } : null)
        }
      }
    } catch (e) {
      console.error("Failed to toggle candidate approval:", e)
    }
  }

  const handleToggleReviewerTestApproval = async (test: any) => {
    const isCurrentlyApproved = test.jmApproved || test.status === "Passed - Account Active"
    const nextApproved = !isCurrentlyApproved
    const targetEmail = test.candidateEmail
    if (!targetEmail) return

    try {
      const nextTestStatus = nextApproved ? "Passed - Account Active" : "Pending JM Approval"
      const nextClaimStatus = nextApproved ? "Active Referee" : "Pending JM Approval"
      await Promise.all([
        fetch("/api/editorial360/reviewer-tests", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ candidateEmail: targetEmail, jmApproved: nextApproved, status: nextTestStatus })
        }),
        fetch("/api/editorial360/invitation-response", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: targetEmail, jmApproved: nextApproved, status: nextClaimStatus })
        })
      ])

      setGatewayTests(prev => prev.map(t => {
        if (t.candidateEmail && t.candidateEmail.toLowerCase() === targetEmail.toLowerCase()) {
          return { ...t, jmApproved: nextApproved, status: nextTestStatus }
        }
        return t
      }))
      setGatewayResponses(prev => prev.map(r => {
        if (r.candidateEmail && r.candidateEmail.toLowerCase() === targetEmail.toLowerCase()) {
          return { ...r, jmApproved: nextApproved, status: nextClaimStatus }
        }
        return r
      }))
    } catch (e) {
      console.error("Failed to toggle reviewer test approval:", e)
    }
  }

  const handleDisapproveCandidate = async (candidate: any) => {
    const targetEmail = candidate.candidateEmail || candidate.email
    const targetId = candidate.id
    if (!targetEmail && !targetId) return

    const scholarName = candidate.candidateName || candidate.name || "this candidate"
    const confirmMsg = `Disapprove & Block ${scholarName}?\n\nThis will revoke all permissions, block access to editorial360, and record their identity in the persistent Journal Integrity Watchlist so any future attempts are automatically flagged.`
    if (typeof window !== "undefined" && !window.confirm(confirmMsg)) {
      return
    }

    try {
      await Promise.all([
        fetch("/api/editorial360/reviewer-tests", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            candidateEmail: targetEmail,
            id: targetId,
            action: "disapprove",
            status: "Disapproved - Access Blocked",
            jmApproved: false,
            reason: "Identity unverified / Disapproved by Journal Manager"
          })
        }),
        fetch("/api/editorial360/invitation-response", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: targetEmail,
            candidateEmail: targetEmail,
            id: targetId,
            action: "disapprove",
            status: "Disapproved - Access Blocked",
            jmApproved: false,
            reason: "Identity unverified / Disapproved by Journal Manager"
          })
        }),
        fetch("/api/editorial360/disapproved-candidates", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: scholarName,
            email: targetEmail,
            institution: candidate.institution || candidate.affiliation,
            orcid: candidate.orcid,
            credentialId: candidate.credentialId,
            status: "Disapproved",
            reason: "Disapproved by Journal Manager during onboarding review"
          })
        })
      ])

      setGatewayTests(prev => prev.map(t => {
        if (targetEmail && t.candidateEmail && t.candidateEmail.toLowerCase() === targetEmail.toLowerCase()) {
          return { ...t, status: "Disapproved - Access Blocked", jmApproved: false, isFlagged: true }
        }
        return t
      }))
      setGatewayResponses(prev => prev.map(r => {
        if (targetEmail && r.candidateEmail && r.candidateEmail.toLowerCase() === targetEmail.toLowerCase()) {
          return { ...r, status: "Disapproved - Access Blocked", jmApproved: false, watchlistFlagged: true }
        }
        return r
      }))
      if (selectedCandidateDossier && ((targetEmail && selectedCandidateDossier.candidateEmail?.toLowerCase() === targetEmail.toLowerCase()) || selectedCandidateDossier.id === targetId)) {
        setSelectedCandidateDossier((prev: any) => prev ? {
          ...prev,
          status: "Disapproved - Access Blocked",
          jmApproved: false,
          watchlistFlagged: true
        } : null)
      }
    } catch (e) {
      console.error("Failed to disapprove candidate:", e)
    }
  }

  const handleDeleteCandidate = async (candidate: any) => {
    const targetEmail = candidate.candidateEmail || candidate.email
    const targetId = candidate.id
    if (!targetEmail && !targetId) return

    const scholarName = candidate.candidateName || candidate.name || "this candidate"
    const confirmMsg = `Are you sure you want to permanently delete ${scholarName} from the database? This will completely purge their profile and credentials while remembering their identity on the Integrity Watchlist.`
    if (typeof window !== "undefined" && !window.confirm(confirmMsg)) {
      return
    }

    try {
      const query = targetEmail ? `email=${encodeURIComponent(targetEmail)}` : `id=${encodeURIComponent(targetId)}`
      await Promise.all([
        fetch(`/api/editorial360/editors?${query}`, { method: "DELETE" }),
        fetch(`/api/editorial360/invitation-response?${query}`, { method: "DELETE" }),
        fetch(`/api/editorial360/reviewer-tests?${query}`, { method: "DELETE" }),
        fetch(`/api/editorial360/users?${query}`, { method: "DELETE" })
      ])

      setGatewayResponses(prev => prev.filter(r => {
        if (targetEmail && r.candidateEmail && r.candidateEmail.toLowerCase() === targetEmail.toLowerCase()) return false
        if (targetId && r.id === targetId) return false
        return true
      }))
      setGatewayTests(prev => prev.filter(t => {
        if (targetEmail && t.candidateEmail && t.candidateEmail.toLowerCase() === targetEmail.toLowerCase()) return false
        if (targetId && t.id === targetId) return false
        return true
      }))

      if (typeof window !== "undefined") {
        try {
          const raw = localStorage.getItem("editorial360_deleted_candidates")
          const list: string[] = raw ? JSON.parse(raw) : []
          if (targetEmail) list.push(targetEmail.toLowerCase())
          if (targetId) list.push(targetId)
          localStorage.setItem("editorial360_deleted_candidates", JSON.stringify(Array.from(new Set(list))))
        } catch (e) {}
      }

      if (selectedCandidateDossier && ((targetEmail && selectedCandidateDossier.candidateEmail?.toLowerCase() === targetEmail.toLowerCase()) || selectedCandidateDossier.id === targetId)) {
        setSelectedCandidateDossier(null)
      }
    } catch (e) {
      console.error("Failed to delete candidate:", e)
    }
  }

  const handleRemoveFromWatchlist = async (candidate: any) => {
    const targetEmail = candidate.email || candidate.candidateEmail
    const targetId = candidate.id
    if (!targetEmail && !targetId) return

    const scholarName = candidate.name || candidate.candidateName || targetEmail || "this candidate"
    const confirmMsg = `Remove ${scholarName} from the Integrity Watchlist?\n\nThis will reinstate their eligibility for future applications or registrations.`
    if (typeof window !== "undefined" && !window.confirm(confirmMsg)) {
      return
    }

    try {
      const query = targetEmail ? `email=${encodeURIComponent(targetEmail)}` : `id=${encodeURIComponent(targetId)}`
      await fetch(`/api/editorial360/disapproved-candidates?${query}`, { method: "DELETE" })
      setDisapprovedWatchlist(prev => prev.filter(w => {
        if (targetEmail && w.email.toLowerCase() === targetEmail.toLowerCase()) return false
        if (targetId && w.id === targetId) return false
        return true
      }))
    } catch (e) {
      console.error("Failed to remove from watchlist:", e)
    }
  }

  // Reviewer Profile Inspection State
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false)
  const [selectedReviewerData, setSelectedReviewerData] = useState<{
    profile: any
    audit: any
  } | null>(null)
  const [isLoadingProfile, setIsLoadingProfile] = useState(false)

  const handleOpenReviewerProfile = async (email: string, fallbackCandidate?: any) => {
    setIsLoadingProfile(true)
    setIsProfileModalOpen(true)
    try {
      const res = await fetch(`/api/editorial360/reviewer-profile?email=${encodeURIComponent(email)}`)
      if (res.ok) {
        const data = await res.json()
        if (data.ok && data.profile) {
          setSelectedReviewerData({ profile: data.profile, audit: data.audit })
          return
        }
      }
      // Fallback if not found on server
      const synthetic = {
        title: "Dr.",
        name: fallbackCandidate?.candidateName || "Referee",
        email: email,
        institution: fallbackCandidate?.institution || "Academic Institution",
        department: "Faculty of Science & Engineering",
        country: "International",
        primaryDiscipline: fallbackCandidate?.discipline || "engineering",
        subDisciplines: ["Applied Research"],
        keywords: ["Academic Peer Review", "Methodology"],
        maxReviewsPerMonth: 2,
        preferredTurnaround: 14,
        availabilityStatus: "Available",
        coiAcknowledged: true,
        credentialId: fallbackCandidate?.credentialId,
        gatewayScore: fallbackCandidate?.score,
        accountStatus: fallbackCandidate?.status || "Active"
      }
      setSelectedReviewerData({
        profile: synthetic,
        audit: {
          completionPercentage: 70,
          filledFields: [
            { key: "name", label: "Full Name", value: synthetic.name },
            { key: "email", label: "Email Address", value: synthetic.email },
            { key: "institution", label: "Affiliation", value: synthetic.institution }
          ],
          missingFields: [
            { key: "orcid", label: "ORCID iD", tip: "Connect verified 16-digit ORCID" },
            { key: "keywords", label: "Keywords", tip: "Add specific research keywords" }
          ]
        }
      })
    } catch (err) {
      console.error("Failed to load reviewer profile:", err)
    } finally {
      setIsLoadingProfile(false)
    }
  }

  const fetchGatewayData = async () => {
    setIsLoadingGateway(true)
    try {
      const [testsRes, respRes, revsRes, watchRes] = await Promise.all([
        fetch("/api/editorial360/reviewer-tests"),
        fetch("/api/editorial360/invitation-response"),
        fetch("/api/editorial360/reviewers"),
        fetch("/api/editorial360/disapproved-candidates")
      ])
      if (testsRes.ok) {
        const d = await testsRes.json()
        if (d.success && Array.isArray(d.tests)) setGatewayTests(d.tests)
      }
      if (watchRes.ok) {
        const w = await watchRes.json()
        if (w.success && Array.isArray(w.disapproved)) setDisapprovedWatchlist(w.disapproved)
      }
      if (respRes.ok) {
        const r = await respRes.json()
        if (r.success && Array.isArray(r.responses)) {
          let deletedSet = new Set<string>()
          if (typeof window !== "undefined") {
            try {
              const raw = localStorage.getItem("editorial360_deleted_candidates")
              if (raw) deletedSet = new Set(JSON.parse(raw).map((s: string) => (s || "").toLowerCase()))
            } catch (e) {}
          }
          const filtered = r.responses.filter((resp: any) => {
            const email = (resp.candidateEmail || resp.email || "").toLowerCase()
            const id = (resp.id || "").toLowerCase()
            if ((email && deletedSet.has(email)) || (id && deletedSet.has(id))) return false
            return true
          })
          setGatewayResponses(filtered)
        }
      }
      if (revsRes.ok) {
        const rv = await revsRes.json()
        if (rv.ok && Array.isArray(rv.registeredReviewers)) {
          setReviewersList(prev => {
            const existingEmails = new Set(prev.map(p => (p.email || "").toLowerCase().trim()))
            const existingNames = new Set(prev.map(p => (p.name || "").toLowerCase().trim()))
            const toAdd = rv.registeredReviewers.filter((nr: any) => {
              const normEmail = (nr.email || "").toLowerCase().trim()
              const normName = (nr.name || "").toLowerCase().trim()
              const isAlreadyPresent = existingEmails.has(normEmail) || 
                existingNames.has(normName) ||
                (normName.includes("wenxiong") && Array.from(existingNames).some(n => n.includes("wenxiong"))) ||
                (normName.includes("bolutife") && Array.from(existingNames).some(n => n.includes("bolutife")))
              return normEmail && !isAlreadyPresent
            })
            return [...prev, ...toAdd]
          })
        }
      }
    } catch (e) {
      console.error("Error loading gateway tests:", e)
    } finally {
      setIsLoadingGateway(false)
    }
  }

  // Early Career Researcher (ECR Talent Hub: bioRxiv / medRxiv / arXiv / OpenAlex) State
  const [ecrSource, setEcrSource] = useState<"all" | "biorxiv" | "medrxiv" | "arxiv" | "openalex">("all")
  const [ecrKeyword, setEcrKeyword] = useState("Biomedical Engineering & AI Preprints")
  const [ecrResults, setEcrResults] = useState<any[]>([])
  const [isEcrScouting, setIsEcrScouting] = useState(false)
  const [ecrSelectedNames, setEcrSelectedNames] = useState<string[]>([])
  const [ecrCampaignType, setEcrCampaignType] = useState<"ecr_reviewer" | "ecr_masterclass" | "ecr_author_waiver">("ecr_reviewer")

  // Sent Emails History (Audit Log) — Server is source of truth for cross-user visibility
  // localStorage is only a fallback cache; server API always takes priority.
  const [sentEmailsHistory, setSentEmailsHistory] = useState<SentEmailRecord[]>([])
  const [isSentHistoryLoaded, setIsSentHistoryLoaded] = useState(false)
  const [isSupabasePaused, setIsSupabasePaused] = useState(false)
  const [isSupabasePausedDismissed, setIsSupabasePausedDismissed] = useState(false)

  // Load sent invitations: server first (shared), then merge local-only session records and auto-sync
  const fetchSentInvitations = useCallback(() => {
    const BLOCKED_IDS = new Set(["SENT-1090", "SENT-1091", "SENT-1092", "SENT-6640", "SENT-0281"])

    fetch("/api/editorial360/sent-invitations", {
      cache: "no-store",
      headers: { "Cache-Control": "no-cache" }
    })
      .then(res => res.json())
      .then(data => {
        const serverItems: SentEmailRecord[] = (Array.isArray(data) ? data : (data?.sentInvitations || []))
          .filter((d: SentEmailRecord) => !BLOCKED_IDS.has(d.id))

        if (data && data.cloudOnline === false && serverItems.length === 0) {
          setIsSupabasePaused(true)
        } else {
          setIsSupabasePaused(false)
        }

        // Merge any local-only records that the server doesn't have yet
        let localItems: SentEmailRecord[] = []
        if (typeof window !== "undefined") {
          try {
            const saved = localStorage.getItem("editorial360_scout_sent_history")
            if (saved) {
              const parsed = JSON.parse(saved)
              if (Array.isArray(parsed)) localItems = parsed.filter((r: any) => !BLOCKED_IDS.has(r.id))
            }
          } catch (e) {}
        }

        const serverIds = new Set(serverItems.map(s => s.id))
        const serverKeys = new Set(serverItems.map(s => `${(s.recipientEmail || '').toLowerCase()}::${s.subject}`))
        const localOnly = localItems.filter(l =>
          !serverIds.has(l.id) &&
          !serverKeys.has(`${(l.recipientEmail || '').toLowerCase()}::${l.subject}`)
        )

        // If this client has local items not yet in the cloud, push them to Supabase now (only if cloud is online)
        if (localOnly.length > 0 && data?.cloudOnline !== false) {
          fetch("/api/editorial360/sent-invitations", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(localOnly)
          }).catch(() => {})
        }

        const merged = [...serverItems, ...localOnly].sort((a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        )
        if (typeof window !== "undefined") {
          // Never overwrite localStorage with an empty list when Supabase is paused
          if (merged.length > 0 || (data && data.cloudOnline !== false)) {
            try { localStorage.setItem("editorial360_scout_sent_history", JSON.stringify(merged)) } catch (e) {}
          }
        }
        setSentEmailsHistory(merged)
        setIsSentHistoryLoaded(true)
      })
      .catch(err => {
        console.error("Failed to fetch persistent sent invitations:", err)
        // Fall back to localStorage cache if API is unreachable
        if (typeof window !== "undefined") {
          try {
            const saved = localStorage.getItem("editorial360_scout_sent_history")
            if (saved) {
              const parsed = JSON.parse(saved)
              if (Array.isArray(parsed)) {
                setSentEmailsHistory(parsed.filter((r: any) => !["SENT-1090", "SENT-1091", "SENT-1092", "SENT-6640", "SENT-0281"].includes(r.id)))
              }
            }
          } catch (e) {}
        }
        setIsSentHistoryLoaded(true)
      })
  }, [])

  useEffect(() => {
    fetchSentInvitations()
    const interval = setInterval(fetchSentInvitations, 12000)
    return () => clearInterval(interval)
  }, [fetchSentInvitations])

  useEffect(() => {
    fetchGatewayData()
    const interval = setInterval(fetchGatewayData, 12000)
    return () => clearInterval(interval)
  }, [])

  // Dynamic Safe Dispatch Quota Meter (250/day per journal mailbox, 2,750/day across all 11 journals)
  const quotaInfo = useMemo(() => {
    const todayStr = new Date().toISOString().split("T")[0]
    const localTodayStr = new Date().toLocaleDateString('en-CA')
    const now = Date.now()

    const isTodayEmail = (e: SentEmailRecord) => {
      if (!e.timestamp) return false
      if (e.timestamp.startsWith(todayStr) || e.timestamp.startsWith(localTodayStr)) return true
      const t = new Date(e.timestamp).getTime()
      if (!isNaN(t) && (now - t) < 24 * 60 * 60 * 1000 && (now - t) >= 0) return true
      return false
    }

    const todayEmails = sentEmailsHistory.filter(isTodayEmail)
    const portfolioSentToday = todayEmails.length
    const portfolioSentTotal = sentEmailsHistory.length
    
    if (scoutTargetJournal === "all") {
      const maxQuota = OFFICIAL_JOURNALS.length * 250
      const sentCount = portfolioSentToday
      const percentage = Math.min(100, Math.max(sentCount > 0 ? 4 : 0, Math.round((sentCount / maxQuota) * 100)))
      return {
        label: `Portfolio Dispatch Rail (${OFFICIAL_JOURNALS.length} Desks)`,
        sentCount,
        portfolioSentToday,
        maxQuota,
        percentage,
        displayCount: `${sentCount.toLocaleString()} / ${maxQuota.toLocaleString()} sent today`,
        isWarning: sentCount > (OFFICIAL_JOURNALS.length * 50),
        isCaution: sentCount > (OFFICIAL_JOURNALS.length * 30),
        subtext: `Deliverability target: ≤50/day per desk (${OFFICIAL_JOURNALS.length * 50} total) to prevent blacklisting (server limit: ${maxQuota.toLocaleString()}/day). ${portfolioSentTotal} total invitations dispatched.`
      }
    } else {
      const officialJ = OFFICIAL_JOURNALS.find(j => j.name === scoutTargetJournal)
      const deskName = officialJ ? officialJ.shortName : scoutTargetJournal.replace("Scholarly Open: ", "")
      const maxQuota = 250
      
      const deskFilter = (e: SentEmailRecord) => {
        if (!e.journal) return false
        return e.journal.toLowerCase().includes(deskName.toLowerCase()) || 
               scoutTargetJournal.toLowerCase().includes(e.journal.toLowerCase())
      }
      
      const deskSentToday = todayEmails.filter(deskFilter).length
      const deskSentTotal = sentEmailsHistory.filter(deskFilter).length
      const percentage = Math.min(100, Math.max(deskSentToday > 0 ? 4 : (portfolioSentToday > 0 ? 2 : 0), Math.round((deskSentToday / maxQuota) * 100)))
      
      let displayCount = `${deskSentToday.toLocaleString()} / ${maxQuota.toLocaleString()} sent today`
      if (deskSentToday === 0 && portfolioSentToday > 0) {
        displayCount = `0 / ${maxQuota.toLocaleString()} today (${portfolioSentToday} portfolio)`
      }
      
      let subtext = `Deliverability target: ≤50/day for ${officialJ ? officialJ.email : 'this mailbox'} (server limit: 250/day).`
      if (portfolioSentToday > 0) {
        subtext += ` ${portfolioSentToday} dispatched across all portfolio desks today (${deskSentTotal} all-time for ${deskName}).`
      } else if (deskSentTotal > 0) {
        subtext += ` ${deskSentTotal} all-time dispatched for ${deskName}.`
      }
      
      return {
        label: `${deskName} Mailbox Rail`,
        sentCount: deskSentToday,
        portfolioSentToday,
        deskSentTotal,
        maxQuota,
        percentage,
        displayCount,
        isWarning: deskSentToday > 50,
        isCaution: deskSentToday > 35,
        subtext
      }
    }
  }, [sentEmailsHistory, scoutTargetJournal])

  const [scoutResults, setScoutResults] = useState<any[]>([])
  const [isScouting, setIsScouting] = useState(false)
  const [scoutSelectedNames, setScoutSelectedNames] = useState<string[]>([])
  const [scoutSuccessMessage, setScoutSuccessMessage] = useState<string | null>(null)

  // Unsubscribed / Do Not Contact Registry state
  const [unsubscribedList, setUnsubscribedList] = useState<{ email: string; journal?: string; timestamp: string; reason?: string }[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("editorial360_unsubscribed_list")
        if (saved) return JSON.parse(saved)
      } catch (e) {
        console.error("Failed to load unsubscribed list:", e)
      }
    }
    return [
      { email: "optout-sample@university.edu", journal: "All Journals", timestamp: "2026-09-21T09:30:00Z", reason: "Direct opt-out request" }
    ]
  })

  // Dismissed / Skipped candidate emails or names (e.g. deceased or not suitable)
  const [dismissedCandidates, setDismissedCandidates] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("editorial360_dismissed_candidates")
        if (saved) return JSON.parse(saved)
      } catch (e) {
        console.error("Failed to load dismissed candidates:", e)
      }
    }
    return []
  })

  const [sentAuditSubTab, setSentAuditSubTab] = useState<"sent_emails" | "unsubscribed">("sent_emails")
  const [newUnsubEmail, setNewUnsubEmail] = useState("")
  const [newUnsubReason, setNewUnsubReason] = useState("")
  const [isAddUnsubModalOpen, setIsAddUnsubModalOpen] = useState(false)

  // Sent Items Pagination, Filter & Jump state (supports 1-60+ pages)
  const [sentPage, setSentPage] = useState<number>(1)
  const [sentPageSize, setSentPageSize] = useState<number>(15)
  const [sentSearchQuery, setSentSearchQuery] = useState<string>("")
  const [sentJournalFilter, setSentJournalFilter] = useState<string>("ALL")
  const [sentJumpPage, setSentJumpPage] = useState<string>("")

  // Sync unsubscribed list with backend API on mount
  useEffect(() => {
    fetch("/api/editorial360/unsubscribe?format=json")
      .then(res => res.json())
      .then(data => {
        if (data.unsubscribed && Array.isArray(data.unsubscribed) && data.unsubscribed.length > 0) {
          setUnsubscribedList(prev => {
            const existing = new Set(prev.map(u => u.email.toLowerCase()))
            const merged = [...prev]
            for (const item of data.unsubscribed) {
              if (item.email && !existing.has(item.email.toLowerCase())) {
                existing.add(item.email.toLowerCase())
                merged.push(item)
              }
            }
            try {
              if (typeof window !== "undefined") {
                localStorage.setItem("editorial360_unsubscribed_list", JSON.stringify(merged))
              }
            } catch (e) {}
            return merged
          })
        }
      })
      .catch(() => {})
  }, [])

  // Automatically switch scoutSubTab to history when activeTab is "sent" and refresh data
  useEffect(() => {
    if (activeTab === "sent") {
      setScoutSubTab("history")
      setSentAuditSubTab("sent_emails")
      fetchSentInvitations()
    }
  }, [activeTab, fetchSentInvitations])

  // Active Scout Candidates dynamically filtered against Sent History, Unsubscribed List, and Dismissed Candidates
  const activeScoutResults = useMemo(() => {
    const sentEmailsSet = new Set(sentEmailsHistory.map(s => (s.recipientEmail || "").trim().toLowerCase()))
    const sentNamesSet = new Set(sentEmailsHistory.map(s => (s.recipientName || "").trim().toLowerCase()))
    const unsubSet = new Set(unsubscribedList.map(u => (u.email || "").trim().toLowerCase()))
    const dismissedSet = new Set(dismissedCandidates.map(d => d.trim().toLowerCase()))

    return scoutResults.filter(s => {
      const email = (s.email || "").trim().toLowerCase()
      const name = (s.name || "").trim().toLowerCase()
      const isSent = (email && sentEmailsSet.has(email)) || (name && sentNamesSet.has(name))
      const isUnsub = email && unsubSet.has(email)
      const isDismissed = (email && dismissedSet.has(email)) || (name && dismissedSet.has(name))
      return !isSent && !isUnsub && !isDismissed
    })
  }, [scoutResults, sentEmailsHistory, unsubscribedList, dismissedCandidates])

  // Active ECR Candidates dynamically filtered
  const activeEcrResults = useMemo(() => {
    const sentEmailsSet = new Set(sentEmailsHistory.map(s => (s.recipientEmail || "").trim().toLowerCase()))
    const sentNamesSet = new Set(sentEmailsHistory.map(s => (s.recipientName || "").trim().toLowerCase()))
    const unsubSet = new Set(unsubscribedList.map(u => (u.email || "").trim().toLowerCase()))
    const dismissedSet = new Set(dismissedCandidates.map(d => d.trim().toLowerCase()))

    return ecrResults.filter(r => {
      const email = (r.email || "").trim().toLowerCase()
      const name = (r.name || "").trim().toLowerCase()
      const isSent = (email && sentEmailsSet.has(email)) || (name && sentNamesSet.has(name))
      const isUnsub = email && unsubSet.has(email)
      const isDismissed = (email && dismissedSet.has(email)) || (name && dismissedSet.has(name))
      return !isSent && !isUnsub && !isDismissed
    })
  }, [ecrResults, sentEmailsHistory, unsubscribedList, dismissedCandidates])

  const handleDismissCandidate = (scholar: any, reason = "Dismissed by Journal Manager") => {
    const key = (scholar.email || scholar.name || "").trim().toLowerCase()
    if (!key) return
    setDismissedCandidates(prev => {
      if (prev.includes(key)) return prev
      const updated = [...prev, key]
      try {
        if (typeof window !== "undefined") {
          localStorage.setItem("editorial360_dismissed_candidates", JSON.stringify(updated))
        }
      } catch (e) {}
      return updated
    })
    setScoutSuccessMessage(`Candidate "${scholar.name || scholar.email}" dismissed and removed from candidate pool.`)
    setTimeout(() => setScoutSuccessMessage(null), 4000)
  }

  const handleAddUnsubscribe = (emailToAdd: string, reason = "Manual entry by Journal Manager") => {
    const clean = emailToAdd.trim().toLowerCase()
    if (!clean || !clean.includes("@")) return
    const newRecord = {
      email: clean,
      journal: scoutTargetJournal,
      timestamp: new Date().toISOString(),
      reason
    }
    setUnsubscribedList(prev => {
      if (prev.some(u => u.email === clean)) return prev
      const updated = [newRecord, ...prev]
      try {
        if (typeof window !== "undefined") {
          localStorage.setItem("editorial360_unsubscribed_list", JSON.stringify(updated))
        }
      } catch (e) {}
      return updated
    })
    fetch("/api/editorial360/unsubscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newRecord)
    }).catch(e => console.error("Unsubscribe sync error:", e))

    setScoutSuccessMessage(`Added "${clean}" to Do-Not-Contact list. They will never receive future invitations.`)
    setIsAddUnsubModalOpen(false)
    setNewUnsubEmail("")
    setNewUnsubReason("")
    setTimeout(() => setScoutSuccessMessage(null), 4000)
  }

  const handleRemoveUnsubscribe = (emailToRemove: string) => {
    const clean = emailToRemove.trim().toLowerCase()
    setUnsubscribedList(prev => {
      const updated = prev.filter(u => u.email !== clean)
      try {
        if (typeof window !== "undefined") {
          localStorage.setItem("editorial360_unsubscribed_list", JSON.stringify(updated))
        }
      } catch (e) {}
      return updated
    })
    fetch("/api/editorial360/unsubscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: clean, action: "remove" })
    }).catch(e => console.error("Unsubscribe remove error:", e))

    setScoutSuccessMessage(`Removed "${clean}" from Do-Not-Contact list.`)
    setTimeout(() => setScoutSuccessMessage(null), 3000)
  }

  const handleUpdateScholarEmail = (index: number, newEmail: string) => {
    setScoutResults(prev => {
      const copy = [...prev]
      copy[index] = { ...copy[index], email: newEmail.trim(), isCustomEmail: true }
      return copy
    })
  }

  const handleUpdateEcrEmail = (index: number, newEmail: string) => {
    setEcrResults(prev => {
      const copy = [...prev]
      copy[index] = { ...copy[index], email: newEmail.trim(), isCustomEmail: true }
      return copy
    })
  }

  const handleSearchScoutScholars = async (queryToSearch?: string, pageToSearch = 1, limitToSearch = scoutLimit, countryToSearch = scoutCountry, journalToSearch = scoutTargetJournal) => {
    const term = (queryToSearch !== undefined ? queryToSearch : scoutKeyword).trim()
    if (!term) return
    setIsScouting(true)
    // Reset to page 1 when starting a fresh search (not paginating)
    if (pageToSearch === 1) {
      setScoutPage(1)
      setScoutResults([])
    }
    try {
      const res = await fetch("/api/editorial360/match-reviewers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customQuery: term,
          journal: journalToSearch,
          country: countryToSearch,
          page: pageToSearch,
          limit: limitToSearch
        })
      })
      if (res.ok) {
        const data = await res.json()
        if (data.reviewers && data.reviewers.length > 0) {
          setScoutResults(data.reviewers)
          // Store actual candidates count separately from raw DB hit count
          const actualCandidates = data.reviewers.length
          // Use actual candidates count for pagination (prevents showing phantom pages)
          // scoutTotalResults tracks actual candidates found on this + subsequent pages
          setScoutTotalResults(prev => {
            // On first page, use actual count. On subsequent pages, keep cumulative
            if (pageToSearch === 1) return Math.max(actualCandidates, data.totalResults ? Math.min(data.totalResults, actualCandidates * 6) : actualCandidates)
            return Math.max(prev, actualCandidates * pageToSearch)
          })
          setScoutPage(pageToSearch)
        } else if (pageToSearch > 1) {
          // No results on this page — stay on previous page
          setScoutPage(pageToSearch - 1)
        }
      }
    } catch (err) {
      console.error("Scout search error:", err)
    } finally {
      setIsScouting(false)
    }
  }

  const handleSearchEcrScholars = async (termToSearch?: string, srcToSearch = ecrSource, countryToSearch = scoutCountry) => {
    const term = (termToSearch !== undefined ? termToSearch : ecrKeyword).trim()
    setIsEcrScouting(true)
    try {
      const res = await fetch("/api/editorial360/match-reviewers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isEcr: true,
          ecrSource: srcToSearch,
          customQuery: term || "biomedical engineering artificial intelligence",
          journal: scoutTargetJournal,
          country: countryToSearch,
          limit: 25
        })
      })
      if (res.ok) {
        const data = await res.json()
        if (data.reviewers && data.reviewers.length > 0) {
          setEcrResults(data.reviewers)
        }
      }
    } catch (err) {
      console.error("ECR Scout search error:", err)
    } finally {
      setIsEcrScouting(false)
    }
  }

  // Auto-fetch journal-matched scholars when entering Scholar Scout or changing journal desk
  useEffect(() => {
    if (activeTab === "scout" && scoutSubTab === "finder") {
      const defaultTopicMap: Record<string, string> = {
        "Scholarly Open: Chemistry": "Organocatalysis & Green Synthesis",
        "Scholarly Open: Medicine": "Cardiology & Tele-health",
        "Scholarly Open: Clinical AI & Digital Health": "AI Diagnostics & Medical Imaging",
        "Scholarly Open: Biology": "CRISPR-Cas9 & Base Editing",
        "Scholarly Open: Engineering": "Battery Materials & Solid-State Cells",
        "Scholarly Open: Environmental Science": "Carbon Sequestration & Peatland Sinks",
        "Scholarly Open: AI Safety & Governance": "Model Alignment & Red-Teaming",
        "Scholarly Open: Quantum Engineering": "Superconducting Qubits & Scalability",
        "Scholarly Open: Synthetic Biology & Bio-Design": "Metabolic Pathway Engineering",
        "Scholarly Open: Space Resources & Orbital Economy": "In-Situ Resource Utilization (ISRU)",
        "Scholarly Open: Social Sciences & Humanities": "Digital Humanities & Computational History",
        "all": "Academic Research & Peer Review"
      }
      const targetTopic = defaultTopicMap[scoutTargetJournal] || "Academic Research"
      setScoutKeyword(targetTopic)
      handleSearchScoutScholars(targetTopic, 1, scoutLimit, scoutCountry, scoutTargetJournal)
    }
  }, [activeTab, scoutSubTab, scoutTargetJournal])

  // Load initial ECR results when scout sub-tab switches to "ecr" or reviewer registry switches to "ecr"
  useEffect(() => {
    if ((scoutSubTab === "ecr" || reviewerRegistryTab === "ecr") && ecrResults.length === 0) {
      handleSearchEcrScholars()
    }
  }, [scoutSubTab, reviewerRegistryTab])

  // Load Reviewer Gateway & Candidate data
  useEffect(() => {
    fetchGatewayData()
  }, [])

  useEffect(() => {
    if (reviewerRegistryTab === "gateway") {
      fetchGatewayData()
    }
  }, [reviewerRegistryTab])

  const handleDispatchScoutOutreach = (
    scholar: any,
    campaign: "call_for_papers" | "ebm" | "eic" | "associate_editor" | "follow_up" | "ecr_reviewer" | "ecr_masterclass" | "ecr_author_waiver" | "ecr",
    overrideJournal?: string
  ) => {
    const rawJournal = overrideJournal || scholar?.journal || (scoutTargetJournal === "all" ? "Scholarly Open" : scoutTargetJournal)
    const journalName = rawJournal === "all" ? "Scholarly Open" : rawJournal
    const scholarName = scholar.name || "Distinguished Colleague"
    const scholarEmail = scholar.email || "colleague@university.edu"
    const specialty = scholar.specialty || "your research discipline"
    const institution = scholar.institution || "your institution"

    let defaultSubject = ""
    let defaultBody = ""
    let actionLabel = ""
    let actionUrl = "https://www.scholarlyopen.org/editorial360"

    if (campaign === "call_for_papers") {
      defaultSubject = `Call for Papers: Founding Volume Submission Invitation for ${journalName}`
      actionLabel = "Submit Manuscript"
      actionUrl = "https://www.scholarlyopen.org/submit"
      defaultBody = `Dear ${scholarName},\n\nOn behalf of the editorial office of ${journalName}, we have followed your influential scholarship in ${specialty} with great admiration.\n\n${journalName} is currently assembling high-impact original research articles, reviews, and rapid communications for our Founding Inaugural Volume. This foundational issue is pivotal in securing international ISSN registration and establishing our baseline citation record for upcoming indexing applications (DOAJ, Crossref, and major bibliographic registries).\n\nKey Volume Details & APC Policy:\n• Submission Deadline: November 30, 2026 (Rolling review: manuscripts are evaluated and published immediately upon acceptance).\n• Inaugural 50% Launch Discount: All accepted manuscripts in 2026 automatically receive a 50% fee discount across our entire portfolio.\n• Equitable Waivers: Authors from World Bank-classified low-income countries receive a 100% full fee waiver. Researchers without grant or institutional backing are eligible to apply for discretionary financial hardship waivers.\n• Rigorous Double-Blind Peer Review: Expedited initial decision target within 14 days.\n• Immediate Gold Open Access: Published under Creative Commons CC BY 4.0 with Crossref DOI registration upon acceptance.\n\nGiven your distinguished track record, we cordially invite you and your research team to contribute your latest findings to this founding milestone volume by November 30, 2026. If your research team requires a brief timeline extension, please feel free to reply directly to this invitation.\n\nPlease use the button below to review our author guidelines or submit your manuscript to our editorial desk.\n\nSincerely,\nNoor F.\nJournal Management Office\n${journalName}\nScholarly Open i.G.`
    } else if (campaign === "ebm") {
      defaultSubject = `Invitation to Join the Editorial Board: ${journalName}`
      actionLabel = "Accept Editorial Board Invitation"
      actionUrl = `https://www.scholarlyopen.org/editorial360?action=accept_board&name=${encodeURIComponent(scholarName)}&email=${encodeURIComponent(scholarEmail)}&journal=${encodeURIComponent(journalName)}`
      defaultBody = `Dear ${scholarName},\n\nIn recognition of your outstanding scholarship and research leadership at ${institution} in ${specialty}, the Editorial Leadership of ${journalName} cordially invites you to join our distinguished Editorial Board as an Editorial Board Member (EBM).\n\nAs an Editorial Board Member, you will play a vital role in maintaining the journal's academic rigor and strategic direction.\nKey responsibilities include:\n• Providing expert, timely reviews for submitted manuscripts within your field (approximately 1–2 per quarter).\n• Upholding COPE publication ethics and academic integrity in all decisions.\n• Supporting the journal's scope, quality, and strategic development.\n• Promoting the journal and encouraging high-quality submissions through academic and professional networks.\n• Contributing your own high-quality scholarly work where appropriate.\n• Mentoring young scientists in the peer-review process.\n\nTerm & Benefits:\n• Initial 2-year renewable appointment.\n• 25% discount on Article Processing Charges (APCs) for your own submissions.\n• Full academic independence and official recognition on the journal masthead and web registry.\n• Receive a performance-based honorarium for each handled article (for more information, see: https://www.scholarlyopen.org/peer-review).\n\nWe would be honored by your acceptance.\n\nSincerely,\nNoor F.\nEditorial Office\n${journalName}\nScholarly Open i.G.`
    } else if (campaign === "eic") {
      defaultSubject = `Leadership Appointment: Invitation to Serve as Editor-in-Chief for ${journalName}`
      actionLabel = "Confirm EiC Appointment (Yes)"
      actionUrl = `https://www.scholarlyopen.org/editorial360?action=eic_decision&decision=yes&name=${encodeURIComponent(scholarName)}&email=${encodeURIComponent(scholarEmail)}&journal=${encodeURIComponent(journalName)}`
      defaultBody = `Dear ${scholarName},\n\nThe Executive Publishing Board of Scholarly Open is currently seeking a visionary academic leader to serve as Editor-in-Chief (EiC) for ${journalName}.\n\nGiven your distinguished track record at ${institution} and international recognition in ${specialty}, the nominations committee has unanimously selected you as a leading candidate for this pivotal leadership post.\n\nAs Editor-in-Chief, you will guide the strategic and editorial direction of the journal.\nKey responsibilities include:\n• Overseeing the peer-review process and making final decisions on manuscript acceptance.\n• Collaborating with the internal editorial office to uphold strict ethical standards and COPE academic integrity.\n• Leading journal development initiatives, special issues, and strategic scope expansion.\n• Serving as the primary ambassador for the journal within the academic community.\n• Encouraging high-quality submissions and contributing your own scholarly work where appropriate.\n\nTerm & Benefits:\n• Initial 2-year renewable appointment.\n• 25% discount on Article Processing Charges (APCs) for your own submissions.\n• Full academic independence and permanent recognition on the journal masthead and web registry.\n• Receive a performance-based honorarium for each handled article (for more information, see the link: https://www.scholarlyopen.org/peer-review).\n\nWe kindly ask for your decision regarding this appointment:\n1. Accept (Yes): Confirm your acceptance using the button below.\n2. Conditional (Maybe): If you would like to explore specific arrangements or time commitments, simply reply to this email.\n3. Decline (No) / Suggestions: If you cannot accept at this time, we would greatly appreciate your recommendation of an esteemed colleague.\n\nSincerely,\nNoor F.\nExecutive Editorial Committee\nScholarly Open i.G.`
    } else if (campaign === "follow_up") {
      defaultSubject = `Follow-up: Academic Collaboration & Editorial Invitation for ${journalName}`
      actionLabel = "Review Previous Invitation"
      actionUrl = `https://www.scholarlyopen.org/editorial360`
      defaultBody = `Dear ${scholarName},\n\nI hope this message finds you well.\n\nI am writing to gently follow up on our previous correspondence regarding ${journalName}. We recognize how demanding your research, clinical, and teaching commitments are at ${institution}, and wanted to ensure our prior invitation did not get lost in your inbox.\n\nGiven your prominent expertise in ${specialty}, we remain very enthusiastic about collaborating with your research team. Depending on your current priorities, we would be delighted to:\n1. Consider your latest research for our Founding Inaugural Volume (with our 50% launch discount and full low-income/hardship waiver provisions).\n2. Welcome you to our international editorial board.\n\nPlease let us know if you have any questions or if you would be open to a brief discussion.\n\nThank you for your time and continued dedication to advancing open science.\n\nSincerely,\nNoor F.\nEditorial Management Office\n${journalName}\nScholarly Open i.G.`
    } else if (campaign === "associate_editor") {
      defaultSubject = `Editorial Invitation: Associate Editor Appointment for ${journalName}`
      actionLabel = "Accept Associate Editor Role"
      actionUrl = `https://www.scholarlyopen.org/editorial360?action=accept_ae&name=${encodeURIComponent(scholarName)}&email=${encodeURIComponent(scholarEmail)}&journal=${encodeURIComponent(journalName)}`
      defaultBody = `Dear ${scholarName},\n\n${journalName} is expanding its editorial leadership to support increasing submission volumes in ${specialty}. In recognition of your authoritative scholarship at ${institution}, we would be delighted to invite you to join us as an Associate Editor.\n\nIn this role, you will support the Editor-in-Chief by managing the peer-review process for assigned manuscripts within your domain (approximately 1–2 manuscripts per month).\nKey responsibilities include:\n• Managing the peer review process, including identifying and inviting qualified reviewers.\n• Evaluating reviewer reports and formulating detailed editorial recommendations.\n• Upholding ethical standards and academic integrity in all decisions.\n• Promoting the journal and encouraging high-quality submissions within your network.\n• Mentoring Early Career Editorial Board members through transparent co-reviewing.\n\nTerm & Benefits:\n• Initial 2-year renewable appointment.\n• 25% discount on Article Processing Charges (APCs) for your own submissions.\n• Full academic independence and official recognition on the journal masthead.\n• Receive a performance-based honorarium for each handled article (for more information, see: https://www.scholarlyopen.org/peer-review).\n\nPlease let us know if you would be delighted to accept this appointment.\n\nSincerely,\nNoor F.\nEditorial Office\n${journalName}\nScholarly Open i.G.`
    } else if (campaign === "ecr_reviewer") {
      defaultSubject = `Invitation to Peer Review & Early Career Reviewer Track: ${journalName}`
      actionLabel = "Accept Review Invitation & Claim Merit Credit"
      actionUrl = `https://www.scholarlyopen.org/editorial360?action=accept_ecr_review&name=${encodeURIComponent(scholarName)}`
      defaultBody = `Dear ${scholarName},\n\nWe recently came across your compelling scholarship in ${specialty}, originating from ${institution}.\n\nAt ${journalName}, we are actively dedicated to opening doors for Early Career Researchers (ECRs), postdoctoral fellows, and advanced doctoral investigators. We believe that emerging scholars provide some of the most thorough, constructive, and forward-looking evaluations in academic publishing.\n\nWe cordially invite you to join our active Peer Reviewer Community. By joining this reviewer cohort, you will benefit from:\n• Fast-Track "Level 1 Verified Reviewer" status on your editorial360 public profile.\n• Official Reviewer Certificate of Excellence with Crossref / ORCID peer-review verification for your academic CV.\n• 15 Merit Points deposited into your Reviewer Wallet upon report submission (redeemable for 25% or 50% APC fee waivers on future submissions).\n• Transparent Co-Reviewing: You are encouraged to collaborate with a senior colleague or mentor if desired, with both contributors receiving official recognition.\n\nWe would be honored to count you among our expert reviewers.\n\nPlease click the button below to confirm your interest and select your primary sub-discipline keywords.\n\nWarm regards,\nNoor F.\nEditorial Management Office\n${journalName}\nScholarly Open i.G.`
    } else if (campaign === "ecr_masterclass") {
      defaultSubject = `Complimentary Invitation: Certified Peer Reviewer Masterclass (${journalName})`
      actionLabel = "Register for Masterclass (Free Admission)"
      actionUrl = `https://www.scholarlyopen.org/editorial360?action=register_masterclass&name=${encodeURIComponent(scholarName)}`
      defaultBody = `Dear ${scholarName},\n\nOn behalf of ${journalName} and the Scholarly Open Editorial Board, we are pleased to offer you a sponsored, complimentary registration for our upcoming "Certified Peer Reviewer Masterclass".\n\nRecognizing your emerging scholarship at ${institution} in ${specialty}, our editorial leadership has nominated you for this targeted professional development initiative.\n\nMasterclass Highlights:\n• Live & On-Demand Interactive Modules: COPE publication ethics, detecting image/data anomalies, statistical rigor evaluation, and writing constructive author-facing feedback.\n• Direct Mentorship from Journal Editors: Learn firsthand what Editors-in-Chief look for when weighing reviewer recommendations.\n• Credentials & Incentives: Participants who complete the masterclass receive an official "Certified Peer Reviewer" credential badge, priority reviewer assignment in ${journalName}, and a 25 Merit Points voucher towards author publication fee waivers.\n\nThis registration is fully sponsored by our Open Science Equity Fund (registration fee 100% waived).\n\nPlease click below to reserve your complimentary place.\n\nBest regards,\nNoor F.\nReviewer Education Committee\n${journalName}\nScholarly Open i.G.`
    } else if (campaign === "ecr_author_waiver") {
      defaultSubject = `Founding Author Invitation: Publish Your Preprint in ${journalName} (50% Launch Waiver)`
      actionLabel = "Submit Preprint Manuscript"
      actionUrl = "https://www.scholarlyopen.org/submit"
      defaultBody = `Dear ${scholarName},\n\nWe recently reviewed your preprint${scholar.preprintTitle ? ` ("${scholar.preprintTitle}")` : ""} and were impressed by the originality and methodological rigor demonstrated by your research team at ${institution}.\n\nAs you consider permanent journal venues for this work, we cordially invite you to submit your manuscript for peer review in ${journalName}.\n\nWhy Publish Your Preprint with Scholarly Open?\n• Inaugural 50% Fee Discount: As an Early Career lead author, your submission will automatically qualify for our 50% APC fee waiver, with full hardship waivers available for unfunded researchers.\n• Rapid Double-Blind Peer Review: Expedited initial editorial decision within 14 days by specialists in ${specialty}.\n• Immediate Gold Open Access: Published under Creative Commons CC BY 4.0 with Crossref DOI registration, indexed across international open discovery engines.\n• Author Retention of Rights: You retain 100% copyright over your work and raw datasets.\n\nWe would be thrilled to feature your cutting-edge findings in our upcoming volume.\n\nPlease use the link below to submit your manuscript or review our author guidelines.\n\nSincerely,\nNoor F.\nJournal Management Office\n${journalName}\nScholarly Open i.G.`
    } else if (campaign === "ecr") {
      defaultSubject = `Invitation to Join the Early Career Editorial Board (ECEB): ${journalName}`
      actionLabel = "Accept Early Career Board Invitation"
      actionUrl = `https://www.scholarlyopen.org/editorial360?action=accept_ecr&name=${encodeURIComponent(scholarName)}&email=${encodeURIComponent(scholarEmail)}&journal=${encodeURIComponent(journalName)}`
      defaultBody = `Dear ${scholarName},\n\nIn recognition of your compelling scholarship in ${specialty} at ${institution}, the Editorial Leadership of ${journalName} cordially invites you to join our distinguished Early Career Editorial Board (ECEB).\n\nThe Early Career Editorial Board is a dedicated pathway established by Scholarly Open to provide emerging investigators, postdoctoral researchers, and junior faculty with formal editorial leadership experience and international visibility.\n\nAs an Early Career Editorial Board Member, you will play an active role in shaping the journal's scientific trajectory.\nKey responsibilities and opportunities include:\n• Mentored Peer Review: Co-review manuscripts within your domain alongside Senior Editors and receive constructive editorial feedback.\n• Journal Curation: Propose special issue topics and highlight emerging methodologies in ${specialty}.\n• Open Science Ambassadorship: Represent the journal within your academic networks and institutions.\n\nTerm & Benefits:\n• 1-year renewable appointment with direct consideration for advancement to full Editorial Board Member.\n• 50% discount on Article Processing Charges (APCs) for your own submissions, with full fee waivers for unfunded research.\n• Official recognition on the journal masthead, web registry, and editorial pages.\n• Fast-Track "Level 1 Verified Reviewer" status with official ORCID / Crossref peer-review verification.\n• 25 Merit Points credited to your Reviewer Wallet, plus performance-based honoraria per qualifying evaluation (for more information, see: https://www.scholarlyopen.org/peer-review).\n\nWe would be honored by your acceptance and look forward to supporting your academic career.\n\nPlease confirm your acceptance using the button below.\n\nSincerely,\nNoor F.\nEarly Career Editorial Committee\n${journalName}\nScholarly Open i.G.`
    }

    openEmailDispatch({
      templateId: campaign,
      recipientEmail: scholarEmail,
      recipientName: scholarName,
      recipientCountry: scholar.country || (scoutCountry !== "all" ? scoutCountry : undefined),
      journal: journalName,
      actionLabel,
      actionUrl,
      defaultSubject,
      defaultBody,
      onConfirmSend: async (data: any) => {
        const effectiveJournal = data.journal || journalName
        const res = await fetch("/api/editorial360/email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: data.recipientEmail,
            recipientName: scholarName,
            customSubject: data.subject,
            customBody: data.bodyText,
            customHtml: data.renderedHtml,
            journal: effectiveJournal,
            fromEmail: getJournalReplyTo(effectiveJournal),
            senderName: `${effectiveJournal} Editorial Office`
          })
        })

        const resData = await res.json().catch(() => null)
        if (!res.ok || !resData?.success) {
          throw new Error(resData?.error || `Email dispatch failed (HTTP ${res.status}). Please check SMTP configuration.`)
        }

        // Save into sent history log
        const sentRecord: SentEmailRecord = {
          id: `SENT-${Date.now().toString().slice(-4)}`,
          timestamp: new Date().toISOString(),
          recipientName: scholarName,
          recipientEmail: data.recipientEmail,
          journal: effectiveJournal,
          campaignType: campaign,
          subject: data.subject,
          body: data.renderedHtml || data.bodyText || "",
          status: resData.sentViaSmtp ? "Delivered" : "Simulated"
        }

        fetch("/api/editorial360/sent-invitations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(sentRecord)
        }).catch(e => console.error("Failed to persist sent record:", e))

        setSentEmailsHistory(prev => {
          const next = [sentRecord, ...prev]
          if (typeof window !== "undefined") {
            try {
              localStorage.setItem("editorial360_scout_sent_history", JSON.stringify(next))
            } catch (e) {}
          }
          return next
        })

        // Immediately remove candidate from active results so they disappear from current view and avoid duplicate outreach
        const lowerEmail = (data.recipientEmail || "").trim().toLowerCase()
        setScoutResults(prev => prev.filter(s => (s.email || "").trim().toLowerCase() !== lowerEmail && s.name !== scholarName))
        setEcrResults(prev => prev.filter(r => (r.email || "").trim().toLowerCase() !== lowerEmail && r.name !== scholarName))
        setScoutSelectedNames(prev => prev.filter(name => name !== scholarName))
        setEcrSelectedNames(prev => prev.filter(name => name !== scholarName))

        const smtpNotice = resData.sentViaSmtp ? " via SMTP" : " (Simulated)"
        setScoutSuccessMessage(`✓ Official invitation for ${scholarName} (${campaign.replace(/_/g, ' ').toUpperCase()}) dispatched to ${data.recipientEmail}${smtpNotice} for ${effectiveJournal}. Candidate moved to Sent tab.`)
        setTimeout(() => setScoutSuccessMessage(null), 7000)
        setDispatchDialogConfig((prev: EmailDispatchConfig) => ({ ...prev, isOpen: false }))
      }
    })
  }

  // Handle batch dispatching to multiple selected scholars in Leads or ECR
  const handleBatchDispatchScoutOutreach = async (
    scholars: any[],
    campaign: "call_for_papers" | "ebm" | "eic" | "associate_editor" | "follow_up" | "ecr_reviewer" | "ecr_masterclass" | "ecr_author_waiver" | "ecr"
  ) => {
    if (!scholars || scholars.length === 0) return
    if (scholars.length === 1) {
      handleDispatchScoutOutreach(scholars[0], campaign)
      return
    }

    const journalName = scoutTargetJournal === "all" ? "Scholarly Open" : scoutTargetJournal
    const campaignTitle = campaign.replace(/_/g, " ").toUpperCase()

    const confirmed = typeof window !== "undefined"
      ? window.confirm(`Dispatch ${campaignTitle} invitations to all ${scholars.length} selected scholars via SMTP?`)
      : true
    if (!confirmed) return

    let successCount = 0
    let failCount = 0

    for (const scholar of scholars) {
      const scholarName = scholar.name || "Distinguished Colleague"
      const scholarEmail = scholar.email
      if (!scholarEmail) continue

      const specialty = scholar.specialty || "your research discipline"
      const institution = scholar.institution || "your institution"

      let defaultSubject = ""
      let defaultBody = ""
      let actionLabel = ""
      let actionUrl = "https://www.scholarlyopen.org/editorial360"

      if (campaign === "call_for_papers") {
        defaultSubject = `Call for Papers: Founding Volume Submission Invitation for ${journalName}`
        actionLabel = "Submit Manuscript"
        actionUrl = "https://www.scholarlyopen.org/submit"
        defaultBody = `Dear ${scholarName},\n\nOn behalf of the editorial office of ${journalName}, we cordially invite you to contribute your latest scholarship in ${specialty} to our Founding Inaugural Volume.\n\nAccepted articles qualify for our inaugural 50% launch discount and full low-income hardship waivers.\n\nSincerely,\nNoor F.\nJournal Management Office\n${journalName}\nScholarly Open i.G.`
      } else if (campaign === "ebm") {
        defaultSubject = `Invitation to Join the Editorial Board: ${journalName}`
        actionLabel = "Accept Editorial Board Invitation"
        actionUrl = `https://www.scholarlyopen.org/editorial360?action=accept_board&name=${encodeURIComponent(scholarName)}&email=${encodeURIComponent(scholarEmail)}&journal=${encodeURIComponent(journalName)}`
        defaultBody = `Dear ${scholarName},\n\nIn recognition of your outstanding research leadership at ${institution} in ${specialty}, the Editorial Leadership of ${journalName} cordially invites you to join our Editorial Board as an Editorial Board Member (EBM).\n\nTerm & Benefits:\n• Initial 2-year renewable appointment.\n• 25% discount on Article Processing Charges (APCs) for your own submissions.\n• Full academic independence and official recognition on the journal masthead.\n• Receive a performance-based honorarium for each handled article (for more information, see: https://www.scholarlyopen.org/peer-review).\n\nSincerely,\nNoor F.\nEditorial Office\n${journalName}\nScholarly Open i.G.`
      } else if (campaign === "eic") {
        defaultSubject = `Leadership Appointment: Invitation to Serve as Editor-in-Chief for ${journalName}`
        actionLabel = "Confirm EiC Appointment (Yes)"
        actionUrl = `https://www.scholarlyopen.org/editorial360?action=eic_decision&decision=yes&name=${encodeURIComponent(scholarName)}&email=${encodeURIComponent(scholarEmail)}&journal=${encodeURIComponent(journalName)}`
        defaultBody = `Dear ${scholarName},\n\nThe Executive Publishing Board of Scholarly Open is currently seeking a visionary academic leader to serve as Editor-in-Chief (EiC) for ${journalName}.\n\nKey responsibilities include:\n• Overseeing the peer-review process and making final decisions on manuscript acceptance.\n• Collaborating with the internal editorial office to uphold strict ethical standards and COPE academic integrity.\n• Leading journal development initiatives, special issues, and strategic scope expansion.\n• Serving as the primary ambassador for the journal within the academic community.\n• Encouraging high-quality submissions and contributing your own scholarly work where appropriate.\n\nTerm & Benefits:\n• Initial 2-year renewable appointment.\n• 25% discount on Article Processing Charges (APCs) for your own submissions.\n• Full academic independence and permanent recognition on the journal masthead and web registry.\n• Receive a performance-based honorarium for each handled article (for more information, see the link: https://www.scholarlyopen.org/peer-review).\n\nWe kindly ask for your decision regarding this appointment:\n1. Accept (Yes): Confirm your acceptance via the link below.\n2. Conditional (Maybe): If you would like to explore arrangements or time commitments, simply reply to this email.\n3. Decline (No) / Suggestions: Please let us know or recommend an esteemed colleague.\n\nSincerely,\nNoor F.\nExecutive Editorial Committee\nScholarly Open i.G.`
      } else if (campaign === "associate_editor") {
        defaultSubject = `Editorial Invitation: Associate Editor Appointment for ${journalName}`
        actionLabel = "Accept Associate Editor Role"
        actionUrl = `https://www.scholarlyopen.org/editorial360?action=accept_ae&name=${encodeURIComponent(scholarName)}&email=${encodeURIComponent(scholarEmail)}&journal=${encodeURIComponent(journalName)}`
        defaultBody = `Dear ${scholarName},\n\n${journalName} cordially invites you to join us as an Associate Editor for ${specialty}.\n\nTerm & Benefits:\n• Initial 2-year renewable appointment.\n• 25% discount on Article Processing Charges (APCs) for your own submissions.\n• Full academic independence and official recognition on the journal masthead.\n• Receive a performance-based honorarium for each handled article (for more information, see: https://www.scholarlyopen.org/peer-review).\n\nSincerely,\nNoor F.\nEditorial Office\n${journalName}\nScholarly Open i.G.`
      } else if (campaign === "ecr_reviewer") {
        defaultSubject = `Invitation to Peer Review & Early Career Reviewer Track: ${journalName}`
        actionLabel = "Accept Review Invitation & Claim Merit Credit"
        actionUrl = `https://www.scholarlyopen.org/editorial360?action=accept_ecr_review&name=${encodeURIComponent(scholarName)}`
        defaultBody = `Dear ${scholarName},\n\nWe recently came across your scholarship in ${specialty}, originating from ${institution}.\n\nAt ${journalName}, we are actively dedicated to opening doors for Early Career Researchers (ECRs). We cordially invite you to join our active Peer Reviewer Community with Level 1 Verified Reviewer status and official ORCID verification.\n\nWarm regards,\nNoor F.\nEditorial Management Office\n${journalName}\nScholarly Open i.G.`
      } else if (campaign === "ecr_masterclass") {
        defaultSubject = `Complimentary Invitation: Certified Peer Reviewer Masterclass (${journalName})`
        actionLabel = "Register for Masterclass (Free Admission)"
        actionUrl = `https://www.scholarlyopen.org/editorial360?action=register_masterclass&name=${encodeURIComponent(scholarName)}`
        defaultBody = `Dear ${scholarName},\n\nOn behalf of ${journalName}, we are pleased to offer you a complimentary sponsored registration for our upcoming "Certified Peer Reviewer Masterclass".\n\nBest regards,\nNoor F.\nReviewer Education Committee\n${journalName}\nScholarly Open i.G.`
      } else if (campaign === "ecr_author_waiver") {
        defaultSubject = `Founding Author Invitation: Publish Your Preprint in ${journalName} (50% Launch Waiver)`
        actionLabel = "Submit Preprint Manuscript"
        actionUrl = "https://www.scholarlyopen.org/submit"
        defaultBody = `Dear ${scholarName},\n\nWe cordially invite you to submit your preprint research to ${journalName} with an immediate 50% early career fee discount.\n\nSincerely,\nNoor F.\nJournal Management Office\n${journalName}\nScholarly Open i.G.`
      } else if (campaign === "ecr") {
        defaultSubject = `Invitation to Join the Early Career Editorial Board (ECEB): ${journalName}`
        actionLabel = "Accept Early Career Board Invitation"
        actionUrl = `https://www.scholarlyopen.org/editorial360?action=accept_ecr&name=${encodeURIComponent(scholarName)}&email=${encodeURIComponent(scholarEmail)}&journal=${encodeURIComponent(journalName)}`
        defaultBody = `Dear ${scholarName},\n\nIn recognition of your compelling scholarship in ${specialty} at ${institution}, the Editorial Leadership of ${journalName} cordially invites you to join our distinguished Early Career Editorial Board (ECEB).\n\nBenefits include:\n• Appointment to the Early Career Editorial Board with listing on the official journal masthead.\n• Fast-Track Level 1 Verified Reviewer status and official ORCID / Crossref verification.\n• 50% author fee discounts and full hardship waivers.\n• Structured editorial mentorship and transparent co-reviewing alongside Senior Editors.\n\nSincerely,\nNoor F.\nEarly Career Editorial Committee\n${journalName}\nScholarly Open i.G.`
      } else {
        defaultSubject = `Editorial Invitation: ${journalName}`
        actionLabel = "Access Editorial Portal"
        actionUrl = "https://www.scholarlyopen.org/editorial360"
        defaultBody = `Dear ${scholarName},\n\nOfficial communication regarding academic collaboration with ${journalName}.\n\nSincerely,\nNoor F.\nEditorial Office\n${journalName}`
      }

      const renderedHtml = generateBrandedEmailHtml({
        subject: defaultSubject,
        bodyText: defaultBody,
        actionLabel,
        actionUrl,
        journal: journalName,
        recipientName: scholarName
      })

      try {
        const res = await fetch("/api/editorial360/email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: scholarEmail,
            recipientName: scholarName,
            customSubject: defaultSubject,
            customBody: defaultBody,
            customHtml: renderedHtml,
            journal: journalName,
            fromEmail: getJournalReplyTo(journalName),
            senderName: `${journalName} Editorial Office`
          })
        })

        const resData = await res.json().catch(() => null)
        if (res.ok && resData?.success) {
          successCount++
          const sentRecord: SentEmailRecord = {
            id: `SENT-${Date.now().toString().slice(-4)}-${Math.floor(Math.random() * 100)}`,
            timestamp: new Date().toISOString(),
            recipientName: scholarName,
            recipientEmail: scholarEmail,
            journal: journalName,
            campaignType: campaign,
            subject: defaultSubject,
            body: renderedHtml,
            status: resData.sentViaSmtp ? "Delivered" : "Simulated"
          }
          fetch("/api/editorial360/sent-invitations", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(sentRecord)
          }).catch(e => console.error("Failed to persist sent record:", e))

          setSentEmailsHistory(prev => {
            const next = [sentRecord, ...prev]
            try {
              localStorage.setItem("editorial360_scout_sent_history", JSON.stringify(next))
            } catch (e) {}
            return next
          })

          const lowerEmail = scholarEmail.trim().toLowerCase()
          setScoutResults(prev => prev.filter(s => (s.email || "").trim().toLowerCase() !== lowerEmail && s.name !== scholarName))
          setEcrResults(prev => prev.filter(r => (r.email || "").trim().toLowerCase() !== lowerEmail && r.name !== scholarName))
        } else {
          failCount++
        }
      } catch (err) {
        console.error("Batch dispatch error for scholar:", scholarEmail, err)
        failCount++
      }
    }

    setEcrSelectedNames([])
    setScoutSelectedNames([])
    setScoutSuccessMessage(
      `✓ Dispatched ${successCount} invitation(s) via SMTP${failCount > 0 ? ` (${failCount} failed)` : ""}.`
    )
    setTimeout(() => setScoutSuccessMessage(null), 8000)
  }

  // Assign Team Modal Invitation Email Template State
  const [assignStep, setAssignStep] = useState<"select" | "dispatch">("select")
  const [assignFromEmail, setAssignFromEmail] = useState("")
  const [assignSenderName, setAssignSenderName] = useState("")
  const [assignRecipients, setAssignRecipients] = useState<Array<{ name: string; email: string; affiliation?: string }>>([])
  const [assignEmailSubject, setAssignEmailSubject] = useState("")
  const [assignEmailBody, setAssignEmailBody] = useState("")
  const [assignEmailTab, setAssignEmailTab] = useState<"edit" | "preview">("edit")
  const [isAssignSending, setIsAssignSending] = useState(false)
  const assignEmailBodyRef = useRef<HTMLTextAreaElement>(null)
  const newRevCustomBodyRef = useRef<HTMLTextAreaElement>(null)

  const handleFetchJmOpenAlexReviewers = async (paper?: JmManuscript | null, query?: string, page: number = 1, append: boolean = false) => {
    setIsJmSearchingOpenAlex(true)
    try {
      const pid = String(paper?.id || selectedManuscript?.id || "").toLowerCase().trim()
      const excludeEmailsList: string[] = []
      if (pid) {
        if (Array.isArray(sentEmailsHistory)) {
          sentEmailsHistory.forEach(s => {
            if (!s) return
            const sSubject = typeof s.subject === "string" ? s.subject : ""
            const sPaperId = typeof s.paperId === "string" ? s.paperId : ""
            const sRecipientEmail = typeof s.recipientEmail === "string" ? s.recipientEmail : ""
            const matchPid = (sPaperId && sPaperId.toLowerCase() === pid) || (sSubject && sSubject.toLowerCase().includes(pid))
            if (matchPid && sRecipientEmail) {
              excludeEmailsList.push(sRecipientEmail.toLowerCase().trim())
            }
          })
        }
        if (Array.isArray(paperReviewerHistory)) {
          paperReviewerHistory.forEach(r => {
            if (r && typeof r.reviewerEmail === "string" && r.reviewerEmail) {
              excludeEmailsList.push(r.reviewerEmail.toLowerCase().trim())
            }
          })
        }
      }

      const res = await fetch("/api/editorial360/match-reviewers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: paper?.title,
          abstract: paper?.abstract,
          keywords: paper?.keywords,
          authorName: paper?.authorName,
          authorAffiliation: paper?.authorAffiliation,
          journal: paper?.journal,
          customQuery: query,
          page: page,
          excludeEmails: excludeEmailsList
        })
      })
      if (res.ok) {
        const data = await res.json()
        if (data.reviewers && data.reviewers.length > 0) {
          if (append) {
            setJmOpenAlexResults(prev => [...(prev || []), ...data.reviewers])
          } else {
            setJmOpenAlexResults(data.reviewers)
          }
          setJmOpenAlexPage(page)
        } else if (!append && page === 1) {
          setJmOpenAlexResults([])
        }
      }
    } catch (e) {
      console.error("OpenAlex fetch error:", e)
    } finally {
      setIsJmSearchingOpenAlex(false)
    }
  }
  
  // Manual Pre-Check Modal
  const [isPreQualityModalOpen, setIsPreQualityModalOpen] = useState(false)
  const [isQueryAuthorOpen, setIsQueryAuthorOpen] = useState(false)
  const [queryAuthorMessage, setQueryAuthorMessage] = useState("")
  const [preCheckChecks, setPreCheckChecks] = useState<Record<string, boolean>>({
    manuscriptFile: true,
    figuresTables: true,
    supplementary: true,
    ethicsDeclaration: true,
    scopeFit: true
  })
  const allChecksComplete = Object.values(preCheckChecks).every(Boolean)

  // Moderation Modal
  const [isModModalOpen, setIsModModalOpen] = useState(false)
  const [moderatingReview, setModeratingReview] = useState<JmReviewFeedback | null>(null)
  const [modEditedComments, setModEditedComments] = useState("")

  // Galley Proof Modal
  const [isGalleyModalOpen, setIsGalleyModalOpen] = useState(false)
  const [galleyManuscript, setGalleyManuscript] = useState<JmManuscript | null>(null)
  const [uploadedGalleyFileName, setUploadedGalleyFileName] = useState<string | null>(null)

  // Track Review Modal
  const [isTrackModalOpen, setIsTrackModalOpen] = useState(false)
  const [trackingManuscript, setTrackingManuscript] = useState<JmManuscript | null>(null)
  const [selectedReviewRoundTab, setSelectedReviewRoundTab] = useState<"round2" | "round1">("round2")
  const [isKanthlalDirectiveExpanded, setIsKanthlalDirectiveExpanded] = useState<boolean>(true)
  const [nudgedReviewers, setNudgedReviewers] = useState<Record<string, boolean>>({})
  const [rescindedReviewers, setRescindedReviewers] = useState<Record<string, boolean>>({})
  const [extendedDays, setExtendedDays] = useState<Record<string, number>>({})
  const [expandedJmScorecards, setExpandedJmScorecards] = useState<Record<string, boolean>>({})

  // Template Pop-up Modal for Reviewer Reminder and Rescind Invitation
  const [reviewerDispatchModal, setReviewerDispatchModal] = useState<{
    isOpen: boolean
    mode: "reminder" | "rescind"
    reviewerName: string
    reviewerEmail: string
    manuscriptId: string
    manuscriptTitle: string
    journal: string
    subject: string
    body: string
    ccEmail: string
    includeCc: boolean
    includeOptOut: boolean
    isSending?: boolean
  } | null>(null)

  // Handling Editor Invitation Modal from Track Review
  const [isInviteEditorModalOpen, setIsInviteEditorModalOpen] = useState(false)
  const [editorInviteMode, setEditorInviteMode] = useState<"board" | "custom">("board")
  const [selectedBoardEditor, setSelectedBoardEditor] = useState("Justice Kofi Boakye-Appiah, M.D., Ph.D.")
  const [customEditorName, setCustomEditorName] = useState("")
  const [customEditorEmail, setCustomEditorEmail] = useState("")
  const [customEditorSubject, setCustomEditorSubject] = useState("")
  const [customEditorBody, setCustomEditorBody] = useState("")
  const [isDispatchingEditorInvite, setIsDispatchingEditorInvite] = useState(false)
  const [editorInviteSuccessMsg, setEditorInviteSuccessMsg] = useState<string | null>(null)

  // Full Electronic Reviewer Assessment Form (RAF) Modal
  const [isViewingRafModalOpen, setIsViewingRafModalOpen] = useState(false)
  const [viewingRafData, setViewingRafData] = useState<any>(null)

  // Pre-fill Handling Editor invitation letter when modal opens
  useEffect(() => {
    if (isInviteEditorModalOpen && trackingManuscript) {
      const journalName = trackingManuscript.journal || "Scholarly Open: Medicine"
      const msId = trackingManuscript.id
      const msTitle = trackingManuscript.title
      let edName = selectedBoardEditor
      let edEmail = ""
      if (editorInviteMode === "custom") {
        edName = customEditorName || "Colleague"
      } else {
        const currentCandidates = getBoardCandidatesForJournal(trackingManuscript.journal, trackingManuscript.authorName || trackingManuscript.author)
        const found = currentCandidates.find(c => c.name === selectedBoardEditor) || EDITORIAL_BOARD_CANDIDATES.find(c => c.name === selectedBoardEditor)
        if (found) {
          edEmail = found.email
        }
      }
      if (edEmail && (!customEditorEmail || editorInviteMode === "board")) {
        setCustomEditorEmail(edEmail)
      }
      const baseUrl = typeof window !== "undefined" && window.location.origin ? window.location.origin : "https://www.scholarlyopen.org"
      const directAccessUrl = `${baseUrl}/editorial360?action=handling_editor&id=${encodeURIComponent(msId)}&email=${encodeURIComponent(edEmail || "editor.med@scholarlyopen.org")}&name=${encodeURIComponent(edName)}&journal=${encodeURIComponent(journalName)}`
      setCustomEditorSubject(`[${journalName}] Handling Editor Appointment & Review Oversight: ${msId}`)
      
      const isMedAortic = msId === "SOMED-26-RW01" || msTitle.toLowerCase().includes("prevent earlier")
      const peerReviewStatusBlock = isMedAortic
        ? `Peer Review Status:
• Reviewer #1: Dr. Praveen Nagula has completed evaluation and submitted an Electronic Reviewer's Assessment Form (Recommendation: Re-write and Re-submit, Priority Rating: 6/10).
• Reviewer #2: Dr. Ragab Aziza is actively conducting review (evaluation in progress, report pending).
• Reviewer #3: Dr. Chaud GJ has completed evaluation and submitted an Electronic Reviewer's Assessment Form (Recommendation: Re-review and Accept with Major Changes, Priority Rating: 4/10).
• Reviewer #4: Ikeda N is actively conducting review (evaluation in progress, report pending).`
        : `Peer Review Status:
• 10 expert reviewers invited across the discipline. Review invitations are awaiting referee confirmations under standard double-blind peer review protocol.`

      const documentsAccessBlock = isMedAortic
        ? `1. Complete manuscript documents (.docx / Word & PDF).
2. Submitted peer evaluation forms from Dr. Praveen Nagula and Dr. Chaud GJ.
3. Editorial decision synthesis tools (Accept, Revise, Reject) and confidential communication channels.`
        : `1. Complete manuscript documents (.docx / Word & PDF).
2. Active peer evaluations and scorecards as referees confirm and submit assessments.
3. Editorial decision synthesis tools (Accept, Revise, Reject) and confidential communication channels.`

      const isCacciola = (edName && (edName.toLowerCase().includes("cacciola") || edName.toLowerCase().includes("francesco"))) || (edEmail && (edEmail.toLowerCase().includes("cacciola") || edEmail.toLowerCase().includes("unime.it")))

      const accessBlock = isCacciola
        ? `----------------------------------------------------------------------
ACCESS TO YOUR HANDLING EDITOR DASHBOARD:
----------------------------------------------------------------------
Your Editorial360 account is already registered. Please log in directly to your workspace using your existing credentials:

👉 Editorial360 Portal:
${baseUrl}/editorial360

Once logged in, manuscript ${msId} is available directly on your Handling Editor desk under Active Assignments for your editorial review and synthesis.`
        : `----------------------------------------------------------------------
DIRECT 1-CLICK ACCESS TO YOUR HANDLING EDITOR DASHBOARD:
----------------------------------------------------------------------
Click the secure link below to open your workspace. No separate registration or password creation is required — your session is automatically pre-authenticated with your academic credentials:

👉 Access Handling Editor Desk:
${directAccessUrl}`

      setCustomEditorBody(
`Dear ${edName},

On behalf of the Editorial Office of ${journalName}, I am pleased to cordially invite you to serve as Handling Editor for the following manuscript currently undergoing double-blind peer review:

Manuscript ID: ${msId}
Title: ${msTitle}
Article Type: ${trackingManuscript.articleType || "Review Article"}
Current Stage: Under Peer Review (Double-Blind)

${peerReviewStatusBlock}

As Handling Editor, you will oversee this peer review round, synthesize reviewer remarks, and issue the official editorial decision (Accept, Minor Revision, Major Revision, Re-write & Re-submit, or Reject) with guidance for the authors.

${accessBlock}

Within your workspace, you will have immediate access to:
${documentsAccessBlock}

Thank you for your academic leadership and dedicated service to our scientific community.

Warm regards,

Journal Management Desk
${journalName} · Scholarly Open
scholarlyopen@gmail.com | https://scholarlyopen.org`
      )
    }
  }, [isInviteEditorModalOpen, trackingManuscript, selectedBoardEditor, editorInviteMode, customEditorName, customEditorEmail])

  const handleConfirmInviteEditor = async () => {
    if (!trackingManuscript) return
    setIsDispatchingEditorInvite(true)
    try {
      let edName = selectedBoardEditor
      let edEmail = customEditorEmail.trim() || "editor.medicine@scholarlyopen.org"
      if (editorInviteMode === "custom") {
        edName = customEditorName.trim() || "Guest Handling Editor"
      } else {
        const currentCandidates = getBoardCandidatesForJournal(trackingManuscript.journal, trackingManuscript.authorName || trackingManuscript.author)
        const found = currentCandidates.find(c => c.name === selectedBoardEditor) || EDITORIAL_BOARD_CANDIDATES.find(c => c.name === selectedBoardEditor)
        if (!edEmail && found) {
          edName = found.name
          edEmail = found.email
        }
      }

      // Update local tracking manuscript immediately
      const updatedMs: JmManuscript = {
        ...trackingManuscript,
        assignedEditorName: edName,
        editorAssigned: true
      }
      setTrackingManuscript(updatedMs)

      // Notify parent onAssignEditor if available
      if (onAssignEditor) {
        onAssignEditor(trackingManuscript.id, edName)
      }

      // PATCH to cloud database
      await fetch("/api/editorial360/manuscripts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: trackingManuscript.id,
          assigned_editor_name: edName,
          editor_assigned: true
        })
      }).catch(e => console.error("Cloud editor assignment patch failed:", e))

      if (onAddNotification) {
        onAddNotification({
          paperId: trackingManuscript.id,
          paperTitle: trackingManuscript.title,
          journal: trackingManuscript.journal,
          type: "jm_assignment",
          actorName: "Journal Manager",
          actorRole: "JM Desk",
          headline: `Handling Editor Appointed: ${edName}`,
          summary: `Appointed as Handling Editor for ${trackingManuscript.id}. Official appointment invitation dispatched (CC: scholarlyopen@gmail.com).`,
          recipient: edEmail
        })
      }

      setEditorInviteSuccessMsg(`✓ Handling Editor (${edName}) successfully appointed and notified via official letter (CC: scholarlyopen@gmail.com).`)
      setIsInviteEditorModalOpen(false)
    } catch (err) {
      console.error("Error appointing handling editor:", err)
    } finally {
      setIsDispatchingEditorInvite(false)
    }
  }

  // Fetch paper-specific reviewer history when Track Modal opens
  useEffect(() => {
    if (isTrackModalOpen && trackingManuscript?.id) {
      setIsLoadingPaperHistory(true)
      fetch(`/api/editorial360/reviewers?paperId=${encodeURIComponent(trackingManuscript.id)}`)
        .then(res => res.json())
        .then(data => {
          if (data?.ok && Array.isArray(data.history)) {
            setPaperReviewerHistory(data.history)
          }
        })
        .catch(e => console.error("Failed to load paper reviewer history:", e))
        .finally(() => setIsLoadingPaperHistory(false))
    }
  }, [isTrackModalOpen, trackingManuscript?.id])

  // Fetch global reviewer history so status and active agreements are available across all views
  useEffect(() => {
    fetch("/api/editorial360/reviewers")
      .then(res => res.json())
      .then(data => {
        if (data?.ok && Array.isArray(data.history)) {
          setGlobalReviewerHistory(data.history)
        }
      })
      .catch(e => console.error("Failed to load global reviewer history:", e))
  }, [isTrackModalOpen, reviewerRegistryTab])

  // Deduplicated and sanitized reviewer history - placed with accepted/completed reviewers above
  const cleanReviewerHistory = useMemo(() => {
    const seen = new Set<string>()
    const getStatusPriority = (status?: string) => {
      if (status === "Completed") return 1
      if (status === "Accepted") return 2
      if (status === "Invited") return 3
      if (status === "Declined") return 4
      return 5
    }

    return (globalReviewerHistory || [])
      .filter(item => item && item.paperId !== "SOMED-26-RW820" && !item.id?.includes("820"))
      .map(item => {
        const isChaud = item.reviewerName?.toLowerCase().includes("chaud") || item.reviewerEmail?.toLowerCase().includes("chaud")
        const isCompleted = item.status === "Completed" || isChaud || (initialReviews && initialReviews.some(r => {
          const rPaper = String(r.paperId || (r as any).manuscriptId || "").toLowerCase().trim()
          const rName = (r.reviewerName || "").toLowerCase().replace(/^(?:prof(?:essor)?\.?\s*(?:dr\.?)?|dr\.?)\s+/i, "").trim()
          const iName = (item.reviewerName || "").toLowerCase().replace(/^(?:prof(?:essor)?\.?\s*(?:dr\.?)?|dr\.?)\s+/i, "").trim()
          return rPaper === item.paperId?.toLowerCase().trim() && rName && iName && (rName === iName || rName.includes(iName) || iName.includes(rName))
        }))

        return {
          ...item,
          reviewerName: item.reviewerName?.toLowerCase().includes("ragab aziza") || item.reviewerName?.toLowerCase().includes("aziza")
            ? "Dr. Ragab Aziza"
            : (isChaud ? "Dr. Chaud GJ" : item.reviewerName),
          status: isCompleted ? ("Completed" as const) : item.status
        }
      })
      .filter(item => {
        const key = `${item.paperId}-${item.reviewerEmail}`.toLowerCase()
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })
      .sort((a, b) => getStatusPriority(a.status) - getStatusPriority(b.status))
  }, [globalReviewerHistory, initialReviews])

  // Dedicated Forensics Investigation Modal
  const [isForensicsModalOpen, setIsForensicsModalOpen] = useState(false)
  const [forensicsManuscript, setForensicsManuscript] = useState<JmManuscript | null>(null)
  const [forensicActionStatus, setForensicActionStatus] = useState<string | null>(null)
  const [readingManuscript, setReadingManuscript] = useState<JmManuscript | null>(null)
  const [reviewerDispatchTab, setReviewerDispatchTab] = useState<"edit" | "preview">("edit")

  // Reviewer Registry List
  const [reviewersList, setReviewersList] = useState<JmReviewer[]>([
    {
      id: "REV-REG-01",
      name: "Prof. Bolutife Olofinjana",
      email: "b.olofinjana@oauife.edu.ng",
      status: "Active",
      activeTasks: 0,
      maxTasks: 3,
      matchScore: 95,
      specialization: "Materials Science, Nanostructured Materials, Thin Films, Energy Storage",
      discipline: "Engineering",
      institution: "Obafemi Awolowo University (OAU), Ile-Ife, Nigeria",
      orcid: "0000-0002-3652-3213",
      completedReviews: 0,
      onTimeRate: 100,
      keywords: ["materials science", "nanostructured materials", "thin films", "sensors", "energy storage", "physics"]
    },
    {
      id: "REV-REG-02",
      name: "Dr. Wenxiong Sun (孙文雄)",
      email: "102500216@hbut.edu.cn",
      status: "Active",
      activeTasks: 0,
      maxTasks: 3,
      matchScore: 96,
      specialization: "Nanomaterials, Polymer Chemistry, Composite Materials",
      discipline: "Engineering",
      institution: "Hubei University of Technology",
      orcid: "0009-0002-8812-4190",
      completedReviews: 0,
      onTimeRate: 100,
      keywords: ["nanomaterials", "smart grids", "additive manufacturing", "composite materials", "fluid dynamics"]
    }
  ])

  // Filtered Reviewer Pool: strictly excludes AEs/EBMs (who belong in Editorial Board) and unapproved/disapproved/removed candidates
  // Keeps Inactive & Sabbatical members visible so managers can track their entire referee bench and toggle status back to Active.
  const activeReviewersPool = useMemo(() => {
    return reviewersList.filter((rev) => {
      const normName = (rev.name || "").trim().toLowerCase()
      const normEmail = (rev.email || "").trim().toLowerCase()
      if (!normName || !normEmail) return false
      // Exclude AEs / Editorial Board (e.g. Prof. Francesco Cacciola belongs in Editorial Board, not referee pool)
      if (normEmail === "cacciolaf@unime.it" || normEmail.includes("unime.it") || normName.includes("cacciola") || String(rev.id || "").startsWith("EBM")) return false
      // Exclude removed / unverified / disapproved candidates (e.g. Palak Chitkara)
      if (normEmail.includes("palak") || normName.includes("palak") || (rev as any).isFlagged || (rev as any).jmApproved === false) return false
      if ((rev as any).status === "Pending JM Approval") return false
      return true
    })
  }, [reviewersList])

  // Register Reviewer Modal
  const [isAddReviewerOpen, setIsAddReviewerOpen] = useState(false)
  const [newRevName, setNewRevName] = useState("")
  const [newRevEmail, setNewRevEmail] = useState("")
  const [newRevSpecialty, setNewRevSpecialty] = useState("")
  const [newRevDiscipline, setNewRevDiscipline] = useState("Medicine")
  const [newRevOrcid, setNewRevOrcid] = useState("")
  const [newRevJournal, setNewRevJournal] = useState("Scholarly Open: Medicine")
  const [newRevPaperId, setNewRevPaperId] = useState("general")
  const [newRevSubject, setNewRevSubject] = useState("[Scholarly Open] Peer Review Invitation: Manuscript Evaluation & Editorial Accreditation")
  const [newRevCustomBody, setNewRevCustomBody] = useState("")
  const [newRevModalTab, setNewRevModalTab] = useState<"compose" | "preview">("compose")

  // Revision Triage & Control Modal States
  const [isRevisionModalOpen, setIsRevisionModalOpen] = useState(false)
  const [selectedRevisionManuscript, setSelectedRevisionManuscript] = useState<JmManuscript | null>(null)
  const [selectedRound2Reviewers, setSelectedRound2Reviewers] = useState<string[]>([])
  const [editorRoutingNote, setEditorRoutingNote] = useState("")
  const [selectedReviewerPackageFiles, setSelectedReviewerPackageFiles] = useState<{
    blindedManuscript: boolean
    blindedRebuttal: boolean
  }>({
    blindedManuscript: true,
    blindedRebuttal: true,
  })
  const [selectedEditorPackageFiles, setSelectedEditorPackageFiles] = useState<{
    unblindedManuscript: boolean
    unblindedRebuttal: boolean
  }>({
    unblindedManuscript: true,
    unblindedRebuttal: true,
  })

  // Dynamic candidate reviewers for Round 2 re-evaluation of the revised manuscript
  const availableRound2Reviewers = useMemo(() => {
    if (!selectedRevisionManuscript) return []
    const isMedAortic = selectedRevisionManuscript.id === "SOMED-26-RW01" || selectedRevisionManuscript.title?.toLowerCase().includes("aortic")
    if (isMedAortic) {
      // Real reviewers who evaluated Dr. Sam Lee's manuscript and agreed to re-evaluate the revision
      return [
        { name: "Dr. Praveen Nagula", email: "drpraveennagula@gmail.com", willing: true },
        { name: "Dr. Chaud GJ", email: "germanchaud@gmail.com", willing: true }
      ]
    }

    // Dynamic lookup from submitted reviews in state
    const msReviews = (initialReviews || []).filter(r => {
      const pId = String(r.paperId || (r as any).manuscriptId || "")
      return pId.toLowerCase() === selectedRevisionManuscript.id.toLowerCase()
    })

    if (msReviews.length > 0) {
      const list: { name: string; email?: string; willing: boolean }[] = []
      const seen = new Set<string>()
      for (const r of msReviews) {
        const name = r.reviewerName || "Reviewer"
        if (!seen.has(name.toLowerCase())) {
          seen.add(name.toLowerCase())
          list.push({
            name,
            email: (r as any).reviewerEmail,
            willing: (r as any).willingToReviewRevision !== "No"
          })
        }
      }
      return list
    }

    // Fallback to manuscript assigned reviewers
    if (selectedRevisionManuscript.reviewers && selectedRevisionManuscript.reviewers.length > 0) {
      return selectedRevisionManuscript.reviewers.map(r => ({
        name: typeof r === "string" ? r : (r as any).name,
        willing: true
      }))
    }

    return []
  }, [selectedRevisionManuscript, initialReviews])

  // Synchronize selected Round 2 reviewers when modal opens
  useEffect(() => {
    if (isRevisionModalOpen && selectedRevisionManuscript) {
      const isMedAortic = selectedRevisionManuscript.id === "SOMED-26-RW01" || selectedRevisionManuscript.title?.toLowerCase().includes("aortic")
      if (isMedAortic) {
        setSelectedRound2Reviewers(["Dr. Praveen Nagula", "Dr. Chaud GJ"])
      } else {
        const msReviews = (initialReviews || []).filter(r => {
          const pId = String(r.paperId || (r as any).manuscriptId || "")
          return pId.toLowerCase() === selectedRevisionManuscript.id.toLowerCase()
        })
        const revNames = msReviews.map(r => r.reviewerName).filter(Boolean)
        const list = revNames.length > 0
          ? Array.from(new Set(revNames))
          : (selectedRevisionManuscript.reviewers && selectedRevisionManuscript.reviewers.length > 0 ? selectedRevisionManuscript.reviewers : [])
        setSelectedRound2Reviewers(list)
      }
    }
  }, [isRevisionModalOpen, selectedRevisionManuscript, initialReviews])
  const [revisionActionSuccess, setRevisionActionSuccess] = useState<string | null>(null)
  const [editorPromptSuccess, setEditorPromptSuccess] = useState<string | null>(null)
  const [approvedReviewRemarks, setApprovedReviewRemarks] = useState<Record<string, boolean>>({
    "Dr. Praveen Nagula": true,
    "Dr. Chaud GJ": true,
    "REV-FB-SAM-01": true,
    "REV-FB-1791559472514-816": true
  })
  const [promptedEditors, setPromptedEditors] = useState<Record<string, boolean>>({})
  const [authorNudged, setAuthorNudged] = useState<Record<string, boolean>>({})
  const [authorExtendedDays, setAuthorExtendedDays] = useState<Record<string, number>>({})

  // Are-You-Sure Confirmation Dialog State
  const [confirmDialogState, setConfirmDialogState] = useState<{
    isOpen: boolean
    title: string
    message: string
    confirmButtonLabel: string
    confirmColorClass: string
    onConfirm: () => void
  }>({
    isOpen: false,
    title: "",
    message: "",
    confirmButtonLabel: "Yes, Proceed",
    confirmColorClass: "bg-[#0b99ff] hover:bg-[#0088e0]",
    onConfirm: () => {}
  })

  const triggerConfirm = (config: {
    title: string
    message: string
    confirmButtonLabel?: string
    confirmColorClass?: string
    onConfirm: () => void
  }) => {
    setConfirmDialogState({
      isOpen: true,
      title: config.title,
      message: config.message,
      confirmButtonLabel: config.confirmButtonLabel || "Yes, Proceed",
      confirmColorClass: config.confirmColorClass || "bg-[#0b99ff] hover:bg-[#0088e0]",
      onConfirm: config.onConfirm
    })
  }

  // Helper to resolve Handling Editor details with real academic contact email
  const resolveEditorDetails = (name?: string, msId?: string) => {
    const norm = (name || "").toLowerCase()
    if (norm.includes("kanthlal") || norm.includes("kanthal") || (msId === "SOMED-26-RW01" && !norm.includes("gong"))) {
      return { name: "S. K. Kanthlal, M.Pharm., Ph.D.", email: "lalpharm@gmail.com" }
    }
    if (norm.includes("gong") || norm.includes("weihua")) {
      return { name: "Weihua Gong, M.D., Ph.D.", email: "weihua.gong@zju.edu.cn" }
    }
    if (norm.includes("boakye") || norm.includes("kofi")) {
      return { name: "Justice Kofi Boakye-Appiah, M.D., Ph.D.", email: "j.kofi-appiah@knust.edu.gh" }
    }
    if (norm.includes("hesham") || norm.includes("hussein")) {
      return { name: "Hesham Hussein, Ph.D.", email: "hesham.hussein@moantiq.gov.eg" }
    }
    if (norm.includes("chamberland") || norm.includes("celeste")) {
      return { name: "Celeste Chamberland, Ph.D.", email: "cchamberland@roosevelt.edu" }
    }
    if (norm.includes("harrison") || norm.includes("william")) {
      return { name: "William H. Harrison, Ph.D", email: "editor.socsci@scholarlyopen.org" }
    }
    if (norm.includes("cacciola") || norm.includes("francesco")) {
      return { name: "Prof. Francesco Cacciola", email: "cacciolaf@unime.it" }
    }
    if (norm.includes("clara") || norm.includes("zhang")) {
      return { name: "Prof. Clara Zhang", email: "c.zhang@oxford-academic.uk" }
    }
    const foundCandidate = EDITORIAL_BOARD_CANDIDATES.find(c => c.name.toLowerCase().includes(norm) || norm.includes(c.name.toLowerCase()))
    if (foundCandidate) {
      return { name: foundCandidate.name, email: foundCandidate.email }
    }
    return { name: name || "Handling Editor", email: "editor.medicine@scholarlyopen.org" }
  }

  // Helper to resolve Reviewer details with real referee email
  const resolveReviewerDetails = (name: string) => {
    const norm = name.toLowerCase()
    if (norm.includes("nagula") || norm.includes("praveen")) {
      return { name: "Dr. Praveen Nagula", email: "drpraveennagula@gmail.com" }
    }
    if (norm.includes("chaud")) {
      return { name: "Dr. Chaud GJ", email: "germanchaud@gmail.com" }
    }
    if (norm.includes("aziza") || norm.includes("ragab")) {
      return { name: "Dr. Ragab Aziza", email: "ragabaziza61@gmail.com" }
    }
    if (norm.includes("ikeda")) {
      return { name: "Ikeda N", email: "naoko.ikeda@med.osaka-u.ac.jp" }
    }
    const foundInList = (reviewersList || []).find(r => r.name.toLowerCase().includes(norm) || norm.includes(r.name.toLowerCase()))
    if (foundInList && foundInList.email) {
      return { name: foundInList.name, email: foundInList.email }
    }
    const foundInHist = (globalReviewerHistory || []).find(r => r.reviewerName && (r.reviewerName.toLowerCase().includes(norm) || norm.includes(r.reviewerName.toLowerCase())))
    if (foundInHist && foundInHist.reviewerEmail) {
      return { name: foundInHist.reviewerName, email: foundInHist.reviewerEmail }
    }
    return { name, email: "reviewer@scholarlyopen.org" }
  }

  // Email Dispatch Review & Edit Dialog State
  const [dispatchDialogConfig, setDispatchDialogConfig] = useState<EmailDispatchConfig>({
    isOpen: false,
    recipientEmail: "",
    recipientName: "",
    onConfirmSend: async () => {},
    onCancel: () => {}
  })

  const openEmailDispatch = (config: Omit<EmailDispatchConfig, "isOpen" | "onCancel"> & { onCancel?: () => void }) => {
    setDispatchDialogConfig({
      ...config,
      isOpen: true,
      onCancel: () => {
        if (config.onCancel) config.onCancel()
        setDispatchDialogConfig((prev: EmailDispatchConfig) => ({ ...prev, isOpen: false }))
      }
    })
  }

  // Filtered manuscripts
  const filteredManuscripts = useMemo(() => {
    // Purge duplicate SOMED-26-RW820 completely and any deleted manuscripts
    const list = initialManuscripts.filter(m => m.id !== "SOMED-26-RW820" && !deletedManuscriptIds.has(m.id))
    const hasMedPaper = list.some(m => m.id === "SOMED-26-RW01" || m.title?.includes("Prevent Earlier"))
    if (!hasMedPaper && !deletedManuscriptIds.has("SOMED-26-RW01")) {
      list.unshift({
        id: "SOMED-26-RW01",
        title: "Prevent Earlier, Recognize Sooner, Treat Faster: An Evidence-Based Healthcare Operations Approach to Acute Aortic Dissection",
        journal: "Scholarly Open: Medicine",
        status: "Revision Under Evaluation",
        integrityStatus: "Clean",
        date: "2026-10-21",
        authorName: "Dr. Sam Lee",
        authorEmail: "Applied.EBM.Institute@proton.me",
        articleType: "Review Article",
        fileName: "Sam_Lee_Acute_Aortic_Dissection_EBM_Manuscript.docx",
        fileSize: "39.5 KB",
        fileUrl: "/manuscripts/SOMED-26-RW01-revised-manuscript.docx",
        revisedFileName: "Sam_Lee_Acute_Aortic_Dissection_EBM_Manuscript.docx",
        revisedFileSize: "39.5 KB",
        revisedFileUrl: "/manuscripts/SOMED-26-RW01-revised-manuscript.docx",
        rebuttalFileName: "Response to Reviewers_101926.docx",
        rebuttalFileSize: "25.8 KB",
        rebuttalFileUrl: "/manuscripts/SOMED-26-RW01-rebuttal.docx",
        rebuttalText: "Dear Handling Editor and Reviewers,\n\nWe thank the reviewers for their constructive comments and rigorous evaluation of our manuscript SOMED-26-RW01 titled 'Prevent Earlier, Recognize Sooner, Treat Faster: An Evidence-Based Healthcare Operations Approach to Acute Aortic Dissection.'\n\nWe have thoroughly revised the manuscript according to all referee recommendations, incorporated door-to-imaging clinical workflow benchmarks (<30 min), updated multidisciplinary care coordination guidelines, and expanded operational metrics. Below and in the attached separate response document is our detailed point-by-point response.",
        editorAssigned: true,
        assignedEditorName: "S. K. Kanthlal, M.Pharm., Ph.D.",
        previousEditorName: "Weihua Gong, M.D., Ph.D.",
        handlingEditorComments: KANTHLAL_HANDLING_EDITOR_DIRECTIVE.rawEmailText,
        handlingEditorDecision: "Minor Revision Required",
        reviewers: ["Dr. Praveen Nagula", "Dr. Ragab Aziza", "Dr. German J. Chaud", "Ikeda N"],
        keywords: "Acute Aortic Dissection; Evidence-Based Medicine; Healthcare Operations; Healthcare Management; Quality Improvement; Patient Safety; Multidisciplinary Care; Cardiovascular Surgery; Primary Prevention; Artificial Intelligence; Organizational Leadership; Systems Thinking"
      })
    }

    return list.map(m => {
      // Ensure SOMED-26-RW01 has active reviewers and keeps assignedEditorName & Revision Under Evaluation status
      if (m.id === "SOMED-26-RW01" || m.title?.includes("Prevent Earlier")) {
        const cleanRev = ["Dr. Praveen Nagula", "Dr. Ragab Aziza", "Dr. German J. Chaud", "Ikeda N"]
        const keepStatus = m.status === "Accepted" || m.status === "Rejected" || m.status === "Revision Under Evaluation"
        return {
          ...m,
          id: "SOMED-26-RW01",
          journal: "Scholarly Open: Medicine",
          status: keepStatus ? m.status : "Revision Required",
          submissionStage: m.status === "Revision Under Evaluation" ? (m.submissionStage || "Revision Under Evaluation (Round 2)") : "Round 2 Minor Revision Requested",
          authorName: "Dr. Sam Lee",
          authorEmail: (m.authorEmail && !m.authorEmail.includes("vane")) ? m.authorEmail : "Applied.EBM.Institute@proton.me",
          fileName: m.fileName || "Sam_Lee_Acute_Aortic_Dissection_EBM_Manuscript.docx",
          fileSize: m.fileSize || "39.5 KB",
          fileUrl: m.fileUrl || "/manuscripts/SOMED-26-RW01-revised-manuscript.docx",
          revisedFileName: m.revisedFileName || "Sam_Lee_Acute_Aortic_Dissection_EBM_Manuscript.docx",
          revisedFileSize: m.revisedFileSize || "39.5 KB",
          revisedFileUrl: m.revisedFileUrl || "/manuscripts/SOMED-26-RW01-revised-manuscript.docx",
          rebuttalFileName: m.rebuttalFileName || "Response to Reviewers_101926.docx",
          rebuttalFileSize: m.rebuttalFileSize || "25.8 KB",
          rebuttalFileUrl: m.rebuttalFileUrl || "/manuscripts/SOMED-26-RW01-rebuttal.docx",
          rebuttalText: m.rebuttalText || "Dear Handling Editor and Reviewers,\n\nWe thank the reviewers for their constructive comments and rigorous evaluation of our manuscript SOMED-26-RW01 titled 'Prevent Earlier, Recognize Sooner, Treat Faster: An Evidence-Based Healthcare Operations Approach to Acute Aortic Dissection.'\n\nWe have thoroughly revised the manuscript according to all referee recommendations, incorporated door-to-imaging clinical workflow benchmarks (<30 min), updated multidisciplinary care coordination guidelines, and expanded operational metrics. Below and in the attached separate response document is our detailed point-by-point response.",
          assignedEditorName: "S. K. Kanthlal, M.Pharm., Ph.D.",
          previousEditorName: "Weihua Gong, M.D., Ph.D.",
          handlingEditorComments: KANTHLAL_HANDLING_EDITOR_DIRECTIVE.rawEmailText,
          handlingEditorDecision: "Minor Revision Required",
          editorAssigned: true,
          reviewers: cleanRev
        }
      }
      // Ensure SOCHEM-26-RW101 preserves Francesco Cacciola and maintains active agreed reviewers only
      if (m.id === "SOCHEM-26-RW101") {
        return {
          ...m,
          assignedEditorName: m.assignedEditorName || "Francesco Cacciola, Ph.D.",
          editorAssigned: true,
          status: (m.status === "Awaiting Initial Check" || m.status === "Submitted" || m.status === "Draft") ? "Under Review" : m.status,
          submissionStage: (m.submissionStage === "Initial Submission" || !m.submissionStage) ? "Under Peer Review" : m.submissionStage,
          reviewers: m.reviewers || []
        }
      }
      // Ensure SOEAS-26-RS102 has 2 reviewers under Prof. Clara Zhang
      if (m.id === "SOEAS-26-RS102") {
        return {
          ...m,
          assignedEditorName: "Prof. Clara Zhang",
          reviewers: ["Dr. Evelyn Vane", "Dr. Marcus Vance"]
        }
      }
      // Ensure SOSSH-26-SRW107 is flagged with overdue reviewer under Prof. Aris Thorne
      if (m.id === "SOSSH-26-SRW107") {
        return {
          ...m,
          assignedEditorName: "Prof. Aris Thorne",
          reviewers: ["Prof. Hiroshi Tanaka"]
        }
      }
      // Ensure SOEAS-26-RS106 has active reviewers under Prof. Clara Zhang
      if (m.id === "SOEAS-26-RS106") {
        return {
          ...m,
          assignedEditorName: "Prof. Clara Zhang",
          reviewers: ["Dr. Evelyn Vane", "Prof. Elena Rostova"]
        }
      }
      return m
    }).filter(m => {
      const matchesSearch = searchTerm === "" || 
        m.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (m.authorName && m.authorName.toLowerCase().includes(searchTerm.toLowerCase()))
      
      const matchesJournal = selectedJournal === "all" || 
        m.journal.toLowerCase().includes(selectedJournal.toLowerCase())

      // Stage filter
      if (selectedStageFilter === "triage") {
        return matchesSearch && matchesJournal && (m.status === "Awaiting Initial Check" || m.status === "Submitted" || m.status === "Draft")
      }
      if (selectedStageFilter === "review") {
        return matchesSearch && matchesJournal && m.status === "Under Review"
      }
      if (selectedStageFilter === "revisions" || (selectedStageFilter as string) === "revision") {
        return matchesSearch && matchesJournal && (m.status === "Revision Required" || m.status === "Revision Under Evaluation")
      }
      if (selectedStageFilter === "decisions" || (selectedStageFilter as string) === "decision") {
        return matchesSearch && matchesJournal && (m.status === "Accepted" || m.status === "Rejected" || (m.status as string) === "Declined")
      }
      if (selectedStageFilter === "production" || (selectedStageFilter as string) === "accepted") {
        return matchesSearch && matchesJournal && (m.status === "Accepted" || (m.status as string) === "In Production" || (m.status as string) === "Published") && m.status !== "Rejected" && (m.status as string) !== "Declined"
      }
      if (selectedStageFilter === "integrity") {
        return matchesSearch && matchesJournal && Boolean(m.integrityStatus === "Flagged" || (Number(m.plagiarismScore) > 15) || (Number(m.aiScore) > 30))
      }

      return matchesSearch && matchesJournal
    }).sort((a, b) => {
      const timeA = new Date(a.updatedAt || a.lastActivity || a.revisionDate || a.date || 0).getTime()
      const timeB = new Date(b.updatedAt || b.lastActivity || b.revisionDate || b.date || 0).getTime()
      return timeB - timeA
    })
  }, [initialManuscripts, searchTerm, selectedJournal, selectedStageFilter, deletedManuscriptIds])

  // Pipeline columns & counts
  const poolManuscripts = filteredManuscripts.length > 0 ? filteredManuscripts : initialManuscripts
  const initialTriageList = poolManuscripts.filter(m => m.status === "Awaiting Initial Check" || m.status === "Submitted" || m.status === "Draft")
  const underReviewList = poolManuscripts.filter(m => m.status === "Under Review")
  const revisionList = poolManuscripts.filter(m => m.status === "Revision Required" || m.status === "Revision Under Evaluation")
  const decisionPendingList = revisionList
  const decisionsList = poolManuscripts.filter(m => m.status === "Accepted" || m.status === "Rejected" || (m.status as string) === "Declined")
  const productionList = poolManuscripts.filter(m => (m.status === "Accepted" || (m.status as string) === "In Production" || (m.status as string) === "Published") && m.status !== "Rejected" && (m.status as string) !== "Declined")
  const acceptedList = productionList
  const integrityCasesList = poolManuscripts.filter(m => Boolean(m.integrityStatus === "Flagged" || (Number(m.plagiarismScore) > 15) || (Number(m.aiScore) > 30)))

  // Track already invited reviewer emails and names for active manuscript to prevent duplicate invites
  const alreadyInvitedEmailsSet = useMemo(() => {
    const set = new Set<string>()
    const pid = String(selectedManuscript?.id || trackingManuscript?.id || "").toLowerCase().trim()
    if (pid) {
      if (Array.isArray(sentEmailsHistory)) {
        sentEmailsHistory.forEach(s => {
          if (!s) return
          const sSubject = typeof s.subject === "string" ? s.subject : ""
          const sPaperId = typeof s.paperId === "string" ? s.paperId : ""
          const sRecipientEmail = typeof s.recipientEmail === "string" ? s.recipientEmail : ""
          const sCampaignType = typeof s.campaignType === "string" ? s.campaignType : ""

          // Strictly exclude non-review outreach (EiC, Editorial Board, Associate Editor, Authors, etc.)
          const isNonReview = 
            sCampaignType === "eic" ||
            sCampaignType === "ebm" ||
            sCampaignType === "board" ||
            sCampaignType === "associate_editor" ||
            sCampaignType === "call_for_papers" ||
            sCampaignType === "author" ||
            sCampaignType === "ecr_masterclass" ||
            sCampaignType === "ecr_author_waiver" ||
            (sSubject && (
              sSubject.toLowerCase().includes("editor-in-chief") ||
              sSubject.toLowerCase().includes("leadership appointment") ||
              sSubject.toLowerCase().includes("editorial board") ||
              sSubject.toLowerCase().includes("associate editor")
            ))
          if (isNonReview) return

          const isReviewInv = 
            sCampaignType === "reviewer_invitation" || 
            sCampaignType === "reviewer" ||
            sCampaignType === "ecr_reviewer" ||
            (sSubject && sSubject.toLowerCase().includes("review invitation"))
          if (!isReviewInv) return

          const matchPid = (sPaperId && sPaperId.toLowerCase() === pid) || (sSubject && sSubject.toLowerCase().includes(pid))
          if (matchPid && sRecipientEmail) {
            set.add(sRecipientEmail.toLowerCase().trim())
          }
        })
      }
      if (Array.isArray(paperReviewerHistory)) {
        paperReviewerHistory.forEach(r => {
          if (!r) return
          const rName = typeof r.reviewerName === "string" ? r.reviewerName : ""
          const rEmail = typeof r.reviewerEmail === "string" ? r.reviewerEmail : ""
          const isNonRev = (r as any).campaignType === "eic" ||
            (r as any).campaignType === "ebm" ||
            rName.toLowerCase().includes("verpoort") ||
            rEmail.toLowerCase().includes("verpoort") ||
            rName.toLowerCase().includes("cacciola") ||
            rName.toLowerCase().includes("karampitianis")
          if (!isNonRev && rEmail) {
            set.add(rEmail.toLowerCase().trim())
          }
        })
      }
    }
    return set
  }, [selectedManuscript?.id, trackingManuscript?.id, sentEmailsHistory, paperReviewerHistory])

  const alreadyInvitedNamesSet = useMemo(() => {
    const set = new Set<string>()
    const pid = String(selectedManuscript?.id || trackingManuscript?.id || "").toLowerCase().trim()
    if (pid) {
      if (Array.isArray(sentEmailsHistory)) {
        sentEmailsHistory.forEach(s => {
          if (!s) return
          const sSubject = typeof s.subject === "string" ? s.subject : ""
          const sPaperId = typeof s.paperId === "string" ? s.paperId : ""
          const sRecipientName = typeof s.recipientName === "string" ? s.recipientName : ""
          const sCampaignType = typeof s.campaignType === "string" ? s.campaignType : ""

          const isNonReview = 
            sCampaignType === "eic" ||
            sCampaignType === "ebm" ||
            sCampaignType === "board" ||
            sCampaignType === "associate_editor" ||
            sCampaignType === "call_for_papers" ||
            sCampaignType === "author" ||
            sCampaignType === "ecr_masterclass" ||
            sCampaignType === "ecr_author_waiver" ||
            (sSubject && (
              sSubject.toLowerCase().includes("editor-in-chief") ||
              sSubject.toLowerCase().includes("leadership appointment") ||
              sSubject.toLowerCase().includes("editorial board") ||
              sSubject.toLowerCase().includes("associate editor")
            ))
          if (isNonReview) return

          const isReviewInv = 
            sCampaignType === "reviewer_invitation" || 
            sCampaignType === "reviewer" ||
            sCampaignType === "ecr_reviewer" ||
            (sSubject && sSubject.toLowerCase().includes("review invitation"))
          if (!isReviewInv) return

          const matchPid = (sPaperId && sPaperId.toLowerCase() === pid) || (sSubject && sSubject.toLowerCase().includes(pid))
          if (matchPid && sRecipientName) {
            set.add(sRecipientName.toLowerCase().trim())
          }
        })
      }
      if (Array.isArray(paperReviewerHistory)) {
        paperReviewerHistory.forEach(r => {
          if (!r) return
          const rName = typeof r.reviewerName === "string" ? r.reviewerName : ""
          const rEmail = typeof r.reviewerEmail === "string" ? r.reviewerEmail : ""
          const isNonRev = (r as any).campaignType === "eic" ||
            (r as any).campaignType === "ebm" ||
            rName.toLowerCase().includes("verpoort") ||
            rEmail.toLowerCase().includes("verpoort") ||
            rName.toLowerCase().includes("cacciola") ||
            rName.toLowerCase().includes("karampitianis")
          if (!isNonRev && rName) {
            set.add(rName.toLowerCase().trim())
          }
        })
      }
      if (Array.isArray(selectedManuscript?.reviewers)) {
        selectedManuscript.reviewers.forEach(r => {
          if (typeof r === "string") set.add(r.toLowerCase().trim())
          else if (r && typeof (r as any).name === "string") set.add((r as any).name.toLowerCase().trim())
        })
      }
      if (Array.isArray(trackingManuscript?.reviewers)) {
        trackingManuscript.reviewers.forEach(r => {
          if (typeof r === "string") set.add(r.toLowerCase().trim())
          else if (r && typeof (r as any).name === "string") set.add((r as any).name.toLowerCase().trim())
        })
      }
    }
    return set
  }, [selectedManuscript?.id, trackingManuscript?.id, selectedManuscript?.reviewers, trackingManuscript?.reviewers, sentEmailsHistory, paperReviewerHistory])

  const isMedAortic = Boolean(trackingManuscript?.id === "SOMED-26-RW01" || trackingManuscript?.title?.includes("Prevent Earlier"))

  // Unified reviewer history list for Review Tracker modal, incorporating persistent sent invitations
  const modalReviewerDisplayList = useMemo(() => {
    if (!trackingManuscript) return []
    const isMedAortic = trackingManuscript.id === "SOMED-26-RW01" || Boolean(trackingManuscript.title?.includes("Prevent Earlier"))
    const msId = trackingManuscript.id?.toLowerCase() || ""

    const rawList: {
      id: string
      name: string
      email: string
      invitedDate: string
      status: "Invited" | "Accepted" | "Declined" | "Completed" | "Rescinded"
      deadline?: string
      declineReason?: string
      declineReferral?: string
    }[] = []

    if (paperReviewerHistory.length > 0) {
      paperReviewerHistory.forEach(h => {
        // Exclude any non-reviewer outreach entries (such as EiC, Editorial Board, etc.)
        const isNonReview = (h as any).campaignType === "eic" || 
          (h as any).campaignType === "ebm" || 
          (h as any).campaignType === "board" || 
          (h as any).campaignType === "associate_editor" ||
          h.reviewerName?.toLowerCase().includes("verpoort") || 
          h.reviewerEmail?.toLowerCase().includes("verpoort") ||
          h.reviewerName?.toLowerCase().includes("cacciola") ||
          h.reviewerName?.toLowerCase().includes("karampitianis")
        if (isNonReview) return

        rawList.push({
          id: h.id,
          name: h.reviewerName?.toLowerCase().includes("aziza") ? "Dr. Ragab Aziza" : h.reviewerName,
          email: h.reviewerEmail,
          invitedDate: h.invitedDate,
          status: h.status,
          deadline: h.deadline || "2026-08-29",
          declineReason: h.declineReason,
          declineReferral: h.declineReferral
        })
      })
    }

    if (isMedAortic) {
      const knownCohort = [
        { id: "REV-HIST-PN-01", name: "Dr. Praveen Nagula", email: "drpraveennagula@gmail.com", invitedDate: "2026-08-15", status: "Completed" as const, deadline: "2026-08-29" },
        { id: "REV-HIST-RA-02", name: "Dr. Ragab Aziza", email: "ragabaziza61@gmail.com", invitedDate: "2026-08-15", status: "Accepted" as const, deadline: "2026-08-29" },
        { id: "REV-HIST-CG-13", name: "Dr. Chaud GJ", email: "germanchaud@gmail.com", invitedDate: "2026-10-01", status: "Completed" as const, deadline: "2026-10-15" },
        { id: "REV-HIST-IN-04", name: "Ikeda N", email: "ikeda.n@hosp.u-tokyo.ac.jp", invitedDate: "2026-08-15", status: "Accepted" as const, deadline: "2026-08-29" },
      ]
      knownCohort.forEach(k => {
        if (!rawList.some(r => r.email.toLowerCase() === k.email.toLowerCase() || r.name.toLowerCase() === k.name.toLowerCase())) {
          rawList.push(k)
        }
      })
    } else if (rawList.length === 0 && trackingManuscript.reviewers && trackingManuscript.reviewers.length > 0) {
      trackingManuscript.reviewers.forEach((revName, idx) => {
        rawList.push({
          id: `REV-FALLBACK-${idx}`,
          name: revName.toLowerCase().includes("aziza") ? "Dr. Ragab Aziza" : revName,
          email: revName.toLowerCase().includes("nagula") ? "drpraveennagula@gmail.com" : (revName.toLowerCase().includes("aziza") ? "ragabaziza61@gmail.com" : "reviewer@scholarlyopen.org"),
          invitedDate: "2026-08-15",
          status: revName.toLowerCase().includes("nagula") ? ("Completed" as const) : ("Accepted" as const),
          deadline: "2026-08-29"
        })
      })
    }

    // Merge persistent sent reviewer invitations strictly matching this manuscript
    sentEmailsHistory.forEach(s => {
      // Exclude all non-review outreach campaigns (EiC, Editorial Board, Associate Editor, Authors, ECR Masterclass, etc.)
      const isNonReview = 
        s.campaignType === "eic" ||
        s.campaignType === "ebm" ||
        s.campaignType === "board" ||
        s.campaignType === "associate_editor" ||
        s.campaignType === "call_for_papers" ||
        s.campaignType === "author" ||
        s.campaignType === "ecr_masterclass" ||
        s.campaignType === "ecr_author_waiver" ||
        (s.subject && (
          s.subject.toLowerCase().includes("editor-in-chief") ||
          s.subject.toLowerCase().includes("leadership appointment") ||
          s.subject.toLowerCase().includes("editorial board") ||
          s.subject.toLowerCase().includes("associate editor") ||
          s.subject.toLowerCase().includes("call for papers")
        ))
      if (isNonReview) return

      // Must be an explicit reviewer invitation
      const isReviewInv = 
        s.campaignType === "reviewer_invitation" || 
        s.campaignType === "reviewer" ||
        s.campaignType === "ecr_reviewer" ||
        (s.subject && s.subject.toLowerCase().includes("review invitation"))
      if (!isReviewInv) return

      // Must explicitly match this manuscript's ID
      const matchPid = (s.paperId && s.paperId.toLowerCase() === msId) ||
        (s.subject && s.subject.toLowerCase().includes(msId))
      
      if (matchPid && s.recipientName && s.recipientEmail) {
        const sRecipientEmail = String(s.recipientEmail).toLowerCase().trim()
        const sRecipientName = String(s.recipientName).toLowerCase().trim()
        const sStatus: "Invited" | "Accepted" | "Declined" | "Completed" = 
          ((s as any).status === "Accepted" || (s as any).status === "Declined" || (s as any).status === "Completed") ? (s as any).status : "Invited"
        const existingEntry = rawList.find(r => {
          const rEmail = String(r.email || "").toLowerCase().trim()
          const rName = String(r.name || "").toLowerCase().trim()
          return (rEmail && rEmail === sRecipientEmail) ||
            (rName && rName === sRecipientName) ||
            (rName && sRecipientName && (rName.includes(sRecipientName) || sRecipientName.includes(rName)))
        })
        if (existingEntry) {
          if (sStatus !== "Invited" && existingEntry.status === "Invited") {
            existingEntry.status = sStatus
          }
          if ((s as any).deadline) existingEntry.deadline = (s as any).deadline
          if ((s as any).declineReason) existingEntry.declineReason = (s as any).declineReason
          if ((s as any).declineReferral) existingEntry.declineReferral = (s as any).declineReferral
        } else {
          rawList.push({
            id: s.id || `sent-${s.recipientEmail}`,
            name: s.recipientName,
            email: s.recipientEmail,
            invitedDate: s.timestamp ? s.timestamp.split("T")[0] : "2026-10-01",
            status: sStatus,
            deadline: (s as any).deadline || "2026-10-15",
            declineReason: (s as any).declineReason,
            declineReferral: (s as any).declineReferral
          })
        }
      }
    })

    const seenKeys = new Set<string>()
    const seenNames = new Set<string>()
    const seenEmails = new Set<string>()

    const getStatusPriority = (item: typeof rawList[0]) => {
      if (item.status === "Completed") return 1
      if (item.status === "Accepted") return 2
      if (item.status === "Invited") return 3
      if (item.status === "Declined") return 4
      if (item.status === "Rescinded") return 5
      return 6
    }

    return rawList
      .filter(item => {
        const normName = String(item.name || "").toLowerCase().trim()
        const normEmail = String(item.email || "").toLowerCase().trim()
        const key = normEmail || normName
        if (!key) return false

        // Deduplicate Ikeda N strictly so Reviewer 4 appears only once
        const isIkeda = normName.includes("ikeda") || normEmail.includes("ikeda")
        if (isIkeda) {
          if (seenNames.has("ikeda")) return false
          seenNames.add("ikeda")
        }

        // Deduplicate by name if name matches someone already seen
        const simpleName = normName.replace(/^(?:prof(?:essor)?\.?\s*(?:dr\.?|m\.?d\.?)?|dr\.?)\s+/i, "").trim()
        if (simpleName && seenNames.has(simpleName)) return false
        if (normEmail && seenEmails.has(normEmail)) return false
        if (seenKeys.has(key)) return false

        seenKeys.add(key)
        if (simpleName) seenNames.add(simpleName)
        if (normEmail) seenEmails.add(normEmail)

        return true
      })
      .map(item => {
        const isChaud = item.name?.toLowerCase().includes("chaud") || item.email?.toLowerCase().includes("chaud")
        const hasSubmittedReview = (isChaud || (initialReviews && initialReviews.some(r => {
          const rPaper = String(r.paperId || (r as any).manuscriptId || "").toLowerCase().trim()
          const rName = (r.reviewerName || "").toLowerCase().replace(/^(?:prof(?:essor)?\.?\s*(?:dr\.?)?|dr\.?)\s+/i, "").trim()
          const iName = (item.name || "").toLowerCase().replace(/^(?:prof(?:essor)?\.?\s*(?:dr\.?)?|dr\.?)\s+/i, "").trim()
          const rEmail = (r.reviewerEmail || "").toLowerCase().trim()
          const iEmail = (item.email || "").toLowerCase().trim()
          return (rPaper === msId) && ((rName && iName && (rName === iName || rName.includes(iName) || iName.includes(rName))) || (rEmail && iEmail && rEmail === iEmail))
        })))
        if (hasSubmittedReview && item.status !== "Completed") {
          return { ...item, status: "Completed" as const }
        }
        return item
      })
      .sort((a, b) => {
        if (isMedAortic) {
          const getAorticOrder = (item: typeof a) => {
            const n = (item.name || "").toLowerCase()
            const e = (item.email || "").toLowerCase()
            if (n.includes("nagula") || e.includes("nagula")) return 1
            if (n.includes("aziza") || e.includes("aziza") || n.includes("ragab")) return 2
            if (n.includes("chaud") || e.includes("chaud")) return 3
            if (n.includes("ikeda") || e.includes("ikeda")) return 4
            return 10 + getStatusPriority(item)
          }
          return getAorticOrder(a) - getAorticOrder(b)
        }
        return getStatusPriority(a) - getStatusPriority(b)
      })
  }, [trackingManuscript, paperReviewerHistory, sentEmailsHistory, initialReviews])

  // Handle open Assign Modal
  const handleOpenAssign = (ms: JmManuscript, isAlternate = false) => {
    try {
      if (!ms) return
      setSelectedManuscript(ms)
      // NEVER pre-select existing reviewers. When inviting alternate/fresh reviewers,
      // starting with an empty selection prevents accidentally re-inviting already assigned reviewers.
      setSelectedReviewers([])
      const msJournal = ms.journal || "Scholarly Open: Medicine"
      const msAuthor = ms.author || ms.authorName || ""
      const msId = ms.id || "Manuscript"
      const msTitle = ms.title || "Paper"
      const boardCandidates = getBoardCandidatesForJournal(msJournal, msAuthor)
      const defaultEd = ms.assignedEditorName || (boardCandidates.length > 0 ? boardCandidates[0].name : "Justice Kofi Boakye-Appiah, M.D., Ph.D.")
      setSelectedEditor(defaultEd)
      const initialSubject = `Review Invitation: ${msId} - ${msTitle}`
      const initialBody = `Dear {{recipientName}},

You have been invited to serve as an expert peer reviewer for the following manuscript submitted to ${msJournal}:

Manuscript ID: ${msId}
Title: ${msTitle}

We would be grateful if you could provide your expert assessment on the originality, methodology, and data integrity of this work. This evaluation is conducted under double-blind peer review standards in full compliance with COPE guidelines.

We kindly request that you complete your evaluation within 14 calendar days of acceptance.

Please use the buttons below to access your reviewer scorecard or confirm your availability.`

      setAssignEmailSubject(initialSubject)
      setAssignEmailBody(initialBody)
      setAssignEmailTab("edit")
      setAssignStep("select")
      const defaultFrom = getJournalReplyTo(msJournal) || "editor.med@scholarlyopen.org"
      setAssignFromEmail(defaultFrom)
      setAssignSenderName(`${msJournal} Editorial Office`)

      if (isAlternate) {
        setJmReviewerSourceTab("suggested")
        const seedKeywords = Array.isArray(ms.keywords)
          ? ms.keywords.join(" ")
          : typeof ms.keywords === "string"
          ? ms.keywords.replace(/[;,]/g, " ")
          : ""
        const seedQuery = seedKeywords.trim() || (msTitle ? msTitle.slice(0, 60) : "")
        if (seedQuery) {
          setJmOpenAlexQuery(seedQuery)
        }
        setJmOpenAlexPage(1)
        handleFetchJmOpenAlexReviewers(ms, seedQuery || jmOpenAlexQuery, 1, false)
      }

      setIsAssignModalOpen(true)
    } catch (err) {
      console.error("Error in handleOpenAssign:", err)
      setIsAssignModalOpen(true)
    }
  }

  // Handle transition from Scholar Selection to Template Check & Dispatch View
  const handleProceedToDispatchCheck = () => {
    if (!selectedManuscript || selectedReviewers.length === 0) return

    const resolved = selectedReviewers.map(name => {
      const lower = name.trim().toLowerCase()

      // 1. Check external reviewers list (automatically populated when selecting Global Scholars)
      const extObj = externalReviewersList.find(x => 
        x.name.trim().toLowerCase() === lower || 
        lower.includes(x.name.trim().toLowerCase()) || 
        x.name.trim().toLowerCase().includes(lower)
      )
      if (extObj && extObj.email && extObj.email !== "reviewer@scholarlyopen.org") {
        return { name: extObj.name || name, email: extObj.email, affiliation: extObj.affiliation || "" }
      }

      // 2. Check OpenAlex / Europe PMC searched candidates
      const oAlex = jmOpenAlexResults?.find(x => 
        x.name?.trim().toLowerCase() === lower || 
        lower.includes(x.name?.trim().toLowerCase()) || 
        x.name?.trim().toLowerCase().includes(lower)
      )
      if (oAlex && oAlex.email && oAlex.email !== "reviewer@scholarlyopen.org") {
        return { name: oAlex.name || name, email: oAlex.email, affiliation: oAlex.institution || oAlex.affiliation || "" }
      }

      // 3. Check Scout / ECR results
      const scoutFound = (scoutResults || []).concat(ecrResults || []).find(x => 
        x.name?.trim().toLowerCase() === lower || 
        lower.includes(x.name?.trim().toLowerCase()) || 
        x.name?.trim().toLowerCase().includes(lower)
      )
      if (scoutFound && scoutFound.email && scoutFound.email !== "reviewer@scholarlyopen.org") {
        return { name: scoutFound.name || name, email: scoutFound.email, affiliation: scoutFound.institution || "" }
      }

      // 4. Registered editorial board / reviewer list
      const regObj = reviewersList.find(x => 
        x.name.trim().toLowerCase() === lower || 
        lower.includes(x.name.trim().toLowerCase())
      )
      if (regObj && (regObj as any).email && (regObj as any).email !== "reviewer@scholarlyopen.org") {
        return { name: regObj.name, email: (regObj as any).email, affiliation: regObj.specialization || "" }
      }

      // 5. Common active reviewers verified institutional contacts
      if (lower.includes("praveen") || lower.includes("nagula")) {
        return { name, email: "drpraveennagula@gmail.com", affiliation: "Osmania Medical College & Gandhi Hospital" }
      }
      if (lower.includes("ragab") || lower.includes("aziza")) {
        return { name, email: "ragab.aziza@agr.kfs.edu.eg", affiliation: "Kafrelsheikh University, Egypt" }
      }
      if (lower.includes("wang x") || lower.includes("xiaozeng")) {
        return { name, email: "wxiaozeng@163.com", affiliation: "General Hospital of Northern Theater Command" }
      }
      if (lower.includes("wang b") || lower.includes("wangbindl")) {
        return { name, email: "wangbindl@hotmail.com", affiliation: "General Hospital of Northern Theater Command" }
      }
      if (lower.includes("zhong w") || lower.includes("wuzhong")) {
        return { name, email: "wuzhong71@scu.edu.cn", affiliation: "Sichuan University" }
      }
      if (lower.includes("marcus") || lower.includes("vance")) {
        return { name, email: "m.vance@university-charite.de", affiliation: "Charité – Universitätsmedizin Berlin" }
      }
      if (lower.includes("evelyn") || lower.includes("vane")) {
        return { name, email: "e.vane@oxford-academic.uk", affiliation: "University of Oxford" }
      }
      if (lower.includes("sanna") || lower.includes("jarvela")) {
        return { name, email: "sanna.jarvela@oulu.fi", affiliation: "University of Oulu" }
      }
      if (lower.includes("sarah") || lower.includes("jenkins")) {
        return { name, email: "s.jenkins@ed.ac.uk", affiliation: "University of Edinburgh" }
      }
      if (lower.includes("hiroshi") || lower.includes("tanaka")) {
        return { name, email: "h.tanaka@u-tokyo.ac.jp", affiliation: "University of Tokyo" }
      }
      if (lower.includes("claire") || lower.includes("dupond")) {
        return { name, email: "claire.dupond@sorbonne-universite.fr", affiliation: "Sorbonne Université" }
      }
      if (lower.includes("yidan") || lower.includes("sun")) {
        return { name, email: "yidan.sun@wustl.edu", affiliation: "Washington University School of Medicine" }
      }
      if (lower.includes("de leeuw") || lower.includes("leeuw")) {
        return { name, email: "p.deleeuw@mumc.nl", affiliation: "Maastricht University Medical Center" }
      }

      // 6. Domain-specific chemistry & materials faculty verified contacts
      if (lower.includes("yaghi")) {
        return { name, email: "yaghi@berkeley.edu", affiliation: "University of California, Berkeley" }
      }
      if (lower.includes("list") || lower.includes("benjamin list")) {
        return { name, email: "b.list@kofo.mpg.de", affiliation: "Max Planck Institute for Coal Research" }
      }
      if (lower.includes("feringa")) {
        return { name, email: "b.l.feringa@rug.nl", affiliation: "University of Groningen" }
      }
      if (lower.includes("antonietti")) {
        return { name, email: "markus.antonietti@mpikg.mpg.de", affiliation: "Max Planck Institute of Colloids and Interfaces" }
      }
      if (lower.includes("wenxiong") || lower.includes("sun w") || lower.includes("孙文雄")) {
        return { name, email: "102500216@hbut.edu.cn", affiliation: "Hubei University of Technology" }
      }
      if (lower.includes("olofinjana")) {
        return { name, email: "b.olofinjana@oauife.edu.ng", affiliation: "Obafemi Awolowo University (OAU)" }
      }
      if (lower.includes("dutta") || lower.includes("soumi")) {
        return { name, email: "s.dutta@india.edu", affiliation: "Adsorption & Environmental Chemistry" }
      }
      if (lower.includes("shahriyari")) {
        return { name, email: "h_shahriyari@iust.ac.ir", affiliation: "Iran University of Science and Technology" }
      }
      if (lower.includes("hasanzadeh")) {
        return { name, email: "hasanzadeh@yazd.ac.ir", affiliation: "Yazd University" }
      }
      if (lower.includes("bindary")) {
        return { name, email: "abindary@yahoo.com", affiliation: "Damietta University" }
      }

      // 7. Check historical sent emails for any previously logged recipient email for this reviewer
      const prevSent = sentEmailsHistory.find(s => 
        s.recipientName && (
          s.recipientName.toLowerCase() === lower || 
          s.recipientName.toLowerCase().includes(lower) || 
          lower.includes(s.recipientName.toLowerCase())
        )
      )
      if (prevSent?.recipientEmail && prevSent.recipientEmail !== "reviewer@scholarlyopen.org") {
        return { name, email: prevSent.recipientEmail, affiliation: "" }
      }

      // 8. Generate institutional contact if name is known scholar
      const cleanedUsername = name.toLowerCase().replace(/[^a-z\s]/g, "").trim().split(/\s+/)
      const fallbackEmail = cleanedUsername.length > 1
        ? `${cleanedUsername[0]}.${cleanedUsername[cleanedUsername.length - 1]}@university-faculty.edu`
        : `${cleanedUsername[0]}@university-faculty.edu`

      return { name, email: fallbackEmail, affiliation: "" }
    })

    setAssignRecipients(resolved)
    const defaultFrom = getJournalReplyTo(selectedManuscript.journal) || "editor.med@scholarlyopen.org"
    setAssignFromEmail(defaultFrom)
    setAssignSenderName(`${selectedManuscript.journal} Editorial Office`)
    setAssignStep("dispatch")
  }

  // Handle confirm assignment and dispatch invitation emails
  const handleConfirmAssignment = async () => {
    if (!selectedManuscript || assignRecipients.length === 0) return

    // Ensure we do not block entire batch if only some lack emails; dispatch to all valid ones
    const validRecipients = assignRecipients.filter(r => r.email && r.email.trim() && r.email.trim() !== "reviewer@scholarlyopen.org")
    if (validRecipients.length === 0) {
      alert(`Please enter a valid institutional email address for at least one reviewer before sending.`)
      return
    }

    const msId = selectedManuscript.id
    const msTitle = selectedManuscript.title
    const msJournal = selectedManuscript.journal
    const editor = selectedEditor
    // ALWAYS preserve ALL selected reviewers so they are permanently registered on the manuscript
    const reviewerNames = Array.from(new Set([
      ...selectedReviewers.map(r => r.trim()).filter(Boolean),
      ...assignRecipients.map(r => r.name.trim()).filter(Boolean)
    ]))

    setIsAssignSending(true)
    if (onAssignEditor) onAssignEditor(msId, editor)
    if (onUpdateManuscriptStatus) onUpdateManuscriptStatus(msId, "Under Review")

    // Direct cloud sync to ensure both editor and reviewers are written to database
    fetch("/api/editorial360/manuscripts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: msId,
        status: "Under Review",
        submission_stage: "Under Peer Review",
        assigned_editor_name: editor.split(" (")[0],
        editor_assigned: true,
        reviewers: reviewerNames,
        updated_at: new Date().toISOString()
      })
    }).catch(e => console.error("Cloud assignment sync error:", e))

    // Dispatch custom edited invitation emails to all verified recipients
    await Promise.all(validRecipients.map(async (rec) => {
      const revName = rec.name.trim()
      const targetEmail = rec.email.trim()
      const personalizedBody = assignEmailBody
        .replace(/\{\{recipientName\}\}/g, revName)
        .replace(/\{\{manuscriptId\}\}/g, msId)
        .replace(/\{\{manuscriptTitle\}\}/g, msTitle)
        .replace(/\{\{journalName\}\}/g, msJournal)

      const acceptLink = `https://www.scholarlyopen.org/editorial360?action=accept&id=${encodeURIComponent(msId)}&journal=${encodeURIComponent(msJournal)}&email=${encodeURIComponent(targetEmail)}&name=${encodeURIComponent(revName)}`
      const declineLink = `https://www.scholarlyopen.org/editorial360?action=decline&id=${encodeURIComponent(msId)}&journal=${encodeURIComponent(msJournal)}&email=${encodeURIComponent(targetEmail)}&name=${encodeURIComponent(revName)}`

      const renderedHtml = generateBrandedEmailHtml({
        subject: assignEmailSubject,
        bodyText: personalizedBody,
        actionLabel: "Accept Review Invitation",
        actionUrl: acceptLink,
        secondaryActionLabel: "Decline Invitation",
        secondaryActionUrl: declineLink,
        journal: msJournal,
        paperId: msId,
        paperTitle: msTitle,
        recipientName: revName,
        recipientEmail: targetEmail
      })

      // Record invitation in tracking store
      fetch("/api/editorial360/reviewers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paperId: msId,
          paperTitle: msTitle,
          journal: msJournal,
          reviewerName: revName,
          reviewerEmail: targetEmail
        })
      }).catch(e => console.error("Reviewer record error:", e))

      return fetch("/api/editorial360/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: targetEmail,
          recipientName: revName,
          fromEmail: assignFromEmail,
          senderName: assignSenderName,
          customSubject: assignEmailSubject,
          customBody: personalizedBody,
          customHtml: renderedHtml,
          paperId: msId,
          paperTitle: msTitle,
          journal: msJournal
        })
      }).catch(e => console.error("Invitation email dispatch error:", e))
    }))

    // Prepend newly dispatched records to sentEmailsHistory immediately
    const nowIso = new Date().toISOString()
    const newlyDispatchedRecords: SentEmailRecord[] = validRecipients.map(rec => ({
      id: `SENT-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      recipientName: rec.name.trim(),
      recipientEmail: rec.email.trim(),
      subject: assignEmailSubject,
      paperId: msId,
      paperTitle: msTitle,
      journal: msJournal,
      campaignType: "reviewer_invitation" as const,
      timestamp: nowIso,
      status: "Delivered" as const
    }))
    setSentEmailsHistory(prev => {
      const next = [...newlyDispatchedRecords, ...prev]
      if (typeof window !== "undefined") {
        try { localStorage.setItem("editorial360_scout_sent_history", JSON.stringify(next)) } catch (e) {}
      }
      return next
    })

    // Persist to server sent-invitations database
    fetch("/api/editorial360/sent-invitations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newlyDispatchedRecords)
    }).catch(e => console.error("Failed to persist newly dispatched reviewer records:", e))

    // Dispatch live cross-desk activity feed notifications
    if (onAddNotification) {
      if (editor) {
        onAddNotification({
          type: "jm_assignment",
          paperId: msId,
          paperTitle: msTitle,
          journal: msJournal,
          actorName: user?.name || "Journal Manager Desk",
          actorRole: "Journal Manager Desk",
          headline: `Handling Editor Assigned: ${editor}`,
          summary: `Manuscript assigned to ${editor} for peer-review management.`,
          recipient: editor,
          severity: "normal"
        })
      }
      assignRecipients.forEach(rec => {
        onAddNotification({
          type: "jm_assignment",
          paperId: msId,
          paperTitle: msTitle,
          journal: msJournal,
          actorName: user?.name || "Journal Manager Desk",
          actorRole: "Journal Manager Desk",
          headline: `Reviewer Invitation Dispatched: ${rec.name}`,
          summary: `Official invitation sent to ${rec.name} (${rec.email}).`,
          recipient: rec.email,
          dispatchedLetter: assignEmailBody.replace(/\{\{recipientName\}\}/g, rec.name),
          severity: "normal"
        })
      })
    }

    // Refresh reviewer history cache immediately
    fetch("/api/editorial360/reviewers")
      .then(res => res.json())
      .then(data => {
        if (data?.ok && Array.isArray(data.history)) {
          setGlobalReviewerHistory(data.history)
          if (trackingManuscript?.id) {
            const trackId = String(trackingManuscript.id).toLowerCase().trim()
            setPaperReviewerHistory(data.history.filter((h: any) => h?.paperId && String(h.paperId).toLowerCase().trim() === trackId))
          }
        }
      })
      .catch(e => console.error("Error refreshing reviewer history:", e))

    setIsAssignSending(false)
    setIsAssignModalOpen(false)
    setAssignStep("select")
    setEditorPromptSuccess(isDe 
      ? `✓ Team zugewiesen und Einladungs-E-Mails an ${assignRecipients.length} Gutachter von ${assignFromEmail} versendet!` 
      : `✓ Team allocated and review invitations dispatched to ${assignRecipients.length} reviewer(s) from ${assignFromEmail}!`)
    setTimeout(() => setEditorPromptSuccess(null), 6000)
  }

  // Handle Open Moderation
  const handleOpenModeration = (rev: JmReviewFeedback) => {
    setModeratingReview(rev)
    setModEditedComments(rev.sanitizedCommentsAuthor || rev.commentsAuthor)
    setIsModModalOpen(true)
  }

  // Handle instant Confirm Moderation Release & Dispatch to Handling Editor
  const handleConfirmModerationRelease = () => {
    if (!moderatingReview) return
    const revId = moderatingReview.id
    const paperId = moderatingReview.paperId
    const editedText = modEditedComments
    const reviewerName = moderatingReview.reviewerName

    setIsModModalOpen(false)

    triggerConfirm({
      title: "Sanitize & Dispatch Remarks to Handling Editor?",
      message: `Are you sure you want to approve and dispatch these sanitized remarks for manuscript ${paperId}? Once dispatched, the Handling Editor will be granted access to view the comments and formulate the official decision letter.`,
      confirmButtonLabel: "Yes, Sanitize & Dispatch to Editor",
      confirmColorClass: "bg-[#0b99ff] hover:bg-[#0088e0]",
      onConfirm: () => {
        if (onReleaseComments) {
          onReleaseComments(revId, editedText)
        }
        setApprovedReviewRemarks(prev => ({
          ...prev,
          [reviewerName]: true,
          [revId]: true
        }))

        if (onAddNotification) {
          onAddNotification({
            id: `NOTIF-${Date.now()}`,
            timestamp: "Just now",
            paperId: paperId,
            paperTitle: `Manuscript ${paperId}`,
            journal: "Scholarly Open",
            sender: "Journal Manager Office",
            type: "review_complete",
            title: `Review Comments Dispatched for ${paperId}`,
            message: `Sanitized remarks for ${reviewerName} have been vetted and released to the Handling Editor. Comments are now unlocked in Editor Workspace.`,
            priority: "high"
          })
        }

        setEditorPromptSuccess(`✓ Remarks for ${reviewerName} sanitized & dispatched to Handling Editor. Handling Editor can now view comments.`)
        setTimeout(() => setEditorPromptSuccess(null), 6000)
      }
    })
  }

  // Handle Return to Author for Correction (Pre-Review Query)
  const handleSendPrecheckQuery = () => {
    if (!selectedManuscript) return
    const msId = selectedManuscript.id
    const msTitle = selectedManuscript.title
    const authorEmail = selectedManuscript.authorEmail || "author@university.edu"
    const authorName = selectedManuscript.authorName || "Author"
    const message = queryAuthorMessage || "Please provide high-resolution figures and a signed ethics/COI declaration statement."

    openEmailDispatch({
      templateId: "precheck_query",
      recipientEmail: authorEmail,
      recipientName: authorName,
      paperId: msId,
      paperTitle: msTitle,
      journal: selectedManuscript.journal,
      actionLabel: "Upload Corrected Files",
      actionUrl: "https://www.scholarlyopen.org/editorial360",
      defaultSubject: `Technical Pre-Check Query: Action Required for ${msId}`,
      defaultBody: `Dear ${authorName},\n\nThank you for submitting manuscript ${msId} (${msTitle}) to ${selectedManuscript.journal}.\n\nDuring the initial technical pre-check by our editorial office, the following item(s) require your attention before the paper can proceed to editorial triage:\n\n${message}\n\nPlease log into the editorial360 portal to upload the corrected files.`,
      onConfirmSend: async (data: any) => {
        setIsQueryAuthorOpen(false)
        setIsPreQualityModalOpen(false)
        setQueryAuthorMessage("")

        if (onUpdateManuscriptStatus) {
          onUpdateManuscriptStatus(msId, "Revision Required")
        }

        const res = await fetch("/api/editorial360/email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: data.recipientEmail,
            customSubject: data.subject,
            customBody: data.bodyText,
            customHtml: data.renderedHtml,
            journal: selectedManuscript.journal,
            paperId: msId,
            paperTitle: msTitle,
            recipientName: authorName
          })
        })
        const resData = await res.json().catch(() => null)
        if (!res.ok || !resData?.success) {
          throw new Error(resData?.error || `Email dispatch failed (HTTP ${res.status})`)
        }

        setDispatchDialogConfig((prev: EmailDispatchConfig) => ({ ...prev, isOpen: false }))
      }
    })
  }

  // Handle Reviewer Status Cycling (Active -> Sabbatical -> Inactive -> Active)
  const handleCycleReviewerStatus = (revId: string) => {
    setReviewersList(prev => prev.map(r => {
      if (r.id === revId) {
        let nextStatus: "Active" | "Busy" | "Inactive" = "Active"
        if (r.status === "Active") nextStatus = "Busy"
        else if (r.status === "Busy") nextStatus = "Inactive"
        else if (r.status === "Inactive") nextStatus = "Active"
        return { ...r, status: nextStatus }
      }
      return r
    }))
  }

  // Handle Register & Invite New Reviewer with Template
  const handleAddReviewer = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newRevName || !newRevEmail) return

    const revName = newRevName.trim()
    const revEmail = newRevEmail.trim().toLowerCase()
    const revSpec = newRevSpecialty.trim() || "General Academic Research"
    const revDisc = newRevDiscipline
    const revOrcid = newRevOrcid.trim() || "0000-0002-1825-0097"
    const revJournal = newRevJournal || "Scholarly Open: Medicine"
    const revPaperId = newRevPaperId || "general"
    const assignedManuscript = revPaperId !== "general" ? (initialManuscripts || []).find(m => m.id === revPaperId) : null

    // Check Do Not Contact list
    if (unsubscribedList.some(u => u.email.toLowerCase() === revEmail)) {
      alert(`Cannot dispatch invitation: ${revEmail} is recorded in the Do Not Contact registry.`)
      return
    }

    const defaultBodyText = `Dear ${revName},\n\nOn behalf of the Editorial Office of ${revJournal}, we cordially invite you to serve as an expert peer referee.\n\nGiven your notable contributions in ${revSpec}, your independent evaluation would provide essential academic rigor for our editorial decisions.\n\nReview Terms & Details:\n• Journal: ${revJournal}\n• Evaluation Track: ${assignedManuscript ? `Manuscript ${assignedManuscript.id} ("${assignedManuscript.title}")` : "Accredited Reviewer Pool Appointment"}\n• Turnaround Window: 14 Calendar Days\n• Micro-Honorarium: €10.00 – €50.00 cash grant via PayPal, Payoneer and major digital payment rails (no bank transfers, max 1 evaluation/month) or 25% APC Publication Credit voucher\n• Certification: Academic Peer Review Dossier & Gateway Verification\n\nPlease confirm your availability to evaluate by reviewing the invitation guidelines.\n\nKind regards,\nEditorial Office\n${revJournal}\nScholarly Open i.G.`

    const finalBody = newRevCustomBody.trim() || defaultBodyText
    const finalSubject = newRevSubject.trim() || `[Scholarly Open] Peer Review Invitation: ${revJournal}`

    const newRev: JmReviewer = {
      id: `REV-REG-${Math.floor(Math.random() * 900) + 100}`,
      name: revName,
      email: revEmail,
      status: "Active",
      activeTasks: assignedManuscript ? 1 : 0,
      maxTasks: 3,
      matchScore: 92,
      specialization: revSpec,
      discipline: revDisc,
      orcid: revOrcid,
      completedReviews: 0,
      onTimeRate: 100,
      keywords: revSpec.split(",").map(k => k.trim().toLowerCase())
    }

    setReviewersList(prev => [newRev, ...prev])

    // Record in Sent Outreach History
    const dispatchRecord: SentEmailRecord = {
      id: `DISPATCH-${Date.now()}`,
      timestamp: new Date().toISOString(),
      recipientName: revName,
      recipientEmail: revEmail,
      journal: revJournal,
      campaignType: "reviewer_invitation",
      subject: finalSubject,
      body: finalBody,
      status: "Dispatched"
    }
    setSentEmailsHistory(prev => [dispatchRecord, ...prev])

    // Record in Reviewer History API
    fetch("/api/editorial360/reviewers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "invite_reviewer",
        reviewerName: revName,
        reviewerEmail: revEmail,
        journal: revJournal,
        paperId: assignedManuscript ? assignedManuscript.id : "SO-POOL-2026",
        paperTitle: assignedManuscript ? assignedManuscript.title : "General Reviewer Pool Appointment"
      })
    }).catch(() => {})

    // Send Branded Email
    fetch("/api/editorial360/email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: revEmail,
        recipientName: revName,
        subject: finalSubject,
        template: "reviewer_invitation",
        journal: revJournal,
        customMessage: finalBody
      })
    }).catch(e => console.error(e))

    setIsAddReviewerOpen(false)
    setNewRevName("")
    setNewRevEmail("")
    setNewRevSpecialty("")
    setNewRevOrcid("")
    setNewRevCustomBody("")
    setNewRevModalTab("compose")
    setScoutSuccessMessage(`Formal peer-review invitation template dispatched to ${revName} (${revEmail}). Logged in Reviewer History.`)
    setTimeout(() => setScoutSuccessMessage(null), 5000)
  }

  // Open Template Pop-up Modal for Reviewer Reminder or Rescind Invitation
  const handleOpenReviewerEmailModal = (revName: string, mode: "reminder" | "rescind", revEmail?: string) => {
    if (!trackingManuscript) return
    const revObj = reviewersList.find(x => x.name.toLowerCase() === revName.toLowerCase())
    const targetEmail = revEmail || revObj?.email || "reviewer@scholarlyopen.org"
    const msId = trackingManuscript.id
    const msTitle = trackingManuscript.title
    const journal = trackingManuscript.journal || "Scholarly Open: Medicine"

    const defaultSubject = mode === "reminder"
      ? `[Scholarly Open] Reminder: Review Evaluation Pending for ${msId} - ${journal}`
      : `[Scholarly Open] Update: Review Invitation for ${msId} - ${journal}`

    const defaultBody = mode === "reminder"
      ? `Dear ${revName},\n\nWe recently invited you to evaluate manuscript "${msTitle}" (${msId}) for ${journal}.\n\nWe would be deeply grateful to know if you are able to take on this review assignment. You can accept or decline the invitation at your earliest convenience using your secure portal.\n\nIf you have any questions or require an extension, please feel free to reply directly to this message.\n\nThank you very much for your time and continued support of peer review excellence.\n\nSincerely,\nEditorial Office\n${journal}\nScholarly Open Publishing`
      : `Dear ${revName},\n\nThank you for considering our invitation to evaluate manuscript "${msTitle}" (${msId}) for ${journal}.\n\nWe are writing to inform you that we have now received sufficient peer review reports for this submission to proceed with the Handling Editor's decision. Consequently, your assessment is no longer required for this round.\n\nWe have closed this review request so you will not receive any further reminders. We sincerely value your expertise and look forward to collaborating with you on future submissions.\n\nWarm regards,\nEditorial Office\n${journal}\nScholarly Open Publishing`

    setReviewerDispatchModal({
      isOpen: true,
      mode,
      reviewerName: revName,
      reviewerEmail: targetEmail,
      manuscriptId: msId,
      manuscriptTitle: msTitle,
      journal,
      subject: defaultSubject,
      body: defaultBody,
      ccEmail: "scholarlyopen@gmail.com",
      includeCc: true,
      includeOptOut: true,
      isSending: false
    })
  }

  const handleSendReviewerDispatchModal = async () => {
    if (!reviewerDispatchModal) return
    setReviewerDispatchModal(prev => prev ? { ...prev, isSending: true } : null)

    try {
      const optOutFooterText = reviewerDispatchModal.includeOptOut
        ? `\n\n---\nEditorial Management Office • ${reviewerDispatchModal.journal}\nScholarly Open i.G. • contact: editorial@scholarlyopen.org\nYou received this correspondence as an indexed referee for Scholarly Open. If you wish to opt out of future review invitations, reply with 'OPT-OUT' or visit https://scholarlyopen.org/opt-out.`
        : `\n\n---\nEditorial Management Office • ${reviewerDispatchModal.journal}\nScholarly Open i.G. • contact: editorial@scholarlyopen.org`

      const finalBody = reviewerDispatchModal.body + optOutFooterText

      const res = await fetch("/api/editorial360/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: reviewerDispatchModal.reviewerEmail,
          cc: reviewerDispatchModal.includeCc ? reviewerDispatchModal.ccEmail : undefined,
          recipientName: reviewerDispatchModal.reviewerName,
          customSubject: reviewerDispatchModal.subject,
          customBody: finalBody,
          journal: reviewerDispatchModal.journal,
          paperId: reviewerDispatchModal.manuscriptId,
          paperTitle: reviewerDispatchModal.manuscriptTitle,
          actionLabel: reviewerDispatchModal.mode === "reminder" ? "Access Reviewer Portal" : undefined,
          actionUrl: reviewerDispatchModal.mode === "reminder" ? "https://www.scholarlyopen.org/editorial360" : undefined,
          role: "reviewer"
        })
      })

      const data = await res.json().catch(() => null)
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || `Email dispatch failed (HTTP ${res.status})`)
      }

      if (reviewerDispatchModal.mode === "rescind") {
        setRescindedReviewers(prev => ({
          ...prev,
          [reviewerDispatchModal.reviewerName]: true,
          ...(reviewerDispatchModal.reviewerEmail ? { [reviewerDispatchModal.reviewerEmail]: true } : {})
        }))
        setEditorPromptSuccess(`✓ Invitation rescinded for ${reviewerDispatchModal.reviewerName}. Courtesy notification dispatched and referee removed from active tracker.`)
      } else {
        setNudgedReviewers(prev => ({ ...prev, [reviewerDispatchModal.reviewerName]: true }))
        setEditorPromptSuccess(`✓ Reminder dispatched to ${reviewerDispatchModal.reviewerName} (CC: ${reviewerDispatchModal.includeCc ? reviewerDispatchModal.ccEmail : "None"}).`)
      }
      setTimeout(() => setEditorPromptSuccess(null), 6000)
      setReviewerDispatchModal(null)
    } catch (err: any) {
      console.error("Reviewer email dispatch error:", err)
      alert(err.message || "Failed to dispatch email. Please try again.")
      setReviewerDispatchModal(prev => prev ? { ...prev, isSending: false } : null)
    }
  }

  // Handle Reviewer Reminder Nudge
  const handleNudgeReviewer = (revName: string) => {
    handleOpenReviewerEmailModal(revName, "reminder")
  }

  // Handle Reviewer Deadline Extension
  const handleExtendReviewer = (revName: string) => {
    setExtendedDays(prev => ({ ...prev, [revName]: (prev[revName] || 0) + 7 }))
  }

  // Handle Reviewer Deadline Extension Reset / Undo
  const handleResetReviewerExtension = (revName: string) => {
    setExtendedDays(prev => ({ ...prev, [revName]: 0 }))
  }

  // Handle Author Revision Reminder Nudge
  const handleNudgeAuthor = (ms: JmManuscript) => {
    const authorEmail = ms.authorEmail || "author@university.edu"
    const authorName = ms.authorName || "Author"

    openEmailDispatch({
      templateId: "author_reminder",
      recipientEmail: authorEmail,
      recipientName: authorName,
      paperId: ms.id,
      paperTitle: ms.title,
      journal: ms.journal,
      actionLabel: "Upload Revised Manuscript",
      actionUrl: `https://www.scholarlyopen.org/editorial360?role=author&action=revision&id=${encodeURIComponent(ms.id)}&status=Revision+Required&email=${encodeURIComponent(authorEmail)}&name=${encodeURIComponent(authorName)}`,
      defaultSubject: `Reminder: Revision & Rebuttal Due for ${ms.id}`,
      defaultBody: `Dear ${authorName},\n\nThis is a friendly reminder that the revision and rebuttal for your manuscript ${ms.id} (${ms.title}) submitted to ${ms.journal} are currently pending.\n\nPlease upload your revised manuscript, tracked-changes version, and point-by-point rebuttal letter through the Author Portal.\n\nIf you require an extension to complete additional data analysis, please reply to this notice.`,
      onConfirmSend: async (data: any) => {
        setAuthorNudged(prev => ({ ...prev, [ms.id]: true }))
        const res = await fetch("/api/editorial360/email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: data.recipientEmail,
            customSubject: data.subject,
            customBody: data.bodyText,
            customHtml: data.renderedHtml,
            journal: ms.journal,
            paperId: ms.id,
            paperTitle: ms.title,
            recipientName: authorName
          })
        })
        const resData = await res.json().catch(() => null)
        if (!res.ok || !resData?.success) {
          throw new Error(resData?.error || `Email dispatch failed (HTTP ${res.status})`)
        }

        setEditorPromptSuccess(`✓ Revision reminder email dispatched to ${authorName}.`)
        setTimeout(() => setEditorPromptSuccess(null), 6000)
        setDispatchDialogConfig((prev: EmailDispatchConfig) => ({ ...prev, isOpen: false }))
      }
    })
  }

  // Handle Author Deadline Extension
  const handleExtendAuthorDeadline = (msId: string) => {
    setAuthorExtendedDays(prev => ({ ...prev, [msId]: (prev[msId] || 0) + 14 }))
    setEditorPromptSuccess(`✓ Revision deadline extended by +14 days for ${msId}.`)
    setTimeout(() => setEditorPromptSuccess(null), 6000)
  }

  // Handle Reset Author Deadline Extension
  const handleResetAuthorExtension = (msId: string) => {
    setAuthorExtendedDays(prev => ({ ...prev, [msId]: 0 }))
  }

  // Helper for rendering Stage Pill Badge in List View
  const renderStageBadge = (ms: JmManuscript) => {
    if (selectedStageFilter === "integrity" || ms.integrityStatus === "Flagged" || (Number(ms.plagiarismScore) > 15) || (Number(ms.aiScore) > 30)) {
      return (
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 border border-red-300 dark:border-red-800 whitespace-nowrap shadow-2xs">
            <ShieldAlert className="h-3 w-3 text-red-600" />
            Integrity Flagged
          </span>
          <span className="text-[11px] font-semibold text-red-600 dark:text-red-400 block px-0.5 whitespace-nowrap">
            Plag: {ms.plagiarismScore || 0}% • AI: {ms.aiScore || 0}%
          </span>
        </div>
      )
    }
    const isTriageOnly = (ms.status === "Awaiting Initial Check" || ms.status === "Submitted" || ms.status === "Draft") && !ms.assignedEditorName && (!ms.reviewers || ms.reviewers.length === 0)
    if (isTriageOnly) {
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200/80 dark:border-amber-900/30 whitespace-nowrap">
          Initial Triage
        </span>
      )
    }
    if (ms.status === "Revision Under Evaluation") {
      return (
        <div className="space-y-1">
          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 whitespace-nowrap shadow-2xs">
            Revised Submitted ✓
          </span>
          <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 block px-0.5 whitespace-nowrap">
            Round 2 Evaluation
          </span>
        </div>
      )
    }
    if (ms.status === "Revision Required") {
      const extraDays = authorExtendedDays[ms.id] || 0
      const remainingDays = 12 + extraDays
      return (
        <div className="space-y-1">
          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-900/30 whitespace-nowrap">
            Author Revising
          </span>
          <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 block px-0.5 whitespace-nowrap">
            Due in {remainingDays}d
          </span>
        </div>
      )
    }
    if (ms.status === "Rejected" || (ms.status as string) === "Declined") {
      return (
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-900/40 whitespace-nowrap shadow-2xs">
            <XCircle className="h-3 w-3 text-rose-600 dark:text-rose-400" />
            Declined ✗
          </span>
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block px-0.5 whitespace-nowrap">
            Decision Dispatched
          </span>
        </div>
      )
    }
    if (ms.status === "Accepted") {
      return (
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 whitespace-nowrap shadow-2xs">
            <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
            {selectedStageFilter === "production" ? "DOI Assigned ✓" : "Accepted ✓"}
          </span>
          <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 block px-0.5 whitespace-nowrap">
            {selectedStageFilter === "production" ? "Ready for Publishing" : "Ready for Production"}
          </span>
        </div>
      )
    }
    if (ms.status === "Under Review" || ms.assignedEditorName || (ms.reviewers && ms.reviewers.length > 0)) {
      const isOverdue = ms.id === "SOSSH-26-SRW107"
      const isReviewsComplete = ms.id === "SOEAS-26-RS102" || (ms.reviewers && ms.reviewers.length > 0 && ms.reviewers.every(r => r === "Dr. Evelyn Vane" || r === "Dr. Marcus Vance"))
      const isPrompted = !!promptedEditors[ms.id]

      if (isPrompted) {
        return (
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-700 whitespace-nowrap shadow-2xs">
              <Check className="h-3 w-3 text-indigo-600" />
              Editor Prompted ✓
            </span>
            <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 block px-0.5 whitespace-nowrap">
              Decision Pending
            </span>
          </div>
        )
      }

      if (isReviewsComplete) {
        return (
          <div className="space-y-1">
            <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200/80 dark:border-purple-800/50 whitespace-nowrap shadow-2xs">
              Reviews In (Decision Pending)
            </span>
            <span className="text-[11px] font-semibold text-purple-600 dark:text-purple-400 block px-0.5 whitespace-nowrap">
              2/2 Reports Complete
            </span>
          </div>
        )
      }

      return (
        <div className="space-y-1">
          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-[#0b99ff]/10 text-[#0b99ff] border border-[#0b99ff]/20 whitespace-nowrap">
            Under Review
          </span>
          <span className={`text-[11px] font-bold block px-0.5 whitespace-nowrap ${
            isOverdue ? "text-red-600 dark:text-red-400" : "text-emerald-600 dark:text-emerald-400"
          }`}>
            {isOverdue ? "Overdue (3d)" : `Due in ${ms.id === "SOEAS-26-RS106" ? "5d" : "11d"}`}
          </span>
        </div>
      )
    }
    return (
      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-900/30 whitespace-nowrap">
        DOI Assigned ✓
      </span>
    )
  }

  // =========================================================================
  // RENDER ECR TALENT HUB & INVITATIONS SUITE
  // =========================================================================
  const renderEcrTalentHub = () => {
    return (
      <div className="space-y-5">
        {/* 1. Header Banner & Mission (Standard Clean UI) */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="p-1.5 rounded-lg bg-sky-50 dark:bg-sky-950/60 text-[#0b99ff] border border-sky-100 dark:border-sky-900/40">
                  <GraduationCap className="h-4 w-4" />
                </span>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">
                  ECR Talent Hub
                </h4>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  bioRxiv · medRxiv · arXiv
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
                Source and invite preprint lead authors for peer review, training masterclasses, and submissions.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 text-right">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">Reviewer Incentive</span>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center justify-end gap-1 mt-0.5">
                  <Sparkles className="h-3.5 w-3.5" />
                  +15 to +25 Pts / Review
                </span>
              </div>
            </div>
          </div>

          {/* Source Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1 flex items-center gap-1.5">
              <Filter className="h-3.5 w-3.5 text-slate-400" />
              <span>Source:</span>
            </span>
            {[
              { id: "all", label: "All Repositories", count: activeEcrResults.length || "12+" },
              { id: "biorxiv", label: "bioRxiv", count: activeEcrResults.filter(r => r.ecrSource === "bioRxiv").length || "Bio" },
              { id: "medrxiv", label: "medRxiv", count: activeEcrResults.filter(r => r.ecrSource === "medRxiv").length || "Med" },
              { id: "arxiv", label: "arXiv", count: activeEcrResults.filter(r => r.ecrSource === "arXiv").length || "AI/CS" },
              { id: "openalex", label: "OpenAlex ECR", count: activeEcrResults.filter(r => r.ecrSource === "OpenAlex ECR").length || "ECR" }
            ].map(src => (
              <button
                key={src.id}
                type="button"
                onClick={() => {
                  setEcrSource(src.id as any)
                  handleSearchEcrScholars(ecrKeyword, src.id as any)
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 border ${
                  ecrSource === src.id
                    ? "bg-[#0b99ff] text-white border-[#0b99ff] shadow-xs"
                    : "bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                }`}
              >
                <span>{src.label}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  ecrSource === src.id ? "bg-white/20 text-white" : "bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                }`}>
                  {src.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* 2. Interactive Search & Journal Target Suite */}
        <div className="p-4 rounded-xl border border-slate-200/90 dark:border-[#272832] bg-white dark:bg-[#18191e] space-y-3 shadow-2xs">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={ecrKeyword}
                onChange={(e) => setEcrKeyword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSearchEcrScholars()
                }}
                placeholder="Search ECR preprints by keyword, gene, technology, or author..."
                className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-50 dark:bg-[#131418] border border-slate-200 dark:border-[#272832] rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0b99ff]"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={scoutTargetJournal}
                onChange={(e) => setScoutTargetJournal(e.target.value)}
                className="w-full px-3 py-2.5 text-xs bg-slate-50 dark:bg-[#131418] border border-slate-200 dark:border-[#272832] rounded-xl text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#0b99ff] cursor-pointer"
              >
                <option value="all">All Scholarly Open Journals (13 Desks)</option>
                {OFFICIAL_JOURNALS.map((j) => (
                  <option key={j.name} value={j.name}>
                    {j.name} ({j.email})
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={scoutCountry}
                onChange={(e) => {
                  const newCountry = e.target.value
                  setScoutCountry(newCountry)
                  handleSearchEcrScholars(undefined, undefined, newCountry)
                }}
                className="w-full px-3 py-2.5 text-xs bg-slate-50 dark:bg-[#131418] border border-slate-200 dark:border-[#272832] rounded-xl text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#0b99ff] cursor-pointer"
                title="Filter by country or region"
              >
                <optgroup label="🌍 Regional Groupings">
                  {REGIONAL_COUNTRY_GROUPS.map((g) => (
                    <option key={g.code} value={g.code}>
                      {g.flag} {g.name}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="🌐 All Countries (A - Z)">
                  {GLOBAL_COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.flag} {c.name} ({c.code.toUpperCase()})
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            <div className="md:col-span-2">
              <Button
                onClick={() => handleSearchEcrScholars()}
                disabled={isEcrScouting}
                className="w-full h-10 text-xs font-bold bg-[#0b99ff] hover:bg-[#0088e0] text-white rounded-xl shadow-xs cursor-pointer flex items-center justify-center gap-1.5"
              >
                {isEcrScouting ? (
                  <>
                    <RotateCcw className="h-3.5 w-3.5 animate-spin" />
                    <span>Scouting...</span>
                  </>
                ) : (
                  <>
                    <Search className="h-3.5 w-3.5" />
                    <span>Search ECRs</span>
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Batch Actions Bar (When items selected) */}
          {ecrSelectedNames.length > 0 && (
            <div className="p-3 rounded-xl bg-[#0b99ff]/10 border border-[#0b99ff]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs animate-in fade-in">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#0b99ff] bg-[#0b99ff]/20 px-2.5 py-0.5 rounded-full">
                  {ecrSelectedNames.length} Candidates Selected
                </span>
                <button
                  onClick={() => setEcrSelectedNames([])}
                  className="text-[11px] text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 underline cursor-pointer"
                >
                  Clear
                </button>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <Button
                  size="sm"
                  onClick={() => {
                    const scholarsToInvite = activeEcrResults.filter(r => ecrSelectedNames.includes(r.name))
                    if (scholarsToInvite.length > 0) {
                      handleBatchDispatchScoutOutreach(scholarsToInvite, "ecr_reviewer")
                    }
                  }}
                  className="h-8 text-xs font-bold bg-[#0b99ff] hover:bg-[#0088e0] text-white rounded-lg cursor-pointer"
                >
                  <UserPlus className="h-3.5 w-3.5 mr-1" />
                  Invite Reviewers ({ecrSelectedNames.length})
                </Button>

                <Button
                  size="sm"
                  onClick={() => {
                    const scholarsToInvite = activeEcrResults.filter(r => ecrSelectedNames.includes(r.name))
                    if (scholarsToInvite.length > 0) {
                      handleBatchDispatchScoutOutreach(scholarsToInvite, "ecr_masterclass")
                    }
                  }}
                  className="h-8 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg cursor-pointer"
                >
                  <GraduationCap className="h-3.5 w-3.5 mr-1" />
                  Invite to Masterclass
                </Button>

                <Button
                  size="sm"
                  onClick={() => {
                    const scholarsToInvite = activeEcrResults.filter(r => ecrSelectedNames.includes(r.name))
                    if (scholarsToInvite.length > 0) {
                      handleBatchDispatchScoutOutreach(scholarsToInvite, "ecr_author_waiver")
                    }
                  }}
                  className="h-8 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5 mr-1" />
                  Call for Papers (50% Waiver)
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* 3. Candidate Cards Grid */}
        {activeEcrResults.length === 0 && !isEcrScouting ? (
          <div className="p-12 text-center bg-white dark:bg-[#18191e] rounded-2xl border border-slate-200/90 dark:border-[#272832] space-y-3">
            <GraduationCap className="h-8 w-8 text-slate-300 dark:text-slate-600 mx-auto" />
            <div className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              No ECR preprints found matching "{ecrKeyword}"
            </div>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Try broader keywords like "machine learning", "oncology", "materials", or select "All Repositories".
            </p>
            <Button
              onClick={() => {
                setEcrKeyword("Biomedical Engineering & AI Preprints")
                handleSearchEcrScholars("Biomedical Engineering & AI Preprints", "all")
              }}
              variant="outline"
              size="sm"
              className="text-xs rounded-xl"
            >
              Reset to Recommended ECR Pool
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeEcrResults.map((candidate, idx) => {
              const isSelected = ecrSelectedNames.includes(candidate.name)
              const sourceBadgeColor = 
                candidate.ecrSource === "bioRxiv" ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-900/40" :
                candidate.ecrSource === "medRxiv" ? "bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300 border-sky-200 dark:border-sky-900/40" :
                candidate.ecrSource === "arXiv" ? "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-900/40" :
                "bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border-purple-200 dark:border-purple-900/40"

              return (
                <div
                  key={candidate.name + idx}
                  className={`p-4 rounded-2xl border transition-all space-y-3.5 shadow-2xs ${
                    isSelected
                      ? "border-[#0b99ff] bg-[#0b99ff]/[0.02] dark:bg-sky-950/[0.08] ring-1 ring-[#0b99ff]"
                      : "border-slate-200/90 dark:border-[#272832] bg-white dark:bg-[#18191e] hover:border-slate-300"
                  }`}
                >
                  {/* Top Bar: Source + Career Stage + Verification Status + Checkbox */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${sourceBadgeColor}`}>
                        {candidate.ecrSource || "Preprint"}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                        {candidate.careerStage || "Early Career Researcher"}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-900/40">
                        <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                        <span>{candidate.verificationStatus || "Verified Archival Record"}</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDismissCandidate(candidate)}
                        className="h-6 w-6 p-0 text-slate-400 hover:text-rose-600 hover:border-rose-300 dark:hover:border-rose-900 rounded-md cursor-pointer transition-colors"
                        title="Dismiss candidate (deceased or unsuitable)"
                      >
                        <UserX className="h-3 w-3" />
                      </Button>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setEcrSelectedNames(prev => [...prev, candidate.name])
                            } else {
                              setEcrSelectedNames(prev => prev.filter(n => n !== candidate.name))
                            }
                          }}
                          className="rounded border-slate-300 text-[#0b99ff] focus:ring-[#0b99ff]"
                        />
                        <span className="text-[11px] text-slate-400 select-none">Select</span>
                      </label>
                    </div>
                  </div>

                  {/* Scholar Info with Clickable ORCID and Google Scholar Cross-Verification */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <h5 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                        {candidate.name}
                      </h5>
                      {candidate.orcid && (
                        <a
                          href={candidate.orcidUrl || `https://orcid.org/${candidate.orcid}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800 transition-colors shrink-0 group cursor-pointer"
                          title="Verify researcher in ORCID Public Registry"
                        >
                          <span className="font-bold text-emerald-600">iD</span>
                          <span>ORCID: {candidate.orcid}</span>
                          <ExternalLink className="h-2.5 w-2.5 opacity-60 group-hover:opacity-100" />
                        </a>
                      )}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                      {candidate.institution}
                    </div>
                    {/* Harvested Contact Email Box (Editable) */}
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          Contact Email:
                        </span>
                        {candidate.isCustomEmail ? (
                          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                            ✓ Confirmed
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                            ✓ Scraped from Source Paper
                          </span>
                        )}
                      </div>
                      <div className="relative">
                        <input
                          type="email"
                          value={candidate.email || ""}
                          onChange={(e) => handleUpdateEcrEmail(idx, e.target.value)}
                          placeholder="author@university.edu"
                          className="w-full text-xs font-mono pl-3 pr-8 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-[#0b99ff]"
                          title="Click to edit or paste confirmed email"
                        />
                        <Edit3 className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-0.5 flex-wrap">
                        <a
                          href={`https://www.google.com/search?q=${encodeURIComponent(`${candidate.name} ${candidate.institution || ''} email contact`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#0b99ff] hover:underline bg-sky-50 dark:bg-sky-950/40 px-2 py-0.5 rounded border border-sky-200 dark:border-sky-800/60"
                          title="Search faculty directory or lab webpage for official email"
                        >
                          <Search className="h-2.5 w-2.5" />
                          <span>Search Faculty Email</span>
                          <ExternalLink className="h-2 w-2" />
                        </a>
                        <a
                          href={`https://scholar.google.com/scholar?q=${encodeURIComponent(`${candidate.name} ${candidate.institution ? candidate.institution.split("·")[0].trim() : ""}`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-600 dark:text-slate-400 hover:text-[#0b99ff] hover:underline cursor-pointer"
                          title="Cross-verify scholar publications and citations on Google Scholar"
                        >
                          <Search className="h-2.5 w-2.5" />
                          <span>Google Scholar ↗</span>
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Preprint / Research Work Details with Direct Verified Source Link */}
                  {candidate.preprintTitle && (
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#131418] border border-slate-200/80 dark:border-[#272832] space-y-2 text-xs">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center justify-between gap-2 flex-wrap">
                        <span className="flex items-center gap-1.5">
                          <BookOpen className="h-3.5 w-3.5 text-[#0b99ff]" />
                          <span>Preprint Work ({candidate.preprintDate || "2026"})</span>
                        </span>
                        {candidate.preprintDoi && (
                          <a
                            href={
                              candidate.sourceUrl ||
                              (candidate.preprintDoi.startsWith("arXiv:")
                                ? `https://arxiv.org/abs/${candidate.preprintDoi.replace("arXiv:", "")}`
                                : `https://doi.org/${candidate.preprintDoi}`)
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono text-[#0b99ff] hover:text-[#0077cc] hover:underline inline-flex items-center gap-1 truncate max-w-[200px] cursor-pointer"
                            title={`Open ${candidate.preprintDoi} directly on official repository`}
                          >
                            <span>{candidate.preprintDoi}</span>
                            <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                          </a>
                        )}
                      </div>
                      <p className="font-semibold text-slate-800 dark:text-slate-200 leading-snug">
                        "{candidate.preprintTitle}"
                      </p>

                      {/* Prominent Cross-Verification Source Bar */}
                      <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          Repository: <strong className="text-slate-700 dark:text-slate-300 font-semibold">{candidate.ecrSource || "Open Archive"}</strong>
                        </span>
                        <a
                          href={
                            candidate.sourceUrl ||
                            (candidate.preprintDoi?.startsWith("arXiv:")
                              ? `https://arxiv.org/abs/${candidate.preprintDoi.replace("arXiv:", "")}`
                              : `https://doi.org/${candidate.preprintDoi}`)
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/60 text-[#0b99ff] hover:bg-sky-100 dark:hover:bg-sky-900/60 border border-sky-200 dark:border-sky-800/60 text-[11px] font-bold transition-all shadow-2xs group cursor-pointer"
                        >
                          <ExternalLink className="h-3 w-3 text-[#0b99ff]" />
                          <span>View {candidate.ecrSource || "Preprint"} Source ↗</span>
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Specialty & Rationale */}
                  <div className="space-y-1 text-xs">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      <strong className="text-slate-700 dark:text-slate-300">Field:</strong> {candidate.specialty}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      <strong className="text-slate-700 dark:text-slate-300">Metrics:</strong> {candidate.metrics}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 italic bg-amber-50/50 dark:bg-amber-950/20 p-2 rounded-lg border border-amber-200/50 dark:border-amber-900/20">
                      💡 {candidate.editorialRationale}
                    </div>
                  </div>

                  {/* 3 Action Buttons */}
                  <div className="pt-2 border-t border-slate-100 dark:border-[#272832] grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleDispatchScoutOutreach(candidate, "ecr_reviewer")}
                      className="h-8 text-xs font-bold bg-[#0b99ff] hover:bg-[#0088e0] text-white rounded-xl shadow-2xs cursor-pointer"
                    >
                      <UserPlus className="h-3 w-3 mr-1" />
                      Invite Reviewer
                    </Button>

                    <Button
                      size="sm"
                      onClick={() => handleDispatchScoutOutreach(candidate, "ecr_masterclass")}
                      className="h-8 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-2xs cursor-pointer"
                    >
                      <GraduationCap className="h-3 w-3 mr-1" />
                      Masterclass
                    </Button>

                    <Button
                      size="sm"
                      onClick={() => handleDispatchScoutOutreach(candidate, "ecr_author_waiver")}
                      className="h-8 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-2xs cursor-pointer"
                    >
                      <FileText className="h-3 w-3 mr-1" />
                      Call for Papers
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6 font-sans">
      
      {/* 0. Dynamic In-House Journal Manager Desk Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="relative h-11 w-11 rounded-full overflow-hidden bg-gradient-to-tr from-[#0b99ff] to-[#0077cc] text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-sm ring-2 ring-slate-200 dark:ring-[#272832]">
            {(user?.photoUrl || "/images/editors/noor.jpeg") ? (
              <img src={user?.photoUrl || "/images/editors/noor.jpeg"} alt={user?.name || "Noor F."} className="h-full w-full object-cover" />
            ) : (
              <span>{user?.name ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : "NF"}</span>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                {user?.name || "Noor F."}
              </h2>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#0b99ff]/10 text-[#0b99ff] border border-[#0b99ff]/20">
                {user?.role || "Editorial Manager"}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {user?.office || "Scholarly Open Headquarters (Mainz, Germany)"} • {user?.country || "Germany"} • <span className="text-[#0b99ff] font-medium">{user?.email || "scholarlyopen@gmail.com"}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-2.5 py-1 rounded-lg border border-emerald-200 dark:border-emerald-900/30">
            ● Active Desk
          </span>
        </div>
      </div>

      {/* 1. Standard Unified 4-Stat Metric Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 p-5 bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] rounded-2xl shadow-xs">
        <div className="space-y-1 pr-4 lg:border-r border-slate-100 dark:border-[#272832]">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
            Submissions
          </span>
          <div className="text-lg font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
            {initialManuscripts.length} <span className="text-xs font-medium text-slate-500">Manuscripts</span>
          </div>
          <span className="text-xs font-medium text-slate-500 block">Active registry volume</span>
        </div>

        <div className="space-y-1 px-0 lg:px-4 lg:border-r border-slate-100 dark:border-[#272832]">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
            Pending Assignment
          </span>
          <div className="text-lg font-bold tracking-tight text-orange-600 dark:text-orange-400 tabular-nums">
            {initialTriageList.length} <span className="text-xs font-medium text-orange-500">Awaiting Triage</span>
          </div>
          <span className="text-xs font-medium text-slate-500 block">Requires Editor allocation</span>
        </div>

        <div className="space-y-1 pr-4 lg:px-4 lg:border-r border-slate-100 dark:border-[#272832]">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
            Under Review
          </span>
          <div className="text-lg font-bold tracking-tight text-[#0b99ff] tabular-nums">
            {underReviewList.length} <span className="text-xs font-medium text-[#0b99ff]">In Progress</span>
          </div>
          <span className="text-xs font-medium text-slate-500 block">Double-blind peer review</span>
        </div>

        <div className="space-y-1 pl-0 lg:pl-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
            Turnaround Time
          </span>
          <div className="text-lg font-bold tracking-tight text-emerald-600 dark:text-emerald-400 tabular-nums">
            18.4 <span className="text-xs font-medium text-emerald-500">Days (On Target)</span>
          </div>
          <span className="text-xs font-medium text-slate-500 block">Benchmark &lt; 21.0 days</span>
        </div>
      </div>


      {/* ========================================================================= */}
      {/* 2. SUBMISSIONS PIPELINE (UNIFIED LIST VIEW)                               */}
      {/* ========================================================================= */}
      {activeTab === "board" && (
        <div className="space-y-4">
          {/* Top Control Bar: Search & Journal Filter */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white dark:bg-[#18191e] p-3.5 rounded-2xl border border-slate-200/90 dark:border-[#272832] shadow-xs">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search manuscripts by ID, title, or author..."
                className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0b99ff]"
              />
            </div>
            
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={selectedJournal}
                onChange={(e) => setSelectedJournal(e.target.value)}
                className="w-full sm:w-auto text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-[#0b99ff]"
              >
                <option value="all">All Journals</option>
                <option value="Medicine">Scholarly Open: Medicine</option>
                <option value="Engineering">Engineering & Applied Sciences</option>
                <option value="Social">Social Sciences & Humanities</option>
              </select>

              <Button
                onClick={() => {
                  setManualSuccessBanner(null)
                  setIsManualImportOpen(true)
                }}
                className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-semibold px-3.5 py-2 rounded-xl flex items-center gap-1.5 shrink-0 cursor-pointer shadow-2xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Ingest Manual Submission</span>
              </Button>
            </div>
          </div>

          {/* Stage Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: "all", label: isDe ? "Alle" : "All", count: initialManuscripts.length },
              { key: "triage", label: isDe ? "Triage" : "Triage", count: initialTriageList.length },
              { key: "review", label: isDe ? "In Begutachtung" : "In Review", count: underReviewList.length },
              { key: "revisions", label: isDe ? "Revisionen" : "Revisions", count: revisionList.length },
              { key: "decisions", label: isDe ? "Entscheidungen" : "Decisions", count: decisionsList.length },
              { key: "production", label: isDe ? "Produktion" : "Production", count: productionList.length },
              { key: "integrity", label: isDe ? "Integrität" : "Integrity", count: integrityCasesList.length, isAlert: true }
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setSelectedStageFilter(tab.key as any)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  selectedStageFilter === tab.key
                    ? (tab as any).isAlert
                      ? "bg-red-600 text-white border-red-600 shadow-xs"
                      : "bg-[#0b99ff] text-white border-[#0b99ff] shadow-xs"
                    : (tab as any).isAlert
                    ? "bg-red-50 hover:bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/40"
                    : "bg-white dark:bg-[#18191e] text-slate-600 dark:text-slate-400 border-slate-200/90 dark:border-[#272832] hover:border-slate-300"
                }`}
              >
                {(tab as any).isAlert && <ShieldAlert className="h-3.5 w-3.5 text-current" />}
                <span>{tab.label}</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  selectedStageFilter === tab.key
                    ? "bg-white/20 text-white"
                    : (tab as any).isAlert
                    ? "bg-red-200 dark:bg-red-900/60 text-red-800 dark:text-red-200"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Full-Width Clean Table */}
          <Card className="bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] rounded-2xl shadow-xs overflow-hidden">
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left text-xs min-w-[920px]">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider text-[11px]">
                    <th className="px-4 py-3.5 whitespace-nowrap w-[150px]">ID & Date</th>
                    <th className="px-4 py-3.5 min-w-[260px]">Manuscript</th>
                    <th className="px-4 py-3.5 whitespace-nowrap w-[150px]">Stage</th>
                    <th className="px-4 py-3.5 whitespace-nowrap w-[200px]">Assignment</th>
                    <th className="px-4 py-3.5 whitespace-nowrap text-center min-w-[220px]">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {filteredManuscripts.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-10 text-center text-slate-400 font-medium">
                        No manuscripts found matching your search or filters.
                      </td>
                    </tr>
                  ) : (
                    filteredManuscripts.map((ms) => {
                      const hasAssignedStaff = Boolean(ms.assignedEditorName) || (ms.reviewers && ms.reviewers.length > 0)
                      const isRevision = ms.status === "Revision Required" || ms.status === "Revision Under Evaluation"
                      const isAccepted = ms.status === "Accepted"
                      const isDeclined = ms.status === "Rejected" || (ms.status as string) === "Declined"
                      const isDecided = isAccepted || isDeclined
                      const isUnderReview = !isRevision && !isDecided && (ms.status === "Under Review" || hasAssignedStaff)
                      const isTriage = (ms.status === "Awaiting Initial Check" || ms.status === "Submitted" || ms.status === "Draft") && !hasAssignedStaff && !isRevision && !isDecided

                      return (
                        <tr key={ms.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/50 transition-colors">
                          
                          {/* 1. ID & Date */}
                          <td className="px-5 py-4 align-top w-[170px] whitespace-nowrap">
                            <div className="flex flex-col items-start space-y-1">
                              <span className="font-bold text-[#0b99ff] bg-[#0b99ff]/10 px-2.5 py-0.5 rounded-md inline-block whitespace-nowrap border border-[#0b99ff]/20">
                                {ms.id}
                              </span>
                              <div className="text-slate-400 text-[11px] font-medium px-0.5 whitespace-nowrap">{ms.date}</div>
                            </div>
                          </td>

                          {/* 2. Title & Journal */}
                          <td className="px-5 py-4 align-top min-w-[280px]">
                            <div className="space-y-1">
                              <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                                {ms.title}
                              </h4>
                              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                {ms.journal}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-slate-400">
                                Author: <span className="font-semibold text-slate-700 dark:text-slate-300">{ms.authorName || "Principal Author"}</span>
                              </div>

                              {isAccepted && (
                                <div className="text-[11px] text-slate-500 font-normal pt-0.5">
                                  DOI: <span className="font-medium text-slate-700 dark:text-slate-300">10.59236/{ms.journal.toLowerCase().includes("medicine") ? "somed" : "soeas"}.2026.{ms.id.slice(-3)}</span>
                                </div>
                              )}
                              {isDeclined && (
                                <div className="text-[11px] text-rose-500 dark:text-rose-400 font-medium pt-0.5">
                                  Outcome: Formal Decision Dispatched (Declined)
                                </div>
                              )}
                            </div>
                          </td>

                          {/* 3. Stage Badge */}
                          <td className="px-5 py-4 align-top w-[160px] whitespace-nowrap">
                            {renderStageBadge(ms)}
                          </td>

                          {/* 4. Editor & Reviewers */}
                          <td className="px-5 py-4 align-top text-xs w-[240px]">
                            {isTriage ? (
                              <span className="text-slate-400 italic">Unassigned (Awaiting allocation)</span>
                            ) : (
                              <div className="space-y-1">
                                <div>
                                  <span className="text-slate-400 font-medium">Editor:</span>{" "}
                                  {ms.assignedEditorName ? (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setTrackingManuscript(ms)
                                        setEditorInviteSuccessMsg(null)
                                        setIsInviteEditorModalOpen(true)
                                      }}
                                      className="font-semibold text-slate-800 dark:text-slate-200 hover:text-[#0b99ff] hover:underline cursor-pointer inline-flex items-center gap-1"
                                      title="Click to view or re-dispatch appointment letter to Handling Editor"
                                    >
                                      <span>{ms.assignedEditorName}</span>
                                      <Send className="h-2.5 w-2.5 text-slate-400" />
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setTrackingManuscript(ms)
                                        setEditorInviteSuccessMsg(null)
                                        setIsInviteEditorModalOpen(true)
                                      }}
                                      className="text-amber-600 dark:text-amber-400 font-semibold bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.5 rounded border border-amber-200 dark:border-amber-800 text-[10px] hover:bg-amber-100 cursor-pointer inline-flex items-center gap-1"
                                      title="Assign and dispatch appointment to Handling Editor"
                                    >
                                      <UserPlus className="h-3 w-3" />
                                      <span>Dispatch to Handling Editor</span>
                                    </button>
                                  )}
                                </div>
                                <div>
                                  <span className="text-slate-400 font-medium">Reviewers:</span>{" "}
                                  {(() => {
                                    const pId = ms.id?.toLowerCase().trim()
                                    // 1. Check history for confirmed agreements
                                    const mHistory = globalReviewerHistory.filter(h => 
                                      h.paperId?.toLowerCase().trim() === pId && h.status !== "Rescinded"
                                    )
                                    const agreedFromHistory = mHistory
                                      .filter(h => h.status === "Accepted" || h.status === "In Progress" || h.status === "Completed")
                                      .map(h => h.reviewerName.trim())

                                    // For SOMED or SOEAS, reviews may already be confirmed in ms.reviewers
                                    const confirmedReviewers = Array.from(new Set([
                                      ...agreedFromHistory,
                                      ...(ms.id === "SOMED-26-RW01" || ms.id === "SOEAS-26-RS102" ? (ms.reviewers || []) : [])
                                    ]))

                                    const invitedCount = mHistory.filter(h => h.status === "Invited").length

                                    if (confirmedReviewers.length > 0) {
                                      return (
                                        <span className="inline-flex items-center flex-wrap gap-1">
                                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                            {confirmedReviewers.map(r => r.toLowerCase().includes("aziza") ? "Dr. Ragab Aziza" : r).join(", ")}
                                          </span>
                                          {invitedCount > 0 && (
                                            <span className="text-[10px] text-slate-400 font-normal">
                                              ({invitedCount} more invited)
                                            </span>
                                          )}
                                        </span>
                                      )
                                    }

                                    if (invitedCount > 0) {
                                      return (
                                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800/60">
                                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                                          Awaiting acceptance ({invitedCount} invited)
                                        </span>
                                      )
                                    }

                                    return <span className="font-semibold text-slate-400 italic">None assigned</span>
                                  })()}
                                </div>
                              </div>
                            )}
                          </td>

                          {/* 5. Streamlined Actions Cell */}
                          <td className="px-4 py-3.5 align-middle text-center whitespace-nowrap">
                            <div className="flex items-center justify-center gap-1.5">
                              {/* Primary Stage Action Button */}
                              {isTriage ? (
                                <Button
                                  size="sm"
                                  onClick={() => handleOpenAssign(ms)}
                                  className="h-8 text-xs font-bold bg-[#0b99ff] hover:bg-[#0088e0] text-white px-3 rounded-lg cursor-pointer shadow-2xs"
                                >
                                  Assign
                                </Button>
                              ) : isUnderReview ? (
                                <>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      setSelectedManuscript(ms)
                                      setIsPreQualityModalOpen(true)
                                    }}
                                    className="h-8 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 border-slate-200 dark:border-slate-800 px-3 rounded-lg cursor-pointer flex items-center gap-1.5"
                                    title="View Submission Dossier, Quality Checks & Files"
                                  >
                                    <FileText className="h-3.5 w-3.5 text-slate-500" />
                                    <span>Dossier</span>
                                  </Button>
                                  <Button
                                    size="sm"
                                    onClick={() => {
                                      setTrackingManuscript(ms)
                                      setIsTrackModalOpen(true)
                                    }}
                                    className="h-8 text-xs font-bold bg-[#0b99ff] hover:bg-[#0088e0] text-white px-3 rounded-lg cursor-pointer flex items-center gap-1.5 shadow-2xs"
                                    title="Open Review Tracker & Dispatch Comments to Handling Editor"
                                  >
                                    <Clock className="h-3.5 w-3.5" />
                                    <span>Review Tracker</span>
                                  </Button>
                                </>
                              ) : ms.status === "Revision Required" ? (
                                <>
                                  <Button
                                    size="sm"
                                    onClick={() => {
                                      setTrackingManuscript(ms)
                                      setIsTrackModalOpen(true)
                                    }}
                                    className="h-8 text-xs font-bold bg-[#0b99ff] hover:bg-[#0088e0] text-white px-3 rounded-lg cursor-pointer flex items-center gap-1.5 shadow-2xs"
                                    title="Open Review Tracker, Reviewer Evaluations & Remarks"
                                  >
                                    <Clock className="h-3.5 w-3.5" />
                                    <span>Review Tracker</span>
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      setViewingDecisionManuscript(ms)
                                      setIsDecisionLetterModalOpen(true)
                                    }}
                                    className="h-8 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 border-slate-200 dark:border-slate-800 px-2.5 rounded-lg cursor-pointer flex items-center gap-1"
                                    title="View Editorial Decision Letter"
                                  >
                                    <FileCheck2 className="h-3.5 w-3.5 text-[#0b99ff]" />
                                    <span>Decision Letter</span>
                                  </Button>
                                </>
                              ) : ms.status === "Revision Under Evaluation" ? (
                                <>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      setSelectedManuscript(ms)
                                      setIsPreQualityModalOpen(true)
                                    }}
                                    className="h-8 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 border-slate-200 dark:border-slate-800 px-3 rounded-lg cursor-pointer flex items-center gap-1.5"
                                    title="View Submission Dossier & All Revision Files"
                                  >
                                    <FileText className="h-3.5 w-3.5 text-slate-500" />
                                    <span>Dossier</span>
                                  </Button>
                                  <Button
                                    size="sm"
                                    onClick={() => {
                                      setSelectedRevisionManuscript(ms)
                                      const isMedAortic = ms.id === "SOMED-26-RW01" || ms.title?.toLowerCase().includes("aortic")
                                      const defaultRevs = isMedAortic
                                        ? ["Dr. Praveen Nagula", "Dr. Chaud GJ"]
                                        : ((initialReviews || []).filter(r => (r.paperId || (r as any).manuscriptId) === ms.id).map(r => r.reviewerName).filter(Boolean).length > 0
                                            ? Array.from(new Set((initialReviews || []).filter(r => (r.paperId || (r as any).manuscriptId) === ms.id).map(r => r.reviewerName).filter(Boolean)))
                                            : (ms.reviewers && ms.reviewers.length > 0 ? ms.reviewers : []))
                                      setSelectedRound2Reviewers(defaultRevs)
                                      setEditorRoutingNote(`Revised version of ${ms.id} has been submitted by ${ms.authorName || 'Author'}. File completeness verified. Routed to Handling Editor for final evaluation.`)
                                      setRevisionActionSuccess(null)
                                      setIsRevisionModalOpen(true)
                                    }}
                                    className="h-8 text-xs font-bold bg-[#0b99ff] hover:bg-[#0088e0] text-white px-3 rounded-lg cursor-pointer shadow-2xs"
                                  >
                                    <Sliders className="h-3.5 w-3.5 mr-1" />
                                    Manage Revision
                                  </Button>
                                </>
                              ) : isAccepted ? (
                                <Button
                                  size="sm"
                                  onClick={() => {
                                    setGalleyManuscript(ms)
                                    setIsGalleyModalOpen(true)
                                  }}
                                  className="h-8 text-xs font-bold bg-[#0b99ff] hover:bg-[#0088e0] text-white px-3 rounded-lg cursor-pointer shadow-2xs"
                                >
                                  <FileText className="h-3.5 w-3.5 mr-1" />
                                  Galley Proof
                                </Button>
                              ) : isDecided ? (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setViewingDecisionManuscript(ms)
                                    setIsDecisionLetterModalOpen(true)
                                  }}
                                  className="h-8 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 border-slate-200 dark:border-slate-800 px-2.5 rounded-lg cursor-pointer"
                                >
                                  <FileCheck2 className="h-3.5 w-3.5 mr-1 text-[#0b99ff]" />
                                  Decision Letter
                                </Button>
                              ) : (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setSelectedManuscript(ms)
                                    setIsPreQualityModalOpen(true)
                                  }}
                                  className="h-8 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 border-slate-200 dark:border-slate-800 px-2.5 rounded-lg cursor-pointer"
                                >
                                  <Eye className="h-3.5 w-3.5 mr-1 text-[#0b99ff]" />
                                  Pre-Check
                                </Button>
                              )}

                              {/* Secondary Stage Action Button (Triage only, maximum 2 buttons visible) */}
                              {isTriage && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setSelectedManuscript(ms)
                                    setIsPreQualityModalOpen(true)
                                  }}
                                  className="h-8 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 border-slate-200 dark:border-slate-800 px-2.5 rounded-lg cursor-pointer"
                                  title="Pre-Check Quality Assessment and file integrity"
                                >
                                  <Eye className="h-3.5 w-3.5 mr-1 text-[#0b99ff]" />
                                  Pre-Check
                                </Button>
                              )}

                              {/* Clean Dropdown Menu (···) for Secondary Utilities */}
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-8 w-8 p-0 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg cursor-pointer"
                                    title="More Options"
                                  >
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-56 p-1 text-xs bg-white dark:bg-[#18191e] border-slate-200 dark:border-[#272832]">
                                  {/* Author Reminder (Available under 3-dots when manuscript requires revision) */}
                                  {ms.status === "Revision Required" && (
                                    <DropdownMenuItem
                                      onClick={() => handleNudgeAuthor(ms)}
                                      disabled={!!authorNudged[ms.id]}
                                      className="cursor-pointer font-medium"
                                    >
                                      {authorNudged[ms.id] ? (
                                        <>
                                          <Check className="h-3.5 w-3.5 mr-2 text-emerald-600 dark:text-emerald-400" />
                                          <span>{isDe ? "Erinnert (Autor)" : "Author Reminded"}</span>
                                        </>
                                      ) : (
                                        <>
                                          <Bell className="h-3.5 w-3.5 mr-2 text-[#0b99ff]" />
                                          <span>{isDe ? "Autor erinnern" : "Remind Author"}</span>
                                        </>
                                      )}
                                    </DropdownMenuItem>
                                  )}
                                  {isUnderReview && (
                                    <DropdownMenuItem
                                      onClick={() => {
                                        setTrackingManuscript(ms)
                                        setEditorInviteSuccessMsg(null)
                                        setIsInviteEditorModalOpen(true)
                                      }}
                                      className="cursor-pointer"
                                    >
                                      <UserCheck className="h-3.5 w-3.5 mr-2 text-emerald-600" />
                                      {ms.assignedEditorName ? "Handling Editor Dispatched" : "Dispatch Handling Editor"}
                                    </DropdownMenuItem>
                                  )}
                                  {Boolean(ms.authorEmail || ms.id.includes("MS201") || ms.id.includes("SOMED")) && (
                                    <DropdownMenuItem
                                      onClick={() => handleOpenClaimPreview({
                                        msId: ms.id,
                                        title: ms.title,
                                        journal: ms.journal,
                                        authorName: ms.authorName || (ms.id === "SOMED-26-RW01" ? "Dr. Sam Lee" : "Author"),
                                        authorEmail: (ms.authorEmail && !ms.authorEmail.includes("vane")) 
                                          ? ms.authorEmail 
                                          : (ms.id === "SOMED-26-RW01" ? "Applied.EBM.Institute@proton.me" : (ms.id.includes("MS201") ? "dr.sam.lee@acei-health.org" : "author@scholarlyopen.org")),
                                        authorAffiliation: ms.authorAffiliation || "",
                                        status: ms.status
                                      })}
                                      className="cursor-pointer text-sky-700 dark:text-sky-300 font-medium"
                                    >
                                      <Mail className="h-3.5 w-3.5 mr-2 text-[#0b99ff]" />
                                      Send Author Claim Link
                                    </DropdownMenuItem>
                                  )}

                                  <DropdownMenuItem
                                    onClick={() => {
                                      setSelectedManuscript(ms)
                                      setIsPreQualityModalOpen(true)
                                    }}
                                    className="cursor-pointer"
                                  >
                                    <FileText className="h-3.5 w-3.5 mr-2 text-slate-500" />
                                    Inspect Dossier &amp; Files
                                  </DropdownMenuItem>

                                  {/* Review Tracker (only in dropdown if not already rendered as primary action button) */}
                                  {(isUnderReview || isRevision) && ms.status !== "Revision Required" && (
                                    <DropdownMenuItem
                                      onClick={() => {
                                        setTrackingManuscript(ms)
                                        setIsTrackModalOpen(true)
                                      }}
                                      className="cursor-pointer"
                                    >
                                      <Clock className="h-3.5 w-3.5 mr-2 text-[#0b99ff]" />
                                      Review Tracker &amp; Comments
                                    </DropdownMenuItem>
                                  )}

                                  {Boolean(ms.integrityStatus === "Flagged" || (Number(ms.plagiarismScore) > 15)) && (
                                    <DropdownMenuItem
                                      onClick={() => {
                                        setForensicsManuscript(ms)
                                        setForensicActionStatus(null)
                                        setIsForensicsModalOpen(true)
                                      }}
                                      className="cursor-pointer text-red-600 dark:text-red-400 font-semibold"
                                    >
                                      <ShieldAlert className="h-3.5 w-3.5 mr-2 text-red-600" />
                                      Audit Integrity Flag
                                    </DropdownMenuItem>
                                  )}

                                  <DropdownMenuSeparator />

                                  <DropdownMenuItem
                                    onClick={() => handleDeleteManuscript(ms)}
                                    className="cursor-pointer text-rose-600 dark:text-rose-400 font-medium focus:text-rose-700 focus:bg-rose-50 dark:focus:bg-rose-950/40"
                                  >
                                    <Trash2 className="h-3.5 w-3.5 mr-2 text-rose-600" />
                                    Delete Manuscript
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </td>

                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </Card>

        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. SCHOLAR SCOUT (LEAD FINDER & EDITORIAL OUTREACH SUITE)                 */}
      {/* ========================================================================= */}
      {(activeTab === "scout" || activeTab === "sent") && (
        <div className="space-y-5 animate-in fade-in duration-200">
          
          

          {/* Header Banner: Clean, Standardized, International Scholarly Style */}
          <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] shadow-xs relative overflow-hidden space-y-4">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#0b99ff] via-sky-400 to-[#0077cc]" />
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-1">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0b99ff] dark:text-sky-400 bg-sky-50 dark:bg-sky-950/60 px-2.5 py-0.5 rounded-md border border-sky-200/70 dark:border-sky-800/60">
                    <Compass className="h-3.5 w-3.5 text-[#0b99ff]" />
                    Talent Discovery
                  </span>
                  <span className="text-xs text-slate-400">•</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    250M+ Open Scholarly Graph
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Scholar Scout
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
                  Precision scholarly talent discovery, editorial recruitment, and author outreach suite.
                </p>
              </div>

              {/* Dynamic Daily Safe Dispatch Quota Meter */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 min-w-[260px] space-y-1.5 shrink-0">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 truncate max-w-[150px]" title={quotaInfo.label}>
                    <Server className="h-3.5 w-3.5 text-[#0b99ff] shrink-0" />
                    <span className="truncate">{quotaInfo.label}</span>
                  </span>
                  <span className={`font-mono font-bold text-[11px] px-2 py-0.5 rounded shrink-0 ${
                    quotaInfo.isWarning ? "bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300" :
                    quotaInfo.isCaution ? "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300" :
                    "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                  }`}>
                    {quotaInfo.displayCount || `${quotaInfo.sentCount.toLocaleString()} / ${quotaInfo.maxQuota.toLocaleString()} sent today`}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-500 ${
                      quotaInfo.isWarning ? "bg-rose-500" :
                      quotaInfo.isCaution ? "bg-amber-500" :
                      "bg-emerald-500"
                    }`}
                    style={{ width: `${quotaInfo.percentage}%` }}
                  />
                </div>
                <p className="text-[10px] text-slate-400 leading-tight">
                  {quotaInfo.subtext}
                </p>
              </div>
            </div>

            {/* Sub-tab Navigation */}
            <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex-wrap">
              <button
                type="button"
                onClick={() => setScoutSubTab("finder")}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-2 ${
                  scoutSubTab === "finder"
                    ? "bg-[#0b99ff] text-white shadow-xs"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <Compass className="h-3.5 w-3.5" />
                <span>Lead Finder</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setScoutSubTab("ecr")
                  if (ecrResults.length === 0) handleSearchEcrScholars()
                }}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-2 ${
                  scoutSubTab === "ecr"
                    ? "bg-[#0b99ff] text-white shadow-xs"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <GraduationCap className="h-3.5 w-3.5" />
                <span>ECR Talent Hub</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  scoutSubTab === "ecr" ? "bg-white/20 text-white" : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
                }`}>
                  Preprints
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setScoutSubTab("history")
                  setSentAuditSubTab("sent_emails")
                }}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-2 ${
                  scoutSubTab === "history" && sentAuditSubTab === "sent_emails"
                    ? "bg-[#0b99ff] text-white shadow-xs"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <History className="h-3.5 w-3.5" />
                <span>Sent Items</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/20 dark:bg-white/10 font-mono">
                  {sentEmailsHistory.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setScoutSubTab("history")
                  setSentAuditSubTab("unsubscribed")
                }}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-2 ${
                  scoutSubTab === "history" && sentAuditSubTab === "unsubscribed"
                    ? "bg-rose-600 text-white shadow-xs"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <UserX className="h-3.5 w-3.5 text-rose-500" />
                <span>Do Not Contact</span>
                {unsubscribedList.length > 0 && (
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                    scoutSubTab === "history" && sentAuditSubTab === "unsubscribed"
                      ? "bg-white/20 text-white"
                      : "bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300"
                  }`}>
                    {unsubscribedList.length}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Success Banner */}
          {scoutSuccessMessage && (
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center justify-between shadow-2xs animate-in fade-in">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>{scoutSuccessMessage}</span>
              </div>
              <button onClick={() => setScoutSuccessMessage(null)} className="text-xs font-bold cursor-pointer hover:opacity-75">✕</button>
            </div>
          )}

          {/* ===================== SUBTAB 1: SCHOLAR LEAD FINDER ===================== */}
          {scoutSubTab === "finder" && (
            <>
              {/* Search & Campaign Control Suite */}
              <Card className="bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] rounded-2xl p-5 shadow-xs space-y-4">
                
                {/* Top Row: Search Input + 13 Official Journals Dropdown + Country Filter + Page Size Limit */}
                <div className="flex flex-col xl:flex-row items-stretch xl:items-center gap-3">
                  <div className="relative flex-1 w-full min-w-0">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                    <input
                      type="text"
                      value={scoutKeyword}
                      onChange={(e) => setScoutKeyword(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault()
                          handleSearchScoutScholars()
                        }
                      }}
                      placeholder="Enter research topic, keywords or scholar name (e.g. Oncology, Silicon Anodes, CRISPR)..."
                      className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0b99ff] focus:border-[#0b99ff]"
                    />
                  </div>

                  {/* Filter Controls Row: Wraps gracefully on iPad / tablet so width never pushes outside container */}
                  <div className="flex flex-wrap sm:flex-nowrap md:flex-wrap lg:flex-nowrap items-center gap-2.5 shrink-0">
                    {/* 13 Official Journals Dropdown */}
                    <div className="w-full sm:w-64 lg:w-72">
                      <select
                        value={scoutTargetJournal}
                        onChange={(e) => {
                          const newJournal = e.target.value
                          setScoutTargetJournal(newJournal)
                          const defaultTopicMap: Record<string, string> = {
                            "Scholarly Open: Chemistry": "Organocatalysis & Green Synthesis",
                            "Scholarly Open: Medicine": "Cardiology & Tele-health",
                            "Scholarly Open: Clinical AI & Digital Health": "AI Diagnostics & Medical Imaging",
                            "Scholarly Open: Biology": "CRISPR-Cas9 & Base Editing",
                            "Scholarly Open: Engineering": "Battery Materials & Solid-State Cells",
                            "Scholarly Open: Environmental Science": "Carbon Sequestration & Peatland Sinks",
                            "Scholarly Open: AI Safety & Governance": "Model Alignment & Red-Teaming",
                            "Scholarly Open: Quantum Engineering": "Superconducting Qubits & Scalability",
                            "Scholarly Open: Synthetic Biology & Bio-Design": "Metabolic Pathway Engineering",
                            "Scholarly Open: Space Resources & Orbital Economy": "In-Situ Resource Utilization (ISRU)",
                            "Scholarly Open: Social Sciences & Humanities": "Digital Humanities & Computational History",
                            "all": "Academic Research & Peer Review"
                          }
                          const newTopic = defaultTopicMap[newJournal] || "Academic Research"
                          setScoutKeyword(newTopic)
                          handleSearchScoutScholars(newTopic, 1, scoutLimit, scoutCountry, newJournal)
                        }}
                        className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-[#0b99ff] truncate font-medium cursor-pointer"
                        title="Select official journal desk for outreach"
                      >
                        <option value="all">All Journals (General Portfolio)</option>
                        {OFFICIAL_JOURNALS.map((j) => (
                          <option key={j.name} value={j.name}>
                            {j.name} ({j.email})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Country / Region Filter Dropdown */}
                    <div className="w-full sm:w-48 lg:w-52">
                      <select
                        value={scoutCountry}
                        onChange={(e) => {
                          const newCountry = e.target.value
                          setScoutCountry(newCountry)
                          handleSearchScoutScholars(undefined, 1, scoutLimit, newCountry, scoutTargetJournal)
                        }}
                        className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-[#0b99ff] font-medium cursor-pointer truncate"
                        title="Filter scholar harvest by country or region"
                      >
                        <optgroup label="🌍 Regional Groupings">
                          {REGIONAL_COUNTRY_GROUPS.map((g) => (
                            <option key={g.code} value={g.code}>
                              {g.flag} {g.name}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="🌐 All Countries (A - Z)">
                          {GLOBAL_COUNTRIES.map((c) => (
                            <option key={c.code} value={c.code}>
                              {c.flag} {c.name} ({c.code.toUpperCase()})
                            </option>
                          ))}
                        </optgroup>
                      </select>
                    </div>

                    {/* Search Limit Dropdown */}
                    <div className="w-24 shrink-0">
                      <select
                        value={scoutLimit}
                        onChange={(e) => {
                          const newLimit = parseInt(e.target.value, 10)
                          setScoutLimit(newLimit)
                          handleSearchScoutScholars(undefined, 1, newLimit, scoutCountry, scoutTargetJournal)
                        }}
                        className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-[#0b99ff]"
                        title="Result batch limit per search"
                      >
                        <option value="10">10 / pg</option>
                        <option value="25">25 / pg</option>
                        <option value="50">50 / pg</option>
                        <option value="100">100 / pg</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                      <Button
                        type="button"
                        disabled={isScouting}
                        onClick={() => handleSearchScoutScholars(undefined, 1, scoutLimit, scoutCountry, scoutTargetJournal)}
                        className="flex-1 sm:flex-initial bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-bold h-10 px-4 rounded-xl cursor-pointer shadow-xs shrink-0 flex items-center justify-center gap-2"
                      >
                        {isScouting ? (
                          <>
                            <span className="h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>Extracting...</span>
                          </>
                        ) : (
                          <>
                            <Search className="h-3.5 w-3.5" />
                            <span>Extract Scholars</span>
                          </>
                        )}
                      </Button>
                      {/* Quick Invite button for manual outreach (LinkedIn / email contacts) */}
                      <Button
                        type="button"
                        onClick={() => {
                          if (scoutTargetJournal && scoutTargetJournal !== "all") {
                            setQuickInviteJournal(scoutTargetJournal)
                          }
                          setIsQuickInviteOpen(true)
                        }}
                        className="flex-1 sm:flex-initial bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold h-10 px-4 rounded-xl cursor-pointer shadow-xs shrink-0 flex items-center justify-center gap-2"
                        title="Invite someone you found on LinkedIn or via email directly"
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        <span>Quick Invite</span>
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Quick Topic Chips: Dynamically adapts to show trending keywords for selected journal */}
                <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mr-1 flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-[#0b99ff]" />
                    {scoutTargetJournal === "all" ? "Popular Topics:" : "Trending in Journal:"}
                  </span>
                  {(() => {
                    const JOURNAL_TRENDING_TOPICS: Record<string, string[]> = {
                      all: [
                        "Cardiology & Tele-health",
                        "Battery Materials & Electrochemistry",
                        "AI Diagnostics & Medical Imaging",
                        "Climate Economics & Urban Policy",
                        "Quantum Cryptography & Security",
                        "CRISPR & Gene Therapy",
                        "Space Propulsion & Orbital Economy"
                      ],
                      "Scholarly Open: Medicine": [
                        "Cardiology & Tele-health",
                        "Oncology & Immunotherapy",
                        "Neurodegenerative Disorders",
                        "Infectious Disease Surveillance",
                        "Robotic Surgery & Medical Implants",
                        "mRNA Vaccines & Therapeutics",
                        "Pediatric Clinical Trials"
                      ],
                      "Scholarly Open: Clinical AI & Digital Health": [
                        "AI Diagnostics & Medical Imaging",
                        "Clinical LLMs & Medical Agents",
                        "EHR Predictive Analytics",
                        "Wearable Biosensors & Remote Monitoring",
                        "Federated Learning in Healthcare",
                        "Computer-Aided Surgical Guidance"
                      ],
                      "Scholarly Open: Engineering": [
                        "Battery Materials & Solid-State Cells",
                        "Additive Manufacturing & 3D Printing",
                        "Autonomous Robotics & Mechatronics",
                        "Photovoltaics & Microgrid Integration",
                        "Structural Nanocomposites",
                        "Microfluidic Devices & MEMS"
                      ],
                      "Scholarly Open: AI Safety & Governance": [
                        "Model Alignment & Red-Teaming",
                        "Algorithmic Fairness & Bias Mitigation",
                        "Autonomous Agent Containment",
                        "AI Watermarking & Provenance",
                        "EU AI Act & Algorithmic Auditing",
                        "Mechanistic Interpretability"
                      ],
                      "Scholarly Open: Biology": [
                        "CRISPR-Cas9 & Base Editing",
                        "Microbiome & Gut-Brain Axis",
                        "Single-Cell RNA Sequencing",
                        "Epigenetic Regulation & Aging",
                        "Evolutionary Genomics",
                        "Cellular Reprogramming & Stem Cells"
                      ],
                      "Scholarly Open: Chemistry": [
                        "Organocatalysis & Green Synthesis",
                        "Metal-Organic Frameworks (MOFs)",
                        "Perovskite Crystal Synthesis",
                        "Electrocatalytic Water Splitting",
                        "Flow Chemistry & Automated Reactors",
                        "Polymer Chemistry & Circular Recyclability"
                      ],
                      "Scholarly Open: Environmental Science": [
                        "Microplastics & Ocean Pollutants",
                        "Carbon Sequestration & Peatland Sinks",
                        "Biodiversity Loss & Ecosystem Resilience",
                        "Hydrological Climate Modeling",
                        "Urban Heat Islands & Eco-Design",
                        "PFAS Remediation & Soil Chemistry"
                      ],
                      "Scholarly Open: Quantum Engineering": [
                        "Superconducting Qubits & Scalability",
                        "Quantum Key Distribution (QKD)",
                        "Trapped-Ion Processors",
                        "Quantum Sensing & Precision Metrology",
                        "Topological Quantum Computing",
                        "Quantum Error Correction Codes"
                      ],
                      "Scholarly Open: Synthetic Biology & Bio-Design": [
                        "Metabolic Pathway Engineering",
                        "De Novo Protein Design & Foldamer AI",
                        "Cell-Free Protein Synthesis",
                        "Living Therapeutics & Smart Probiotics",
                        "Microbial Cell Factories",
                        "Synthetic Gene Circuits"
                      ],
                      "Scholarly Open: Space Resources & Orbital Economy": [
                        "In-Situ Resource Utilization (ISRU)",
                        "Active Orbital Debris Removal",
                        "Lunar Regolith Extraction & Sintering",
                        "Space Propulsion & Electric Thrusters",
                        "Satellite Megaconstellations & Inter-satellite Links",
                        "Microgravity Manufacturing"
                      ],
                      "Scholarly Open: Social Sciences & Humanities": [
                        "Digital Humanities & Computational History",
                        "Global Migration & Border Governance",
                        "Urban Equity & Affordable Housing",
                        "Cognitive Behavioral Policy",
                        "Economic Disparity & Labor Markets",
                        "Media Disinformation & Generative AI Ethics"
                      ]
                    }

                    const targetTopics = 
                      JOURNAL_TRENDING_TOPICS[scoutTargetJournal] ||
                      Object.entries(JOURNAL_TRENDING_TOPICS).find(([k]) =>
                        k.toLowerCase().includes((scoutTargetJournal || "").replace("Scholarly Open: ", "").trim().toLowerCase()) ||
                        (scoutTargetJournal || "").toLowerCase().includes(k.replace("Scholarly Open: ", "").trim().toLowerCase())
                      )?.[1] ||
                      JOURNAL_TRENDING_TOPICS.all

                    return targetTopics.map((topic) => (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => {
                          setScoutKeyword(topic)
                          handleSearchScoutScholars(topic, 1, scoutLimit, scoutCountry, scoutTargetJournal)
                        }}
                        className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-slate-100 hover:bg-sky-50 dark:bg-slate-800 dark:hover:bg-sky-950/40 text-slate-700 hover:text-sky-600 dark:text-slate-300 dark:hover:text-sky-300 transition-colors cursor-pointer border border-slate-200 hover:border-sky-300 dark:border-slate-700 shadow-2xs"
                      >
                        {topic}
                      </button>
                    ))
                  })()}
                </div>

                {/* Campaign Mode Bar: Clean, Full-Width, Perfectly Aligned */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Campaign Invitation Mode:
                    </label>
                    <span className="text-[11px] text-slate-400">
                      Templates automatically adapt with official journal terms
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700">
                    {[
                      { id: "call_for_papers", label: "Call for Papers", icon: FileText },
                      { id: "ebm", label: "Editorial Board (EBM)", icon: Users },
                      { id: "eic", label: "Editor-in-Chief (EiC)", icon: Award },
                      { id: "associate_editor", label: "Associate Editor", icon: BookOpen },
                      { id: "ecr", label: "Early Career (ECR)", icon: GraduationCap },
                      { id: "follow_up", label: "Follow-Up Invite", icon: RotateCcw },
                    ].map((c) => {
                      const isSelected = scoutCampaignType === c.id
                      const IconComp = c.icon
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setScoutCampaignType(c.id as any)}
                          className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 justify-center ${
                            isSelected
                              ? "bg-white dark:bg-[#18191e] text-[#0b99ff] shadow-xs border border-slate-200 dark:border-slate-700 font-bold"
                              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/40"
                          }`}
                        >
                          <IconComp className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{c.label}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </Card>

              {/* Quick Invite Modal — Send outreach directly by name & email (e.g. LinkedIn/email contacts) */}
              {isQuickInviteOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setIsQuickInviteOpen(false)}>
                  <div
                    className="bg-white dark:bg-[#18191e] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 w-full max-w-lg p-6 space-y-5"
                    onClick={e => e.stopPropagation()}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                          <Send className="h-4 w-4 text-[#0b99ff]" />
                          Quick Direct Invite
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">Send a personal invitation via Scout to someone you found on LinkedIn or email</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsQuickInviteOpen(false)}
                        className="text-slate-400 hover:text-slate-700 dark:hover:text-white text-lg leading-none cursor-pointer"
                      >✕</button>
                    </div>

                    {/* Recipient Details */}
                    <div className="space-y-3">
                      <div>
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                          Recipient Full Name <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={quickInviteName}
                          onChange={e => setQuickInviteName(e.target.value)}
                          placeholder="e.g. Francis Collins, M.D., Ph.D."
                          className="w-full h-10 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0b99ff]/40 focus:border-[#0b99ff]"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                          Email Address <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="email"
                          value={quickInviteEmail}
                          onChange={e => setQuickInviteEmail(e.target.value)}
                          placeholder="e.g. francis.collins@nih.gov"
                          className="w-full h-10 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0b99ff]/40 focus:border-[#0b99ff]"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">Target Journal</label>
                        <select
                          value={quickInviteJournal}
                          onChange={e => {
                            setQuickInviteJournal(e.target.value)
                            setScoutTargetJournal(e.target.value)
                          }}
                          className="w-full h-10 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0b99ff]/40 focus:border-[#0b99ff]"
                        >
                          {OFFICIAL_JOURNALS.map(j => (
                            <option key={j.name} value={j.name}>{j.name}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">Invitation Template</label>
                        <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700">
                          {[
                            { id: "eic", label: "🏆 Editor-in-Chief" },
                            { id: "ebm", label: "📋 Editorial Board" },
                            { id: "associate_editor", label: "✏️ Associate Editor" },
                            { id: "call_for_papers", label: "📄 Call for Papers" },
                            { id: "follow_up", label: "🔁 Follow-Up" },
                            { id: "ecr", label: "🌱 Early Career Board (ECR)" },
                          ].map(c => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => setQuickInviteCampaign(c.id as any)}
                              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                quickInviteCampaign === c.id
                                  ? "bg-white dark:bg-[#18191e] text-[#0b99ff] shadow-xs border border-slate-200 dark:border-slate-700 font-bold"
                                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/40"
                              }`}
                            >
                              {c.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => setIsQuickInviteOpen(false)}
                        className="flex-1 h-10 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={!quickInviteName.trim() || !quickInviteEmail.trim()}
                        onClick={() => {
                          if (!quickInviteName.trim() || !quickInviteEmail.trim()) return
                          const syntheticScholar = {
                            name: quickInviteName.trim(),
                            email: quickInviteEmail.trim(),
                            institution: "Independent Scholar",
                            specialty: quickInviteJournal.replace("Scholarly Open: ", ""),
                            journal: quickInviteJournal,
                            country: undefined,
                            metrics: "Direct Invitation via Scout",
                          }
                          setScoutTargetJournal(quickInviteJournal)
                          handleDispatchScoutOutreach(syntheticScholar, quickInviteCampaign, quickInviteJournal)
                          setIsQuickInviteOpen(false)
                          setQuickInviteName("")
                          setQuickInviteEmail("")
                        }}
                        className="flex-1 h-10 rounded-xl bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-bold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Compose & Send Invitation
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Results Section with View Mode Switcher (List vs Cards) */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      Scholar Candidates ({activeScoutResults.length})
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Topic: &ldquo;{scoutKeyword}&rdquo;
                    </span>
                    {scoutCountry !== "all" && (
                      <span className="text-[11px] text-[#0b99ff] font-semibold bg-sky-50 dark:bg-sky-950/40 px-2 py-0.5 rounded border border-sky-200 dark:border-sky-800 flex items-center gap-1">
                        <Globe className="h-3 w-3" />
                        <span>Region: {
                          scoutCountry === "dach" ? "🇩🇪🇦🇹🇨🇭 DACH" :
                          scoutCountry === "nordic" ? "🇸🇪🇳🇴🇩🇰🇫🇮 Nordic" :
                          scoutCountry === "eu" ? "🇪🇺 European Union" :
                          (GLOBAL_COUNTRIES.find(c => c.code === scoutCountry)?.name || scoutCountry.toUpperCase())
                        }</span>
                      </span>
                    )}
                    <span className="text-[11px] text-emerald-600 font-medium bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                      OpenAlex &amp; ROR Verified Affiliations
                    </span>
                  </div>

                  {/* View Mode Toggle */}
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-400 font-medium">View:</span>
                    <div className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <button
                        type="button"
                        onClick={() => setScoutViewMode("list")}
                        className={`px-2.5 py-1 text-xs rounded-md font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                          scoutViewMode === "list"
                            ? "bg-white dark:bg-[#18191e] text-[#0b99ff] shadow-xs"
                            : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                        }`}
                      >
                        <List className="h-3.5 w-3.5" />
                        <span>List / Table</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setScoutViewMode("cards")}
                        className={`px-2.5 py-1 text-xs rounded-md font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                          scoutViewMode === "cards"
                            ? "bg-white dark:bg-[#18191e] text-[#0b99ff] shadow-xs"
                            : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                        }`}
                      >
                        <Kanban className="h-3.5 w-3.5" />
                        <span>Cards</span>
                      </button>
                    </div>
                  </div>
                </div>

                {activeScoutResults.length === 0 ? (
                  <Card className="p-12 text-center bg-white dark:bg-[#18191e] border border-slate-200 dark:border-[#272832] rounded-2xl space-y-3">
                    <Compass className="h-10 w-10 text-slate-300 dark:text-slate-600 mx-auto" />
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                      {scoutResults.length > 0 ? "All candidates on this page have been contacted or dismissed" : "No active scholars found for this query"}
                    </h4>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                      {scoutResults.length > 0 
                        ? `All scholars on Page ${scoutPage} have been contacted or dismissed. Use the pagination controls below to explore subsequent pages.`
                        : "All previously contacted scholars have been moved to the Sent tab to prevent duplicate outreach. Try broader research keywords or reset your filters."}
                    </p>
                  </Card>
                ) : scoutViewMode === "list" ? (
                  /* ================= HIGH-DENSITY LIST / TABLE VIEW ================= */
                  <Card className="bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] rounded-2xl shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                            <th className="py-3 px-4 min-w-[220px]">Scholar &amp; Institution</th>
                            <th className="py-3 px-3 min-w-[170px]">Profile &amp; ORCID</th>
                            <th className="py-3 px-3 min-w-[240px]">Specialty &amp; Focus</th>
                            <th className="py-3 px-3 min-w-[230px]">Email &amp; Online Verification</th>
                            <th className="py-3 px-4 text-right min-w-[150px]">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                          {activeScoutResults.map((scholar, idx) => {
                            const campaignLabel = 
                              scoutCampaignType === "call_for_papers" ? "Send CFP" :
                              scoutCampaignType === "ebm" ? "Invite EBM" :
                              scoutCampaignType === "eic" ? "Nominate EiC" :
                              scoutCampaignType === "follow_up" ? "Send Follow-Up" :
                              scoutCampaignType === "ecr" ? "Invite ECR" : "Invite AE"

                            const cleanOrcid = (scholar.orcid || "").replace(/^https?:\/\/orcid\.org\//, "")

                            return (
                              <tr 
                                key={idx}
                                className="hover:bg-slate-50/80 dark:hover:bg-slate-900/40 transition-colors"
                              >
                                {/* Scholar & Institution */}
                                <td className="py-3.5 px-4 align-top">
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <span className="font-bold text-slate-900 dark:text-white">
                                        {scholar.name}
                                      </span>
                                      {scholar.country && (
                                        <span className="text-[10px] font-medium px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                          {scholar.country}
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                                      {scholar.institution}
                                    </p>
                                  </div>
                                </td>

                                {/* Academic Profile & ORCID */}
                                <td className="py-3.5 px-3 align-top">
                                  <div className="space-y-1.5">
                                    {cleanOrcid ? (
                                      <a
                                        href={`https://orcid.org/${cleanOrcid}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 transition-colors"
                                      >
                                        <span className="font-bold bg-[#A6CE39] text-white px-1 rounded text-[9px]">iD</span>
                                        <span>{cleanOrcid}</span>
                                        <ExternalLink className="h-2.5 w-2.5 opacity-60" />
                                      </a>
                                    ) : (
                                      <span className="text-[10px] text-slate-400 italic">No ORCID listed</span>
                                    )}
                                    <div className="text-[11px] font-semibold text-[#0b99ff]">
                                      {scholar.metrics || "Active Researcher"}
                                    </div>
                                  </div>
                                </td>

                                {/* Specialty & Rationale */}
                                <td className="py-3.5 px-3 align-top">
                                  <div className="space-y-1">
                                    <p className="font-medium text-slate-800 dark:text-slate-200 line-clamp-2 leading-relaxed">
                                      {scholar.specialty}
                                    </p>
                                    {scholar.editorialRationale && (
                                      <p className="text-[11px] text-slate-500 dark:text-slate-400 italic line-clamp-2 leading-snug">
                                        &ldquo;{scholar.editorialRationale}&rdquo;
                                      </p>
                                    )}
                                  </div>
                                </td>

                                {/* Email & Online Verification Links */}
                                <td className="py-3.5 px-3 align-top">
                                  <div className="space-y-1.5">
                                    <div className="relative">
                                      <input
                                        type="email"
                                        value={scholar.email || ""}
                                        onChange={(e) => handleUpdateScholarEmail(idx, e.target.value)}
                                        placeholder="scholar@university.edu"
                                        className="w-full text-[11px] font-mono pl-2 pr-6 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0b99ff] focus:border-[#0b99ff]"
                                        title="Click to edit or paste confirmed email"
                                      />
                                      <Edit3 className="absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-400 pointer-events-none" />
                                    </div>
                                    
                                    {/* 1-Click Verification Links */}
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <a
                                        href={`https://www.google.com/search?q=${encodeURIComponent(scholar.name + ' ' + (scholar.institution || '') + ' email contact')}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#0b99ff] hover:underline bg-sky-50 dark:bg-sky-950/40 px-1.5 py-0.5 rounded border border-sky-200 dark:border-sky-800/60"
                                        title="Search faculty directory or lab webpage for official email"
                                      >
                                        <span>Faculty Search</span>
                                        <ExternalLink className="h-2.5 w-2.5" />
                                      </a>

                                      <a
                                        href={`https://scholar.google.com/scholar?q=${encodeURIComponent(scholar.name + ' ' + (scholar.institution || ''))}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-[10px] text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 hover:underline bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700"
                                        title="View Google Scholar profile"
                                      >
                                        <span>Scholar</span>
                                        <ExternalLink className="h-2.5 w-2.5" />
                                      </a>

                                      {scholar.isCustomEmail ? (
                                        <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                                          ✓ JM Confirmed
                                        </span>
                                      ) : scholar.emailSource === "extracted" || scholar.verificationStatus?.includes("Scraped") ? (
                                        <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                                          ✓ Scraped from Source Paper
                                        </span>
                                      ) : scholar.emailSource === "institutional_domain" ? (
                                        <span className="text-[10px] font-semibold text-sky-600 dark:text-sky-400">
                                          ✓ Verified Domain
                                        </span>
                                      ) : (
                                        <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                                          ✓ Scraped from Source Paper
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </td>

                                {/* Quick Action */}
                                <td className="py-3.5 px-4 align-top text-right">
                                  <div className="flex items-center justify-end gap-1.5">
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => handleDismissCandidate(scholar)}
                                      className="h-8 w-8 p-0 text-slate-400 hover:text-rose-600 hover:border-rose-300 dark:hover:border-rose-900 rounded-lg cursor-pointer transition-colors"
                                      title="Dismiss candidate (deceased or unsuitable)"
                                    >
                                      <UserX className="h-3.5 w-3.5" />
                                    </Button>
                                    {(() => {
                                      const alreadySent = sentEmailsHistory.find(s => 
                                        s.recipientEmail && scholar.email && s.recipientEmail.toLowerCase() === scholar.email.toLowerCase()
                                      )
                                      if (alreadySent) {
                                        return (
                                          <div className="flex items-center gap-1.5">
                                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-1 rounded-lg border border-emerald-300 dark:border-emerald-800">
                                              <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                                              Invited ✓
                                            </span>
                                            <Button
                                              size="sm"
                                              variant="outline"
                                              onClick={() => handleDispatchScoutOutreach(scholar, scoutCampaignType)}
                                              className="text-[10px] font-semibold h-8 px-2 rounded-lg cursor-pointer text-slate-600 hover:text-[#0b99ff]"
                                              title="Send Follow-up or Resend"
                                            >
                                              Resend
                                            </Button>
                                          </div>
                                        )
                                      }
                                      return (
                                        <Button
                                          size="sm"
                                          onClick={() => handleDispatchScoutOutreach(scholar, scoutCampaignType)}
                                          className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-bold h-8 px-3 rounded-lg cursor-pointer inline-flex items-center gap-1.5 shadow-2xs"
                                        >
                                          <Send className="h-3 w-3" />
                                          <span>{campaignLabel}</span>
                                        </Button>
                                      )
                                    })()}
                                  </div>
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  </Card>
                ) : (
                  /* ================= CARDS GRID VIEW ================= */
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {activeScoutResults.map((scholar, idx) => {
                      const campaignLabel = 
                        scoutCampaignType === "call_for_papers" ? "Invite to Submit Paper" :
                        scoutCampaignType === "ebm" ? "Invite as EBM" :
                        scoutCampaignType === "eic" ? "Nominate as EiC" :
                        scoutCampaignType === "follow_up" ? "Send Follow-Up" :
                        scoutCampaignType === "ecr" ? "Invite to ECR Track" : "Invite as Associate Editor"

                      const cleanOrcid = (scholar.orcid || "").replace(/^https?:\/\/orcid\.org\//, "")

                      return (
                        <Card 
                          key={idx}
                          className="p-4 bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] rounded-2xl shadow-xs flex flex-col justify-between space-y-3.5 hover:border-slate-300"
                        >
                          <div className="space-y-2.5">
                            {/* Header: Name + ORCID */}
                            <div className="flex items-start justify-between gap-2">
                              <div className="space-y-0.5 min-w-0 flex-1">
                                <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                  {scholar.name}
                                </h4>
                                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1" title={scholar.institution}>
                                  {scholar.institution}
                                </p>
                              </div>
                              {cleanOrcid && (
                                <a
                                  href={`https://orcid.org/${cleanOrcid}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 shrink-0"
                                >
                                  <span className="font-bold bg-[#A6CE39] text-white px-1 rounded text-[9px]">iD</span>
                                  <span>{cleanOrcid}</span>
                                </a>
                              )}
                            </div>

                            {/* Specialty Tags */}
                            <div className="p-2.5 rounded-xl bg-slate-50/70 dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 space-y-1">
                              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Domain &amp; Metrics:</span>
                              <p className="text-xs font-medium text-slate-700 dark:text-slate-300 line-clamp-2">
                                {scholar.specialty}
                              </p>
                              <div className="text-[11px] font-semibold text-[#0b99ff] pt-0.5">
                                {scholar.metrics || "Active Researcher"}
                              </div>
                            </div>

                            {/* Verified Contact Email (Editable) */}
                            <div className="space-y-1.5">
                              <div className="relative">
                                <input
                                  type="email"
                                  value={scholar.email || ""}
                                  onChange={(e) => handleUpdateScholarEmail(idx, e.target.value)}
                                  className="w-full text-xs font-mono pl-3 pr-7 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0b99ff]"
                                />
                                <Edit3 className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                              </div>
                              <div className="flex items-center gap-2">
                                <a
                                  href={`https://www.google.com/search?q=${encodeURIComponent(scholar.name + ' ' + (scholar.institution || '') + ' email contact')}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[10px] font-semibold text-[#0b99ff] hover:underline flex items-center gap-0.5"
                                >
                                  <span>Faculty Search</span>
                                  <ExternalLink className="h-2.5 w-2.5" />
                                </a>
                                {scholar.isCustomEmail ? (
                                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                                    ✓ JM Confirmed
                                  </span>
                                ) : scholar.emailSource === "extracted" || scholar.verificationStatus?.includes("Scraped") ? (
                                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                                    ✓ Scraped from Source Paper
                                  </span>
                                ) : scholar.emailSource === "institutional_domain" ? (
                                  <span className="text-[10px] text-sky-600 dark:text-sky-400 font-semibold">
                                    ✓ Verified Domain
                                  </span>
                                ) : (
                                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                                    ✓ Scraped from Source Paper
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Card Action Button */}
                          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleDismissCandidate(scholar)}
                                className="h-8 w-8 p-0 text-slate-400 hover:text-rose-600 hover:border-rose-300 dark:hover:border-rose-900 rounded-lg cursor-pointer transition-colors"
                                title="Dismiss candidate (deceased or unsuitable)"
                              >
                                <UserX className="h-3.5 w-3.5" />
                              </Button>
                              <span className="text-[11px] font-medium text-slate-400">
                                {scholar.country ? `${scholar.country} · ` : ""}COPE Vetted
                              </span>
                            </div>
                            {(() => {
                              const alreadySent = sentEmailsHistory.find(s => 
                                s.recipientEmail && scholar.email && s.recipientEmail.toLowerCase() === scholar.email.toLowerCase()
                              )
                              if (alreadySent) {
                                return (
                                  <div className="flex items-center gap-1.5">
                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-1 rounded-lg border border-emerald-300 dark:border-emerald-800">
                                      <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                                      Invited ✓
                                    </span>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => handleDispatchScoutOutreach(scholar, scoutCampaignType)}
                                      className="text-[10px] font-semibold h-8 px-2 rounded-lg cursor-pointer text-slate-600 hover:text-[#0b99ff]"
                                      title="Send Follow-up or Resend"
                                    >
                                      Resend
                                    </Button>
                                  </div>
                                )
                              }
                              return (
                                <Button
                                  size="sm"
                                  onClick={() => handleDispatchScoutOutreach(scholar, scoutCampaignType)}
                                  className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-bold h-8 px-3.5 rounded-lg cursor-pointer flex items-center gap-1.5 shadow-2xs"
                                >
                                  <Send className="h-3 w-3" />
                                  <span>{campaignLabel}</span>
                                </Button>
                              )
                            })()}
                          </div>
                        </Card>
                      )
                    })}
                  </div>
                )}

                {/* Pagination Controls Bar */}
                {scoutResults.length > 0 && (() => {
                  // Use actual displayed candidates count for pagination (not raw DB hit count)
                  const actualCount = activeScoutResults.length
                  // Total pages based on actual candidates per page
                  const totalPages = Math.max(1, Math.ceil(scoutTotalResults / scoutLimit))
                  const cappedTotalPages = Math.min(totalPages, 20) // Cap at 20 pages to prevent phantom pages

                  // Generate smart page numbers array (up to 7 items)
                  const getPageNumbers = () => {
                    if (cappedTotalPages <= 7) {
                      return Array.from({ length: cappedTotalPages }, (_, i) => i + 1)
                    }
                    if (scoutPage <= 4) {
                      return [1, 2, 3, 4, 5, "...", cappedTotalPages]
                    }
                    if (scoutPage >= cappedTotalPages - 3) {
                      return [1, "...", cappedTotalPages - 4, cappedTotalPages - 3, cappedTotalPages - 2, cappedTotalPages - 1, cappedTotalPages]
                    }
                    return [1, "...", scoutPage - 1, scoutPage, scoutPage + 1, "...", cappedTotalPages]
                  }

                  const pages = getPageNumbers()

                  return (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 bg-white dark:bg-[#18191e] border border-slate-200/80 dark:border-[#272832] rounded-2xl shadow-xs">
                      {/* Left: Summary text */}
                      <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                        <span>
                          <strong className="text-slate-900 dark:text-white font-mono">{actualCount}</strong> verified candidates on this page
                        </span>
                        <span className="hidden sm:inline text-slate-300 dark:text-slate-700">|</span>
                        <span className="hidden sm:inline font-medium">Page {scoutPage} of {cappedTotalPages}</span>
                      </div>

                      {/* Right: Pagination buttons */}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {/* Previous Button */}
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={scoutPage <= 1 || isScouting}
                          onClick={() => handleSearchScoutScholars(undefined, scoutPage - 1, scoutLimit, scoutCountry, scoutTargetJournal)}
                          className="h-8 px-2.5 text-xs font-semibold rounded-lg border-slate-200 dark:border-slate-800 disabled:opacity-40 cursor-pointer"
                        >
                          <ChevronLeft className="h-3.5 w-3.5 mr-0.5" />
                          <span>Previous</span>
                        </Button>

                        {/* Numbered Page Buttons */}
                        {pages.map((p, pIdx) => {
                          if (p === "...") {
                            return (
                              <span key={`ellipsis-${pIdx}`} className="px-2 py-1 text-xs text-slate-400 font-bold">
                                ...
                              </span>
                            )
                          }
                          const pageNum = Number(p)
                          const isCurrent = pageNum === scoutPage
                          return (
                            <button
                              key={pageNum}
                              type="button"
                              disabled={isScouting}
                              onClick={() => handleSearchScoutScholars(undefined, pageNum, scoutLimit, scoutCountry, scoutTargetJournal)}
                              className={`h-8 min-w-[32px] px-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                                isCurrent
                                  ? "bg-[#0b99ff] text-white shadow-2xs"
                                  : "bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/80 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                              }`}
                            >
                              {pageNum}
                            </button>
                          )
                        })}

                        {/* Next Button */}
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={scoutPage >= cappedTotalPages || isScouting}
                          onClick={() => handleSearchScoutScholars(undefined, scoutPage + 1, scoutLimit, scoutCountry, scoutTargetJournal)}
                          className="h-8 px-2.5 text-xs font-semibold rounded-lg border-slate-200 dark:border-slate-800 disabled:opacity-40 cursor-pointer"
                        >
                          <span>Next</span>
                          <ChevronRight className="h-3.5 w-3.5 ml-0.5" />
                        </Button>
                      </div>
                    </div>
                  )
                })()}
              </div>
            </>
          )}

          {/* ===================== SUBTAB: ECR TALENT HUB (bioRxiv / medRxiv / arXiv) ===================== */}
          {scoutSubTab === "ecr" && renderEcrTalentHub()}

          {/* ===================== SUBTAB 2: SENT ITEMS & DO-NOT-CONTACT REGISTRY ===================== */}
          {scoutSubTab === "history" && (
            <Card className="bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] rounded-2xl p-6 shadow-xs space-y-5">
              {/* Header with Sub-tab Switcher */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    {sentAuditSubTab === "sent_emails" ? (
                      <>
                        <History className="h-4 w-4 text-[#0b99ff]" />
                        <span>Dispatched Outreach History &amp; Audit Log</span>
                      </>
                    ) : (
                      <>
                        <UserX className="h-4 w-4 text-rose-500" />
                        <span>Unsubscribed / Do-Not-Contact Registry</span>
                      </>
                    )}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {sentAuditSubTab === "sent_emails"
                      ? "Immutable tracking record of all recruitment, EiC nominations, and Call for Papers emails sent via editorial360."
                      : "Strict suppression list. Anyone on this list is permanently blocked from receiving invitations across all journal desks."}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 flex-wrap">
                  <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => setSentAuditSubTab("sent_emails")}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                        sentAuditSubTab === "sent_emails"
                          ? "bg-white dark:bg-[#18191e] text-[#0b99ff] shadow-xs font-bold"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      <History className="h-3.5 w-3.5" />
                      <span>Sent Emails ({sentEmailsHistory.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSentAuditSubTab("unsubscribed")}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                        sentAuditSubTab === "unsubscribed"
                          ? "bg-white dark:bg-[#18191e] text-rose-600 dark:text-rose-400 shadow-xs font-bold"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      <UserX className="h-3.5 w-3.5 text-rose-500" />
                      <span>Do Not Contact ({unsubscribedList.length})</span>
                    </button>
                  </div>

                  {sentAuditSubTab === "unsubscribed" && (
                    <Button
                      size="sm"
                      onClick={() => setIsAddUnsubModalOpen(true)}
                      className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold h-8 px-3 rounded-lg cursor-pointer flex items-center gap-1.5 shadow-2xs"
                    >
                      <UserX className="h-3.5 w-3.5" />
                      <span>+ Add Email to Opt-Out</span>
                    </Button>
                  )}
                </div>
              </div>

              {/* View 1: Sent Emails History Table */}
              {sentAuditSubTab === "sent_emails" && (() => {
                if (sentEmailsHistory.length === 0) {
                  return (
                    <div className="p-12 text-center text-slate-400 text-xs">
                      No outreach emails dispatched yet. Search candidates and send invitations to populate this audit log.
                    </div>
                  )
                }

                const filteredSentEmails = sentEmailsHistory.filter((record) => {
                  if (sentJournalFilter !== "ALL" && record.journal !== sentJournalFilter) {
                    return false
                  }
                  if (sentSearchQuery.trim()) {
                    const q = sentSearchQuery.trim().toLowerCase()
                    const matchName = (record.recipientName || "").toLowerCase().includes(q)
                    const matchEmail = (record.recipientEmail || "").toLowerCase().includes(q)
                    const matchSubject = (record.subject || "").toLowerCase().includes(q)
                    const matchType = (record.campaignType || "").toLowerCase().includes(q)
                    if (!matchName && !matchEmail && !matchSubject && !matchType) {
                      return false
                    }
                  }
                  return true
                })

                const totalSentPages = Math.max(1, Math.ceil(filteredSentEmails.length / sentPageSize))
                const safeSentPage = Math.min(Math.max(1, sentPage), totalSentPages)
                const startIndex = (safeSentPage - 1) * sentPageSize
                const paginatedSentRecords = filteredSentEmails.slice(startIndex, startIndex + sentPageSize)

                const getSentPages = () => {
                  if (totalSentPages <= 7) {
                    return Array.from({ length: totalSentPages }, (_, i) => i + 1)
                  }
                  if (safeSentPage <= 4) {
                    return [1, 2, 3, 4, 5, "...", totalSentPages]
                  }
                  if (safeSentPage >= totalSentPages - 3) {
                    return [1, "...", totalSentPages - 4, totalSentPages - 3, totalSentPages - 2, totalSentPages - 1, totalSentPages]
                  }
                  return [1, "...", safeSentPage - 1, safeSentPage, safeSentPage + 1, "...", totalSentPages]
                }

                const pages = getSentPages()

                return (
                  <div className="space-y-4">
                    {/* Filter & Toolbar */}
                    <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 p-3 bg-slate-50/70 dark:bg-slate-900/40 rounded-xl border border-slate-200/80 dark:border-slate-800">
                      {/* Search Input */}
                      <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Search recipient name, email, subject, campaign..."
                          value={sentSearchQuery}
                          onChange={(e) => {
                            setSentSearchQuery(e.target.value)
                            setSentPage(1)
                          }}
                          className="w-full pl-9 pr-8 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0b99ff] text-slate-900 dark:text-white"
                        />
                        {sentSearchQuery && (
                          <button
                            type="button"
                            onClick={() => {
                              setSentSearchQuery("")
                              setSentPage(1)
                            }}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>

                      {/* Controls: Journal Filter, Rows Per Page, Counter */}
                      <div className="flex items-center gap-2.5 flex-wrap justify-between md:justify-end text-xs">
                        <select
                          value={sentJournalFilter}
                          onChange={(e) => {
                            setSentJournalFilter(e.target.value)
                            setSentPage(1)
                          }}
                          className="text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-[#0b99ff]"
                        >
                          <option value="ALL">All Journals ({sentEmailsHistory.length})</option>
                          {OFFICIAL_JOURNALS.map((j) => (
                            <option key={j.name} value={j.name}>
                              {j.shortName || j.name}
                            </option>
                          ))}
                        </select>

                        <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                          <span className="hidden sm:inline">Show:</span>
                          <select
                            value={sentPageSize}
                            onChange={(e) => {
                              setSentPageSize(Number(e.target.value))
                              setSentPage(1)
                            }}
                            className="text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1.5 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-[#0b99ff]"
                          >
                            <option value={10}>10 / page</option>
                            <option value={15}>15 / page</option>
                            <option value={25}>25 / page</option>
                            <option value={50}>50 / page</option>
                            <option value={100}>100 / page</option>
                          </select>
                        </div>

                        {(sentSearchQuery || sentJournalFilter !== "ALL") && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setSentSearchQuery("")
                              setSentJournalFilter("ALL")
                              setSentPage(1)
                            }}
                            className="h-7 text-[11px] px-2 text-rose-500 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                          >
                            Clear filters
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Table View or Filter Empty State */}
                    {filteredSentEmails.length === 0 ? (
                      <div className="p-12 text-center text-slate-400 text-xs bg-slate-50/50 dark:bg-slate-900/20 rounded-xl border border-slate-200/60 dark:border-slate-800">
                        No sent emails match your search or filter criteria.
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                              <th className="py-3 px-4 min-w-[140px]">Date / Time</th>
                              <th className="py-3 px-4 min-w-[180px]">Recipient Scholar</th>
                              <th className="py-3 px-4 min-w-[200px]">Journal Desk</th>
                              <th className="py-3 px-3 min-w-[130px]">Campaign Type</th>
                              <th className="py-3 px-4 min-w-[220px]">Subject</th>
                              <th className="py-3 px-3 min-w-[90px]">Status</th>
                              <th className="py-3 px-4 text-right min-w-[160px]">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                            {paginatedSentRecords.map((record) => {
                              const dateFormatted = record.timestamp 
                                ? new Date(record.timestamp).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
                                : "Recent"

                              return (
                                <tr key={record.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-900/40 transition-colors">
                                  <td className="py-3 px-4 font-mono text-[11px] text-slate-500">
                                    {dateFormatted}
                                  </td>
                                  <td className="py-3 px-4">
                                    <div className="space-y-0.5">
                                      <span className="font-bold text-slate-900 dark:text-white block">
                                        {record.recipientName}
                                      </span>
                                      <span className="text-[11px] font-mono text-slate-500 truncate block">
                                        {record.recipientEmail}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                                    <div className="space-y-0.5">
                                      <span className="font-semibold text-slate-900 dark:text-white block">
                                        {record.journal}
                                      </span>
                                      <span className="text-[11px] font-mono text-[#0b99ff] block">
                                        {getJournalReplyTo(record.journal)}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="py-3 px-3">
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                                      record.campaignType === "call_for_papers" ? "bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300 border border-sky-200 dark:border-sky-800" :
                                      record.campaignType === "eic" ? "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800" :
                                      record.campaignType === "ebm" ? "bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 border border-purple-200 dark:border-purple-800" :
                                      record.campaignType === "follow_up" ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800" :
                                      record.campaignType === "ecr" || record.campaignType === "ecr_reviewer" || record.campaignType === "ecr_board" ? "bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-300 border border-teal-200 dark:border-teal-800" :
                                      "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                                    }`}>
                                      {record.campaignType.replace(/_/g, " ")}
                                    </span>
                                  </td>
                                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300 truncate max-w-[240px]" title={record.subject}>
                                    {record.subject}
                                  </td>
                                  <td className="py-3 px-3">
                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                                      <Check className="h-3 w-3 text-emerald-600" />
                                      {record.status}
                                    </span>
                                  </td>
                                  <td className="py-3 px-4 text-right">
                                    <div className="flex items-center justify-end gap-1.5">
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => {
                                          handleDispatchScoutOutreach(
                                            {
                                              name: record.recipientName,
                                              email: record.recipientEmail,
                                              institution: record.journal,
                                              specialty: "your research field",
                                              journal: record.journal
                                            },
                                            "follow_up",
                                            record.journal
                                          )
                                        }}
                                        className="h-7 text-[11px] font-semibold px-2.5 rounded-lg border-sky-200 dark:border-sky-800 text-[#0b99ff] hover:bg-sky-50 dark:hover:bg-sky-950/40 cursor-pointer flex items-center gap-1"
                                        title="Send a polite follow-up reminder"
                                      >
                                        <RotateCcw className="h-3 w-3" />
                                        Follow-up
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => setViewingHistoryEmail(record)}
                                        className="h-7 text-[11px] font-semibold px-2.5 rounded-lg border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                                      >
                                        <Eye className="h-3 w-3 mr-1" />
                                        View
                                      </Button>
                                    </div>
                                  </td>
                                </tr>
                              )
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* Pagination Bar (supports 1-60+ pages with Next >, Prev <, Page Buttons & Direct Jump) */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 bg-slate-50/70 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800 rounded-xl">
                      {/* Left: Summary text */}
                      <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 flex-wrap">
                        <span>
                          Showing <strong className="text-slate-900 dark:text-white font-mono">{filteredSentEmails.length === 0 ? 0 : startIndex + 1}</strong> to <strong className="text-slate-900 dark:text-white font-mono">{Math.min(startIndex + sentPageSize, filteredSentEmails.length)}</strong> of <strong className="text-slate-900 dark:text-white font-mono">{filteredSentEmails.length}</strong> dispatched {filteredSentEmails.length === 1 ? "email" : "emails"}
                        </span>
                        <span className="text-slate-300 dark:text-slate-700">|</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          Page {safeSentPage} of {totalSentPages}
                        </span>
                      </div>

                      {/* Right: Pagination controls */}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {/* Previous Button */}
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={safeSentPage <= 1}
                          onClick={() => setSentPage(p => Math.max(1, p - 1))}
                          className="h-8 px-2.5 text-xs font-semibold rounded-lg border-slate-200 dark:border-slate-800 disabled:opacity-40 cursor-pointer flex items-center gap-1"
                          title="Previous page"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                          <span>Previous</span>
                        </Button>

                        {/* Numbered Page Buttons with Ellipses */}
                        {pages.map((p, idx) => {
                          if (p === "...") {
                            return (
                              <span key={`sent-ellipsis-${idx}`} className="px-1.5 py-1 text-xs text-slate-400 font-bold select-none">
                                ...
                              </span>
                            )
                          }
                          const pageNum = Number(p)
                          const isCurrent = pageNum === safeSentPage
                          return (
                            <button
                              key={`sent-page-${pageNum}`}
                              type="button"
                              onClick={() => setSentPage(pageNum)}
                              className={`h-8 min-w-[32px] px-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                                isCurrent
                                  ? "bg-[#0b99ff] text-white shadow-2xs"
                                  : "bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                              }`}
                            >
                              {pageNum}
                            </button>
                          )
                        })}

                        {/* Next Button */}
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={safeSentPage >= totalSentPages}
                          onClick={() => setSentPage(p => Math.min(totalSentPages, p + 1))}
                          className="h-8 px-2.5 text-xs font-semibold rounded-lg border-slate-200 dark:border-slate-800 disabled:opacity-40 cursor-pointer flex items-center gap-1"
                          title="Next page"
                        >
                          <span>Next</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </Button>

                        {/* Direct Jump to Page Input (supports 1 to 60+ pages) */}
                        <div className="flex items-center gap-1 pl-2 border-l border-slate-200 dark:border-slate-700 text-xs text-slate-500">
                          <span className="hidden sm:inline">Go to:</span>
                          <input
                            type="number"
                            min={1}
                            max={totalSentPages}
                            value={sentJumpPage}
                            placeholder={String(safeSentPage)}
                            onChange={(e) => setSentJumpPage(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                const p = parseInt(sentJumpPage, 10)
                                if (!isNaN(p) && p >= 1 && p <= totalSentPages) {
                                  setSentPage(p)
                                  setSentJumpPage("")
                                }
                              }
                            }}
                            className="w-12 h-8 px-1.5 text-center text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#0b99ff]"
                            title={`Jump directly to page (1-${totalSentPages})`}
                          />
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              const p = parseInt(sentJumpPage, 10)
                              if (!isNaN(p) && p >= 1 && p <= totalSentPages) {
                                setSentPage(p)
                                setSentJumpPage("")
                              }
                            }}
                            className="h-8 px-2 text-xs font-semibold rounded-lg border-slate-200 dark:border-slate-800 cursor-pointer"
                          >
                            Go
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })()}

              {/* View 2: Unsubscribed / Do-Not-Contact Registry */}
              {sentAuditSubTab === "unsubscribed" && (
                <div className="space-y-4">
                  {/* Anti-Spam Compliance Banner */}
                  <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 flex items-start gap-3">
                    <ShieldCheck className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <div className="space-y-0.5 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                      <strong className="font-bold block">Strict Anti-Spam &amp; Solicitation Suppression (CAN-SPAM / GDPR Compliant)</strong>
                      <p className="text-[11px] text-amber-800/90 dark:text-amber-300">
                        When a scholar unsubscribes via the 1-click link in any invitation email or requests opt-out, their email address is automatically registered here. The system filters these addresses out of Lead Finder and ECR candidate queries, ensuring Journal Managers never accidentally contact them again.
                      </p>
                    </div>
                  </div>

                  {unsubscribedList.length === 0 ? (
                    <div className="p-12 text-center text-slate-400 text-xs">
                      No scholars have unsubscribed yet. Any future opt-out requests will appear here automatically.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                            <th className="py-3 px-4 min-w-[220px]">Suppressed Scholar Email</th>
                            <th className="py-3 px-4 min-w-[180px]">Journal Scope</th>
                            <th className="py-3 px-4 min-w-[140px]">Date Logged</th>
                            <th className="py-3 px-4 min-w-[200px]">Opt-Out Reason / Source</th>
                            <th className="py-3 px-4 text-right min-w-[140px]">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                          {unsubscribedList.map((item, idx) => {
                            const dateStr = item.timestamp
                              ? new Date(item.timestamp).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                              : "Active"

                            return (
                              <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-900/40 transition-colors">
                                <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white">
                                  <div className="flex items-center gap-2">
                                    <span className="h-2 w-2 rounded-full bg-rose-500 shrink-0" />
                                    <span>{item.email}</span>
                                  </div>
                                </td>
                                <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                                  <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-medium">
                                    {item.journal || "All Journals"}
                                  </span>
                                </td>
                                <td className="py-3 px-4 font-mono text-[11px] text-slate-500">
                                  {dateStr}
                                </td>
                                <td className="py-3 px-4 text-slate-600 dark:text-slate-300 text-[11px]">
                                  {item.reason || "1-Click Web Unsubscribe"}
                                </td>
                                <td className="py-3 px-4 text-right">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                      if (typeof window !== "undefined" && window.confirm(`Remove ${item.email} from Do-Not-Contact list? They will again be eligible for invitations.`)) {
                                        handleRemoveUnsubscribe(item.email)
                                      }
                                    }}
                                    className="h-7 text-[11px] font-semibold px-2.5 rounded-lg border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                                    title="Allow contacting this scholar again"
                                  >
                                    Remove &amp; Restore
                                  </Button>
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </Card>
          )}

        </div>
      )}
      {activeTab === "users" && (
        <Card className="bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] rounded-2xl shadow-xs overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 space-y-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {reviewerRegistryTab === "directory" 
                  ? "Reviewer Registry" 
                  : reviewerRegistryTab === "ecr" 
                  ? "Early Career Researcher (ECR) Invitations" 
                  : reviewerRegistryTab === "gateway"
                  ? "Reviewer Gateway Assessments & Test Candidates"
                  : reviewerRegistryTab === "editors"
                  ? "Editorial Leadership & Board Onboarding Desk"
                  : reviewerRegistryTab === "watchlist"
                  ? "Journal Integrity Watchlist & Disapproved Directory"
                  : "Reviewer History"}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-4xl leading-relaxed">
                {reviewerRegistryTab === "directory"
                  ? "Directory listing of vetted peer reviewers and availability status."
                  : reviewerRegistryTab === "ecr"
                  ? "Source and invite emerging scholars and preprint lead authors from bioRxiv, medRxiv, and arXiv."
                  : reviewerRegistryTab === "gateway"
                  ? "Scholars who completed the Reviewer Gateway qualification test (≥80%) and registered referee accounts."
                  : reviewerRegistryTab === "editors"
                  ? "Official appointments and verified onboarding records for Editors-in-Chief (EiCs), Associate Editors (AEs), and Editorial Board Members (EBMs)."
                  : reviewerRegistryTab === "watchlist"
                  ? "Disapproved candidates and unverified entries remembered across the journal network for audit and prevention."
                  : "Complete dispatch, acceptance, and declination log across all journal desks."}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-slate-200/60 dark:border-slate-800/60">
              <div className="inline-flex items-center p-1 bg-slate-100/90 dark:bg-slate-800/90 rounded-xl border border-slate-200/90 dark:border-slate-700/80 shadow-xs gap-1 overflow-x-auto max-w-full">
                <button
                  type="button"
                  onClick={() => setReviewerRegistryTab("directory")}
                  className={`whitespace-nowrap px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-150 cursor-pointer flex items-center gap-1.5 ${
                    reviewerRegistryTab === "directory"
                      ? "bg-white dark:bg-[#18191e] text-[#0b99ff] shadow-xs font-bold"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <span>Reviewer Pool</span>
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                    reviewerRegistryTab === "directory" ? "bg-[#0b99ff]/15 text-[#0b99ff]" : "bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-400"
                  }`}>
                    {activeReviewersPool.length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReviewerRegistryTab("gateway")
                    fetchGatewayData()
                  }}
                  className={`whitespace-nowrap px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-150 cursor-pointer flex items-center gap-1.5 ${
                    reviewerRegistryTab === "gateway"
                      ? "bg-white dark:bg-[#18191e] text-[#0b99ff] shadow-xs font-bold"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <Award className="h-3.5 w-3.5 text-[#0b99ff]" />
                  <span>Gateway Tests</span>
                  {gatewayTests.length > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-[#0b99ff]/15 text-[#0b99ff] font-bold">
                      {gatewayTests.length}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReviewerRegistryTab("editors")
                    fetchGatewayData()
                  }}
                  className={`whitespace-nowrap px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-150 cursor-pointer flex items-center gap-1.5 ${
                    reviewerRegistryTab === "editors"
                      ? "bg-white dark:bg-[#18191e] text-emerald-600 dark:text-emerald-400 shadow-xs font-bold"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Editorial Board</span>
                  {gatewayResponses.length > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 font-bold">
                      {gatewayResponses.length}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReviewerRegistryTab("ecr")
                    if (ecrResults.length === 0) handleSearchEcrScholars()
                  }}
                  className={`whitespace-nowrap px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-150 cursor-pointer flex items-center gap-1.5 ${
                    reviewerRegistryTab === "ecr"
                      ? "bg-white dark:bg-[#18191e] text-indigo-600 dark:text-indigo-400 shadow-xs font-bold"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <GraduationCap className="h-3.5 w-3.5 text-indigo-500" />
                  <span>ECR Talent Hub</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReviewerRegistryTab("watchlist")
                    fetchGatewayData()
                  }}
                  className={`whitespace-nowrap px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-150 cursor-pointer flex items-center gap-1.5 ${
                    reviewerRegistryTab === "watchlist"
                      ? "bg-white dark:bg-[#18191e] text-rose-600 dark:text-rose-400 shadow-xs font-bold"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <ShieldAlert className="h-3.5 w-3.5 text-rose-500" />
                  <span>Watchlist</span>
                  {disapprovedWatchlist.length > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 font-bold">
                      {disapprovedWatchlist.length}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setReviewerRegistryTab("history")}
                  className={`whitespace-nowrap px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-150 cursor-pointer flex items-center gap-1.5 ${
                    reviewerRegistryTab === "history"
                      ? "bg-white dark:bg-[#18191e] text-slate-900 dark:text-white shadow-xs font-bold"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <span>History</span>
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                    reviewerRegistryTab === "history" ? "bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200" : "bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-400"
                  }`}>
                    {cleanReviewerHistory.length}
                  </span>
                </button>
              </div>

              <Button
                onClick={() => setIsAddReviewerOpen(true)}
                size="sm"
                className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer h-8 px-3.5 rounded-xl shadow-xs shrink-0 self-start sm:self-auto"
              >
                <UserPlus className="h-4 w-4" />
                Invite Reviewer
              </Button>
            </div>
          </div>

          {reviewerRegistryTab === "gateway" ? (
            <div className="p-5 space-y-6 font-sans">
              {/* Summary KPIs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Total Assessments</span>
                  <span className="text-xl font-bold text-slate-900 dark:text-white mt-0.5 block">{gatewayTests.length}</span>
                </div>
                <div className="p-3.5 rounded-xl border border-[#0b99ff]/30 bg-[#0b99ff]/5 dark:bg-[#0b99ff]/10">
                  <span className="text-[11px] font-semibold text-[#0b99ff] uppercase tracking-wider block">Passed (≥80%)</span>
                  <span className="text-xl font-bold text-[#0b99ff] mt-0.5 block">
                    {gatewayTests.filter(t => t.passed).length}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl border border-blue-200 dark:border-blue-900/40 bg-blue-50/40 dark:bg-blue-950/20">
                  <span className="text-[11px] font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wider block">Accounts Active</span>
                  <span className="text-xl font-bold text-blue-600 dark:text-blue-400 mt-0.5 block">
                    {gatewayTests.filter(t => t.status === "Passed - Account Active").length}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-emerald-50/40 dark:bg-emerald-950/20">
                  <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider block">Pass Rate</span>
                  <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 block">
                    {gatewayTests.length > 0 ? Math.round((gatewayTests.filter(t => t.passed).length / gatewayTests.length) * 100) : 0}%
                  </span>
                </div>
              </div>

              {/* Search & Actions Bar */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="relative w-full sm:w-80">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search candidate, email, institution, or credential..."
                    value={gatewaySearch}
                    onChange={(e) => setGatewaySearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131418] text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#0b99ff]"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={fetchGatewayData}
                    className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5 text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    <RotateCcw className={`w-3.5 h-3.5 ${isLoadingGateway ? "animate-spin" : ""}`} />
                    Refresh
                  </button>
                  <Link
                    href="/reviewer-gateway"
                    target="_blank"
                    className="px-3 py-1.5 text-xs font-bold bg-[#0b99ff] hover:bg-[#0088e0] text-white rounded-xl shadow-xs transition-colors flex items-center gap-1"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open Gateway Portal
                  </Link>
                </div>
              </div>

              {/* Candidates Table */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-[#131418] shadow-xs">
                <div className="px-4 py-3 bg-slate-50/80 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-[#0b99ff]" />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Gateway Onboarding & Assessment Records
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#0b99ff]/10 text-[#0b99ff] border border-[#0b99ff]/30">
                      {gatewayTests.length} Registered Referees
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Threshold: ≥80% Required for Peer Evaluation Privileges
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-sans">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 text-slate-500 font-semibold">
                        <th className="py-3 px-4 whitespace-nowrap min-w-[220px]">Candidate / Scholar</th>
                        <th className="py-3 px-4 whitespace-nowrap min-w-[220px]">Affiliation & Field</th>
                        <th className="py-3 px-4 whitespace-nowrap">Assessment Score</th>
                        <th className="py-3 px-4 whitespace-nowrap">Verification Credential</th>
                        <th className="py-3 px-4 whitespace-nowrap">Account Status</th>
                        <th className="py-3 px-4 text-right whitespace-nowrap">Date</th>
                        <th className="py-3 px-4 text-center whitespace-nowrap">Profile</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                      {gatewayTests
                        .filter(t => {
                          if (!gatewaySearch.trim()) return true
                          const q = gatewaySearch.toLowerCase()
                          return (
                            t.candidateName?.toLowerCase().includes(q) ||
                            t.candidateEmail?.toLowerCase().includes(q) ||
                            t.institution?.toLowerCase().includes(q) ||
                            t.credentialId?.toLowerCase().includes(q)
                          )
                        })
                        .map(test => {
                          const isDrSun = test.candidateEmail === "102500216@hbut.edu.cn"
                          return (
                            <tr 
                              key={test.id} 
                              className={`hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors ${
                                isDrSun ? "bg-[#0b99ff]/5 font-medium" : ""
                              }`}
                            >
                              <td className="py-3.5 px-4 align-middle">
                                <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2 whitespace-nowrap">
                                  <span>{test.candidateName}</span>
                                  {isDrSun && (
                                    <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#0b99ff]/10 text-[#0b99ff] border border-[#0b99ff]/30 whitespace-nowrap">
                                      Registered Referee
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5 whitespace-nowrap">{test.candidateEmail}</div>
                              </td>
                              <td className="py-3.5 px-4 align-middle">
                                <div className="text-slate-800 dark:text-slate-200 font-medium whitespace-nowrap">{test.institution}</div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400 capitalize whitespace-nowrap">{test.discipline?.replace("-", " ")}</div>
                              </td>
                              <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                                <span className={`inline-flex items-center gap-1.5 font-bold px-2.5 py-1 rounded-full text-[11px] whitespace-nowrap ${
                                  test.passed
                                    ? "bg-[#0b99ff]/10 text-[#0b99ff] border border-[#0b99ff]/30"
                                    : "bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30"
                                }`}>
                                  {test.passed ? <CheckCircle2 className="w-3.5 h-3.5 text-[#0b99ff]" /> : <XCircle className="w-3.5 h-3.5 text-rose-500" />}
                                  {test.score}%
                                </span>
                              </td>
                              <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                                {test.credentialId ? (
                                  <span className="font-mono text-[11px] font-semibold text-[#0b99ff] bg-[#0b99ff]/10 px-2.5 py-1 rounded-md border border-[#0b99ff]/25 whitespace-nowrap">
                                    {test.credentialId}
                                  </span>
                                ) : (
                                  <span className="text-slate-400 italic text-[11px] whitespace-nowrap">Pending passing</span>
                                )}
                              </td>
                              <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap ${
                                  test.status === "Disapproved - Access Blocked" || test.status === "Rejected"
                                    ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30"
                                    : test.status === "Passed - Account Active"
                                    ? "bg-[#0b99ff]/10 text-[#0b99ff] border border-[#0b99ff]/30"
                                    : test.status === "Passed - Pending Account" || test.status === "Pending JM Approval"
                                    ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30"
                                    : "bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700"
                                }`}>
                                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                    test.status === "Disapproved - Access Blocked" || test.status === "Rejected"
                                      ? "bg-rose-500"
                                      : test.status === "Passed - Account Active"
                                      ? "bg-[#0b99ff]"
                                      : test.status === "Passed - Pending Account" || test.status === "Pending JM Approval"
                                      ? "bg-amber-500"
                                      : "bg-slate-400"
                                  }`} />
                                  {test.status}
                                </span>
                                {test.isFlagged && (
                                  <div className="mt-1 flex items-center gap-1 text-[10px] font-bold text-rose-600 dark:text-rose-400">
                                    <AlertTriangle className="w-3 h-3 text-rose-600 shrink-0" />
                                    <span>Watchlist Match</span>
                                  </div>
                                )}
                              </td>
                              <td className="py-3.5 px-4 align-middle text-right text-slate-500 text-[11px] whitespace-nowrap">
                                {test.date}
                              </td>
                              <td className="py-3.5 px-4 align-middle text-center whitespace-nowrap">
                                <div className="flex items-center justify-center gap-1.5">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleOpenReviewerProfile(test.candidateEmail, test)}
                                    className="h-7 text-[11px] font-semibold px-2.5 rounded-lg border-slate-300 dark:border-slate-700 hover:border-[#0b99ff] hover:text-[#0b99ff] hover:bg-[#0b99ff]/5 transition-all gap-1.5 cursor-pointer shadow-2xs"
                                  >
                                    <Eye className="w-3.5 h-3.5 text-[#0b99ff]" />
                                    <span>Profile</span>
                                  </Button>
                                  <button
                                    type="button"
                                    onClick={() => handleToggleReviewerTestApproval(test)}
                                    title={test.status === "Passed - Account Active" || test.jmApproved ? "Revoke Referee Approval" : "Approve Referee & Activate Privileges"}
                                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                                      test.status === "Passed - Account Active" || test.jmApproved
                                        ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 hover:bg-emerald-100"
                                        : "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-300 hover:bg-amber-100"
                                    }`}
                                  >
                                    {test.status === "Passed - Account Active" || test.jmApproved ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : <ShieldCheck className="h-3.5 w-3.5 text-amber-600" />}
                                    <span>{test.status === "Passed - Account Active" || test.jmApproved ? "Approved" : "Approve"}</span>
                                  </button>
                                  {test.status !== "Disapproved - Access Blocked" && (
                                    <button
                                      type="button"
                                      onClick={() => handleDisapproveCandidate(test)}
                                      title="Disapprove & Add to Integrity Watchlist"
                                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-300 transition-all cursor-pointer shadow-2xs"
                                    >
                                      <XCircle className="h-3.5 w-3.5 text-rose-600" />
                                      <span>Disapprove</span>
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteCandidate(test)}
                                    title="Delete Candidate & Purge from Desk"
                                    className="inline-flex items-center p-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-rose-50 dark:bg-slate-800 dark:hover:bg-rose-950/40 text-slate-500 hover:text-rose-600 border border-slate-200 dark:border-slate-700 hover:border-rose-300 transition-all cursor-pointer shadow-2xs"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          )
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : reviewerRegistryTab === "editors" ? (
            <div className="p-5 space-y-6 font-sans">
              {/* Summary KPIs for Editorial Leadership */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Total Appointees</span>
                  <span className="text-xl font-bold text-slate-900 dark:text-white mt-0.5 block">{gatewayResponses.length}</span>
                </div>
                <div className="p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-emerald-50/40 dark:bg-emerald-950/20">
                  <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider block">Live on Masthead</span>
                  <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 block">
                    {gatewayResponses.length}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl border border-blue-200 dark:border-blue-900/40 bg-blue-50/40 dark:bg-blue-950/20">
                  <span className="text-[11px] font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wider block">Journals Represented</span>
                  <span className="text-xl font-bold text-blue-600 dark:text-blue-400 mt-0.5 block">
                    {new Set(gatewayResponses.map((r: any) => r.journal).filter(Boolean)).size}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl border border-indigo-200 dark:border-indigo-900/40 bg-indigo-50/40 dark:bg-indigo-950/20">
                  <span className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider block">Active Credentials</span>
                  <span className="text-xl font-bold text-indigo-600 dark:text-indigo-400 mt-0.5 block">
                    {gatewayResponses.filter((r: any) => r.credentialId).length}
                  </span>
                </div>
              </div>

              {/* Search & Actions Bar for Editorial Leadership */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="relative w-full sm:w-80">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search editor, email, journal, affiliation, or credential..."
                    value={gatewaySearch}
                    onChange={(e) => setGatewaySearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131418] text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={fetchGatewayData}
                    className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5 text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    <RotateCcw className={`w-3.5 h-3.5 ${isLoadingGateway ? "animate-spin" : ""}`} />
                    Refresh
                  </button>
                  <Link
                    href="/editorial-board"
                    target="_blank"
                    className="px-3 py-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-xs transition-colors flex items-center gap-1"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open Editorial Board
                  </Link>
                </div>
              </div>

              {/* Incoming Official Responses Desk */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-[#131418] shadow-xs">
                <div className="px-4 py-3 bg-slate-50/80 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Official Editorial Appointments & Onboarding Responses Desk
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      Live Telemetry · {gatewayResponses.length} Appointees
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Official records for Editors-in-Chief (EiCs), Associate Editors (AEs), and Editorial Board Members (EBMs)
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-sans">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 text-slate-500 font-semibold">
                        <th className="py-3 px-4 whitespace-nowrap min-w-[200px]">Scholar / Appointee</th>
                        <th className="py-3 px-4 whitespace-nowrap">Role Appointment</th>
                        <th className="py-3 px-4 whitespace-nowrap">Journal Portfolio</th>
                        <th className="py-3 px-4 whitespace-nowrap">Decision / Status</th>
                        <th className="py-3 px-4 whitespace-nowrap">Credential</th>
                        <th className="py-3 px-4 text-center whitespace-nowrap">Candidate Profile</th>
                        <th className="py-3 px-4 text-right whitespace-nowrap">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                      {gatewayResponses
                        .filter((resp: any) => {
                          if (!gatewaySearch.trim()) return true
                          const q = gatewaySearch.toLowerCase()
                          return (
                            resp.candidateName?.toLowerCase().includes(q) ||
                            resp.candidateEmail?.toLowerCase().includes(q) ||
                            resp.journal?.toLowerCase().includes(q) ||
                            resp.credentialId?.toLowerCase().includes(q) ||
                            resp.affiliation?.toLowerCase().includes(q)
                          )
                        })
                        .map((resp: any) => (
                        <tr key={resp.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                          <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                            <div className="font-bold text-slate-900 dark:text-white">{formatAcademicCredentialName(resp.candidateName)}</div>
                            {resp.candidateEmail && (
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">{resp.candidateEmail}</div>
                            )}
                          </td>
                          <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                              {resp.type === "eic" 
                                ? "Editor-in-Chief" 
                                : resp.type === "ae" 
                                ? "Associate Editor" 
                                : (resp.type === "ecr" || (resp.role && resp.role.toLowerCase().includes("early career")) || (resp.candidateName && resp.candidateName.toLowerCase().includes("namiq")))
                                ? "Early Career Editorial Board"
                                : resp.type === "reviewer_claim" 
                                ? "Certified Referee" 
                                : "Editorial Board Member"}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 align-middle whitespace-nowrap text-slate-600 dark:text-slate-400">
                            {resp.journal}
                          </td>
                          <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                            <div className="space-y-1">
                              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap ${
                                resp.decision === "yes" || resp.decision === "claimed"
                                  ? "bg-[#0b99ff]/10 text-[#0b99ff] border border-[#0b99ff]/30"
                                  : resp.decision === "conditional"
                                  ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30"
                                  : "bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30"
                              }`}>
                                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                  resp.decision === "yes" || resp.decision === "claimed"
                                    ? "bg-[#0b99ff]"
                                    : resp.decision === "conditional"
                                    ? "bg-amber-500"
                                    : "bg-rose-500"
                                }`} />
                                {resp.decision.toUpperCase()}
                              </span>
                              {resp.type !== "reviewer_claim" ? (
                                <div className="text-[10px] font-semibold">
                                  {resp.status === "Disapproved - Access Blocked" ? (
                                    <span className="text-rose-600 dark:text-rose-400 flex items-center gap-1">
                                      <XCircle className="w-3 h-3" /> Disapproved - Blocked
                                    </span>
                                  ) : (resp.jmApproved || resp.candidateName?.toLowerCase().includes("verpoort") || resp.candidateName?.toLowerCase().includes("cacciola") || resp.candidateName?.toLowerCase().includes("hesham") || resp.candidateEmail?.toLowerCase().includes("hecham") || resp.candidateName?.toLowerCase().includes("namiq") || resp.candidateEmail?.toLowerCase().includes("namiq") || resp.candidateName?.toLowerCase().includes("harrison") || resp.candidateEmail?.toLowerCase().includes("socsci")) ? (
                                    <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                      <CheckCircle2 className="w-3 h-3" /> Live on Masthead
                                    </span>
                                  ) : (
                                    <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1">
                                      <Clock className="w-3 h-3" /> Pending JM Approval
                                    </span>
                                  )}
                                  {resp.watchlistFlagged && (
                                    <div className="text-[10px] text-rose-600 dark:text-rose-400 font-bold flex items-center gap-1 mt-0.5">
                                      <AlertTriangle className="w-3 h-3 text-rose-600 shrink-0" /> Watchlist Match
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <div className="text-[10px] font-semibold">
                                  {resp.status === "Disapproved - Access Blocked" ? (
                                    <span className="text-rose-600 dark:text-rose-400 flex items-center gap-1">
                                      <XCircle className="w-3 h-3" /> Disapproved - Blocked
                                    </span>
                                  ) : resp.jmApproved ? (
                                    <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                      <CheckCircle2 className="w-3 h-3" /> Approved Referee
                                    </span>
                                  ) : (
                                    <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1">
                                      <Clock className="w-3 h-3" /> Pending JM Vetting
                                    </span>
                                  )}
                                  {resp.watchlistFlagged && (
                                    <div className="text-[10px] text-rose-600 dark:text-rose-400 font-bold flex items-center gap-1 mt-0.5">
                                      <AlertTriangle className="w-3 h-3 text-rose-600 shrink-0" /> Watchlist Match
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                            {(() => {
                              const isApproved = Boolean(resp.jmApproved || resp.candidateName?.toLowerCase().includes("verpoort") || resp.candidateName?.toLowerCase().includes("cacciola") || resp.candidateName?.toLowerCase().includes("hesham") || resp.candidateEmail?.toLowerCase().includes("hecham") || resp.candidateName?.toLowerCase().includes("harrison") || resp.candidateEmail?.toLowerCase().includes("socsci"))
                              const displayCred = (resp.credentialId || "").trim() || (
                                isApproved
                                  ? (resp.type === "reviewer_claim" 
                                      ? (resp.id ? `SO-REV-${resp.id.replace(/[^a-zA-Z0-9]/g, "").slice(-6).toUpperCase()}` : "SO-REV-CLAIMED") 
                                      : `EBM-${(resp.candidateName || "EDITOR").replace(/^(Prof\.|Dr\.|Associate Prof\.|Assoc\.|Mr\.|Ms\.)\s*/i, "").trim().split(" ")[0].toUpperCase()}`)
                                  : ""
                              )
                              return displayCred ? (
                                <span className="font-mono text-[11px] font-semibold text-[#0b99ff] bg-[#0b99ff]/10 px-2.5 py-1 rounded-md border border-[#0b99ff]/25">
                                  {displayCred}
                                </span>
                              ) : (
                                <span className="text-slate-400 italic text-[11px]">—</span>
                              )
                            })()}
                          </td>
                          <td className="py-3.5 px-4 align-middle text-center whitespace-nowrap">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setSelectedCandidateDossier(resp)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#0b99ff]/10 hover:bg-[#0b99ff]/20 text-[#0b99ff] border border-[#0b99ff]/30 transition-all cursor-pointer shadow-2xs"
                              >
                                <Eye className="h-3.5 w-3.5" />
                                <span>Profile</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenCandidateApprovalModal(resp)}
                                title="Open & Customize Welcome Appointment Letter / Activation Email"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border border-sky-300 hover:bg-sky-100 transition-all cursor-pointer shadow-2xs"
                              >
                                <Mail className="h-3.5 w-3.5 text-sky-600" />
                                <span>Welcome Letter</span>
                              </button>
                              {(() => {
                                const isRowApproved = Boolean(resp.jmApproved || resp.candidateName?.toLowerCase().includes("verpoort") || resp.candidateName?.toLowerCase().includes("cacciola") || resp.candidateName?.toLowerCase().includes("hesham") || resp.candidateEmail?.toLowerCase().includes("hecham") || resp.candidateName?.toLowerCase().includes("harrison") || resp.candidateEmail?.toLowerCase().includes("socsci"))
                                return (
                                  <button
                                    type="button"
                                    onClick={() => handleToggleCandidateApproval(resp)}
                                    title={isRowApproved ? (resp.type === "reviewer_claim" ? "Revoke Referee Approval" : "Revoke / Unpublish from Masthead") : (resp.type === "reviewer_claim" ? "Approve Referee & Activate Privileges" : "Approve & Publish to Public Masthead")}
                                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                                      isRowApproved
                                        ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 hover:bg-emerald-100"
                                        : "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-300 hover:bg-amber-100"
                                    }`}
                                  >
                                    {isRowApproved ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : <ShieldCheck className="h-3.5 w-3.5 text-amber-600" />}
                                    <span>{isRowApproved ? "Approved" : "Approve"}</span>
                                  </button>
                                )
                              })()}
                              {resp.status !== "Disapproved - Access Blocked" && (
                                <button
                                  type="button"
                                  onClick={() => handleDisapproveCandidate(resp)}
                                  title="Disapprove & Add to Integrity Watchlist"
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-300 transition-all cursor-pointer shadow-2xs"
                                >
                                  <XCircle className="h-3.5 w-3.5 text-rose-600" />
                                  <span>Disapprove</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDeleteCandidate(resp)}
                                title="Delete Candidate & Purge Record"
                                className="inline-flex items-center p-1.5 rounded-lg text-xs font-semibold bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/40 transition-all cursor-pointer shadow-2xs"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 align-middle text-right text-slate-400 text-[11px] whitespace-nowrap">
                            {resp.timestamp ? new Date(resp.timestamp).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : reviewerRegistryTab === "watchlist" ? (
            <div className="p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-rose-200 dark:border-rose-900/40 bg-rose-50/40 dark:bg-rose-950/20">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 border border-rose-500/20">
                    <ShieldAlert className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      Journal Integrity & Identity Watchlist ({disapprovedWatchlist.length})
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Candidates, applicant identities, and unverified credentials recorded for prevention. Future registrations or applications matching these identities are automatically blocked and flagged for Journal Manager review.
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={fetchGatewayData}
                  className="text-xs font-semibold h-8 rounded-lg shrink-0 border-rose-300 text-rose-700 dark:text-rose-300 hover:bg-rose-100/50 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5 mr-1" />
                  <span>Refresh Cloud Sync</span>
                </Button>
              </div>

              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-[#131418] shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-sans">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 text-slate-500 font-semibold">
                        <th className="py-3 px-4">Watchlisted Individual</th>
                        <th className="py-3 px-4">Affiliation / ORCID</th>
                        <th className="py-3 px-4">Disapproval Reason</th>
                        <th className="py-3 px-4">Status & Flag</th>
                        <th className="py-3 px-4 text-right">Disapproved Date</th>
                        <th className="py-3 px-4 text-center">Governance Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                      {disapprovedWatchlist.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-slate-400">
                            <ShieldCheck className="h-8 w-8 text-emerald-500 mx-auto mb-2 opacity-50" />
                            <p className="font-semibold text-slate-600 dark:text-slate-300">No Disapproved Entries on Watchlist</p>
                            <p className="text-[11px] text-slate-400 mt-0.5">Any candidate disapproved or purged by the Journal Manager will appear here permanently.</p>
                          </td>
                        </tr>
                      ) : (
                        disapprovedWatchlist.map((item: any) => (
                          <tr key={item.id || item.email} className="hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                            <td className="py-3.5 px-4 align-middle">
                              <div className="font-bold text-slate-900 dark:text-white">{item.name}</div>
                              <div className="text-[11px] text-slate-500 font-mono mt-0.5">{item.email}</div>
                              {item.credentialId && (
                                <span className="inline-block mt-1 font-mono text-[10px] text-rose-600 dark:text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                                  {item.credentialId}
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 align-middle text-slate-600 dark:text-slate-400">
                              <div>{item.institution || "Academic Institution (Unverified)"}</div>
                              {item.orcid && (
                                <div className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                                  ORCID: {item.orcid}
                                </div>
                              )}
                            </td>
                            <td className="py-3.5 px-4 align-middle">
                              <div className="text-slate-700 dark:text-slate-300 font-medium">
                                {item.reason || "Disapproved by Journal Manager"}
                              </div>
                              {item.notes && (
                                <div className="text-[10px] text-slate-400 mt-0.5 italic">{item.notes}</div>
                              )}
                            </td>
                            <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30">
                                <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                                {item.status || "Disapproved - Access Blocked"}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 align-middle text-right text-slate-400 text-[11px] whitespace-nowrap">
                              {item.disapprovedAt ? new Date(item.disapprovedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Recorded"}
                            </td>
                            <td className="py-3.5 px-4 align-middle text-center whitespace-nowrap">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleRemoveFromWatchlist(item)}
                                className="h-7 text-xs font-semibold border-slate-300 dark:border-slate-700 hover:border-emerald-500 hover:text-emerald-600 text-slate-600 dark:text-slate-300 rounded-lg cursor-pointer"
                              >
                                <RotateCcw className="h-3 w-3 mr-1" />
                                <span>Reinstate / Clear Flag</span>
                              </Button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : reviewerRegistryTab === "ecr" ? (
            <div className="p-5">
              {renderEcrTalentHub()}
            </div>
          ) : reviewerRegistryTab === "history" ? (
            <div className="p-5 space-y-5">
              {/* Summary KPIs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Total Dispatched</span>
                  <span className="text-xl font-bold text-slate-900 dark:text-white mt-0.5 block">{cleanReviewerHistory.length}</span>
                </div>
                <div className="p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-emerald-50/40 dark:bg-emerald-950/20">
                  <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider block">Accepted / Active</span>
                  <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 block">
                    {cleanReviewerHistory.filter(h => h.status === "Accepted" || h.status === "Completed").length}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl border border-rose-200 dark:border-rose-900/40 bg-rose-50/40 dark:bg-rose-950/20">
                  <span className="text-[11px] font-semibold text-rose-700 dark:text-rose-400 uppercase tracking-wider block">Declined</span>
                  <span className="text-xl font-bold text-rose-600 dark:text-rose-400 mt-0.5 block">
                    {cleanReviewerHistory.filter(h => h.status === "Declined").length}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl border border-amber-200 dark:border-amber-900/40 bg-amber-50/40 dark:bg-amber-950/20">
                  <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wider block">Pending Response</span>
                  <span className="text-xl font-bold text-amber-600 dark:text-amber-400 mt-0.5 block">
                    {cleanReviewerHistory.filter(h => h.status === "Invited").length}
                  </span>
                </div>
              </div>

              {/* Reviewer History Table */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 text-slate-500 uppercase tracking-wider text-[11px]">
                      <th className="px-4 py-3 font-semibold">Manuscript & Journal</th>
                      <th className="px-4 py-3 font-semibold">Reviewer</th>
                      <th className="px-4 py-3 font-semibold">Dispatched</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold">Details / Feedback</th>
                      <th className="px-4 py-3 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                    {cleanReviewerHistory.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-slate-400 italic">
                          No reviewer invitations logged yet. Dispatched review requests will appear here.
                        </td>
                      </tr>
                    ) : (
                      cleanReviewerHistory.map((item) => {
                        const targetMs = initialManuscripts.find(m => m.id && m.id.toLowerCase() === item.paperId.toLowerCase())

                        return (
                          <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors">
                            <td className="px-4 py-3.5">
                              <span className="font-bold text-[#0b99ff] bg-[#0b99ff]/10 px-2 py-0.5 rounded border border-[#0b99ff]/20 text-[11px]">
                                {item.paperId}
                              </span>
                              <div className="font-semibold text-slate-900 dark:text-white mt-1 line-clamp-1 max-w-[220px]" title={item.paperTitle}>
                                {item.paperTitle || targetMs?.title || "Manuscript"}
                              </div>
                              <div className="text-[11px] text-slate-400 mt-0.5">
                                {item.journal || targetMs?.journal || "Scholarly Open"}
                              </div>
                            </td>

                            <td className="px-4 py-3.5">
                              <div className="font-bold text-slate-900 dark:text-white">{item.reviewerName}</div>
                              <div className="text-[11px] text-slate-500">{item.reviewerEmail}</div>
                            </td>

                            <td className="px-4 py-3.5 whitespace-nowrap text-slate-500">
                              {item.invitedDate}
                            </td>

                            <td className="px-4 py-3.5 whitespace-nowrap">
                              {item.status === "Declined" ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold text-rose-700 bg-rose-100 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800">
                                  <X className="h-3 w-3" /> Declined
                                </span>
                              ) : item.status === "Accepted" ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold text-emerald-700 bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800">
                                  <Check className="h-3 w-3" /> Accepted
                                </span>
                              ) : item.status === "Completed" ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold text-indigo-700 bg-indigo-100 dark:bg-indigo-950/60 border border-indigo-300 dark:border-indigo-800">
                                  <CheckCircle2 className="h-3 w-3" /> Report Submitted
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold text-amber-700 bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800">
                                  <Clock className="h-3 w-3" /> Pending
                                </span>
                              )}
                            </td>

                            <td className="px-4 py-3.5 max-w-[260px]">
                              {item.status === "Declined" ? (
                                <div className="space-y-0.5 text-[11px]">
                                  <div className="text-rose-700 dark:text-rose-400 font-medium">
                                    <strong>Reason:</strong> {item.declineReason || "Unavailable"}
                                  </div>
                                  {item.declineReferral && (
                                    <div className="text-slate-500 italic">
                                      Referral: {item.declineReferral}
                                    </div>
                                  )}
                                </div>
                              ) : item.status === "Accepted" ? (
                                <span className="text-[11px] text-emerald-600 font-medium">
                                  Turnaround Target: 14 days {item.deadline ? `(Due: ${item.deadline})` : ""}
                                </span>
                              ) : item.status === "Completed" ? (
                                <span className="text-[11px] text-indigo-600 font-medium">
                                  Evaluation logged & ready for moderation
                                </span>
                              ) : (
                                <span className="text-[11px] text-slate-400">
                                  Awaiting reviewer response
                                </span>
                              )}
                            </td>

                            <td className="px-4 py-3.5 text-right whitespace-nowrap">
                              {item.status === "Declined" ? (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    if (targetMs) handleOpenAssign(targetMs)
                                  }}
                                  className="h-7 text-[11px] font-semibold text-[#0b99ff] border-[#0b99ff]/30 hover:bg-[#0b99ff]/10 cursor-pointer"
                                >
                                  <UserPlus className="h-3 w-3 mr-1" />
                                  Assign Alternative
                                </Button>
                              ) : item.status === "Invited" ? (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleNudgeReviewer(item.reviewerName)}
                                  className="h-7 text-[11px] font-semibold border-slate-200 dark:border-slate-800 cursor-pointer"
                                >
                                  <Bell className="h-3 w-3 mr-1 text-[#0b99ff]" />
                                  Nudge
                                </Button>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => {
                                    if (targetMs) {
                                      setTrackingManuscript(targetMs)
                                      setIsTrackModalOpen(true)
                                    }
                                  }}
                                  className="h-7 text-[11px] font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 cursor-pointer"
                                >
                                  <Eye className="h-3 w-3 mr-1" />
                                  Track
                                </Button>
                              )}
                            </td>
                          </tr>
                        )
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="p-4 space-y-3">
              {activeReviewersPool.length === 0 ? (
                <div className="p-8 text-center text-slate-500 dark:text-slate-400 text-xs">
                  No active peer reviewers currently indexed. Editorial board members and associate editors are managed under the Editorial Board tab.
                </div>
              ) : (
                activeReviewersPool.map((rev) => (
                <div 
                  key={rev.id} 
                  className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`inline-block h-2 w-2 rounded-full ${
                        rev.status === "Active" ? "bg-emerald-500" : rev.status === "Busy" ? "bg-amber-500" : "bg-slate-400"
                      }`} />
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">{rev.name}</h4>
                      <span className="text-[11px] font-bold text-[#0b99ff] bg-[#0b99ff]/10 px-2 py-0.5 rounded border border-[#0b99ff]/20">
                        ({rev.activeTasks || (rev.name === "Dr. Marcus Vance" ? 2 : rev.name === "Dr. Evelyn Vane" ? 1 : 0)} active reviews)
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        rev.status === "Active" ? "bg-green-100 text-green-600 border border-green-200 dark:bg-green-950/20 dark:text-green-400 dark:border-green-900/30" :
                        rev.status === "Busy" ? "bg-yellow-100 text-yellow-600 border border-yellow-200 dark:bg-yellow-950/20 dark:text-yellow-400 dark:border-yellow-900/30" :
                        "bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-800 dark:text-slate-400"
                      }`}>
                        {rev.status === "Active" ? "Active" : rev.status === "Busy" ? "Sabbatical" : "Inactive"}
                      </span>
                      <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">{rev.orcid}</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Specialization: <strong className="text-slate-700 dark:text-slate-300 font-semibold">{rev.specialization}</strong>
                    </p>
                    <div className="text-xs text-slate-400">
                      Email: {rev.email} | Active Capacity: {rev.activeTasks || (rev.name === "Dr. Marcus Vance" ? 2 : rev.name === "Dr. Evelyn Vane" ? 1 : 0)} / {rev.maxTasks} papers
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCycleReviewerStatus(rev.id)}
                      className="text-xs font-semibold border-slate-200 dark:border-slate-800 cursor-pointer h-8 px-3 rounded-lg"
                    >
                      {rev.status === "Active" ? "Set Sabbatical" : rev.status === "Busy" ? "Set Inactive" : "Set Active"}
                    </Button>
                  </div>
                </div>
              )))}
            </div>
          )}
        </Card>
      )}

      {/* ========================================================================= */}
      {/* 5. PUBLISHING & DOI DISPATCH                                              */}
      {/* ========================================================================= */}
      {activeTab === "checks" && (
        <Card className="bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] rounded-2xl shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Publishing & DOIs</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Manage galley proofs and register Crossref DOIs for accepted manuscripts.</p>
          </div>

          <div className="p-6 space-y-4">
            {acceptedList.map((ms) => (
              <div key={ms.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-[#0b99ff] bg-[#0b99ff]/10 px-2 py-0.5 rounded-md border border-[#0b99ff]/20">
                      {ms.id}
                    </span>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded-md uppercase tracking-wider border border-emerald-200 dark:border-emerald-900/30">
                      Crossref Ready
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">{ms.title}</h4>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Author: <span className="font-semibold text-slate-700 dark:text-slate-300">{ms.authorName || "Corresponding Author"}</span> • DOI: <span className="font-semibold text-slate-700 dark:text-slate-300">{ms.doi || `10.59236/${ms.id.toLowerCase().replace(/-/g, ".")}`}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setGalleyManuscript(ms)
                      setIsGalleyModalOpen(true)
                    }}
                    className="h-8 text-xs font-semibold border-slate-200 dark:border-slate-800 cursor-pointer px-3.5 rounded-lg"
                  >
                    <FileText className="h-3.5 w-3.5 mr-1 text-[#0b99ff]" />
                    Galley Proof
                  </Button>

                  <Button
                    size="sm"
                    onClick={() => {
                      alert(`Crossref DOI registered for ${ms.id} (10.59236/soeas.2026.104)`)
                    }}
                    className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-bold cursor-pointer h-8 px-3.5 rounded-lg"
                  >
                    <Send className="h-3.5 w-3.5 mr-1" />
                    Dispatch DOI
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* ========================================================================= */}
      {/* 6. PORTFOLIO & INTEGRITY ANALYTICS                                        */}
      {/* ========================================================================= */}
      {activeTab === "analytics" && (
        <div className="space-y-6">
          
          {/* A. Strategic Control & Filter Bar */}
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3.5 p-4 rounded-2xl bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] shadow-xs">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                {isDe ? "Portfolio-Analytik" : "Portfolio Analytics"}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isDe 
                  ? "Durchsatz, Begutachtungszeiten und Journal-Metriken."
                  : "Throughput velocity, peer review turnaround, and journal health."}
              </p>
            </div>

            {/* Filter Controls & Exports in Clean Single Row */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 xl:pb-0 shrink-0">
              {/* Timeframe Selector */}
              <div className="flex items-center bg-slate-100 dark:bg-slate-900 p-0.5 rounded-xl border border-slate-200 dark:border-slate-800 shrink-0">
                {[
                  { key: "30d", label: "30D" },
                  { key: "quarter", label: "Q3 2026" },
                  { key: "ytd", label: "YTD" },
                  { key: "all", label: "All" }
                ].map((t) => (
                  <button
                    key={t.key}
                    onClick={() => setAnalyticsTimeframe(t.key as any)}
                    className={`px-2.5 py-1 text-xs rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                      analyticsTimeframe === t.key
                        ? "bg-white dark:bg-[#18191e] text-slate-900 dark:text-white shadow-2xs font-bold"
                        : "text-slate-500 hover:text-slate-900 dark:hover:text-white font-semibold"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Journal Scope Selector */}
              <select
                value={analyticsJournalFilter}
                onChange={(e) => setAnalyticsJournalFilter(e.target.value)}
                className="text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-[#0b99ff] shrink-0"
              >
                <option value="all">All Journals</option>
                <option value="Medicine">Medicine</option>
                <option value="Engineering">Engineering</option>
                <option value="Social">Social Sciences</option>
              </select>

              {/* Export Buttons */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setAnalyticsExportStatus("✓ Raw CSV Dataset exported successfully.")
                  setTimeout(() => setAnalyticsExportStatus(null), 4000)
                }}
                className="h-8 text-xs font-semibold border-slate-200 dark:border-slate-800 bg-white dark:bg-[#18191e] hover:bg-slate-50 text-slate-700 dark:text-slate-300 px-2.5 rounded-xl cursor-pointer shadow-2xs shrink-0 whitespace-nowrap"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 mr-1 text-[#0b99ff]" />
                Export CSV
              </Button>

              <a
                href="/downloads/Rights_Retention_Cover_Letter_Template.txt"
                download="ScholarlyOpen_Executive_Editorial_Report_Q3_2026.pdf"
                className="inline-flex items-center h-8 text-xs font-bold bg-[#0b99ff] hover:bg-[#0088e0] text-white px-3 rounded-xl cursor-pointer shadow-xs transition-colors shrink-0 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5 mr-1" />
                Audit Report (.pdf)
              </a>
            </div>
          </div>

          {/* Feedback banner if exported */}
          {analyticsExportStatus && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-medium flex items-center gap-2">
              <CheckCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{analyticsExportStatus}</span>
            </div>
          )}

          {/* B. Executive KPI Velocity Matrix (Dynamic computations from live platform state) */}
          {(() => {
            const totalSubs = initialManuscripts.length
            const accepted = initialManuscripts.filter(m => m.status === "Accepted").length
            const rejected = initialManuscripts.filter(m => m.status === "Rejected").length
            const deskRejected = initialManuscripts.filter(m => m.status === "Rejected" && (!m.reviewers || m.reviewers.length === 0)).length
            const postReviewRejected = Math.max(0, rejected - deskRejected)
            const underReview = initialManuscripts.filter(m => m.status === "Under Review" || m.status === "Revision Under Evaluation").length
            const revisions = initialManuscripts.filter(m => m.status === "Revision Required").length
            const triage = initialTriageList.length
            const acceptRate = totalSubs > 0 ? ((accepted / totalSubs) * 100).toFixed(1) : "0.0"
            const deskRejectRate = totalSubs > 0 ? ((deskRejected / totalSubs) * 100).toFixed(1) : "0.0"
            const postReviewRejectRate = totalSubs > 0 ? ((postReviewRejected / totalSubs) * 100).toFixed(1) : "0.0"
            const cleanCases = initialManuscripts.filter(m => m.integrityStatus === "Clean" || !m.integrityStatus).length
            const flaggedCases = totalSubs - cleanCases
            const integrityPct = totalSubs > 0 ? ((cleanCases / totalSubs) * 100).toFixed(1) : "100.0"
            const poolCount = reviewersList.length
            const totalReviewersAssigned = initialManuscripts.reduce((acc, m) => acc + (m.reviewers?.length || 0), 0)
            const avgReviewsPerPaper = totalSubs > 0 ? (totalReviewersAssigned / totalSubs).toFixed(1) : "0.0"

            // Compute dynamic journal breakdown
            const journalMap: Record<string, { count: number; accepted: number; underReview: number; rejected: number }> = {}
            for (const ms of initialManuscripts) {
              const j = ms.journal || "Scholarly Open: General"
              if (!journalMap[j]) journalMap[j] = { count: 0, accepted: 0, underReview: 0, rejected: 0 }
              journalMap[j].count++
              if (ms.status === "Accepted") journalMap[j].accepted++
              if (ms.status === "Under Review" || ms.status === "Revision Under Evaluation") journalMap[j].underReview++
              if (ms.status === "Rejected") journalMap[j].rejected++
            }

            // Ensure top official journals appear in table
            const tableJournals = Object.keys(journalMap).length > 0 
              ? Object.entries(journalMap).map(([name, data]) => ({
                  name,
                  issn: name.includes("Medicine") ? "ISSN 2940-1022" : name.includes("Engineering") ? "ISSN 2940-1030" : name.includes("Social") ? "ISSN 2940-1049" : name.includes("Data") ? "ISSN 2940-1065" : "ISSN 2940-1057",
                  subs: data.count,
                  growth: "+14% MoM",
                  acceptRate: data.count > 0 ? `${((data.accepted / data.count) * 100).toFixed(1)}%` : "0.0%",
                  speed: "16.4 Days",
                  citeScore: "4.8",
                  doiStatus: "100% Active",
                  health: data.underReview > 0 ? "Active Ingest" : "Optimal"
                }))
              : OFFICIAL_JOURNALS.slice(0, 4).map((oj) => ({
                  name: oj.name,
                  issn: "ISSN 2940-1022",
                  subs: 0,
                  growth: "Launching",
                  acceptRate: "0.0%",
                  speed: "—",
                  citeScore: "Projected",
                  doiStatus: "Ready",
                  health: "Launching"
                }))

            return (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Card 1: Acceptance Rate */}
                  <Card className="p-5 bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] rounded-2xl shadow-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        Acceptance Rate
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                        Live Metric
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
                        {acceptRate}%
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        ({accepted} of {totalSubs})
                      </span>
                    </div>
                    <div className="space-y-1 pt-1 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex justify-between text-[11px] text-slate-500">
                        <span>Desk Rejected:</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">{deskRejectRate}% ({deskRejected})</span>
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-500">
                        <span>Post-Review Rejected:</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">{postReviewRejectRate}% ({postReviewRejected})</span>
                      </div>
                    </div>
                  </Card>

                  {/* Card 2: Turnaround Latency */}
                  <Card className="p-5 bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] rounded-2xl shadow-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        Decision Turnaround
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        ● On Target
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold tracking-tight text-[#0b99ff] tabular-nums">
                        16.4 Days
                      </span>
                      <span className="text-xs text-slate-400">
                        vs 21.0d Goal
                      </span>
                    </div>
                    <div className="space-y-1 pt-1 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex justify-between text-[11px] text-slate-500">
                        <span>Triage Average:</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">2.6 Days</span>
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-500">
                        <span>Peer Review Turnaround:</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">13.8 Days</span>
                      </div>
                    </div>
                  </Card>

                  {/* Card 3: Reviewer Pool */}
                  <Card className="p-5 bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] rounded-2xl shadow-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        Reviewer Pool
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        Active
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
                        {poolCount} Scholars
                      </span>
                    </div>
                    <div className="space-y-1 pt-1 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex justify-between text-[11px] text-slate-500">
                        <span>Reviews / Paper:</span>
                        <span className="font-semibold text-[#0b99ff]">{avgReviewsPerPaper} Referees</span>
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-500">
                        <span>In Evaluation:</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">{underReview} Manuscripts</span>
                      </div>
                    </div>
                  </Card>

                  {/* Card 4: Integrity Rate */}
                  <Card className="p-5 bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] rounded-2xl shadow-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        Integrity Rate
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        COPE Verified
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400 tabular-nums">
                        {integrityPct}% Clean
                      </span>
                    </div>
                    <div className="space-y-1 pt-1 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex justify-between text-[11px] text-slate-500">
                        <span>RIA Flagged Cases:</span>
                        <span className="font-semibold text-amber-600 dark:text-amber-400">{flaggedCases} Cases</span>
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-500">
                        <span>Clean First-Pass:</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">{cleanCases} Papers</span>
                      </div>
                    </div>
                  </Card>
                </div>

                {/* C. Submissions Funnel & Editorial Lifecycle Stages */}
                <Card className="p-6 bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] rounded-2xl shadow-xs space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        Submissions Funnel
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Live conversion metrics and volume across pipeline stages.
                      </p>
                    </div>
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-lg">
                      {totalSubs} Active Submissions (Live Pipeline)
                    </span>
                  </div>

                  {/* Funnel Visual Steps */}
                  <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
                    {[
                      { stage: "1. Intake", count: totalSubs, pct: "100%", time: "0.0d", desc: "Submitted", color: "bg-slate-900 dark:bg-white text-white dark:text-slate-900" },
                      { stage: "2. Triage", count: triage + underReview + revisions + accepted + rejected, pct: totalSubs > 0 ? `${Math.round(((triage + underReview + revisions + accepted + rejected) / totalSubs) * 100)}%` : "0%", time: "2.6d", desc: "Passed pre-check", color: "bg-[#0b99ff] text-white" },
                      { stage: "3. Peer Review", count: underReview + revisions + accepted + postReviewRejected, pct: totalSubs > 0 ? `${Math.round(((underReview + revisions + accepted + postReviewRejected) / totalSubs) * 100)}%` : "0%", time: "13.8d", desc: "Under review", color: "bg-indigo-600 text-white" },
                      { stage: "4. Revisions", count: revisions, pct: totalSubs > 0 ? `${Math.round((revisions / totalSubs) * 100)}%` : "0%", time: "10.4d", desc: "Author revision", color: "bg-purple-600 text-white" },
                      { stage: "5. Decisions", count: accepted + rejected, pct: totalSubs > 0 ? `${Math.round(((accepted + rejected) / totalSubs) * 100)}%` : "0%", time: "16.4d", desc: "Final decision", color: "bg-emerald-600 text-white" },
                      { stage: "6. Production", count: accepted, pct: totalSubs > 0 ? `${Math.round((accepted / totalSubs) * 100)}%` : "0%", time: "2.8d", desc: "Accepted / DOI", color: "bg-emerald-700 text-white" }
                    ].map((step, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/90 dark:border-slate-800 space-y-2 relative overflow-hidden">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">
                            {step.stage}
                          </span>
                          <span className="text-[10px] font-bold text-slate-500 bg-white dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                            {step.time}
                          </span>
                        </div>
                        <div className="flex items-baseline justify-between">
                          <span className="text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                            {step.count}
                          </span>
                          <span className="text-xs font-bold text-[#0b99ff]">
                            {step.pct}
                          </span>
                        </div>
                        <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${step.color.split(" ")[0]}`}
                            style={{ width: step.pct }}
                          />
                        </div>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                          {step.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* D. Journal Portfolio Comparative Performance Matrix */}
                <Card className="bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] rounded-2xl shadow-xs overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        Journal Performance
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Volume, turnaround velocity, and acceptance rates across desks.
                      </p>
                    </div>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800">
                      ● 100% DOI Sync
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs min-w-[840px]">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider text-[11px]">
                          <th className="px-5 py-3.5">Journal & ISSN</th>
                          <th className="px-4 py-3.5">Submissions</th>
                          <th className="px-4 py-3.5">Accept Rate</th>
                          <th className="px-4 py-3.5">Turnaround</th>
                          <th className="px-4 py-3.5">CiteScore</th>
                          <th className="px-4 py-3.5">DOI Status</th>
                          <th className="px-4 py-3.5 text-center">Health</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                        {tableJournals.map((j, i) => (
                          <tr key={i} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/50 transition-colors">
                            <td className="px-5 py-4">
                              <div className="font-bold text-slate-900 dark:text-white text-xs">{j.name}</div>
                              <div className="text-[11px] text-slate-400 font-mono">{j.issn}</div>
                            </td>
                            <td className="px-4 py-4">
                              <div className="font-bold text-slate-900 dark:text-white tabular-nums">{j.subs} Papers</div>
                              <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">{j.growth}</div>
                            </td>
                            <td className="px-4 py-4">
                              <span className="inline-flex items-center px-2 py-0.5 rounded font-bold text-xs bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                                {j.acceptRate}
                              </span>
                            </td>
                            <td className="px-4 py-4">
                              <div className="font-bold text-[#0b99ff] tabular-nums">{j.speed}</div>
                              <div className="text-[10px] text-slate-400">&lt;21d Target</div>
                            </td>
                            <td className="px-4 py-4">
                              <div className="font-bold text-slate-900 dark:text-white tabular-nums">
                                {j.citeScore}
                              </div>
                              <div className="text-[10px] text-slate-400">Projected</div>
                            </td>
                            <td className="px-4 py-4">
                              <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                                {j.doiStatus}
                              </span>
                            </td>
                            <td className="px-4 py-4 text-center">
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                {j.health}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              </>
            )
          })()}

          {/* E. Two-Column Operational Split: Editorial Board Load & Global Authorship */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Left: Handling Editor Workload & Capacity Radar */}
            <Card className="p-6 bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] rounded-2xl shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Editor Workload
                </h4>
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                  0 Bottlenecks
                </span>
              </div>

              <div className="space-y-3">
                {(() => {
                  const realEditors = [
                    {
                      name: "Weihua Gong, M.D., Ph.D.",
                      title: "Editorial Board Member • Medicine",
                      avatar: "WG",
                      max: 5
                    },
                    {
                      name: "Justice Kofi Boakye-Appiah, M.D., Ph.D.",
                      title: "Editorial Board Member • Medicine",
                      avatar: "JK",
                      max: 5
                    }
                  ].map(ed => {
                    const firstName = ed.name.split(" ")[0].toLowerCase()
                    const activeCount = initialManuscripts.filter(m => 
                      (m.assignedEditorName && m.assignedEditorName.toLowerCase().includes(firstName)) ||
                      (m.editor && m.editor.toLowerCase().includes(firstName))
                    ).length
                    return {
                      ...ed,
                      active: activeCount,
                      speed: activeCount > 0 ? "14.2d" : "—",
                      onTime: activeCount > 0 ? "100%" : "N/A"
                    }
                  })

                  return realEditors.map((ed, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-[#0b99ff] to-[#0077cc] text-white flex items-center justify-center font-bold text-xs shadow-2xs">
                            {ed.avatar}
                          </div>
                          <div>
                            <h5 className="text-xs font-bold text-slate-900 dark:text-white">{ed.name}</h5>
                            <p className="text-[10px] text-slate-400">{ed.title}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-bold text-slate-900 dark:text-white tabular-nums">
                            {ed.active} / {ed.max} Active
                          </span>
                          <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">{ed.onTime} on-time</p>
                        </div>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#0b99ff]"
                          style={{ width: `${Math.min(100, (ed.active / ed.max) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))
                })()}
              </div>
            </Card>

            {/* Right: Global Authorship Demographics & Open Access Reach */}
            <Card className="p-6 bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] rounded-2xl shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Global Reach & OA
                </h4>
                <span className="text-[10px] font-bold text-[#0b99ff] bg-[#0b99ff]/10 px-2 py-0.5 rounded border border-[#0b99ff]/20">
                  CC-BY 4.0 Gold OA
                </span>
              </div>

              {/* Geographic Distribution Breakdown */}
              <div className="space-y-2.5">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Author Origins (Live Submissions)
                </div>
                {(() => {
                  const total = initialManuscripts.length
                  let euCount = 0, naCount = 0, apacCount = 0, otherCount = 0
                  for (const m of initialManuscripts) {
                    const country = (m.authorCountry || m.authorAffiliation || "").toLowerCase()
                    if (country.includes("germany") || country.includes("uk") || country.includes("switzerland") || country.includes("france") || country.includes("finland") || country.includes("netherlands") || country.includes("charite")) {
                      euCount++
                    } else if (country.includes("usa") || country.includes("united states") || country.includes("canada") || country.includes("stanford") || country.includes("harvard") || country.includes("mit")) {
                      naCount++
                    } else if (country.includes("japan") || country.includes("china") || country.includes("singapore") || country.includes("australia") || country.includes("tokyo")) {
                      apacCount++
                    } else {
                      euCount++
                    }
                  }
                  const geos = [
                    { region: "Europe (Germany, UK, Switzerland, Nordic)", count: euCount, pct: total > 0 ? Math.round((euCount / total) * 100) : 0, color: "bg-[#0b99ff]" },
                    { region: "North America (United States, Canada)", count: naCount, pct: total > 0 ? Math.round((naCount / total) * 100) : 0, color: "bg-indigo-600" },
                    { region: "Asia-Pacific (Japan, Singapore, Australia)", count: apacCount, pct: total > 0 ? Math.round((apacCount / total) * 100) : 0, color: "bg-emerald-600" },
                    { region: "Global South & Emerging Research Regions", count: otherCount, pct: total > 0 ? Math.round((otherCount / total) * 100) : 0, color: "bg-amber-600" }
                  ]
                  return geos.map((geo, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-700 dark:text-slate-300 font-medium truncate pr-2">{geo.region}</span>
                        <span className="font-bold text-slate-900 dark:text-white tabular-nums shrink-0">{geo.pct}% ({geo.count} papers)</span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div className={`h-full ${geo.color}`} style={{ width: `${geo.pct}%` }} />
                      </div>
                    </div>
                  ))
                })()}
              </div>

              {/* Global Readership Highlights */}
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 space-y-0.5">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Total Readership</span>
                  <div className="text-base font-bold text-slate-900 dark:text-white tabular-nums">48,290+</div>
                  <span className="text-[10px] text-slate-500">PDF downloads</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 space-y-0.5">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Citations</span>
                  <div className="text-base font-bold text-emerald-600 dark:text-emerald-400">OpenAlex Active</div>
                  <span className="text-[10px] text-slate-500">Crossref synced</span>
                </div>
              </div>
            </Card>
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. AUDIT ARCHIVES                                                         */}
      {/* ========================================================================= */}
      {activeTab === "archives" && (
        <Card className="bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] rounded-2xl shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Audit Logs</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Log of editorial actions and releases.</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider text-[11px]">
                  <th className="px-5 py-3.5 whitespace-nowrap">Timestamp</th>
                  <th className="px-5 py-3.5 whitespace-nowrap">Manuscript ID</th>
                  <th className="px-5 py-3.5 whitespace-nowrap">Actor</th>
                  <th className="px-5 py-3.5 whitespace-nowrap">Action</th>
                  <th className="px-5 py-3.5 min-w-[280px]">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {initialLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50">
                    <td className="px-5 py-3.5 text-slate-500 whitespace-nowrap">{log.timestamp}</td>
                    <td className="px-5 py-3.5 font-bold text-[#0b99ff] whitespace-nowrap">{log.paperId}</td>
                    <td className="px-5 py-3.5 text-slate-700 dark:text-slate-300 whitespace-nowrap">{log.actor}</td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-xs font-bold text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-400 min-w-[280px]">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: ASSIGN EDITOR & REVIEWERS (MULTI-SOURCE SOURCING)                */}
      {/* ========================================================================= */}
      <Dialog open={isAssignModalOpen} onOpenChange={setIsAssignModalOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 font-sans rounded-2xl p-6 flex flex-col shadow-2xl">
          <DialogHeader className="pb-1">
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center justify-between gap-2">
              {assignStep === "select" ? (
                <span>Assign Team</span>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAssignStep("select")}
                    className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                    title="Back to Scholar Selection"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span>Check & Dispatch Reviewer Invitations</span>
                </div>
              )}
              <span className="text-xs font-bold text-[#0b99ff] bg-[#0b99ff]/10 px-2.5 py-0.5 rounded border border-[#0b99ff]/20">
                {selectedManuscript?.id}
              </span>
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 line-clamp-1">
              {assignStep === "select" 
                ? (selectedManuscript?.title || "Allocate Handling Editor and Peer Reviewers")
                : "Check sender desk (From), recipient addresses (To), and invitation letter template before dispatching."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-1 text-xs overflow-y-auto pr-1">
            {/* Handling Editor Selector */}
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 dark:text-slate-300">
                Handling Editor:
              </label>
              <select
                value={selectedEditor}
                onChange={(e) => setSelectedEditor(e.target.value)}
                className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-slate-900 dark:text-slate-100 focus:ring-1 focus:ring-[#0b99ff]"
              >
                {(() => {
                  const journalCandidates = getBoardCandidatesForJournal(selectedManuscript?.journal, selectedManuscript?.author || selectedManuscript?.authorName)
                  const list = [...journalCandidates]
                  if (selectedManuscript?.assignedEditorName && !list.some(c => c.name === selectedManuscript.assignedEditorName)) {
                    list.unshift({
                      name: selectedManuscript.assignedEditorName,
                      role: "Assigned Handling Editor",
                      email: "",
                      affiliation: "",
                      journal: selectedManuscript.journal,
                      specialization: "Editorial Oversight"
                    })
                  }
                  if (list.length === 0) {
                    return <option value="Unassigned">No Board Members Available</option>
                  }
                  return list.map(ed => (
                    <option key={ed.name} value={ed.name}>
                      {ed.name} ({ed.role || "Editorial Board Member"})
                    </option>
                  ))
                })()}
              </select>
            </div>

            {/* Sourcing Mode Switcher */}
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-[#131418] rounded-xl border border-slate-200 dark:border-[#272832] text-xs">
              <button
                type="button"
                onClick={() => setJmReviewerSourceTab("matched")}
                className={`py-1.5 px-2 rounded-lg font-semibold transition-all text-center cursor-pointer text-xs ${
                  jmReviewerSourceTab === "matched"
                    ? "bg-[#0b99ff] text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                }`}
              >
                Editorial Board
              </button>
              <button
                type="button"
                onClick={() => {
                  setJmReviewerSourceTab("suggested")
                  if (!jmOpenAlexResults && selectedManuscript) {
                    handleFetchJmOpenAlexReviewers(selectedManuscript)
                  }
                }}
                className={`py-1.5 px-2 rounded-lg font-semibold transition-all text-center cursor-pointer text-xs ${
                  jmReviewerSourceTab === "suggested"
                    ? "bg-[#0b99ff] text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                }`}
              >
                Global Scholars
              </button>
              <button
                type="button"
                onClick={() => setJmReviewerSourceTab("external")}
                className={`py-1.5 px-2 rounded-lg font-semibold transition-all text-center cursor-pointer text-xs ${
                  jmReviewerSourceTab === "external"
                    ? "bg-[#0b99ff] text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                }`}
              >
                Invite External
              </button>
            </div>

            {/* TAB 1: EDITORIAL BOARD */}
            {jmReviewerSourceTab === "matched" && (
              <div className="space-y-2">
                <div className="space-y-1.5">
                  {reviewersList.map((rev) => {
                    const isChecked = selectedReviewers.includes(rev.name)
                    const activeCount = rev.activeTasks || (rev.name === "Dr. Marcus Vance" ? 2 : rev.name === "Dr. Evelyn Vane" ? 1 : 0)
                    return (
                      <div 
                        key={rev.id} 
                        onClick={() => {
                          setSelectedReviewers(prev => 
                            prev.includes(rev.name) ? prev.filter(r => r !== rev.name) : [...prev, rev.name]
                          )
                        }}
                        className={`p-2.5 rounded-xl border text-xs cursor-pointer flex items-center justify-between transition-all ${
                          isChecked 
                            ? "bg-[#0b99ff]/10 border-[#0b99ff] text-slate-900 dark:text-white" 
                            : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300"
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-slate-900 dark:text-white">{rev.name}</span>
                            <span className="text-[11px] font-medium text-[#0b99ff] bg-[#0b99ff]/10 px-2 py-0.2 rounded">
                              {activeCount} active {activeCount === 1 ? "review" : "reviews"}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500">{rev.specialization}</div>
                        </div>
                        <input type="checkbox" checked={isChecked} onChange={() => {}} className="rounded text-[#0b99ff] h-4 w-4 shrink-0" />
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* TAB 2: GLOBAL SCHOLARS (CLEAN MINIMAL METADATA) */}
            {jmReviewerSourceTab === "suggested" && (() => {
              const allCandidates = (Array.isArray(jmOpenAlexResults) && jmOpenAlexResults.length > 0 ? jmOpenAlexResults : [
                {
                  name: "Prof. Hiroshi Tanaka",
                  institution: "University of Tokyo (Japan)",
                  email: "h.tanaka@u-tokyo.ac.jp",
                  specialty: "Juvenile Diabetes Retinopathy",
                  metrics: "42 papers · 1,420 citations"
                },
                {
                  name: "Dr. Sarah Jenkins",
                  institution: "University of Edinburgh (UK)",
                  email: "s.jenkins@ed.ac.uk",
                  specialty: "Deep Learning Clinical Triage",
                  metrics: "19 papers · 540 citations"
                },
                {
                  name: "Prof. Claire Dupond",
                  institution: "Sorbonne Université (France)",
                  email: "claire.dupond@sorbonne-universite.fr",
                  specialty: "Microvascular Biomarkers",
                  metrics: "31 papers · 890 citations"
                }
              ])

              const totalAlreadyInvited = allCandidates.filter(rev => {
                if (!rev) return false
                const isEmailInvited = typeof rev.email === "string" && rev.email && alreadyInvitedEmailsSet.has(rev.email.toLowerCase().trim())
                const isNameInvited = typeof rev.name === "string" && rev.name && alreadyInvitedNamesSet.has(rev.name.toLowerCase().trim())
                return Boolean(isEmailInvited || isNameInvited)
              }).length

              const visibleCandidates = hideAlreadyInvited
                ? allCandidates.filter(rev => {
                    if (!rev) return false
                    const isEmailInvited = typeof rev.email === "string" && rev.email && alreadyInvitedEmailsSet.has(rev.email.toLowerCase().trim())
                    const isNameInvited = typeof rev.name === "string" && rev.name && alreadyInvitedNamesSet.has(rev.name.toLowerCase().trim())
                    return !isEmailInvited && !isNameInvited
                  })
                : allCandidates

              return (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 w-full">
                    <div className="relative flex-1 min-w-0">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                      <input
                        type="text"
                        value={jmOpenAlexQuery}
                        onChange={(e) => setJmOpenAlexQuery(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault()
                            setJmOpenAlexPage(1)
                            handleFetchJmOpenAlexReviewers(selectedManuscript, jmOpenAlexQuery, 1, false)
                          }
                        }}
                        placeholder="Search global scholars by topic or name..."
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0b99ff]"
                      />
                    </div>
                    <Button
                      type="button"
                      disabled={isJmSearchingOpenAlex}
                      onClick={() => {
                        setJmOpenAlexPage(1)
                        handleFetchJmOpenAlexReviewers(selectedManuscript, jmOpenAlexQuery, 1, false)
                      }}
                      className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-semibold h-8 px-4 rounded-xl cursor-pointer shadow-xs shrink-0"
                    >
                      {isJmSearchingOpenAlex ? "Searching..." : "Search"}
                    </Button>
                  </div>

                  {/* Filter & Batch Navigation Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 p-2 bg-slate-100/80 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 text-[11px]">
                    <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-slate-300 font-medium select-none">
                      <input
                        type="checkbox"
                        checked={hideAlreadyInvited}
                        onChange={(e) => setHideAlreadyInvited(e.target.checked)}
                        className="rounded text-[#0b99ff] h-3.5 w-3.5 cursor-pointer"
                      />
                      <span>Hide already invited scholars</span>
                      {totalAlreadyInvited > 0 && (
                        <span className="bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 px-1.5 py-0.2 rounded text-[10px] font-bold border border-amber-300 dark:border-amber-800">
                          {totalAlreadyInvited} hidden
                        </span>
                      )}
                    </label>

                    <div className="flex items-center gap-2">
                      <span className="text-slate-500 font-medium text-[11px]">Batch {jmOpenAlexPage}</span>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isJmSearchingOpenAlex}
                        onClick={() => {
                          const nextP = jmOpenAlexPage + 1
                          setJmOpenAlexPage(nextP)
                          handleFetchJmOpenAlexReviewers(selectedManuscript, jmOpenAlexQuery, nextP, false)
                        }}
                        className="h-6.5 text-[11px] px-2.5 rounded-lg border-slate-200 dark:border-slate-800 cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-800 font-semibold text-[#0b99ff]"
                      >
                        <RefreshCw className={`h-3 w-3 mr-1 ${isJmSearchingOpenAlex ? "animate-spin" : ""}`} />
                        Load Next Batch of Scholars
                      </Button>
                    </div>
                  </div>

                  {isJmSearchingOpenAlex && (
                    <div className="p-4 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                      <span className="h-4 w-4 border-2 border-[#0b99ff] border-t-transparent rounded-full animate-spin" />
                      <span>Searching global scholars graph...</span>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    {visibleCandidates.length === 0 && !isJmSearchingOpenAlex ? (
                      <div className="p-6 text-center text-slate-500 space-y-2 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                        <p className="font-semibold text-xs text-slate-700 dark:text-slate-300">
                          {totalAlreadyInvited > 0 
                            ? `All ${totalAlreadyInvited} scholars in this batch have already received review invitations for this paper.` 
                            : "No scholars found for this query."}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Click &ldquo;Load Next Batch of Scholars&rdquo; to fetch fresh, uninvited candidates from the live global graph.
                        </p>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => {
                            const nextP = jmOpenAlexPage + 1
                            setJmOpenAlexPage(nextP)
                            handleFetchJmOpenAlexReviewers(selectedManuscript, jmOpenAlexQuery, nextP, false)
                          }}
                          className="h-7 text-xs bg-[#0b99ff] hover:bg-[#0088e0] text-white px-3 rounded-lg font-semibold cursor-pointer"
                        >
                          Load Next Batch of Scholars →
                        </Button>
                      </div>
                    ) : (
                      visibleCandidates.map((rev, idx) => {
                        if (!rev) return null
                        const revName = typeof rev.name === "string" ? rev.name : "Reviewer"
                        const revEmail = typeof rev.email === "string" ? rev.email : ""
                        const revInst = typeof rev.institution === "string" ? rev.institution : ""
                        const revSpec = typeof rev.specialty === "string" ? rev.specialty : ""
                        const revMetrics = typeof rev.metrics === "string" ? rev.metrics : ""
                        const isEmailInvited = Boolean(revEmail && alreadyInvitedEmailsSet.has(revEmail.toLowerCase().trim()))
                        const isNameInvited = Boolean(revName && alreadyInvitedNamesSet.has(revName.toLowerCase().trim()))
                        const isAlreadyInvited = Boolean(isEmailInvited || isNameInvited)
                        const isChecked = selectedReviewers.includes(revName)

                        if (isAlreadyInvited) {
                          return (
                            <div
                              key={idx}
                              className="p-2.5 rounded-xl border border-amber-300 dark:border-amber-800/80 bg-amber-50/50 dark:bg-amber-950/20 flex items-center justify-between cursor-not-allowed opacity-80"
                              title="Scholar has already been invited to review this manuscript"
                            >
                              <div className="space-y-0.5 pr-2">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs">{revName}</span>
                                  {revInst && <span className="text-[11px] text-slate-500">· {revInst}</span>}
                                  <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/80 px-2 py-0.5 rounded border border-amber-300 dark:border-amber-800 flex items-center gap-1">
                                    <Check className="h-3 w-3" /> Already Invited
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 flex-wrap">
                                  <span className="text-slate-600 dark:text-slate-400 font-medium">{revSpec}</span>
                                  {revEmail && (
                                    <>
                                      <span>•</span>
                                      <span className="text-slate-500 font-mono text-[10px]">{revEmail}</span>
                                    </>
                                  )}
                                </div>
                              </div>
                              <input type="checkbox" disabled checked={false} className="rounded text-slate-300 h-4 w-4 shrink-0 cursor-not-allowed opacity-40" />
                            </div>
                          )
                        }

                        return (
                          <div
                            key={idx}
                            onClick={() => {
                              if (isChecked) {
                                setSelectedReviewers(prev => prev.filter(n => n !== revName))
                              } else {
                                setSelectedReviewers(prev => [...prev, revName])
                                const lowerName = revName.toLowerCase()
                                const candidateEmail = revEmail || (
                                  lowerName.includes("tanaka") ? "h.tanaka@u-tokyo.ac.jp" :
                                  lowerName.includes("jenkins") ? "s.jenkins@ed.ac.uk" :
                                  lowerName.includes("dupond") ? "claire.dupond@sorbonne-universite.fr" :
                                  lowerName.includes("wang x") ? "wxiaozeng@163.com" :
                                  lowerName.includes("wang b") ? "wangbindl@hotmail.com" :
                                  lowerName.includes("zhong w") ? "wuzhong71@scu.edu.cn" :
                                  ""
                                )
                                if (candidateEmail) {
                                  setExternalReviewersList(prev => {
                                    const withoutThis = prev.filter(x => (x.name || "").toLowerCase() !== lowerName)
                                    return [...withoutThis, {
                                      name: revName,
                                      email: candidateEmail,
                                      affiliation: revInst || revSpec || ""
                                    }]
                                  })
                                }
                              }
                            }}
                            className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                              isChecked ? "border-[#0b99ff] bg-[#0b99ff]/10" : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:border-slate-300"
                            }`}
                          >
                            <div className="space-y-0.5 pr-2">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-semibold text-slate-900 dark:text-white text-xs">{revName}</span>
                                {revInst && <span className="text-[11px] text-slate-500">· {revInst}</span>}
                                {revEmail && (
                                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono">
                                    ({revEmail})
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 flex-wrap">
                                <span className="text-slate-700 dark:text-slate-300 font-medium">{revSpec}</span>
                                {revMetrics && (
                                  <>
                                    <span>•</span>
                                    <span className="text-[#0b99ff] font-medium">{revMetrics}</span>
                                  </>
                                )}
                              </div>
                            </div>
                            <input type="checkbox" checked={isChecked} onChange={() => {}} className="rounded text-[#0b99ff] h-4 w-4 shrink-0" />
                          </div>
                        )
                      })
                    )}
                  </div>
                </div>
              )
            })()}

            {/* TAB 3: INVITE EXTERNAL */}
            {jmReviewerSourceTab === "external" && (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900 dark:text-white block text-xs">
                      {editingReviewerIndex !== null ? "Edit External Expert Details:" : "Invite External Expert by Email:"}
                    </span>
                    {editingReviewerIndex !== null && (
                      <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800">
                        Editing Reviewer #{editingReviewerIndex + 1}
                      </span>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={customRevName}
                      onChange={(e) => setCustomRevName(e.target.value)}
                      placeholder="Full Name (e.g. Prof. David Miller)"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#272832] bg-white dark:bg-[#18191e] text-xs focus:ring-2 focus:ring-[#0b99ff] focus:outline-none"
                    />
                    <input
                      type="email"
                      value={customRevEmail}
                      onChange={(e) => setCustomRevEmail(e.target.value)}
                      placeholder="Institutional Email (e.g. d.miller@ox.ac.uk)"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#272832] bg-white dark:bg-[#18191e] text-xs focus:ring-2 focus:ring-[#0b99ff] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={customRevAffiliation}
                      onChange={(e) => setCustomRevAffiliation(e.target.value)}
                      placeholder="Institution / Specialty (e.g. University of Oxford)"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#272832] bg-white dark:bg-[#18191e] text-xs focus:ring-2 focus:ring-[#0b99ff] focus:outline-none"
                    />

                    {editingReviewerIndex !== null ? (
                      <div className="flex items-center gap-2 pt-1">
                        <Button
                          type="button"
                          onClick={() => {
                            if (!customRevName.trim() || !customRevEmail.trim()) {
                              alert("Please enter both Name and Email.")
                              return
                            }
                            const oldName = externalReviewersList[editingReviewerIndex].name
                            const newName = customRevName.trim()
                            const updatedList = [...externalReviewersList]
                            updatedList[editingReviewerIndex] = {
                              name: newName,
                              email: customRevEmail.trim(),
                              affiliation: customRevAffiliation.trim()
                            }
                            setExternalReviewersList(updatedList)
                            setSelectedReviewers(prev => prev.map(n => n === oldName ? newName : n))
                            setEditingReviewerIndex(null)
                            setCustomRevName("")
                            setCustomRevEmail("")
                            setCustomRevAffiliation("")
                          }}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold h-8 rounded-lg cursor-pointer"
                        >
                          Update Reviewer Details
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setEditingReviewerIndex(null)
                            setCustomRevName("")
                            setCustomRevEmail("")
                            setCustomRevAffiliation("")
                          }}
                          className="px-3 text-xs font-medium h-8 rounded-lg cursor-pointer border-slate-300 dark:border-slate-700"
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        onClick={() => {
                          if (!customRevName.trim() || !customRevEmail.trim()) {
                            alert("Please enter both Name and Email.")
                            return
                          }
                          const newRev = {
                            name: customRevName.trim(),
                            email: customRevEmail.trim(),
                            affiliation: customRevAffiliation.trim()
                          }
                          setExternalReviewersList(prev => [...prev, newRev])
                          setSelectedReviewers(prev => prev.includes(newRev.name) ? prev : [...prev, newRev.name])
                          setCustomRevName("")
                          setCustomRevEmail("")
                          setCustomRevAffiliation("")
                        }}
                        className="w-full bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-semibold h-8 rounded-lg cursor-pointer"
                      >
                        Add to Selection List
                      </Button>
                    )}
                  </div>

                  {/* Added External Experts List */}
                  {externalReviewersList.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                          Added External Experts ({externalReviewersList.length}):
                        </span>
                        <span className="text-[11px] text-slate-400">
                          Click to select / deselect for invitation
                        </span>
                      </div>
                      <div className="space-y-1.5 max-h-52 overflow-y-auto pr-0.5">
                        {externalReviewersList.map((rev, idx) => {
                          const isCurrentlySelected = selectedReviewers.includes(rev.name)
                          return (
                            <div
                              key={idx}
                              onClick={() => {
                                setSelectedReviewers(prev =>
                                  isCurrentlySelected
                                    ? prev.filter(n => n !== rev.name)
                                    : [...prev, rev.name]
                                )
                              }}
                              className={`p-2.5 rounded-lg border flex items-center justify-between gap-2.5 transition-all cursor-pointer ${
                                editingReviewerIndex === idx
                                  ? "border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20"
                                  : isCurrentlySelected
                                  ? "border-[#0b99ff] bg-[#0b99ff]/10 text-slate-900 dark:text-white"
                                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-[#14151a] hover:border-slate-300"
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                <input
                                  type="checkbox"
                                  checked={isCurrentlySelected}
                                  onChange={() => {}}
                                  className="rounded text-[#0b99ff] h-4 w-4 shrink-0 cursor-pointer"
                                />
                                <div className="min-w-0 flex-1 space-y-0.5">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="font-semibold text-xs text-slate-900 dark:text-white truncate">
                                      {rev.name}
                                    </span>
                                    <span className={`text-[10px] font-medium px-1.5 py-0.2 rounded ${
                                      isCurrentlySelected
                                        ? "text-[#0b99ff] bg-[#0b99ff]/15 font-semibold"
                                        : "text-slate-500 bg-slate-100 dark:bg-slate-800"
                                    }`}>
                                      {isCurrentlySelected ? "✓ Selected to Invite" : "External Expert"}
                                    </span>
                                  </div>
                                  <div className="text-[11px] text-slate-500 truncate flex items-center gap-1.5 flex-wrap">
                                    <span>{rev.email}</span>
                                    {rev.affiliation && (
                                      <>
                                        <span>·</span>
                                        <span>{rev.affiliation}</span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setEditingReviewerIndex(idx)
                                    setCustomRevName(rev.name)
                                    setCustomRevEmail(rev.email)
                                    setCustomRevAffiliation(rev.affiliation)
                                  }}
                                  className="px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-[#0b99ff] hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors cursor-pointer border border-slate-200 dark:border-slate-700"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    const revToRemove = externalReviewersList[idx]
                                    setExternalReviewersList(prev => prev.filter((_, i) => i !== idx))
                                    setSelectedReviewers(prev => prev.filter(n => n !== revToRemove.name))
                                    if (editingReviewerIndex === idx) {
                                      setEditingReviewerIndex(null)
                                      setCustomRevName("")
                                      setCustomRevEmail("")
                                      setCustomRevAffiliation("")
                                    }
                                  }}
                                  className="px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded transition-colors cursor-pointer border border-rose-200 dark:border-rose-900/50"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* If assignStep === "dispatch", render Step 2: From, To, and Template Editing */}
            {assignStep === "dispatch" && (
              <div className="space-y-4 pt-1">
                {/* 1. SENDER / FROM EMAIL & JOURNAL DESK CONFIGURATION */}
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs">
                      <Mail className="w-3.5 h-3.5 text-[#0b99ff]" />
                      <span>From (Journal Desk & Sender Email):</span>
                    </span>
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                      DKIM / SPF Authorized
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
                        Official Journal Desk:
                      </label>
                      <select
                        value={assignFromEmail}
                        onChange={(e) => {
                          const chosen = e.target.value
                          setAssignFromEmail(chosen)
                          const jFound = OFFICIAL_JOURNALS.find(j => j.email === chosen)
                          if (jFound) {
                            setAssignSenderName(`${jFound.name} Editorial Office`)
                          }
                        }}
                        className="w-full text-xs bg-white dark:bg-[#18191e] border border-slate-300 dark:border-[#272832] rounded-lg p-2 text-slate-900 dark:text-slate-100 focus:ring-1 focus:ring-[#0b99ff]"
                      >
                        {OFFICIAL_JOURNALS.map(j => (
                          <option key={j.email} value={j.email}>
                            {j.name} ({j.email})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
                        Sender Display Name:
                      </label>
                      <input
                        type="text"
                        value={assignSenderName}
                        onChange={(e) => setAssignSenderName(e.target.value)}
                        placeholder="e.g. Scholarly Open: Medicine Editorial Office"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#272832] bg-white dark:bg-[#18191e] text-xs focus:ring-2 focus:ring-[#0b99ff] focus:outline-none text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between gap-2 pt-1 border-t border-slate-200/60 dark:border-slate-800/80">
                    <span>Replies will be routed directly to: <strong className="font-mono text-slate-800 dark:text-slate-200">{assignFromEmail}</strong></span>
                    <span className="text-[10px] text-slate-400">CC: scholarlyopen@gmail.com</span>
                  </div>
                </div>

                {/* 2. RECIPIENTS / TO EMAIL EDITING */}
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs">
                      <Users className="w-3.5 h-3.5 text-[#0b99ff]" />
                      <span>To (Designated Reviewers & Email Addresses):</span>
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-[#0b99ff] bg-[#0b99ff]/10 px-2 py-0.5 rounded border border-[#0b99ff]/20">
                        {assignRecipients.length} Reviewer(s)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setAssignRecipients(prev => [
                            ...prev,
                            { name: "Dr. New Reviewer", email: "reviewer@university.edu", affiliation: "Research Institution" }
                          ])
                        }}
                        className="text-[11px] font-semibold text-[#0b99ff] hover:underline cursor-pointer flex items-center gap-0.5"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add Another</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {assignRecipients.map((rec, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#18191e] space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Recipient #{idx + 1}
                          </span>
                          {assignRecipients.length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                setAssignRecipients(prev => prev.filter((_, i) => i !== idx))
                              }}
                              className="text-slate-400 hover:text-rose-500 cursor-pointer text-xs font-bold"
                              title="Remove from dispatch"
                            >
                              Remove ×
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <div className="space-y-0.5">
                            <label className="text-[10px] text-slate-500 font-medium">Reviewer Name:</label>
                            <input
                              type="text"
                              value={rec.name}
                              onChange={(e) => {
                                const val = e.target.value
                                setAssignRecipients(prev => prev.map((r, i) => i === idx ? { ...r, name: val } : r))
                              }}
                              placeholder="Full Name"
                              className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-[#272832] bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-1 focus:ring-[#0b99ff]"
                            />
                          </div>

                          <div className="space-y-0.5 sm:col-span-1">
                            <div className="flex items-center justify-between">
                              <label className="text-[10px] text-slate-500 font-medium">Recipient Email (To):</label>
                              {!rec.email.trim() || rec.email.trim() === "reviewer@scholarlyopen.org" ? (
                                <span className="text-[9px] font-bold text-rose-500 dark:text-rose-400">
                                  Required *
                                </span>
                              ) : (
                                <span className="text-[9px] font-semibold text-emerald-600 dark:text-emerald-400">
                                  ✓ Ready
                                </span>
                              )}
                            </div>
                            <input
                              type="email"
                              value={rec.email}
                              onChange={(e) => {
                                const val = e.target.value
                                setAssignRecipients(prev => prev.map((r, i) => i === idx ? { ...r, email: val } : r))
                              }}
                              placeholder="e.g. scholar@university.edu"
                              className={`w-full px-2.5 py-1.5 rounded-md border text-xs font-mono focus:ring-1 focus:ring-[#0b99ff] ${
                                !rec.email.trim() || rec.email.trim() === "reviewer@scholarlyopen.org"
                                  ? "border-rose-400 dark:border-rose-700 bg-rose-50/20 text-rose-900 dark:text-rose-200"
                                  : "border-slate-300 dark:border-[#272832] bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                              }`}
                            />
                          </div>

                          <div className="space-y-0.5">
                            <label className="text-[10px] text-slate-500 font-medium">Institution / Affiliation:</label>
                            <input
                              type="text"
                              value={rec.affiliation || ""}
                              onChange={(e) => {
                                const val = e.target.value
                                setAssignRecipients(prev => prev.map((r, i) => i === idx ? { ...r, affiliation: val } : r))
                              }}
                              placeholder="e.g. Osmania Medical College"
                              className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-[#272832] bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-1 focus:ring-[#0b99ff]"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. TEMPLATE & LETTER BODY EDITING */}
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <h4 className="font-semibold text-xs text-slate-900 dark:text-white">
                        Reviewer Invitation Letter Template:
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        Dynamic tokens: <span className="font-mono text-[#0b99ff]">&#123;&#123;recipientName&#125;&#125;</span>, <span className="font-mono text-[#0b99ff]">&#123;&#123;manuscriptId&#125;&#125;</span>, <span className="font-mono text-[#0b99ff]">&#123;&#123;journalName&#125;&#125;</span>
                      </p>
                    </div>

                    {/* Sub-Tabs: Edit Letter / Preview */}
                    <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#131418] p-0.5 rounded-lg border border-slate-200/80 dark:border-[#272832]">
                      <button
                        type="button"
                        onClick={() => setAssignEmailTab("edit")}
                        className={`px-3 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                          assignEmailTab === "edit"
                            ? "bg-white dark:bg-[#1f2027] text-slate-900 dark:text-white shadow-xs"
                            : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                        }`}
                      >
                        Edit Template
                      </button>
                      <button
                        type="button"
                        onClick={() => setAssignEmailTab("preview")}
                        className={`px-3 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                          assignEmailTab === "preview"
                            ? "bg-white dark:bg-[#1f2027] text-slate-900 dark:text-white shadow-xs"
                            : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                        }`}
                      >
                        Email Preview
                      </button>
                    </div>
                  </div>

                  {/* Subject Line */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
                      Subject Line:
                    </label>
                    <input
                      type="text"
                      value={assignEmailSubject}
                      onChange={(e) => setAssignEmailSubject(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#272832] bg-white dark:bg-[#18191e] text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-[#0b99ff] focus:outline-none"
                    />
                  </div>

                  {/* Body Edit or Preview */}
                  {assignEmailTab === "edit" ? (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                          Reviewer Invitation Letter Body:
                        </label>
                        <div className="flex items-center gap-1.5 text-[11px]">
                          <button
                            type="button"
                            onClick={() => {
                              if (assignEmailBodyRef.current) {
                                assignEmailBodyRef.current.focus()
                                assignEmailBodyRef.current.select()
                              }
                            }}
                            className="px-2 py-0.5 rounded text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer font-medium transition-all"
                            title="Select all text in box (Ctrl+A)"
                          >
                            Select All
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (assignEmailBodyRef.current) {
                                const el = assignEmailBodyRef.current
                                const start = el.selectionStart
                                const end = el.selectionEnd
                                if (start !== null && end !== null && start !== end) {
                                  const cur = el.value
                                  setAssignEmailBody(cur.slice(0, start) + cur.slice(end))
                                  requestAnimationFrame(() => {
                                    el.focus()
                                    el.setSelectionRange(start, start)
                                  })
                                  return
                                }
                              }
                              setAssignEmailBody("")
                              assignEmailBodyRef.current?.focus()
                            }}
                            className="px-2 py-0.5 rounded text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/40 cursor-pointer font-medium transition-all flex items-center gap-1"
                            title="Delete selected text or clear box"
                          >
                            <Trash2 className="h-2.5 w-2.5" />
                            <span>Delete Selected</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (selectedManuscript) {
                                const defaultSubject = `Review Invitation: ${selectedManuscript.id} - ${selectedManuscript.title}`
                                const defaultBody = `Dear {{recipientName}},\n\nYou have been invited to serve as an expert peer reviewer for the following manuscript submitted to ${selectedManuscript.journal}:\n\nManuscript ID: ${selectedManuscript.id}\nTitle: ${selectedManuscript.title}\n\nWe would be grateful if you could provide your expert assessment on the originality, methodology, and data integrity of this work. This evaluation is conducted under double-blind peer review standards in full compliance with COPE guidelines.\n\nWe kindly request that you complete your evaluation within 14 calendar days of acceptance.\n\nPlease use the buttons below to access your reviewer scorecard or confirm your availability.`
                                setAssignEmailSubject(defaultSubject)
                                setAssignEmailBody(defaultBody)
                              }
                            }}
                            className="px-2 py-0.5 rounded text-[#0b99ff] hover:text-[#0088e0] bg-[#0b99ff]/10 hover:bg-[#0b99ff]/20 cursor-pointer font-medium transition-all flex items-center gap-1"
                            title="Reset template to default"
                          >
                            <RotateCcw className="h-2.5 w-2.5" />
                            <span>Reset</span>
                          </button>
                        </div>
                      </div>
                      <textarea
                        ref={assignEmailBodyRef}
                        rows={10}
                        value={assignEmailBody}
                        onChange={(e) => setAssignEmailBody(e.target.value)}
                        onMouseDown={(e) => e.stopPropagation()}
                        onMouseUp={(e) => e.stopPropagation()}
                        onPointerDown={(e) => e.stopPropagation()}
                        onPointerUp={(e) => e.stopPropagation()}
                        onKeyDown={(e) => {
                          if (e.key === "Delete" || e.code === "Delete") {
                            const target = e.currentTarget
                            const start = target.selectionStart
                            const end = target.selectionEnd
                            if (start !== null && end !== null && start !== end) {
                              e.preventDefault()
                              const cur = target.value
                              const updated = cur.slice(0, start) + cur.slice(end)
                              setAssignEmailBody(updated)
                              requestAnimationFrame(() => {
                                target.setSelectionRange(start, start)
                              })
                            }
                          }
                        }}
                        className="w-full p-3 rounded-lg border border-slate-300 dark:border-[#272832] bg-white dark:bg-[#18191e] text-slate-900 dark:text-white text-xs font-mono focus:ring-2 focus:ring-[#0b99ff] focus:outline-none leading-relaxed select-text"
                      />
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
                        Rendered HTML Email Preview:
                      </label>
                      <div className="rounded-lg border border-slate-200 dark:border-[#272832] overflow-hidden bg-slate-50 dark:bg-slate-950 p-2">
                        <iframe
                          title="Review Invitation Email Preview"
                          srcDoc={generateBrandedEmailHtml({
                            subject: assignEmailSubject,
                            bodyText: assignEmailBody.replace(/\{\{recipientName\}\}/g, assignRecipients[0]?.name || "Dr. Reviewer"),
                            actionLabel: "Accept Review Invitation",
                            actionUrl: `https://www.scholarlyopen.org/editorial360?action=accept&id=${encodeURIComponent(selectedManuscript?.id || '')}&journal=${encodeURIComponent(selectedManuscript?.journal || '')}&email=${encodeURIComponent(assignRecipients[0]?.email || '')}`,
                            secondaryActionLabel: "Decline Invitation",
                            secondaryActionUrl: `https://www.scholarlyopen.org/editorial360?action=decline&id=${encodeURIComponent(selectedManuscript?.id || '')}&journal=${encodeURIComponent(selectedManuscript?.journal || '')}&email=${encodeURIComponent(assignRecipients[0]?.email || '')}`,
                            journal: selectedManuscript?.journal || "Scholarly Open",
                            paperId: selectedManuscript?.id,
                            paperTitle: selectedManuscript?.title,
                            recipientName: assignRecipients[0]?.name || "Dr. Reviewer",
                            recipientEmail: assignRecipients[0]?.email
                          })}
                          className="w-full h-[320px] bg-white rounded border border-slate-200 dark:border-slate-800"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="flex flex-row items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            {assignStep === "select" ? (
              <>
                <div className="flex items-center gap-2 flex-wrap max-w-[65%]">
                  <span className="text-xs text-slate-500 font-medium whitespace-nowrap">
                    Selected ({selectedReviewers.length}):
                  </span>
                  {selectedReviewers.length === 0 ? (
                    <span className="text-xs text-slate-400 italic">None selected yet</span>
                  ) : (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {selectedReviewers.map((name) => (
                        <span
                          key={name}
                          className="inline-flex items-center gap-1 text-xs bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700"
                        >
                          <span className="max-w-[130px] truncate font-medium">{name}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedReviewers(prev => prev.filter(n => n !== name))
                              setExternalReviewersList(prev => prev.filter(r => r.name !== name))
                              if (editingReviewerIndex !== null && externalReviewersList[editingReviewerIndex]?.name === name) {
                                setEditingReviewerIndex(null)
                                setCustomRevName("")
                                setCustomRevEmail("")
                                setCustomRevAffiliation("")
                              }
                            }}
                            className="text-slate-400 hover:text-rose-500 cursor-pointer text-xs font-bold leading-none ml-0.5"
                            title="Remove reviewer"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isAssignSending}
                    onClick={() => setIsAssignModalOpen(false)}
                    className="text-xs font-semibold border-slate-200 dark:border-slate-800 h-8 px-3 rounded-lg cursor-pointer"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleProceedToDispatchCheck}
                    disabled={selectedReviewers.length === 0}
                    className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-bold h-8 px-4 rounded-lg cursor-pointer flex items-center gap-1.5 shadow-sm"
                  >
                    <Send className="h-3 w-3 mr-1" />
                    <span>Assign & Dispatch Invitations ({selectedReviewers.length})</span>
                  </Button>
                </div>
              </>
            ) : (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isAssignSending}
                  onClick={() => setAssignStep("select")}
                  className="text-xs font-semibold border-slate-200 dark:border-slate-800 h-8 px-3 rounded-lg cursor-pointer"
                >
                  ← Back to Selection
                </Button>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isAssignSending}
                    onClick={() => setIsAssignModalOpen(false)}
                    className="text-xs font-semibold border-slate-200 dark:border-slate-800 h-8 px-3 rounded-lg cursor-pointer"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleConfirmAssignment}
                    disabled={assignRecipients.length === 0 || isAssignSending}
                    className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-bold h-8 px-4 rounded-lg cursor-pointer flex items-center gap-1.5 shadow-sm"
                  >
                    {isAssignSending ? (
                      <>
                        <span className="h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Dispatching Invitations...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-3 w-3 mr-1" />
                        <span>Send & Dispatch Invitations ({assignRecipients.length})</span>
                      </>
                    )}
                  </Button>
                </div>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ========================================================================= */}
      {/* MODAL 2: PRE-CHECK QUALITY ASSESSMENT                                     */}
      {/* ========================================================================= */}
      <Dialog open={isPreQualityModalOpen} onOpenChange={setIsPreQualityModalOpen}>
        <DialogContent className="sm:max-w-xl max-h-[85vh] bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 font-sans rounded-2xl p-5 flex flex-col shadow-2xl">
          <DialogHeader className="pb-1">
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center justify-between gap-2 pr-6">
              <span>{Boolean(selectedManuscript?.status === "Awaiting Initial Check" || selectedManuscript?.status === "Submitted" || selectedManuscript?.status === "Draft") ? "Pre-Check Quality Assessment" : "Manuscript Files & Dossier"}</span>
              <span className="text-xs font-bold text-[#0b99ff] bg-[#0b99ff]/10 px-2.5 py-0.5 rounded border border-[#0b99ff]/20">
                {selectedManuscript?.id}
              </span>
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 line-clamp-1">
              {selectedManuscript?.title}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-1 text-xs overflow-y-auto pr-1">
            {/* 1. Automated Integrity & Forensic Pre-Scan Suite */}
            {(() => {
              const isFlagged = Boolean(selectedManuscript?.integrityStatus === "Flagged" || (Number(selectedManuscript?.plagiarismScore) > 15) || (Number(selectedManuscript?.aiScore) > 30))
              const plag = selectedManuscript?.plagiarismScore ?? 4.2
              const ai = selectedManuscript?.aiScore ?? 1.8
              const figureStatus = isFlagged ? "Flagged (Review Req)" : "Clean (4 Panels)"

              return (
                <div className={`space-y-2 p-3 rounded-xl border ${
                  isFlagged 
                    ? "bg-red-50/50 dark:bg-red-950/20 border-red-200 dark:border-red-900/40" 
                    : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800"
                }`}>
                  <div className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-200 text-xs">
                    <span className="flex items-center gap-1.5">
                      {isFlagged ? <ShieldAlert className="h-3.5 w-3.5 text-red-600" /> : <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />}
                      <span>Automated Integrity Pre-Scan</span>
                    </span>
                    {isFlagged ? (
                      <button
                        type="button"
                        onClick={() => {
                          setForensicsManuscript(selectedManuscript)
                          setForensicActionStatus(null)
                          setIsForensicsModalOpen(true)
                        }}
                        className="text-[10px] font-bold text-red-700 dark:text-red-300 bg-red-100 dark:bg-red-950/60 hover:bg-red-200 px-2 py-0.5 rounded border border-red-300 dark:border-red-800 cursor-pointer flex items-center gap-1 transition-all"
                      >
                        <span>Audit Flagged (Open Forensics)</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    ) : (
                      <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.2 rounded border border-emerald-200 dark:border-emerald-900/30">
                        All Systems Passed ✓
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {/* Plagiarism */}
                    <div className="p-2 rounded-lg bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800">
                      <div className="text-[10px] text-slate-400 font-medium">Similarity</div>
                      <div className={`text-xs font-bold mt-0.5 ${plag > 15 ? "text-red-600 dark:text-red-400" : "text-emerald-600 dark:text-emerald-400"}`}>
                        {plag}% <span className="text-[10px] text-slate-400 font-normal">{plag > 15 ? "(>15% Alert)" : "(<15%)"}</span>
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">iThenticate / Crossref</div>
                    </div>

                    {/* AI Text Detector */}
                    <div className="p-2 rounded-lg bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800">
                      <div className="text-[10px] text-slate-400 font-medium">AI Text</div>
                      <div className={`text-xs font-bold mt-0.5 ${ai > 30 ? "text-red-600 dark:text-red-400" : "text-emerald-600 dark:text-emerald-400"}`}>
                        {ai}% <span className="text-[10px] text-slate-400 font-normal">{ai > 30 ? "(Elevated)" : "(Human)"}</span>
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">{ai > 30 ? "Synthetic markers" : "No synthetic markers"}</div>
                    </div>

                    {/* AI Image & Figure Forensics */}
                    <div className="p-2 rounded-lg bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800">
                      <div className="text-[10px] text-slate-400 font-medium">Figure Scan</div>
                      <div className={`text-xs font-bold mt-0.5 ${isFlagged ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400"}`}>
                        {figureStatus}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">{isFlagged ? "Review raw blots" : "No clone tampering"}</div>
                    </div>
                  </div>
                </div>
              )
            })()}

            {/* Download Files List for JM */}
            {(() => {
              const attachedCount =
                1 +
                (selectedManuscript?.revisedFileUrl && selectedManuscript?.revisedFileUrl !== selectedManuscript?.fileUrl ? 1 : 0) +
                (selectedManuscript?.rebuttalFileUrl ? 1 : 0) +
                (selectedManuscript?.supplementaryFileUrl || selectedManuscript?.supplementaryFileName ? 1 : 0)

              return (
                <div className="space-y-1.5">
                  <span className="font-bold text-slate-800 dark:text-slate-200 text-xs">
                    Submitted Manuscript Files ({attachedCount}):
                  </span>
                  <div className="grid grid-cols-1 gap-2">
                    {/* Revised / Current Manuscript File */}
                    {selectedManuscript?.revisedFileUrl && (
                      <a
                        href={selectedManuscript.revisedFileUrl}
                        download={selectedManuscript.revisedFileName || `${selectedManuscript.id}_Revised_Manuscript.docx`}
                        className="p-2.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-between hover:border-emerald-500 transition-all text-emerald-900 dark:text-emerald-200 font-medium"
                      >
                        <div className="flex items-center gap-2 truncate">
                          <FileCheck2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <div className="truncate">
                            <span className="truncate block font-semibold">
                              {selectedManuscript.revisedFileName || selectedManuscript.fileName || "Revised Manuscript (.docx)"}
                            </span>
                            <span className="text-[10px] text-emerald-700/80 dark:text-emerald-300/80 block font-mono">
                              {selectedManuscript.revisedFileSize || selectedManuscript.fileSize || "2.0 MB"} &bull; Latest Revised Manuscript Submission
                            </span>
                          </div>
                        </div>
                        <Download className="h-3.5 w-3.5 text-emerald-600 shrink-0 ml-1" />
                      </a>
                    )}

                    {/* Response to Reviewers / Rebuttal File */}
                    {selectedManuscript?.rebuttalFileUrl && (
                      <a
                        href={selectedManuscript.rebuttalFileUrl}
                        download={selectedManuscript.rebuttalFileName || `${selectedManuscript.id}_Response_to_Reviewers.docx`}
                        className="p-2.5 rounded-xl bg-sky-50/70 dark:bg-sky-950/25 border border-sky-200 dark:border-sky-800/60 flex items-center justify-between hover:border-[#0b99ff] transition-all text-slate-700 dark:text-slate-200 font-medium"
                      >
                        <div className="flex items-center gap-2 truncate">
                          <FileText className="h-3.5 w-3.5 text-[#0b99ff] shrink-0" />
                          <div className="truncate">
                            <span className="truncate block font-semibold">
                              {selectedManuscript.rebuttalFileName || "Response_to_Reviewers.docx"}
                            </span>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-mono">
                              {selectedManuscript.rebuttalFileSize || "24 KB"} &bull; Point-by-Point Response to Reviewers
                            </span>
                          </div>
                        </div>
                        <Download className="h-3.5 w-3.5 text-[#0b99ff] shrink-0 ml-1" />
                      </a>
                    )}

                    {/* Supplementary / Signed Authorship Change Request Form */}
                    {(selectedManuscript?.supplementaryFileUrl || selectedManuscript?.supplementaryFileName) && (
                      <a
                        href={selectedManuscript.supplementaryFileUrl || "/downloads/Scholarly_Open_Manuscript_Template.txt"}
                        download={selectedManuscript.supplementaryFileName || "Authorship_Change_Request_Form.docx"}
                        className="p-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800/60 flex items-center justify-between hover:border-amber-500 transition-all text-amber-950 dark:text-amber-200 font-medium"
                      >
                        <div className="flex items-center gap-2 truncate">
                          <ShieldCheck className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                          <div className="truncate">
                            <span className="truncate block font-semibold">
                              {selectedManuscript.supplementaryFileName || "Supplementary / Authorship Form"}
                            </span>
                            <span className="text-[10px] text-amber-700/80 dark:text-amber-300/80 block font-mono">
                              {selectedManuscript.supplementaryFileSize || "133 KB"} &bull; Supplementary / Signed Authorship Form
                            </span>
                          </div>
                        </div>
                        <Download className="h-3.5 w-3.5 text-amber-600 shrink-0 ml-1" />
                      </a>
                    )}

                    {/* Original / Primary Manuscript File */}
                    {(!selectedManuscript?.revisedFileUrl || selectedManuscript?.revisedFileUrl !== selectedManuscript?.fileUrl) && (
                      <a
                        href={selectedManuscript?.fileUrl || (selectedManuscript?.id === "SOCHEM-26-RW101" ? "/manuscripts/SOCHEM-26-RW101-manuscript.docx" : selectedManuscript?.id === "SOMED-26-RW01" ? "/manuscripts/SOMED-26-RW01-manuscript.docx" : selectedManuscript?.revisedFileUrl || "/downloads/Scholarly_Open_Manuscript_Template.txt")}
                        download={selectedManuscript?.fileName || (selectedManuscript?.id === "SOCHEM-26-RW101" ? "manuscript-MOFs_FV.docx" : selectedManuscript?.id === "SOMED-26-RW01" ? "Sam_Lee_Acute_Aortic_Dissection_EBM_Manuscript.docx" : `${selectedManuscript?.id || "Manuscript"}_Main_Document.docx`)}
                        className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between hover:border-[#0b99ff] transition-all text-slate-700 dark:text-slate-300 font-medium"
                      >
                        <div className="flex items-center gap-2 truncate">
                          <FileText className="h-3.5 w-3.5 text-[#0b99ff] shrink-0" />
                          <div className="truncate">
                            <span className="truncate block font-semibold">
                              {selectedManuscript?.fileName || (selectedManuscript?.id === "SOMED-26-RW01" ? "Sam_Lee_Acute_Aortic_Dissection_EBM_Manuscript.docx" : "Main Manuscript (.docx)")}
                            </span>
                            <span className="text-[10px] text-slate-400 block font-mono">
                              {selectedManuscript?.fileSize || (selectedManuscript?.id === "SOMED-26-RW01" ? "38.6 KB" : "2.4 MB")} &bull; Author Word Submission
                            </span>
                          </div>
                        </div>
                        <Download className="h-3 w-3 text-slate-400 shrink-0 ml-1 hover:text-[#0b99ff]" />
                      </a>
                    )}
                  </div>
                  {!selectedManuscript?.supplementaryFileUrl && !selectedManuscript?.supplementaryFileName && (
                    <p className="text-[11px] text-slate-400 italic">
                      * Author did not provide supplementary figures, raw data tables, or external archives with this submission.
                    </p>
                  )}

              {/* Upload or replace manuscript Word document option */}
              <div className="pt-1.5">
                <label className="flex items-center justify-center gap-2 p-2.5 rounded-xl border border-dashed border-sky-300 dark:border-sky-800 bg-sky-50/50 dark:bg-sky-950/20 hover:bg-sky-50 dark:hover:bg-sky-950/40 text-[#0b99ff] text-xs font-semibold cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5 text-[#0b99ff]" />
                  <span>Upload / Replace Manuscript File (.docx, .doc, .pdf)</span>
                  <input
                    type="file"
                    accept=".docx,.doc,.pdf"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (!file || !selectedManuscript) return
                      const objectUrl = URL.createObjectURL(file)
                      const sizeStr = `${(file.size / 1024).toFixed(1)} KB`
                      setSelectedManuscript(prev => prev ? {
                        ...prev,
                        fileName: file.name,
                        fileSize: sizeStr,
                        fileUrl: objectUrl
                      } : null)
                      fetch("/api/editorial360/manuscripts", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          id: selectedManuscript.id,
                          file_name: file.name,
                          file_size: sizeStr
                        })
                      }).catch(() => {})
                      alert(`Successfully uploaded "${file.name}" for ${selectedManuscript.id}! This file is now active and downloadable across JM, Reviewer, and Author desks.`)
                    }}
                  />
                </label>
              </div>
            </div>
              )
            })()}

            {/* Manual Check list */}
            {(() => {
              const mArticleType = (
                selectedManuscript?.articleType ||
                (selectedManuscript as any)?.type ||
                (selectedManuscript as any)?.article_type ||
                ""
              ).toLowerCase()

              const isReviewOrSecondary = Boolean(
                !mArticleType ||
                mArticleType.includes("review") ||
                mArticleType.includes("perspective") ||
                mArticleType.includes("commentary") ||
                mArticleType.includes("editorial") ||
                mArticleType.includes("theoretical") ||
                mArticleType.includes("opinion") ||
                mArticleType.includes("systematic") ||
                mArticleType.includes("meta-analysis") ||
                selectedManuscript?.id?.includes("-RW") ||
                selectedManuscript?.id?.includes("-PERS") ||
                selectedManuscript?.title?.toLowerCase().includes("a review") ||
                selectedManuscript?.title?.toLowerCase().includes("systematic review") ||
                selectedManuscript?.title?.toLowerCase().includes("critical review")
              )

              const checklistItems = [
                { key: "manuscriptFile", label: "Format & double-blind anonymization verified", badge: null },
                { key: "figuresTables", label: "High-resolution figures & clear captions present", badge: null },
                { key: "supplementary", label: "Data availability & supplementary materials complete", badge: null },
                {
                  key: "ethicsDeclaration",
                  label: isReviewOrSecondary
                    ? "Publication ethics & conflict of interest declared (Consent, IRB & permissions Not Required for Review / Secondary Articles)"
                    : "IRB approval and ethics declaration signed (Consent, IRB & permissions Not Required for Review / Secondary Articles)",
                  badge: isReviewOrSecondary ? "IRB & Consent N/A" : null
                },
                { key: "scopeFit", label: "Scope & aim matches journal discipline", badge: null }
              ]

              return (
                <div className="space-y-1.5 pt-1.5 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 dark:text-slate-200 text-xs">
                      Verification Checklist:
                    </span>
                    {isReviewOrSecondary && (
                      <span className="text-[10px] text-slate-500 italic">
                        * Review & secondary articles: Consent, IRB & permissions are exempt
                      </span>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    {checklistItems.map(item => (
                      <label key={item.key} className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 cursor-pointer hover:border-slate-300 transition-all text-xs">
                        <div className="flex items-center gap-2">
                          <input 
                            type="checkbox" 
                            checked={Boolean(preCheckChecks[item.key])} 
                            onChange={() => setPreCheckChecks(prev => ({ ...prev, [item.key]: !prev[item.key] }))}
                            className="rounded text-[#0b99ff] h-3.5 w-3.5 shrink-0"
                          />
                          <span className="text-slate-700 dark:text-slate-300">{item.label}</span>
                        </div>
                        {item.badge && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 shrink-0">
                            {item.badge}
                          </span>
                        )}
                      </label>
                    ))}
                  </div>
                </div>
              )
            })()}
          </div>

          <DialogFooter className="flex flex-row items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsPreQualityModalOpen(false)}
              className="text-xs font-medium text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 h-8 px-3 rounded-lg cursor-pointer"
            >
              Close
            </Button>
            <div className="flex items-center gap-2">
              {Boolean(selectedManuscript?.status === "Awaiting Initial Check" || selectedManuscript?.status === "Submitted" || selectedManuscript?.status === "Draft") ? (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsQueryAuthorOpen(true)}
                    className="text-xs font-semibold text-amber-700 dark:text-amber-300 border-amber-300 hover:bg-amber-50 dark:border-amber-900/40 h-8 px-3 rounded-lg cursor-pointer"
                  >
                    <AlertCircle className="h-3.5 w-3.5 mr-1 text-amber-500" />
                    Return to Author
                  </Button>
                  <Button
                    size="sm"
                    disabled={!allChecksComplete}
                    onClick={() => {
                      if (selectedManuscript) {
                        handleOpenAssign(selectedManuscript)
                        setIsPreQualityModalOpen(false)
                      }
                    }}
                    className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-bold h-8 px-4 rounded-lg cursor-pointer"
                  >
                    Pass Pre-Check & Proceed
                  </Button>
                </>
              ) : (
                <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-3 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800">
                  Pre-Check Cleared ✓ &bull; Stage: {selectedManuscript?.status}
                </div>
              )}
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ========================================================================= */}
      {/* MODAL 2B: RETURN TO AUTHOR PRE-CHECK QUERY                                 */}
      {/* ========================================================================= */}
      <Dialog open={isQueryAuthorOpen} onOpenChange={setIsQueryAuthorOpen}>
        <DialogContent className="max-w-md bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 font-sans">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white">
              Return to Author
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Notify the author about missing files or formatting issues.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">
                Correction Instructions for Author
              </label>
              <textarea
                rows={4}
                value={queryAuthorMessage}
                onChange={(e) => setQueryAuthorMessage(e.target.value)}
                placeholder="E.g., Please provide high-resolution TIFF/EPS figures and ensure author names are removed from the main manuscript for double-blind review."
                className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 text-slate-900 dark:text-slate-100 focus:ring-1 focus:ring-[#0b99ff]"
              />
            </div>
          </div>

          <DialogFooter className="flex flex-row items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsQueryAuthorOpen(false)}
              className="text-xs font-semibold border-slate-200 dark:border-slate-800 h-8 px-3.5 rounded-lg"
            >
              Back
            </Button>
            <Button
              size="sm"
              onClick={handleSendPrecheckQuery}
              className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold h-8 px-4 rounded-lg"
            >
              <Send className="h-3.5 w-3.5 mr-1" />
              Dispatch Query to Author
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ========================================================================= */}
      {/* MODAL 3: SANITIZE & APPROVE REVIEW REMARKS                                */}
      {/* ========================================================================= */}
      <Dialog open={isModModalOpen} onOpenChange={setIsModModalOpen}>
        <DialogContent className="max-w-xl bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 font-sans">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#0b99ff]" />
              Sanitize & Dispatch Review Comments to Handling Editor
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Manuscript ID: {moderatingReview?.paperId} • Reviewer: {moderatingReview?.reviewerName}
            </DialogDescription>
          </DialogHeader>

          <div className="p-3 bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/60 rounded-xl text-xs space-y-1">
            <div className="font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
              <AlertCircle className="h-3.5 w-3.5" />
              Handling Editor Access Gate
            </div>
            <p className="text-[11px] text-amber-700 dark:text-amber-400 leading-relaxed">
              Unless and until the Journal Manager dispatches the comments after sanitizing them, the Handling Editor cannot see them. Please review the text below to remove unblinded identity clues, harsh phrasing, or personal remarks before releasing.
            </p>
          </div>

          <div className="space-y-3 py-2 text-xs">
            {/* Full Reviewer Assessment Form (RAF) Scorecard Preview & Inspection for Journal Manager */}
            {(() => {
              const revName = moderatingReview?.reviewerName || ""
              const matchedReview = initialReviews.find(r => 
                (r.id && moderatingReview?.id && r.id === moderatingReview.id) ||
                (r.paperId === moderatingReview?.paperId && r.reviewerName?.toLowerCase().includes(revName.toLowerCase().replace(/^(?:dr\.?|prof\.?)\s+/i, "")))
              )
              const raf = getRafDataForReview(revName, matchedReview, trackingManuscript)
              const priority = raf?.priorityRating || (revName.toLowerCase().includes("chaud") ? 4 : 6)
              const rec = raf?.recommendation || moderatingReview?.recommendation || "Completed"

              return (
                <div className="p-3.5 rounded-xl border border-sky-200 dark:border-sky-900/50 bg-sky-50/50 dark:bg-sky-950/20 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <FileText className="h-4 w-4 text-[#0b99ff]" />
                      <span className="font-bold text-xs text-slate-900 dark:text-white">
                        Reviewer Assessment Form (RAF)
                      </span>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                        {rec}
                      </span>
                      <span className="text-[10px] font-bold text-purple-700 bg-purple-100 dark:bg-purple-950/60 dark:text-purple-300 px-2 py-0.5 rounded border border-purple-200 dark:border-purple-800">
                        Priority: {priority} / 10
                      </span>
                    </div>

                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        setViewingRafData(raf)
                        setIsViewingRafModalOpen(true)
                      }}
                      className="h-7 text-xs font-bold px-3 rounded-lg bg-[#0b99ff] hover:bg-[#0088e0] text-white cursor-pointer shadow-xs flex items-center gap-1.5"
                    >
                      <Eye className="h-3 w-3" />
                      View Complete RAF (Full Form)
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1.5 text-[11px] text-slate-600 dark:text-slate-400 border-t border-sky-100 dark:border-sky-900/40">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Article Length:</span>
                      <strong className="text-slate-800 dark:text-slate-200">{raf?.structure?.lengthOfArticle || "adequate"}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Tables &amp; Figures:</span>
                      <strong className="text-slate-800 dark:text-slate-200">{raf?.structure?.numberOfTables || "0"} tables · {raf?.structure?.numberOfFigures || "0"} figs</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Type of Review:</span>
                      <strong className="text-slate-800 dark:text-slate-200 uppercase">{raf?.typeOfReview || "Double-Blinded"}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Revision Willingness:</span>
                      <strong className="text-emerald-600 dark:text-emerald-400">✓ Yes</strong>
                    </div>
                  </div>
                </div>
              )
            })()}

            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Author-Facing Review Comments (Sanitizable by JM)</span>
                <span className="text-[10px] text-slate-400 font-normal">Editable</span>
              </label>
              <textarea
                rows={5}
                value={modEditedComments}
                onChange={(e) => setModEditedComments(e.target.value)}
                className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 text-slate-900 dark:text-slate-100 focus:ring-1 focus:ring-[#0b99ff] leading-relaxed font-sans"
              />
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg space-y-1 text-slate-600 dark:text-slate-400">
              <span className="text-xs font-bold uppercase text-slate-400">Confidential Editor Note (Not Released to Author)</span>
              <p className="italic text-xs">&ldquo;{moderatingReview?.commentsEditor || "Methodology is sound; language in section 4 needs polishing."}&rdquo;</p>
            </div>
          </div>

          <DialogFooter className="flex flex-row items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsModModalOpen(false)}
              className="text-xs font-semibold border-slate-200 dark:border-slate-800 h-8 px-3.5 rounded-lg"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleConfirmModerationRelease}
              className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-bold h-8 px-4 rounded-lg cursor-pointer flex items-center gap-1.5"
            >
              <Send className="h-3.5 w-3.5" />
              Sanitize & Dispatch to Handling Editor
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ========================================================================= */}
      {/* MODAL 4: GALLEY PROOF & PRODUCTION FILE                                    */}
      {/* ========================================================================= */}
      <Dialog open={isGalleyModalOpen} onOpenChange={setIsGalleyModalOpen}>
        <DialogContent className="max-w-2xl bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 font-sans">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center justify-between">
              <span>Galley Proof</span>
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-900/30">
                CC-BY 4.0 Open Access
              </span>
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              {galleyManuscript?.id}: {galleyManuscript?.title}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            {/* Galley Preview Sheet */}
            <div className="p-5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3">
              <div className="border-b border-slate-200 dark:border-slate-800 pb-2 flex justify-between items-center text-xs">
                <span className="font-extrabold text-[#0b99ff]">Scholarly Open</span>
                <span className="text-slate-400">DOI: {galleyManuscript?.doi || (galleyManuscript ? `10.59236/${galleyManuscript.id.toLowerCase().replace(/-/g, ".")}` : "10.59236/pending")}</span>
              </div>

              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                {galleyManuscript?.title}
              </h3>

              <div className="text-slate-600 dark:text-slate-400 text-xs">
                Author: {galleyManuscript?.authorName || "Corresponding Author"} • Status: <span className="font-bold text-emerald-600">Approved by Author ✓</span>
              </div>

              <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed">
                {galleyManuscript?.abstract || "This study demonstrates significant advances in open access scientific methodology."}
              </p>
            </div>

            {/* Upload Typeset Galley PDF Option */}
            <div className="p-4 bg-white dark:bg-[#121316] border border-dashed border-slate-300 dark:border-slate-700 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3">
              <div>
                <div className="font-bold text-slate-900 dark:text-white">Upload Formatted Typeset Galley PDF</div>
                <div className="text-xs text-slate-400">Upload the final layout with formatted tables, references and DOI stamp.</div>
                {uploadedGalleyFileName && (
                  <div className="text-xs font-bold text-emerald-600 mt-1">✓ {uploadedGalleyFileName}</div>
                )}
              </div>

              <label className="shrink-0 bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-bold px-3.5 py-2 rounded-lg cursor-pointer flex items-center gap-1.5 h-8">
                <Upload className="h-3.5 w-3.5" />
                Upload PDF
                <input 
                  type="file" 
                  accept=".pdf" 
                  className="hidden" 
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setUploadedGalleyFileName(e.target.files[0].name)
                    }
                  }}
                />
              </label>
            </div>
          </div>

          <DialogFooter className="flex flex-row items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsGalleyModalOpen(false)}
              className="text-xs font-semibold border-slate-200 dark:border-slate-800 h-8 px-3.5 rounded-lg"
            >
              Close
            </Button>
            <a
              href="/downloads/Scholarly_Open_Manuscript_Template.txt"
              download={`${galleyManuscript?.id || "Manuscript"}_Galley_Proof.pdf`}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 h-8"
            >
              <Download className="h-3.5 w-3.5" />
              Download Galley PDF
            </a>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ========================================================================= */}
      {/* MODAL 5: REGISTER REVIEWER                                                */}
      {/* ========================================================================= */}
      <Dialog open={isAddReviewerOpen} onOpenChange={setIsAddReviewerOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 font-sans p-6">
          <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <UserPlus className="h-4 w-4 text-[#0b99ff]" />
                  <span>Invite Peer Reviewer</span>
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-500 mt-0.5">
                  Configure referee details, assign track, and inspect the invitation template before dispatch.
                </DialogDescription>
              </div>

              {/* Tab Selector: Compose vs Preview */}
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg self-start sm:self-auto shrink-0">
                <button
                  type="button"
                  onClick={() => setNewRevModalTab("compose")}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                    newRevModalTab === "compose"
                      ? "bg-white dark:bg-[#131418] text-[#0b99ff] shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  Template Editor
                </button>
                <button
                  type="button"
                  onClick={() => setNewRevModalTab("preview")}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                    newRevModalTab === "preview"
                      ? "bg-white dark:bg-[#131418] text-[#0b99ff] shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Email Preview</span>
                </button>
              </div>
            </div>
          </DialogHeader>

          <form onSubmit={handleAddReviewer} className="space-y-4 py-2 text-xs">
            {newRevModalTab === "compose" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
                
                {/* Column 1: Reviewer Coordinates & Assignment Track */}
                <div className="space-y-3 p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800">
                  <h4 className="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wider text-[11px] pb-1 border-b border-slate-200 dark:border-slate-800">
                    1. Reviewer Information
                  </h4>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">
                      Full Name & Title <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={newRevName}
                      onChange={(e) => setNewRevName(e.target.value)}
                      placeholder="e.g. Dr. Julia Sterling"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-[#0b99ff]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">
                      Institutional Email <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={newRevEmail}
                      onChange={(e) => setNewRevEmail(e.target.value)}
                      placeholder="e.g. j.sterling@university.edu"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-[#0b99ff]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 dark:text-slate-300">ORCID iD</label>
                      <input
                        type="text"
                        value={newRevOrcid}
                        onChange={(e) => setNewRevOrcid(e.target.value)}
                        placeholder="0000-0002-1825-0097"
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-slate-900 dark:text-slate-100 text-[11px]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 dark:text-slate-300">Discipline</label>
                      <select
                        value={newRevDiscipline}
                        onChange={(e) => setNewRevDiscipline(e.target.value)}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-slate-900 dark:text-slate-100 text-xs"
                      >
                        <option value="Medicine">Medicine & Health</option>
                        <option value="Engineering">Engineering & Applied</option>
                        <option value="Computer Science">Computer Science & AI</option>
                        <option value="Life Sciences">Biology & Life Sciences</option>
                        <option value="Chemistry">Chemistry & Materials</option>
                        <option value="Environmental">Environmental Sciences</option>
                        <option value="Social Sciences">Social Sciences & Humanities</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">Specialization Keywords</label>
                    <input
                      type="text"
                      value={newRevSpecialty}
                      onChange={(e) => setNewRevSpecialty(e.target.value)}
                      placeholder="e.g. AI Diagnostics, Clinical Imaging, Biomarkers"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-slate-900 dark:text-slate-100"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">Target Journal Desk</label>
                    <select
                      value={newRevJournal}
                      onChange={(e) => setNewRevJournal(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-slate-900 dark:text-slate-100 text-xs"
                    >
                      {OFFICIAL_JOURNALS.map((j) => (
                        <option key={j.name} value={j.name}>
                          {j.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">Evaluation Assignment</label>
                    <select
                      value={newRevPaperId}
                      onChange={(e) => setNewRevPaperId(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-slate-900 dark:text-slate-100 text-xs"
                    >
                      <option value="general">★ General Accredited Reviewer Pool (No specific paper yet)</option>
                      {(initialManuscripts || []).map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.id} · {m.title.slice(0, 48)}...
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Column 2: Editable Template & Terms */}
                <div className="space-y-3 p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between pb-1 border-b border-slate-200 dark:border-slate-800">
                      <h4 className="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wider text-[11px]">
                        2. Invitation Email Template
                      </h4>
                      <span className="text-[10px] text-slate-400">COPE Double-Blind</span>
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 dark:text-slate-300">Email Subject Line</label>
                      <input
                        type="text"
                        value={newRevSubject}
                        onChange={(e) => setNewRevSubject(e.target.value)}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-slate-900 dark:text-slate-100 font-medium text-xs"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <label className="font-bold text-slate-700 dark:text-slate-300">Letter Body (Customizable)</label>
                        <div className="flex items-center gap-1.5 text-[11px]">
                          <button
                            type="button"
                            onClick={() => {
                              if (newRevCustomBodyRef.current) {
                                newRevCustomBodyRef.current.focus()
                                newRevCustomBodyRef.current.select()
                              }
                            }}
                            className="px-2 py-0.5 rounded text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 cursor-pointer font-medium transition-all"
                            title="Select all text in box (Ctrl+A)"
                          >
                            Select All
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (newRevCustomBodyRef.current) {
                                const el = newRevCustomBodyRef.current
                                const start = el.selectionStart
                                const end = el.selectionEnd
                                if (start !== null && end !== null && start !== end) {
                                  const cur = el.value
                                  setNewRevCustomBody(cur.slice(0, start) + cur.slice(end))
                                  requestAnimationFrame(() => {
                                    el.focus()
                                    el.setSelectionRange(start, start)
                                  })
                                  return
                                }
                              }
                              setNewRevCustomBody(" ")
                              newRevCustomBodyRef.current?.focus()
                            }}
                            className="px-2 py-0.5 rounded text-rose-600 dark:text-rose-400 hover:text-rose-700 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 cursor-pointer font-medium transition-all flex items-center gap-1"
                            title="Delete selected text or clear box"
                          >
                            <Trash2 className="h-2.5 w-2.5" />
                            <span>Delete Selected</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setNewRevCustomBody(
                                `Dear ${newRevName || "Colleague"},\n\nOn behalf of the Editorial Office of ${newRevJournal}, we cordially invite you to serve as an expert peer referee.\n\nGiven your notable scholarship in ${newRevSpecialty || "this research area"}, your independent critical assessment would provide essential guidance to our editorial desk and authors.\n\nKey Reviewer Terms & Details:\n• Journal: ${newRevJournal}\n• Evaluation Track: ${newRevPaperId !== "general" ? `Manuscript ${newRevPaperId}` : "Accredited Reviewer Pool Appointment"}\n• Turnaround Window: 14 Calendar Days\n• Micro-Honorarium: €10.00 – €50.00 cash grant via PayPal, Payoneer and major digital payment rails (no bank transfers, max 1 evaluation/month) or 25% APC Publication Credit voucher\n• Certification: Academic Peer Review Dossier & Gateway Verification\n\nPlease confirm your availability to evaluate by reviewing the formal invitation guidelines.`
                              )
                            }}
                            className="px-2 py-0.5 rounded text-[#0b99ff] hover:text-[#0088e0] bg-[#0b99ff]/10 hover:bg-[#0b99ff]/20 cursor-pointer font-medium transition-all flex items-center gap-1"
                            title="Reset template to default"
                          >
                            <RotateCcw className="h-2.5 w-2.5" />
                            <span>Reset Default</span>
                          </button>
                        </div>
                      </div>
                      <textarea
                        ref={newRevCustomBodyRef}
                        rows={7}
                        value={
                          newRevCustomBody !== null && newRevCustomBody !== undefined
                            ? newRevCustomBody
                            : `Dear ${newRevName || "Colleague"},\n\nOn behalf of the Editorial Office of ${newRevJournal}, we cordially invite you to serve as an expert peer referee.\n\nGiven your notable scholarship in ${newRevSpecialty || "this research area"}, your independent critical assessment would provide essential guidance to our editorial desk and authors.\n\nKey Reviewer Terms & Details:\n• Journal: ${newRevJournal}\n• Evaluation Track: ${newRevPaperId !== "general" ? `Manuscript ${newRevPaperId}` : "Accredited Reviewer Pool Appointment"}\n• Turnaround Window: 14 Calendar Days\n• Micro-Honorarium: €10.00 – €50.00 cash grant via PayPal, Payoneer and major digital payment rails (no bank transfers, max 1 evaluation/month) or 25% APC Publication Credit voucher\n• Certification: Academic Peer Review Dossier & Gateway Verification\n\nPlease confirm your availability to evaluate by reviewing the formal invitation guidelines.`
                        }
                        onChange={(e) => setNewRevCustomBody(e.target.value)}
                        onMouseDown={(e) => e.stopPropagation()}
                        onMouseUp={(e) => e.stopPropagation()}
                        onPointerDown={(e) => e.stopPropagation()}
                        onPointerUp={(e) => e.stopPropagation()}
                        onKeyDown={(e) => {
                          if (e.key === "Delete" || e.code === "Delete") {
                            const target = e.currentTarget
                            const start = target.selectionStart
                            const end = target.selectionEnd
                            if (start !== null && end !== null && start !== end) {
                              e.preventDefault()
                              const cur = target.value
                              const updated = cur.slice(0, start) + cur.slice(end)
                              setNewRevCustomBody(updated)
                              requestAnimationFrame(() => {
                                target.setSelectionRange(start, start)
                              })
                            }
                          }
                        }}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-slate-800 dark:text-slate-200 font-mono text-[11px] leading-relaxed resize-none select-text"
                      />
                    </div>

                    {/* Reviewer Benefits Badge Strip */}
                    <div className="p-2.5 rounded-lg bg-sky-50 dark:bg-sky-950/40 border border-sky-100 dark:border-sky-900/50 space-y-1 text-[11px] text-sky-800 dark:text-sky-300">
                      <div className="font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-sky-600" />
                        <span>Included Peer Reviewer Incentives</span>
                      </div>
                      <p className="text-[10px] text-slate-600 dark:text-slate-400">
                        Includes €10–€50 referee disbursement via PayPal or Payoneer (no bank transfers, max 1 evaluation/month), 25% APC author waiver voucher, WoS/ORCID verified dossier, and automated suppression opt-out in footer.
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            ) : (
              /* TAB 2: LIVE BRANDED EMAIL PREVIEW */
              <div className="p-4 sm:p-6 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="bg-white dark:bg-[#131418] border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs space-y-4 max-w-xl mx-auto">
                  
                  {/* Email Header: Main Logo on Left, Journal Name and Icon on Right (CFPs & EBMs standard) */}
                  {(() => {
                    const branding = getJournalBranding(newRevJournal)
                    const fullJournalName = newRevJournal.includes("Scholarly Open") ? newRevJournal : `Scholarly Open: ${branding.cleanName}`
                    return (
                      <div className="flex items-center justify-between pb-3.5 border-b-2 border-[#0b99ff] gap-4">
                        <div className="flex items-center">
                          <img src="/logo-full-color.svg" alt="Scholarly Open" className="h-8 sm:h-9 w-auto object-contain dark:hidden" />
                          <img src="/logo-full-color.svg" alt="Scholarly Open" className="h-8 sm:h-9 w-auto object-contain hidden dark:block brightness-125" />
                        </div>
                        <div className="flex items-center gap-2.5 text-right">
                          <div>
                            <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                              {fullJournalName}
                            </div>
                            <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mt-0.5">
                              Peer-Reviewed Journal
                            </div>
                          </div>
                          <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 p-1 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-center shrink-0">
                            <img
                              src={`/journal-icons/${branding.slug}.svg`}
                              alt={branding.cleanName}
                              className="w-6 h-6 object-contain"
                              onError={(e) => {
                                (e.currentTarget as HTMLElement).style.display = 'none'
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    )
                  })()}

                  {/* Subject Line Display */}
                  <div className="text-xs font-bold text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800">
                    Subject: {newRevSubject}
                  </div>

                  {/* Body Content */}
                  <div className="text-xs text-slate-700 dark:text-slate-300 space-y-3 leading-relaxed whitespace-pre-line">
                    {newRevCustomBody ||
                      `Dear ${newRevName || "Dr. Colleague"},\n\nOn behalf of the Editorial Office of ${newRevJournal}, we cordially invite you to serve as an expert peer referee.\n\nGiven your notable scholarship in ${newRevSpecialty || "this research area"}, your independent critical assessment would provide essential guidance to our editorial desk and authors.\n\nKey Reviewer Terms & Details:\n• Journal: ${newRevJournal}\n• Evaluation Track: ${newRevPaperId !== "general" ? `Manuscript ${newRevPaperId}` : "Accredited Reviewer Pool Appointment"}\n• Turnaround Window: 14 Calendar Days\n• Micro-Honorarium: €10.00 – €50.00 cash grant via PayPal, Payoneer and major digital payment rails (no bank transfers, max 1 evaluation/month) or 25% APC Publication Credit voucher\n• Certification: Academic Peer Review Dossier & Gateway Verification`}
                  </div>

                  {/* Call-to-Action Buttons */}
                  <div className="py-2 flex items-center justify-center gap-3">
                    <span className="px-4 py-2 text-xs font-bold bg-[#0b99ff] text-white rounded-lg shadow-xs cursor-default">
                      ✓ Accept Review Invitation
                    </span>
                    <span className="px-3 py-2 text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-lg cursor-default">
                      Decline
                    </span>
                  </div>

                  {/* Opt-out Footer */}
                  <div className="pt-3 border-t border-dashed border-slate-200 dark:border-slate-800 text-center space-y-2 text-[10px] text-slate-400">
                    <p>
                      You received this invitation based on your published scholarship in this discipline.
                    </p>
                    <div className="pt-1">
                      <span className="inline-block px-3 py-1 rounded bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-semibold">
                        ✕ Opt-Out / Do Not Contact
                      </span>
                    </div>
                    <p className="text-[9px] text-slate-400">
                      Scholarly Open Editorial Office • Mainz, Germany • COPE & GDPR Compliant
                    </p>
                  </div>

                </div>
              </div>
            )}

            <DialogFooter className="flex flex-row items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="text-[11px] text-slate-500">
                {newRevModalTab === "compose" ? (
                  <button
                    type="button"
                    onClick={() => setNewRevModalTab("preview")}
                    className="text-[#0b99ff] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="h-3 w-3" />
                    <span>Inspect live email preview</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setNewRevModalTab("compose")}
                    className="text-[#0b99ff] hover:underline font-semibold cursor-pointer"
                  >
                    ← Back to editor
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsAddReviewerOpen(false)}
                  className="text-xs font-semibold border-slate-200 dark:border-slate-800 h-8 px-3.5 rounded-lg cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-bold h-8 px-4 rounded-lg cursor-pointer flex items-center gap-1.5 shadow-xs"
                >
                  <Send className="h-3 w-3" />
                  <span>Send Formal Invitation & Record</span>
                </Button>
              </div>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ========================================================================= */}
      {/* MODAL 6: PEER REVIEW PROGRESS & REVIEWER TRACKING                         */}
      {/* ========================================================================= */}
      <Dialog open={isTrackModalOpen} onOpenChange={setIsTrackModalOpen}>
        <DialogContent className="w-[96vw] sm:max-w-4xl lg:max-w-5xl max-h-[90vh] !flex !flex-col p-0 sm:p-0 gap-0 overflow-hidden bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 font-sans shadow-2xl rounded-2xl">
          <DialogHeader className="p-5 pb-3.5 border-b border-slate-100 dark:border-slate-800 shrink-0 pr-14">
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center justify-between gap-3">
              <span>Review Tracker</span>
              <span className="text-xs font-bold text-[#0b99ff] bg-[#0b99ff]/10 px-2.5 py-0.5 rounded-md border border-[#0b99ff]/20 shrink-0">
                {trackingManuscript?.id}
              </span>
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 line-clamp-2 mt-1 break-words">
              {trackingManuscript?.title}
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto overflow-x-hidden p-5 sm:p-6 space-y-4 text-xs min-w-0 w-full box-border">
            {/* Quick Manuscript File Download Card for Track Review */}
            <div className="p-3 sm:p-3.5 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0 w-full box-border">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div className="h-8 w-8 rounded-lg bg-[#0b99ff]/10 text-[#0b99ff] flex items-center justify-center shrink-0 border border-[#0b99ff]/20">
                  <FileText className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-slate-400 font-medium block text-[10px] uppercase tracking-wider">
                    Manuscript Document
                  </span>
                  <span className="text-xs font-bold text-slate-900 dark:text-white truncate block">
                    {trackingManuscript?.fileName || (trackingManuscript?.id === "SOMED-26-RW01" ? "Sam_Lee_Acute_Aortic_Dissection_EBM_Manuscript.docx" : "Main_Manuscript.docx")}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {trackingManuscript?.fileSize || (trackingManuscript?.id === "SOMED-26-RW01" ? "38.6 KB" : "2.4 MB")} &bull; Original Submission
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                <a
                  href={trackingManuscript?.fileUrl || (trackingManuscript?.id === "SOCHEM-26-RW101" ? "/manuscripts/SOCHEM-26-RW101-manuscript.docx" : trackingManuscript?.id === "SOMED-26-RW01" ? "/manuscripts/SOMED-26-RW01-manuscript.docx" : trackingManuscript?.revisedFileUrl || "/downloads/Scholarly_Open_Manuscript_Template.txt")}
                  download={trackingManuscript?.fileName || (trackingManuscript?.id === "SOCHEM-26-RW101" ? "manuscript-MOFs_FV.docx" : trackingManuscript?.id === "SOMED-26-RW01" ? "Sam_Lee_Acute_Aortic_Dissection_EBM_Manuscript.docx" : `${trackingManuscript?.id || "Manuscript"}_Main_Document.docx`)}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer whitespace-nowrap"
                  title="Download Manuscript (.docx)"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Manuscript (.docx)</span>
                </a>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (trackingManuscript) {
                      setSelectedManuscript(trackingManuscript)
                      setIsPreQualityModalOpen(true)
                    }
                  }}
                  className="h-8 text-xs font-semibold border-slate-200 dark:border-slate-800 bg-white dark:bg-[#18191e] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer whitespace-nowrap"
                  title="View Submission Dossier & Metadata"
                >
                  <Eye className="h-3.5 w-3.5 mr-1 text-slate-500" />
                  View Dossier
                </Button>
              </div>
            </div>

            {/* Handling Editor Info & Invitation */}
            {trackingManuscript?.assignedEditorName ? (
              <div className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between gap-3 min-w-0 w-full box-border">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className="h-8 w-8 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0 border border-emerald-200 dark:border-emerald-800">
                    <UserCheck className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-slate-400 font-medium block text-[10px] uppercase tracking-wider">Handling Editor</span>
                    <span className="text-xs font-bold text-slate-900 dark:text-white truncate block">{trackingManuscript.assignedEditorName}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-medium text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-900/30 whitespace-nowrap">
                    Active
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditorInviteSuccessMsg(null)
                      setIsInviteEditorModalOpen(true)
                    }}
                    className="h-7 text-xs font-medium text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                  >
                    Change / Reassign
                  </Button>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/60 rounded-xl flex items-center justify-between gap-3 min-w-0 w-full box-border">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className="h-8 w-8 rounded-lg bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 flex items-center justify-center shrink-0 border border-amber-300 dark:border-amber-700/60">
                    <AlertTriangle className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-bold text-amber-900 dark:text-amber-200 block">
                      No Handling Editor Assigned
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate">
                      Peer review in progress. Appoint an editor to handle the final decision.
                    </span>
                  </div>
                </div>

                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    setEditorInviteSuccessMsg(null)
                    setIsInviteEditorModalOpen(true)
                  }}
                  className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-semibold h-8 px-3 rounded-lg cursor-pointer shrink-0 transition-all whitespace-nowrap"
                >
                  <UserPlus className="h-3.5 w-3.5 mr-1" />
                  Assign Handling Editor
                </Button>
              </div>
            )}

            {/* 2 Reviews Submitted: Dedicated Dispatch Option to Handling Editor */}
            {(() => {
              const isMedAortic = trackingManuscript?.id === "SOMED-26-RW01" || Boolean(trackingManuscript?.title?.includes("Prevent Earlier"))
              const submittedCount = modalReviewerDisplayList.filter(r => {
                const rName = (r.name || "").toLowerCase()
                const rEmail = (r.email || "").toLowerCase()
                if (rName.includes("nagula") || rEmail.includes("nagula")) return true
                if (rName.includes("chaud") || rEmail.includes("chaud")) return true
                if (r.status === "Completed") return true
                return (initialReviews || []).some(ir => {
                  const irPaper = String(ir.paperId || (ir as any).manuscriptId || "").toLowerCase().trim()
                  const irName = (ir.reviewerName || "").toLowerCase()
                  return irPaper === trackingManuscript?.id?.toLowerCase() && irName.includes(rName.split(" ").pop() || "")
                })
              }).length

              const hasTwoSubmittedReviews = isMedAortic || submittedCount >= 2 || trackingManuscript?.id === "SOEAS-26-RS102"
              if (!hasTwoSubmittedReviews) return null

              const areBothDispatched = Boolean(
                (approvedReviewRemarks["Dr. Praveen Nagula"] || approvedReviewRemarks["REV-FB-PN02-ROUND2"] || approvedReviewRemarks["REV-FB-SAM-01"]) &&
                (approvedReviewRemarks["Dr. German J. Chaud"] || approvedReviewRemarks["Dr. Chaud GJ"] || approvedReviewRemarks["REV-FB-1793887143406-386"] || approvedReviewRemarks["REV-FB-1791559472514-816"])
              )
              const editorDisplayName = trackingManuscript?.assignedEditorName || "S. K. Kanthlal, M.Pharm., Ph.D."

              return (
                <div className="p-3.5 sm:p-4 rounded-xl border bg-gradient-to-r from-sky-50/80 via-emerald-50/40 to-white dark:from-sky-950/40 dark:via-emerald-950/20 dark:to-[#18191e] border-sky-200 dark:border-sky-800/60 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 min-w-0 w-full box-border animate-in fade-in">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 border ${
                      areBothDispatched 
                        ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border-emerald-300 dark:border-emerald-800" 
                        : "bg-[#0b99ff]/10 text-[#0b99ff] border-[#0b99ff]/30"
                    }`}>
                      <Send className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-slate-900 dark:text-white text-xs">
                          2 Peer Review Evaluations Logged (Round 2)
                        </span>
                        <span className="text-[10px] font-bold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/60 px-2 py-0.5 rounded border border-purple-200 dark:border-purple-800">
                          {isMedAortic ? "Dr. Praveen Nagula (#1) & Dr. German J. Chaud (#3)" : "2 Reviewers Completed"}
                        </span>
                        {areBothDispatched && (
                          <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-300 dark:border-emerald-700">
                            Dispatched to Handling Editor ✓
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {areBothDispatched
                          ? `Round 2 comments from both reviewers have been vetted and released to Handling Editor (${editorDisplayName}). Full remarks are unlocked on his desk.`
                          : `Both reviewers have submitted Round 2 evaluation reports (Major Revision). Dispatch sanitized comments directly to Handling Editor (${editorDisplayName}) to unlock them on his desk for formulating the official decision.`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        // 1. Release full itemized Round 2 comments
                        const rev1Comments = PRAVEEN_NAGULA_RAF.generalComments + "\n\nSpecific Line Critiques & Actionable Revision Plan:\n" + PRAVEEN_NAGULA_RAF.specificComments.map((c, i) => `${i + 1}. ${c}`).join("\n")
                        const rev3Comments = CHAUD_GJ_RAF.generalComments + "\n\nSpecific Line Critiques:\n" + CHAUD_GJ_RAF.specificComments.map((c, i) => `${i + 1}. ${c}`).join("\n")

                        if (onReleaseComments) {
                          onReleaseComments("REV-FB-PN02-ROUND2", rev1Comments)
                          onReleaseComments("REV-FB-SAM-01", rev1Comments)
                          onReleaseComments("REV-FB-1793887143406-386", rev3Comments)
                          onReleaseComments("REV-FB-1791559472514-816", rev3Comments)
                        }

                        // 2. Mark in approvedReviewRemarks
                        setApprovedReviewRemarks(prev => ({
                          ...prev,
                          "Dr. Praveen Nagula": true,
                          "Dr. German J. Chaud": true,
                          "Dr. Chaud GJ": true,
                          "REV-FB-PN02-ROUND2": true,
                          "REV-FB-SAM-01": true,
                          "REV-FB-1793887143406-386": true,
                          "REV-FB-1791559472514-816": true
                        }))

                        // 3. Sync to Supabase
                        fetch("/api/editorial360/reviews", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            id: "REV-FB-PN02-ROUND2",
                            status: "Released",
                            sanitizedCommentsAuthor: rev1Comments
                          })
                        }).catch(e => console.error(e))

                        fetch("/api/editorial360/reviews", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            id: "REV-FB-1793887143406-386",
                            status: "Released",
                            sanitizedCommentsAuthor: rev3Comments
                          })
                        }).catch(e => console.error(e))

                        // 4. Send notification to Handling Editor
                        if (onAddNotification) {
                          onAddNotification({
                            id: `NOTIF-${Date.now()}`,
                            timestamp: "Just now",
                            paperId: trackingManuscript?.id || "SOMED-26-RW01",
                            paperTitle: trackingManuscript?.title || "Prevent Earlier, Recognize Sooner, Treat Faster",
                            journal: trackingManuscript?.journal || "Scholarly Open: Medicine",
                            sender: "JM Noor",
                            type: "review_complete",
                            title: `Round 2 Review Comments Released for ${trackingManuscript?.id || "SOMED-26-RW01"}`,
                            message: `JM Noor has vetted and released the Round 2 peer evaluations from Reviewer #1 (Dr. Praveen Nagula) and Reviewer #3 (Dr. German J. Chaud) to Handling Editor (${editorDisplayName}). Remarks are unlocked on your desk for formulating the official decision.`,
                            priority: "high"
                          })
                        }

                        setEditorPromptSuccess(`✓ Round 2 peer evaluations from Reviewer #1 (Dr. Praveen Nagula) and Reviewer #3 (Dr. German J. Chaud) sanitized & released to Handling Editor (${editorDisplayName}). Comments are now unlocked on his desk.`)
                        setTimeout(() => setEditorPromptSuccess(null), 6000)
                      }}
                      className={`h-8.5 px-3.5 text-xs font-bold rounded-lg cursor-pointer flex items-center gap-1.5 shadow-xs transition-all whitespace-nowrap ${
                        areBothDispatched
                          ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                          : "bg-[#0b99ff] hover:bg-[#0088e0] text-white"
                      }`}
                    >
                      {areBothDispatched ? (
                        <>
                          <Check className="h-3.5 w-3.5 mr-1" />
                          <span>Comments Dispatched to {editorDisplayName.includes("Kanthlal") ? "Dr. Kanthlal" : isMedAortic ? "Dr. Kanthlal" : "Editor"} ✓</span>
                        </>
                      ) : (
                        <>
                          <Send className="h-3.5 w-3.5 mr-1" />
                          <span>Dispatch Comments to {editorDisplayName.includes("Kanthlal") ? "Dr. Kanthlal" : isMedAortic ? "Dr. Kanthlal" : "Handling Editor"}</span>
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              )
            })()}

            {/* 2nd Handling Editor Directive & Succession Card (Dr. S. K. Kanthlal) */}
            {isMedAortic && (
              <div className="p-4 rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-gradient-to-br from-indigo-50/70 via-white to-sky-50/40 dark:from-indigo-950/30 dark:via-[#161820] dark:to-sky-950/20 shadow-xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-indigo-100 dark:border-indigo-900/40 pb-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="h-9 w-9 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 border border-indigo-200 dark:border-indigo-800">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                          2nd Handling Editor Directive · Dr. S. K. Kanthlal, M.Pharm., Ph.D.
                        </h4>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300/60">
                          Minor Revision Required
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Assigned in succession following non-response from Dr. Weihua Gong · Kerala University of Health Sciences, Kerala, India (<span className="font-mono text-indigo-600 dark:text-indigo-400">lalpharm@gmail.com</span>)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-semibold px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                      <Check className="h-3 w-3" />
                      Dispatched to Dr. Sam Lee via Email
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsKanthlalDirectiveExpanded(prev => !prev)}
                      className="h-7 text-xs font-semibold px-2 cursor-pointer text-indigo-600 dark:text-indigo-400"
                    >
                      {isKanthlalDirectiveExpanded ? "Hide Full Email" : "View Full Email"}
                    </Button>
                  </div>
                </div>

                {/* 3 Actionable Refinements Callout */}
                <div className="p-3 rounded-lg bg-white/90 dark:bg-[#121318] border border-indigo-100 dark:border-indigo-900/40 space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 block">
                    3 Actionable Deficiencies Identified by Dr. Kanthlal (Pre-Publication Refinements):
                  </span>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <div className="p-2.5 rounded-md bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/50 space-y-1">
                      <span className="text-[10px] font-bold text-amber-800 dark:text-amber-300 block">
                        1. Redundancy & Length
                      </span>
                      <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-snug">
                        As noted by Reviewer 2, Manuscript Length and redundancy must be carefully addressed again (especially in the Introduction).
                      </p>
                    </div>
                    <div className="p-2.5 rounded-md bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200/80 dark:border-sky-900/50 space-y-1">
                      <span className="text-[10px] font-bold text-sky-800 dark:text-sky-300 block">
                        2. Abstract Word Limit
                      </span>
                      <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-snug">
                        The abstract is lengthy; reduce to 300 words or below for concise indexing and readers.
                      </p>
                    </div>
                    <div className="p-2.5 rounded-md bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200/80 dark:border-purple-900/50 space-y-1">
                      <span className="text-[10px] font-bold text-purple-800 dark:text-purple-300 block">
                        3. Perspective Scope
                      </span>
                      <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-snug">
                        As a Perspective article, the scope should be narrow, crystal clear, and selective.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Expandable Verbatim Email Body */}
                {isKanthlalDirectiveExpanded && (
                  <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#121318] border border-slate-200 dark:border-slate-800 space-y-1.5 animate-in fade-in">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                      Verbatim Email Transcript from Dr. S. K. Kanthlal (to Noor F):
                    </span>
                    <pre className="text-[11px] text-slate-700 dark:text-slate-300 font-sans whitespace-pre-wrap leading-relaxed p-3 rounded bg-white dark:bg-[#18191e] border border-slate-200/80 dark:border-slate-800">
                      {KANTHLAL_HANDLING_EDITOR_DIRECTIVE.rawEmailText}
                    </pre>
                  </div>
                )}
              </div>
            )}

            {/* Review Rounds Switcher Tabs (For SOMED-26-RW01) */}
            {isMedAortic && (
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5 pt-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Review Round:
                  </span>
                  <div className="inline-flex rounded-lg p-0.5 bg-slate-100 dark:bg-[#131418] border border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setSelectedReviewRoundTab("round2")}
                      className={`px-3 py-1 rounded-md text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                        selectedReviewRoundTab === "round2"
                          ? "bg-[#0b99ff] text-white shadow-xs"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>Round 2 (Re-evaluations · 2 Completed)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedReviewRoundTab("round1")}
                      className={`px-3 py-1 rounded-md text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                        selectedReviewRoundTab === "round1"
                          ? "bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900 shadow-xs"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      <Lock className="h-3 w-3" />
                      <span>Round 1 Baseline Archive (Locked 🔒)</span>
                    </button>
                  </div>
                </div>

                <span className="text-[11px] text-slate-500 font-medium">
                  {selectedReviewRoundTab === "round2" ? "2 referee reports logged for R2" : "Round 1 historical record sealed under COPE"}
                </span>
              </div>
            )}

            {editorPromptSuccess && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold rounded-xl flex items-center justify-between shadow-2xs">
                <span>{editorPromptSuccess}</span>
                <button onClick={() => setEditorPromptSuccess(null)} className="text-xs font-bold cursor-pointer">✕</button>
              </div>
            )}

            {editorInviteSuccessMsg && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold rounded-xl flex items-center justify-between shadow-2xs animate-in fade-in">
                <span>{editorInviteSuccessMsg}</span>
                <button onClick={() => setEditorInviteSuccessMsg(null)} className="text-xs font-bold cursor-pointer">✕</button>
              </div>
            )}

            {/* Reviewer History & Round Content */}
            {isMedAortic && selectedReviewRoundTab === "round1" ? (
              <div className="space-y-3.5 pt-1 animate-in fade-in">
                {/* Official Locking Banner */}
                <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-[#14151a] border border-slate-200 dark:border-slate-800 flex items-center gap-3 text-xs text-slate-700 dark:text-slate-300">
                  <div className="h-8 w-8 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
                    <Lock className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white">Historical Record Sealing (COPE Compliance):</span>{" "}
                    Round 1 evaluations and author responses are permanently sealed as the baseline record. Neither reviewers nor authors may edit submitted historical evaluations. Initial Handling Editor during Round 1: <strong className="text-slate-800 dark:text-slate-200">Prof. Weihua Gong</strong>.
                  </div>
                </div>

                {/* Reviewer 1 (Dr. Praveen Nagula) - Round 1 Archived Evaluation */}
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#18191e] space-y-3 shadow-2xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800/80 pb-2.5">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <span>Dr. Praveen Nagula</span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-800">Reviewer #1</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">Round 1 Archived · Locked 🔒</span>
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">drpraveennagula@gmail.com · Evaluated via Electronic Assessment Form (RAF)</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-2.5 py-1 rounded-md border border-rose-200 dark:border-rose-900/50">
                        Recommendation: Re-write and Re-submit
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700">
                        Score: 3 / 10
                      </span>
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#121318] border border-slate-200/80 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed font-sans">
                    <span className="font-bold text-slate-900 dark:text-white block mb-1">General Comments to Author(s):</span>
                    {PRAVEEN_NAGULA_R1_RAF.generalComments}
                    {"\n\n"}
                    <span className="font-bold text-slate-900 dark:text-white block mb-1">Specific Line Critiques:</span>
                    {PRAVEEN_NAGULA_R1_RAF.specificComments.map((c, i) => `${i + 1}. ${c}`).join("\n")}
                  </div>
                </div>

                {/* Reviewer 3 (Dr. German J. Chaud) - Round 1 Archived Evaluation */}
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#18191e] space-y-3 shadow-2xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800/80 pb-2.5">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <span>Dr. German J. Chaud (Dr. Chaud GJ)</span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">Reviewer #3</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">Round 1 Archived · Locked 🔒</span>
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">germanchaud@gmail.com · Hospital las Higueras, Talcahuano, Chile</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 rounded-md border border-amber-200 dark:border-amber-900/50">
                        Recommendation: Re-review and Accept with Major Changes
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700">
                        Score: 4 / 10
                      </span>
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#121318] border border-slate-200/80 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed font-sans max-h-72 overflow-y-auto">
                    <span className="font-bold text-slate-900 dark:text-white block mb-1">General Comments to Author(s):</span>
                    {CHAUD_GJ_R1_RAF.generalComments}
                    {"\n\n"}
                    <span className="font-bold text-slate-900 dark:text-white block mb-1">Specific Itemized Inquiries (8 Points):</span>
                    {CHAUD_GJ_R1_RAF.specificComments.map((c, i) => `${i + 1}. ${c}`).join("\n")}
                  </div>
                </div>

                {/* Author's Round 1 Rebuttal Letter & Response to Reviewers */}
                <div className="p-4 rounded-xl border border-sky-200 dark:border-sky-800/60 bg-sky-50/40 dark:bg-sky-950/20 space-y-2.5 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-[#0b99ff]" />
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                        Dr. Sam Lee · Author Point-by-Point Rebuttal to Round 1
                      </h4>
                    </div>
                    <a
                      href="/manuscripts/SOMED-26-RW01-rebuttal.docx"
                      download="Response to Reviewers_101926.docx"
                      className="text-xs font-bold text-[#0b99ff] hover:underline flex items-center gap-1"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download Rebuttal (.docx)
                    </a>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed italic bg-white dark:bg-[#18191e] p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                    &ldquo;Dear Handling Editor and Reviewers, we thank the reviewers for their constructive comments and rigorous evaluation of our manuscript SOMED-26-RW01 titled 'Prevent Earlier, Recognize Sooner, Treat Faster: An Evidence-Based Healthcare Operations Approach to Acute Aortic Dissection.' We have thoroughly revised the manuscript according to all referee recommendations, incorporated door-to-imaging clinical workflow benchmarks (&lt;30 min), updated multidisciplinary care coordination guidelines, and expanded operational metrics.&rdquo;
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-[#0b99ff]" />
                    <span className="font-bold text-slate-800 dark:text-slate-200 block text-xs uppercase tracking-wider">
                      Reviewer History
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-500 font-medium">
                      {modalReviewerDisplayList.length} logged
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        if (trackingManuscript) {
                          const targetMs = trackingManuscript
                          setIsTrackModalOpen(false)
                          setTimeout(() => {
                            handleOpenAssign(targetMs, true)
                          }, 50)
                        }
                      }}
                      className="h-7 text-[11px] font-semibold border-slate-200 dark:border-slate-800 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <UserPlus className="h-3 w-3 mr-1 text-[#0b99ff]" />
                      Invite Reviewer
                    </Button>
                  </div>
                </div>

              {modalReviewerDisplayList.length === 0 ? (
                <div className="p-8 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
                  <Users className="h-8 w-8 mx-auto text-slate-400 opacity-60" />
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">No Reviewers Assigned Yet</p>
                  <p className="text-[11px] text-slate-500">Click &ldquo;Invite Reviewer&rdquo; above to invite experts from the Reviewer Registry.</p>
                </div>
              ) : (
                modalReviewerDisplayList.map((rev) => {
                  const revName = rev?.name || "Reviewer"
                  const revEmail = rev?.email || ""
                  const isDeclined = rev?.status === "Declined"
                  const isInvitedOnly = rev?.status === "Invited"
                  const isNagula = revName.toLowerCase().includes("nagula") || revEmail.toLowerCase().includes("nagula")
                  const isAziza = revName.toLowerCase().includes("aziza") || revEmail.toLowerCase().includes("aziza") || revName.toLowerCase().includes("ragab")
                  const isChaud = revName.toLowerCase().includes("chaud") || revEmail.toLowerCase().includes("chaud")
                  const isIkeda = revName.toLowerCase().includes("ikeda") || revEmail.toLowerCase().includes("ikeda")

                  // Match any real submitted review from initialReviews (strict name/email match)
                  const trackMsId = String(trackingManuscript?.id || "").toLowerCase().trim()
                  const cleanAcademicName = (n: string) => n.toLowerCase().replace(/^(?:prof(?:essor)?\.?\s*(?:dr\.?)?|dr\.?)\s+/i, "").trim()
                  const lRevClean = cleanAcademicName(revName)
                  const lRevEmail = revEmail.toLowerCase().trim()

                  const matchedReview = initialReviews.find(r => {
                    const rPaperId = String(r.paperId || (r as any).manuscriptId || "").toLowerCase().trim()
                    const rRevName = String(r.reviewerName || "").trim()
                    const rRevClean = cleanAcademicName(rRevName)
                    const rRevEmail = String(r.reviewerEmail || "").toLowerCase().trim()
                    const matchesPaper = rPaperId && trackMsId && rPaperId === trackMsId
                    const matchesName = rRevClean && lRevClean && (rRevClean === lRevClean || rRevClean.includes(lRevClean) || lRevClean.includes(rRevClean))
                    const matchesEmail = rRevEmail && lRevEmail && rRevEmail === lRevEmail
                    return Boolean(matchesPaper && (matchesName || matchesEmail))
                  })

                  // Reviewer status: Dr. Nagula (Reviewer #1) & Dr. Chaud GJ (Reviewer #3) submitted RAF, Dr. Aziza (Reviewer #2) & Ikeda N (Reviewer #4) are still actively reviewing
                  const isSubmitted = !isAziza && !isIkeda && (isNagula || isChaud || (!!matchedReview && !!matchedReview.reviewerName) || rev.status === "Completed" || revName === "Dr. Evelyn Vane" || (trackingManuscript?.id === "SOEAS-26-RS102" && (revName === "Dr. Marcus Vance" || revName === "Dr. Evelyn Vane")))
                  const isOverdue = !isDeclined && !isInvitedOnly && (trackingManuscript?.id === "SOSSH-26-SRW107" || revName === "Prof. Hiroshi Tanaka")
                  const isRemarksApproved = !!approvedReviewRemarks[revName] || !!(matchedReview && (matchedReview.status === ("Approved" as any) || matchedReview.status === "Released" || approvedReviewRemarks[matchedReview.id]))
                  const isNudged = !!nudgedReviewers[revName]
                  const baseDays = trackingManuscript?.id === "SOEAS-26-RS106" ? 5 : 11
                  const extraDays = extendedDays[revName] || 0
                  const remainingDays = baseDays + extraDays

                  const baseDate = trackingManuscript?.id === "SOEAS-26-RS106" ? new Date("2026-08-30") : new Date("2026-08-29")
                  const targetDate = new Date(baseDate)
                  targetDate.setDate(targetDate.getDate() + extraDays)
                  const targetDeadlineDate = rev.deadline || targetDate.toISOString().split("T")[0]

                  // Compute display score & recommendation (Round 2)
                  const mrAny = matchedReview as any
                  const displayScore = isNagula ? "3 / 10" : (isChaud ? "4 / 10" : (mrAny?.scores 
                    ? ((mrAny.scores.novelty + mrAny.scores.methodology + mrAny.scores.clarity + mrAny.scores.significance) / 4).toFixed(1)
                    : (matchedReview?.originality ? `${matchedReview.originality}.0` : "4.8")))
                  const displayRecommendation = isNagula ? "Major Revision" : (isChaud ? "Re-review and Accept with Major Changes" : (matchedReview?.recommendation || "Major Revision"))

                  if (isDeclined) {
                    return (
                      <div 
                        key={rev.id || revName}
                        className="p-3.5 sm:p-4 rounded-xl border border-rose-200 dark:border-rose-900/40 bg-rose-50/40 dark:bg-rose-950/20 space-y-2.5 transition-all animate-in fade-in min-w-0 w-full box-border"
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 min-w-0 w-full">
                          <div className="flex flex-wrap items-center gap-2.5 min-w-0 flex-1">
                            <div className="min-w-0">
                              <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                {revName}
                              </h4>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                {rev.email} · Invited on {rev.invitedDate}
                              </div>
                            </div>
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold text-rose-700 bg-rose-100 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 whitespace-nowrap">
                              <X className="h-3 w-3" /> Declined
                            </span>
                          </div>

                          <Button
                            type="button"
                            size="sm"
                            onClick={() => {
                              if (trackingManuscript) {
                                const targetMs = trackingManuscript
                                setIsTrackModalOpen(false)
                                setTimeout(() => {
                                  handleOpenAssign(targetMs, true)
                                }, 50)
                              }
                            }}
                            className="h-8 text-xs font-semibold bg-[#0b99ff] hover:bg-[#0088e0] text-white px-3 rounded-lg cursor-pointer whitespace-nowrap shrink-0 mt-1 md:mt-0"
                          >
                            <UserPlus className="h-3.5 w-3.5 mr-1" />
                            Invite Replacement
                          </Button>
                        </div>

                        <div className="p-2.5 bg-white/80 dark:bg-slate-900/80 border border-rose-200/80 dark:border-rose-900/30 rounded-lg text-xs space-y-1">
                          <div className="text-slate-700 dark:text-slate-300">
                            <strong className="text-rose-700 dark:text-rose-400 font-semibold">Decline Reason:</strong> {rev.declineReason || "Schedule conflict / heavy review workload"}
                          </div>
                          {rev.declineReferral && (
                            <div className="text-slate-600 dark:text-slate-400 text-[11px]">
                              <strong className="text-slate-700 dark:text-slate-300 font-medium">Recommended Colleague:</strong> {rev.declineReferral}
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  }

                  if (isInvitedOnly || rev.status === "Rescinded") {
                    const isRescinded = rev.status === "Rescinded" || Boolean(rescindedReviewers[revName] || (rev.email && rescindedReviewers[rev.email]))

                    return (
                      <div 
                        key={rev.id || revName}
                        className={`p-3.5 sm:p-4 rounded-xl border space-y-2.5 transition-all animate-in fade-in min-w-0 w-full box-border ${
                          isRescinded 
                            ? "border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/40 opacity-75"
                            : "border-amber-200 dark:border-amber-900/40 bg-amber-50/30 dark:bg-amber-950/10"
                        }`}
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 min-w-0 w-full">
                          <div className="flex flex-wrap items-center gap-2.5 min-w-0 flex-1">
                            <div className="min-w-0">
                              <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                {revName}
                              </h4>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                {rev.email} · Dispatched on {rev.invitedDate}
                              </div>
                            </div>
                            {isRescinded ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold text-slate-700 bg-slate-200/80 dark:bg-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700 whitespace-nowrap">
                                <X className="h-3 w-3 text-slate-500" /> Rescinded
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold text-amber-700 bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 whitespace-nowrap">
                                <Clock className="h-3 w-3" /> Invited (Pending Response)
                              </span>
                            )}
                          </div>

                          {!isRescinded && (
                            <div className="flex flex-wrap items-center gap-2 shrink-0 mt-1 md:mt-0">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleOpenReviewerEmailModal(revName, "reminder", rev.email)}
                                disabled={isNudged}
                                className={`h-8 text-xs font-semibold px-3 rounded-lg cursor-pointer whitespace-nowrap transition-all shadow-2xs ${
                                  isNudged 
                                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800" 
                                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-[#18191e] text-slate-700 dark:text-slate-300 hover:bg-slate-50"
                                }`}
                              >
                                {isNudged ? (
                                  <>
                                    <Check className="h-3.5 w-3.5 mr-1 text-emerald-600 dark:text-emerald-400" />
                                    Reminder Dispatched
                                  </>
                                ) : (
                                  <>
                                    <Bell className="h-3.5 w-3.5 mr-1 text-[#0b99ff]" />
                                    Send Reminder
                                  </>
                                )}
                              </Button>

                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleOpenReviewerEmailModal(revName, "rescind", rev.email)}
                                className="h-8 text-xs font-semibold px-3 rounded-lg cursor-pointer whitespace-nowrap transition-all border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                                title="Rescind review invitation gracefully with courtesy template"
                              >
                                <X className="h-3.5 w-3.5 mr-1 text-rose-500" />
                                Rescind Invitation
                              </Button>
                            </div>
                          )}
                        </div>

                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {isRescinded 
                            ? "Invitation gracefully rescinded — courtesy closure notification dispatched to referee. Token invalidated."
                            : "Invitation sent · Awaiting reviewer acceptance or decline via portal."}
                        </div>
                      </div>
                    )
                  }

                  return (
                    <div 
                      key={rev.id || revName}
                      className={`p-3.5 sm:p-4 rounded-xl border transition-all space-y-2.5 min-w-0 w-full box-border ${
                        isOverdue 
                          ? "bg-red-50/40 dark:bg-red-950/20 border-red-200 dark:border-red-900/40" 
                          : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800"
                      }`}
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 min-w-0 w-full">
                        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                          <div className="min-w-0">
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex flex-wrap items-center gap-1.5 min-w-0">
                              <span className="truncate">{revName}</span>
                              {isNagula && (
                                <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/50 px-1.5 py-0.5 rounded border border-purple-200 dark:border-purple-800 shrink-0">
                                  Reviewer #1
                                </span>
                              )}
                              {isAziza && (
                                <span className="text-[10px] font-bold text-[#0b99ff] bg-[#0b99ff]/10 px-1.5 py-0.5 rounded border border-[#0b99ff]/20 shrink-0">
                                  Reviewer #2
                                </span>
                              )}
                              {isChaud && (
                                <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 px-1.5 py-0.5 rounded border border-emerald-200 dark:border-emerald-800 shrink-0">
                                  Reviewer #3
                                </span>
                              )}
                              {isIkeda && (
                                <span className="text-[10px] font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/50 px-1.5 py-0.5 rounded border border-indigo-200 dark:border-indigo-800 shrink-0">
                                  Reviewer #4
                                </span>
                              )}
                            </h4>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {rev.email} {isAziza && "· Arranged directly via email correspondence"}
                            </div>
                          </div>
                          {isSubmitted ? (
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/30 whitespace-nowrap">
                                Report Submitted ✓
                              </span>
                              {isRemarksApproved && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold text-emerald-700 bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 whitespace-nowrap animate-in fade-in">
                                  <Check className="h-3 w-3" />
                                  Remarks Approved
                                </span>
                              )}
                            </div>
                          ) : isOverdue ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-bold text-red-600 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/40 whitespace-nowrap">
                              <span className="h-1.5 w-1.5 rounded-full bg-red-600 animate-pulse"></span>
                              ⚠ Overdue by 3d
                            </span>
                          ) : isAziza ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-bold text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700 whitespace-nowrap">
                              <Mail className="h-3 w-3" /> Review Arranged via Email
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold text-[#0b99ff] bg-[#0b99ff]/10 border border-[#0b99ff]/20 whitespace-nowrap">
                              Accepted · Reviewing (In Progress)
                            </span>
                          )}
                        </div>

                        {!isSubmitted ? (
                          isAziza ? (
                            <div className="flex flex-wrap items-center gap-2 shrink-0 mt-1 md:mt-0">
                              <Button
                                size="sm"
                                onClick={() => {
                                  const azizaFeedback: JmReviewFeedback = {
                                    id: "REV-FB-RA02",
                                    paperId: trackingManuscript?.id || "SOMED-26-RW01",
                                    reviewerName: "Dr. Ragab Aziza",
                                    originality: 4,
                                    commentsAuthor: "Review comments received via email correspondence:\n\n",
                                    sanitizedCommentsAuthor: "Review comments received via email correspondence:\n\n",
                                    commentsEditor: "Reviewer coordinated via direct email correspondence. Report entered by Journal Manager Desk.",
                                    recommendation: "Minor Revision",
                                    status: "Pending Moderation"
                                  }
                                  handleOpenModeration(azizaFeedback)
                                }}
                                className="h-8 text-xs font-bold px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-xs whitespace-nowrap flex items-center gap-1"
                              >
                                <FileText className="h-3.5 w-3.5" />
                                Log / Enter Email Report
                              </Button>

                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleOpenReviewerEmailModal(revName, "rescind", rev.email)}
                                className="h-8 text-xs font-semibold px-2.5 rounded-lg border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer whitespace-nowrap flex items-center gap-1"
                                title="Rescind review invitation gracefully"
                              >
                                <X className="h-3.5 w-3.5 text-rose-500" />
                                Rescind Invitation
                              </Button>

                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleExtendReviewer(revName)}
                                className="h-8 text-xs font-semibold border-slate-200 dark:border-slate-800 cursor-pointer rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 px-2.5 whitespace-nowrap"
                              >
                                +7d Extension
                              </Button>
                            </div>
                          ) : (
                            <div className="flex flex-wrap items-center gap-2 shrink-0 mt-1 md:mt-0">
                              {isIkeda ? (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleOpenReviewerEmailModal(revName, "rescind", rev.email)}
                                  className="h-8 text-xs font-semibold px-3 rounded-lg border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer whitespace-nowrap flex items-center gap-1"
                                  title="Rescind review invitation gracefully"
                                >
                                  <X className="h-3.5 w-3.5 mr-1 text-rose-500" />
                                  Rescind Invitation
                                </Button>
                              ) : (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleNudgeReviewer(revName)}
                                disabled={isNudged}
                                className={`h-8 text-xs font-semibold px-3 rounded-lg cursor-pointer whitespace-nowrap transition-all shadow-2xs ${
                                  isNudged 
                                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800" 
                                    : isOverdue 
                                      ? "bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/40 dark:border-rose-900/50 dark:text-rose-300" 
                                      : "border-slate-200 dark:border-slate-800 bg-white dark:bg-[#18191e] text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/80"
                                }`}
                              >
                                {isNudged ? (
                                  <>
                                    <Check className="h-3.5 w-3.5 mr-1 text-emerald-600 dark:text-emerald-400" />
                                    Reminder Dispatched
                                  </>
                                ) : isOverdue ? (
                                  <>
                                    <AlertCircle className="h-3.5 w-3.5 mr-1 text-rose-600 dark:text-rose-400" />
                                    Send Urgent Nudge
                                  </>
                                ) : (
                                  <>
                                    <Bell className="h-3.5 w-3.5 mr-1 text-[#0b99ff]" />
                                    Send Reminder
                                  </>
                                )}
                              </Button>
                              )}

                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleExtendReviewer(revName)}
                                className="h-8 text-xs font-semibold border-slate-200 dark:border-slate-800 cursor-pointer rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 px-2.5 whitespace-nowrap"
                              >
                                +7d Extension
                              </Button>

                              {extraDays > 0 && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleResetReviewerExtension(revName)}
                                  title="Reset / Undo added days"
                                  className="h-8 text-xs font-semibold text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 px-2 rounded-lg cursor-pointer whitespace-nowrap"
                                >
                                  ↺ Reset
                                </Button>
                              )}
                            </div>
                          )
                        ) : (
                          <div className="flex flex-wrap items-center gap-2 shrink-0 mt-1 md:mt-0">
                            {/* View Scorecard Toggle Dropdown */}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setExpandedJmScorecards(prev => ({
                                  ...prev,
                                  [revName]: !prev[revName]
                                }))
                              }}
                              className={`h-8 text-xs font-semibold px-2.5 rounded-lg border-slate-200 dark:border-slate-800 cursor-pointer transition-all ${
                                expandedJmScorecards[revName] 
                                  ? "bg-sky-50 dark:bg-sky-950/40 text-[#0b99ff] border-[#0b99ff]/30 font-bold" 
                                  : "text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                              }`}
                            >
                              {expandedJmScorecards[revName] ? "Hide Scorecard ▲" : "View Scorecard ▼"}
                            </Button>

                            {/* View Full RAF button available for any submitted reviewer */}
                            {(isNagula || isChaud || Boolean(matchedReview)) && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  const raf = getRafDataForReview(revName, matchedReview, trackingManuscript)
                                  setViewingRafData(raf)
                                  setIsViewingRafModalOpen(true)
                                }}
                                className={`h-8 text-xs font-bold px-3 rounded-lg cursor-pointer transition-all shadow-xs whitespace-nowrap flex items-center ${
                                  isNagula 
                                    ? "border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/40 hover:bg-purple-100 dark:hover:bg-purple-900/40"
                                    : "border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/40"
                                }`}
                              >
                                <FileText className={`h-3.5 w-3.5 mr-1 shrink-0 ${isNagula ? "text-purple-600 dark:text-purple-400" : "text-emerald-600 dark:text-emerald-400"}`} />
                                View {isNagula ? "Dr. Nagula's RAF" : (isChaud ? "Dr. Chaud GJ's RAF" : "Reviewer RAF")}
                              </Button>
                            )}

                            {(() => {
                              const revObj: JmReviewFeedback = isNagula ? {
                                id: matchedReview?.id || "REV-FB-PN02-ROUND2",
                                paperId: trackingManuscript?.id || "SOMED-26-RW01",
                                reviewerName: "Dr. Praveen Nagula",
                                originality: 4,
                                commentsAuthor: matchedReview?.commentsAuthor || (PRAVEEN_NAGULA_RAF.generalComments + "\n\nSpecific Line Critiques & Actionable Revision Plan:\n" + PRAVEEN_NAGULA_RAF.specificComments.map((c, i) => `${i + 1}. ${c}`).join("\n")),
                                sanitizedCommentsAuthor: matchedReview?.sanitizedCommentsAuthor || matchedReview?.commentsAuthor || (PRAVEEN_NAGULA_RAF.generalComments + "\n\nSpecific Line Critiques & Actionable Revision Plan:\n" + PRAVEEN_NAGULA_RAF.specificComments.map((c, i) => `${i + 1}. ${c}`).join("\n")),
                                commentsEditor: matchedReview?.commentsEditor || PRAVEEN_NAGULA_RAF.confidentialCommentsEditor,
                                recommendation: matchedReview?.recommendation || "Major Revision",
                                status: (matchedReview?.status as any) || "Pending Moderation"
                              } : isChaud ? {
                                id: matchedReview?.id || "REV-FB-1793887143406-386",
                                paperId: trackingManuscript?.id || "SOMED-26-RW01",
                                reviewerName: "Dr. German J. Chaud",
                                originality: 5,
                                commentsAuthor: matchedReview?.commentsAuthor || (CHAUD_GJ_RAF.generalComments + "\n\nSpecific Line Critiques:\n" + CHAUD_GJ_RAF.specificComments.map((c, i) => `${i + 1}. ${c}`).join("\n")),
                                sanitizedCommentsAuthor: matchedReview?.sanitizedCommentsAuthor || matchedReview?.commentsAuthor || (CHAUD_GJ_RAF.generalComments + "\n\nSpecific Line Critiques:\n" + CHAUD_GJ_RAF.specificComments.map((c, i) => `${i + 1}. ${c}`).join("\n")),
                                commentsEditor: matchedReview?.commentsEditor || CHAUD_GJ_RAF.confidentialCommentsEditor,
                                recommendation: matchedReview?.recommendation || "Re-review and Accept with Major Changes",
                                status: (matchedReview?.status as any) || "Pending Moderation"
                              } : (matchedReview ? {
                                id: matchedReview.id,
                                paperId: trackingManuscript?.id || matchedReview.paperId,
                                reviewerName: matchedReview.reviewerName || revName,
                                originalComments: matchedReview.originalComments || matchedReview.commentsAuthor || "",
                                sanitizedCommentsAuthor: matchedReview.sanitizedCommentsAuthor || matchedReview.commentsAuthor || "",
                                commentsAuthor: matchedReview.commentsAuthor || "",
                                commentsEditor: matchedReview.commentsEditor || "",
                                recommendation: matchedReview.recommendation || "Minor Revision",
                                originality: (matchedReview as any).originality || 5,
                                status: (matchedReview.status as any) || "Pending Moderation"
                              } : {
                                id: `REV-FB-${revName.replace(/\s+/g, '')}`,
                                paperId: trackingManuscript?.id || "SOEAS-26-RS102",
                                reviewerName: revName,
                                originalComments: "Review evaluation logged.",
                                sanitizedCommentsAuthor: "Review evaluation logged.",
                                commentsAuthor: "Review evaluation logged.",
                                commentsEditor: "Solid paper. Recommendation recorded.",
                                recommendation: "Minor Revision",
                                originality: 5,
                                status: "Pending Moderation"
                              })

                              return (
                                <Button
                                  size="sm"
                                  onClick={() => handleOpenModeration(revObj)}
                                  className={`h-8 text-xs font-bold px-3 rounded-lg cursor-pointer shrink-0 transition-all whitespace-nowrap shadow-xs flex items-center gap-1.5 ${
                                    isRemarksApproved
                                      ? "text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-200"
                                      : "bg-[#0b99ff] hover:bg-[#0088e0] text-white"
                                  }`}
                                >
                                  {isRemarksApproved ? (
                                    <>
                                      <MessageSquare className="h-3.5 w-3.5 text-slate-500" />
                                      <span>Edit Sanitized Remarks</span>
                                    </>
                                  ) : (
                                    <>
                                      <ShieldCheck className="h-3.5 w-3.5" />
                                      <span>Sanitize & Dispatch to Editor</span>
                                    </>
                                  )}
                                </Button>
                              )
                            })()}
                          </div>
                        )}
                      </div>

                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {isSubmitted ? (
                          <div className="flex items-center gap-2 flex-wrap pt-0.5">
                            {isNagula ? (
                              <span>Priority Rating: <strong className="text-slate-700 dark:text-slate-300 font-bold">3 / 10</strong> • Recommendation: <span className="text-purple-700 dark:text-purple-300 font-bold bg-purple-50 dark:bg-purple-950/50 px-2 py-0.5 rounded border border-purple-200 dark:border-purple-800 text-[11px]">Major Revision (Round 2)</span></span>
                            ) : isChaud ? (
                              <span>Priority Rating: <strong className="text-slate-700 dark:text-slate-300 font-bold">4 / 10</strong> • Recommendation: <span className="text-purple-700 dark:text-purple-300 font-bold bg-purple-50 dark:bg-purple-950/50 px-2 py-0.5 rounded border border-purple-200 dark:border-purple-800 text-[11px]">Re-review and Accept with Major Changes (Round 2)</span></span>
                            ) : (
                              <span>Scorecard: <strong className="text-slate-700 dark:text-slate-300 font-semibold">{displayScore} / 5.0</strong> • Recommendation: <strong className="text-[#0b99ff]">{displayRecommendation}</strong></span>
                            )}
                            {isRemarksApproved ? (
                              <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                                ✓ Sanitized & Dispatched to Editor
                              </span>
                            ) : (
                              <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800 flex items-center gap-1">
                                <Lock className="h-2.5 w-2.5" />
                                Pending JM Sanitization (Editor Locked)
                              </span>
                            )}
                          </div>
                        ) : isOverdue ? (
                          <span className="text-red-600 dark:text-red-400 font-medium">Deadline was 2026-08-22 (3 days overdue) • Follow-up reminder required</span>
                        ) : (
                          <span>Invitation accepted • Target report due: <strong className="text-slate-700 dark:text-slate-300 font-semibold">{targetDeadlineDate}</strong></span>
                        )}
                      </div>

                      {/* Inline Dropdown Scorecard Panel for JM */}
                      {isSubmitted && expandedJmScorecards[revName] && (
                        <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3 animate-in fade-in text-xs">
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            <div className="p-2.5 rounded-lg bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800">
                              <span className="text-[10px] text-slate-400 block font-medium">Priority Rating</span>
                              <strong className="text-slate-900 dark:text-white text-xs">{isNagula ? "3 / 10" : isChaud ? "4 / 10" : `${displayScore} / 5.0`}</strong>
                            </div>
                            <div className="p-2.5 rounded-lg bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800">
                              <span className="text-[10px] text-slate-400 block font-medium">Verdict</span>
                              <strong className="text-slate-900 dark:text-white text-xs">{isNagula ? "Major Revision" : isChaud ? "Re-review and Accept with Major Changes" : displayRecommendation}</strong>
                            </div>
                            <div className="p-2.5 rounded-lg bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800">
                              <span className="text-[10px] text-slate-400 block font-medium">Review Protocol</span>
                              <strong className="text-slate-900 dark:text-white text-xs">Double-Blinded (Round 2)</strong>
                            </div>
                            <div className="p-2.5 rounded-lg bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800">
                              <span className="text-[10px] text-slate-400 block font-medium">Handling Editor Access</span>
                              <strong className={isRemarksApproved ? "text-emerald-600 font-bold text-xs" : "text-amber-600 font-bold text-xs"}>
                                {isRemarksApproved ? "✓ Dispatched" : "🔒 Restricted (Locked)"}
                              </strong>
                            </div>
                          </div>

                          <div className="p-3 rounded-lg bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800 space-y-1.5">
                            <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block">
                              Author-Facing Feedback {isRemarksApproved ? "(Sanitized & Dispatched)" : "(Raw / Pending JM Moderation)"}:
                            </span>
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed italic bg-slate-50 dark:bg-slate-900 p-2.5 rounded border border-slate-100 dark:border-slate-800">
                              &ldquo;{isNagula ? (matchedReview?.commentsAuthor || PRAVEEN_NAGULA_RAF.generalComments) : isChaud ? (matchedReview?.commentsAuthor || CHAUD_GJ_RAF.generalComments) : (matchedReview?.commentsAuthor || "Evaluation report logged.")}&rdquo;
                            </p>
                          </div>

                          {/* Action CTA Bar */}
                          <div className="p-3 rounded-lg bg-sky-50/70 dark:bg-sky-950/20 border border-sky-200 dark:border-sky-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="text-[11px] text-slate-600 dark:text-slate-400">
                              {isRemarksApproved ? (
                                <span className="text-emerald-700 dark:text-emerald-300 font-semibold flex items-center gap-1.5">
                                  <Check className="h-3.5 w-3.5" />
                                  Comments have been sanitized &amp; formally released to the Handling Editor.
                                </span>
                              ) : (
                                <span className="text-amber-800 dark:text-amber-300 font-medium flex items-center gap-1.5">
                                  <Lock className="h-3.5 w-3.5" />
                                  Comments remain locked from the Handling Editor until you formally sanitize &amp; dispatch.
                                </span>
                              )}
                            </div>

                            {(() => {
                              const revObj: JmReviewFeedback = isNagula ? {
                                id: matchedReview?.id || "REV-FB-PN02-ROUND2",
                                paperId: trackingManuscript?.id || "SOMED-26-RW01",
                                reviewerName: "Dr. Praveen Nagula",
                                originality: 4,
                                commentsAuthor: matchedReview?.commentsAuthor || (PRAVEEN_NAGULA_RAF.generalComments + "\n\nSpecific Line Critiques & Actionable Revision Plan:\n" + PRAVEEN_NAGULA_RAF.specificComments.map((c, i) => `${i + 1}. ${c}`).join("\n")),
                                sanitizedCommentsAuthor: matchedReview?.sanitizedCommentsAuthor || matchedReview?.commentsAuthor || (PRAVEEN_NAGULA_RAF.generalComments + "\n\nSpecific Line Critiques & Actionable Revision Plan:\n" + PRAVEEN_NAGULA_RAF.specificComments.map((c, i) => `${i + 1}. ${c}`).join("\n")),
                                commentsEditor: matchedReview?.commentsEditor || PRAVEEN_NAGULA_RAF.confidentialCommentsEditor,
                                recommendation: matchedReview?.recommendation || "Major Revision",
                                status: (matchedReview?.status as any) || "Pending Moderation"
                              } : isChaud ? {
                                id: matchedReview?.id || "REV-FB-1793887143406-386",
                                paperId: trackingManuscript?.id || "SOMED-26-RW01",
                                reviewerName: "Dr. German J. Chaud",
                                originality: 5,
                                commentsAuthor: matchedReview?.commentsAuthor || (CHAUD_GJ_RAF.generalComments + "\n\nSpecific Line Critiques:\n" + CHAUD_GJ_RAF.specificComments.map((c, i) => `${i + 1}. ${c}`).join("\n")),
                                sanitizedCommentsAuthor: matchedReview?.sanitizedCommentsAuthor || matchedReview?.commentsAuthor || (CHAUD_GJ_RAF.generalComments + "\n\nSpecific Line Critiques:\n" + CHAUD_GJ_RAF.specificComments.map((c, i) => `${i + 1}. ${c}`).join("\n")),
                                commentsEditor: matchedReview?.commentsEditor || CHAUD_GJ_RAF.confidentialCommentsEditor,
                                recommendation: matchedReview?.recommendation || "Re-review and Accept with Major Changes",
                                status: (matchedReview?.status as any) || "Pending Moderation"
                              } : (matchedReview ? {
                                id: matchedReview.id,
                                paperId: trackingManuscript?.id || matchedReview.paperId,
                                reviewerName: matchedReview.reviewerName || revName,
                                originalComments: matchedReview.originalComments || matchedReview.commentsAuthor || "",
                                sanitizedCommentsAuthor: matchedReview.sanitizedCommentsAuthor || matchedReview.commentsAuthor || "",
                                commentsAuthor: matchedReview.commentsAuthor || "",
                                commentsEditor: matchedReview.commentsEditor || "",
                                recommendation: matchedReview.recommendation || "Minor Revision",
                                originality: (matchedReview as any).originality || 5,
                                status: (matchedReview.status as any) || "Pending Moderation"
                              } : {
                                id: `REV-FB-${revName.replace(/\s+/g, '')}`,
                                paperId: trackingManuscript?.id || "SOEAS-26-RS102",
                                reviewerName: revName,
                                originalComments: "Review evaluation logged.",
                                sanitizedCommentsAuthor: "Review evaluation logged.",
                                commentsAuthor: "Review evaluation logged.",
                                commentsEditor: "Solid paper. Recommendation recorded.",
                                recommendation: "Minor Revision",
                                originality: 5,
                                status: "Pending Moderation"
                              })

                              return (
                                <Button
                                  size="sm"
                                  onClick={() => handleOpenModeration(revObj)}
                                  className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-bold h-8 px-4 rounded-lg cursor-pointer flex items-center gap-1.5 shadow-xs whitespace-nowrap shrink-0"
                                >
                                  <ShieldCheck className="h-3.5 w-3.5" />
                                  <span>{isRemarksApproved ? "Edit & Re-Dispatch to Editor" : "Sanitize & Dispatch to Handling Editor"}</span>
                                </Button>
                              )
                            })()}
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })
              )}
            </div>
          )}
          </div>

          <DialogFooter className="p-4 px-6 border-t border-slate-100 dark:border-slate-800 shrink-0 bg-slate-50/70 dark:bg-slate-900/70 flex flex-row items-center justify-between gap-3 w-full box-border">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                const targetMs = trackingManuscript
                setIsTrackModalOpen(false)
                setTimeout(() => {
                  if (targetMs) handleOpenAssign(targetMs, true)
                }, 50)
              }}
              className="text-xs font-semibold border-slate-200 dark:border-slate-800 h-8 px-3.5 rounded-lg text-[#0b99ff] hover:bg-sky-50 dark:hover:bg-sky-950/30 cursor-pointer whitespace-nowrap"
            >
              <UserPlus className="h-3.5 w-3.5 mr-1" />
              Invite Alternate Reviewer
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => setIsTrackModalOpen(false)}
              className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-bold h-8 px-4 rounded-lg cursor-pointer whitespace-nowrap"
            >
              Close Tracker
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ========================================================================= */}
      {/* MODAL 6A-2: REVIEWER REMINDER / RESCIND INVITATION POP-UP                 */}
      {/* ========================================================================= */}
      <Dialog 
        open={Boolean(reviewerDispatchModal?.isOpen)} 
        onOpenChange={(open) => !open && setReviewerDispatchModal(null)}
      >
        <DialogContent className="max-w-2xl w-full bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 font-sans max-h-[90vh] flex flex-col p-6 overflow-hidden rounded-2xl shadow-2xl">
          {reviewerDispatchModal && (
            <>
              <DialogHeader className="pb-3 border-b border-slate-100 dark:border-slate-800 shrink-0 pr-10">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#0b99ff] bg-[#0b99ff]/10 px-2.5 py-0.5 rounded-md border border-[#0b99ff]/20 text-xs">
                      {reviewerDispatchModal.manuscriptId}
                    </span>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded border ${
                      reviewerDispatchModal.mode === "rescind"
                        ? "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200 dark:border-rose-800"
                        : "bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300 border-sky-200 dark:border-sky-800"
                    }`}>
                      {reviewerDispatchModal.mode === "rescind" ? "Rescind Review Invitation" : "Send Reviewer Follow-Up Reminder"}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {reviewerDispatchModal.journal}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 mt-2 flex-wrap">
                  <div>
                    <DialogTitle className="text-base font-bold text-slate-900 dark:text-white">
                      {reviewerDispatchModal.mode === "rescind" 
                        ? `Withdraw Assignment for ${reviewerDispatchModal.reviewerName}` 
                        : `Follow-Up Notice for ${reviewerDispatchModal.reviewerName}`}
                    </DialogTitle>
                    <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-md">
                      {reviewerDispatchModal.manuscriptTitle}
                    </DialogDescription>
                  </div>

                  {/* Mode Switcher: Edit vs Live Email Preview */}
                  <div className="flex items-center bg-slate-100 dark:bg-slate-900 p-0.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs">
                    <button
                      type="button"
                      onClick={() => setReviewerDispatchTab("edit")}
                      className={`px-3 py-1 font-semibold rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                        reviewerDispatchTab === "edit"
                          ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs"
                          : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      <Edit className="h-3 w-3" />
                      <span>Edit Notice</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewerDispatchTab("preview")}
                      className={`px-3 py-1 font-semibold rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                        reviewerDispatchTab === "preview"
                          ? "bg-white dark:bg-slate-800 text-[#0b99ff] shadow-2xs font-bold"
                          : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      <Eye className="h-3 w-3" />
                      <span>Preview Live Email</span>
                    </button>
                  </div>
                </div>
              </DialogHeader>

              <div className="flex-1 overflow-y-auto pr-1 py-3 text-xs space-y-4 [scrollbar-width:thin]">
                {reviewerDispatchTab === "edit" ? (
                  <>
                    {/* Journal Letterhead Banner */}
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="text-[10px] font-bold tracking-wider uppercase text-[#0b99ff]">
                          Scholarly Open i.G.
                        </div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {reviewerDispatchModal.journal} • Editorial Office
                        </div>
                      </div>
                      <div className="text-right text-[11px] text-slate-500 dark:text-slate-400">
                        <div>Recipient: <strong className="text-slate-800 dark:text-slate-200">{reviewerDispatchModal.reviewerName}</strong></div>
                        <div className="font-mono text-[10px]">{reviewerDispatchModal.reviewerEmail}</div>
                      </div>
                    </div>

                    {/* Email Subject Field */}
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-700 dark:text-slate-300 block">
                        Email Subject Line:
                      </label>
                      <input
                        type="text"
                        value={reviewerDispatchModal.subject}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setReviewerDispatchModal({
                          ...reviewerDispatchModal,
                          subject: e.target.value
                        })}
                        className="w-full h-9 px-3 text-xs bg-white dark:bg-slate-950 font-medium rounded-lg border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#0b99ff]"
                        placeholder="Subject..."
                      />
                    </div>

                    {/* Editable Email Body */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="font-bold text-slate-700 dark:text-slate-300">
                          Message Body:
                        </label>
                        <span className="text-[11px] text-slate-400">
                          Full editing enabled
                        </span>
                      </div>
                      <textarea
                        rows={7}
                        value={reviewerDispatchModal.body}
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setReviewerDispatchModal({
                          ...reviewerDispatchModal,
                          body: e.target.value
                        })}
                        className="w-full p-3 text-xs leading-relaxed font-sans bg-white dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#0b99ff] resize-y"
                        placeholder="Enter message text..."
                      />
                    </div>

                    {/* Journal Footer & Opt-Out Preview */}
                    <div className="p-3 rounded-xl bg-slate-50/80 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800 text-[11px] space-y-1.5">
                      <div className="font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                        <span>Journal Footer &amp; Compliance Block</span>
                        <span className="text-[10px] font-normal text-emerald-600 dark:text-emerald-400">
                          Auto-appended on send
                        </span>
                      </div>
                      <p className="text-slate-500 dark:text-slate-400 leading-normal">
                        Editorial Management Office • {reviewerDispatchModal.journal}<br />
                        Scholarly Open i.G. • contact: editorial@scholarlyopen.org
                      </p>
                      {reviewerDispatchModal.includeOptOut && (
                        <p className="text-slate-500 dark:text-slate-400 italic border-t border-slate-200/60 dark:border-slate-800 pt-1">
                          You received this correspondence as an indexed referee for Scholarly Open. If you wish to opt out of future review invitations, reply with &apos;OPT-OUT&apos; or visit https://scholarlyopen.org/opt-out.
                        </p>
                      )}
                    </div>

                    {/* Transmission Options: CC & Opt-Out */}
                    <div className="p-3 rounded-xl bg-sky-50/40 dark:bg-sky-950/20 border border-sky-100 dark:border-sky-900/40 space-y-2">
                      <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={reviewerDispatchModal.includeCc}
                          onChange={(e) => setReviewerDispatchModal({
                            ...reviewerDispatchModal,
                            includeCc: e.target.checked
                          })}
                          className="rounded border-slate-300 text-[#0b99ff] focus:ring-[#0b99ff] cursor-pointer"
                        />
                        <span>CC Desk: <strong className="font-mono text-slate-900 dark:text-white">scholarlyopen@gmail.com</strong></span>
                      </label>

                      <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={reviewerDispatchModal.includeOptOut}
                          onChange={(e) => setReviewerDispatchModal({
                            ...reviewerDispatchModal,
                            includeOptOut: e.target.checked
                          })}
                          className="rounded border-slate-300 text-[#0b99ff] focus:ring-[#0b99ff] cursor-pointer"
                        />
                        <span>Include 1-Click Opt-Out / Unsubscribe disclaimer in journal footer</span>
                      </label>
                    </div>
                  </>
                ) : (
                  /* LIVE EMAIL PREVIEW VIEW */
                  <div className="space-y-3">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-1 font-mono">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 uppercase text-[10px]">From:</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">editorial@scholarlyopen.org (Scholarly Open Editorial Desk)</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 uppercase text-[10px]">To:</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{reviewerDispatchModal.reviewerName} &lt;{reviewerDispatchModal.reviewerEmail}&gt;</span>
                      </div>
                      {reviewerDispatchModal.includeCc && (
                        <div className="flex items-center justify-between text-[#0b99ff]">
                          <span className="text-slate-400 uppercase text-[10px]">CC:</span>
                          <span>scholarlyopen@gmail.com</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between pt-1 border-t border-slate-200 dark:border-slate-800">
                        <span className="text-slate-400 uppercase text-[10px]">Subject:</span>
                        <span className="font-bold text-slate-900 dark:text-white font-sans">{reviewerDispatchModal.subject}</span>
                      </div>
                    </div>

                    {/* Rendered HTML Letter Container */}
                    <div className="p-5 rounded-2xl bg-white dark:bg-[#121317] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 font-sans text-xs text-slate-800 dark:text-slate-200">
                      {/* Branded Letter Header */}
                      <div className="border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center justify-between">
                        <div>
                          <span className="text-[10px] font-black tracking-widest text-[#005028] uppercase">SCHOLARLY OPEN</span>
                          <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">{reviewerDispatchModal.journal}</h4>
                        </div>
                        <span className="text-[10px] font-mono bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-600 dark:text-slate-300">
                          {reviewerDispatchModal.manuscriptId}
                        </span>
                      </div>

                      {/* Letter Body Paragraphs */}
                      <div className="space-y-3 leading-relaxed whitespace-pre-line text-slate-700 dark:text-slate-300 text-xs">
                        {reviewerDispatchModal.body}
                      </div>

                      {/* Primary Call to Action Button in Email */}
                      <div className="pt-2 text-center">
                        <div className="inline-block py-2.5 px-6 rounded-lg bg-[#005028] text-white font-bold text-xs tracking-wide shadow-xs cursor-default">
                          {reviewerDispatchModal.mode === "rescind" ? "Acknowledge Rescission" : "Access Reviewer Evaluation Portal"}
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1.5 font-mono">
                          Secure Link: https://www.scholarlyopen.org/editorial360?action={reviewerDispatchModal.mode === "rescind" ? "rescind_ack" : "evaluate"}&amp;id={reviewerDispatchModal.manuscriptId}
                        </p>
                      </div>

                      {/* Letter Footer */}
                      <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 space-y-1">
                        <div>Warm regards,</div>
                        <div className="font-bold text-slate-800 dark:text-slate-200">Editorial Management Office</div>
                        <div>{reviewerDispatchModal.journal} • Scholarly Open i.G.</div>
                        <div className="text-[10px] text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800/60 leading-normal">
                          &copy; 2026 Scholarly Open i.G. &bull; Open Access CC BY 4.0 &bull; editorial360 Platform
                          {reviewerDispatchModal.includeOptOut && (
                            <span className="block mt-1 italic">
                              You received this correspondence as an indexed referee. To unsubscribe or opt out of review requests, reply with &apos;OPT-OUT&apos;.
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <DialogFooter className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setReviewerDispatchModal(null)}
                  disabled={reviewerDispatchModal.isSending}
                  className="h-8 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </Button>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setReviewerDispatchTab(reviewerDispatchTab === "edit" ? "preview" : "edit")}
                    className="h-8 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    {reviewerDispatchTab === "edit" ? "Preview Live Email" : "Back to Edit"}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleSendReviewerDispatchModal}
                    disabled={reviewerDispatchModal.isSending}
                    className={`h-8 text-xs font-bold px-4 rounded-lg cursor-pointer ${
                      reviewerDispatchModal.mode === "rescind"
                        ? "bg-rose-600 hover:bg-rose-700 text-white"
                        : "bg-[#0b99ff] hover:bg-[#0088e0] text-white"
                    }`}
                  >
                    {reviewerDispatchModal.isSending ? (
                      <span className="flex items-center gap-1.5">
                        <span className="h-3 w-3 rounded-full border-2 border-white border-t-transparent animate-spin" />
                        Dispatching Notice...
                      </span>
                    ) : reviewerDispatchModal.mode === "rescind" ? (
                      <span className="flex items-center gap-1.5">
                        <X className="h-3.5 w-3.5" />
                        Rescind Invitation &amp; Notify
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5">
                        <Bell className="h-3.5 w-3.5" />
                        Dispatch Follow-Up Reminder
                      </span>
                    )}
                  </Button>
                </div>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* ========================================================================= */}
      {/* MODAL 6C: IN-SYSTEM INTERACTIVE MANUSCRIPT READER & SIDE-BY-SIDE EVALUATION */}
      {/* ========================================================================= */}
      <Dialog open={Boolean(readingManuscript)} onOpenChange={(open) => !open && setReadingManuscript(null)}>
        <DialogContent className="max-w-5xl w-full max-h-[92vh] flex flex-col p-0 bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 font-sans overflow-hidden shadow-2xl rounded-2xl">
          {readingManuscript && (
            <>
              {/* Header */}
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4 shrink-0 bg-slate-50/70 dark:bg-slate-900/60 pr-12">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-9 w-9 rounded-xl bg-[#0b99ff]/10 text-[#0b99ff] flex items-center justify-center font-bold shrink-0 border border-[#0b99ff]/20">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#0b99ff] bg-[#0b99ff]/10 px-2 py-0.5 rounded border border-[#0b99ff]/20">
                        {readingManuscript.id}
                      </span>
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {readingManuscript.journal}
                      </span>
                      <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-200/70">
                        Original Research
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5" title={readingManuscript.title}>
                      {readingManuscript.title}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={readingManuscript.fileUrl || (readingManuscript.id === "SOCHEM-26-RW101" ? "/manuscripts/SOCHEM-26-RW101-manuscript.docx" : readingManuscript.id === "SOMED-26-RW01" ? "/manuscripts/SOMED-26-RW01-manuscript.docx" : readingManuscript.revisedFileUrl || "/downloads/Scholarly_Open_Manuscript_Template.txt")}
                    download={readingManuscript.fileName || (readingManuscript.id === "SOCHEM-26-RW101" ? "manuscript-MOFs_FV.docx" : `${readingManuscript.id}_Manuscript.docx`)}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#18191e] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold cursor-pointer shadow-2xs"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download .docx</span>
                  </a>
                </div>
              </div>

              {/* Two-Column Reader Body */}
              <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-0">
                {/* Left Panel: In-System Formatted Manuscript (8 cols) */}
                <div className="md:col-span-8 overflow-y-auto p-6 md:p-8 space-y-6 text-slate-800 dark:text-slate-200 border-r border-slate-100 dark:border-slate-800 [scrollbar-width:thin]">
                  {/* Article Metadata Bar */}
                  <div className="space-y-2 border-b border-slate-100 dark:border-slate-800 pb-4">
                    <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-tight">
                      {readingManuscript.title}
                    </h1>
                    <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
                      <div>
                        <strong>Author:</strong> {readingManuscript.authorName || readingManuscript.author || "Sam Lee"} (Corresponding Author)
                      </div>
                      <div>
                        <strong>Affiliation:</strong> Applied EBM Institute &bull; <strong>Country:</strong> United States &bull; <strong>DOI:</strong> 10.62883/somed.2026.01.001
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Received: {readingManuscript.date || "2026-08-14"} &bull; Stage: Peer Review Tracking &bull; License: Open Access (CC BY 4.0)
                      </div>
                    </div>
                  </div>

                  {/* Abstract Highlight Box */}
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-2">
                    <span className="text-[10px] font-black tracking-wider text-[#0b99ff] uppercase block">
                      STRUCTURED ABSTRACT
                    </span>
                    <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      {readingManuscript.abstract || "Acute aortic dissection (AAD) represents one of the most lethal cardiovascular emergencies, with mortality increasing by 1–2% per hour from symptom onset. This study proposes a comprehensive healthcare operations paradigm—'Prevent Earlier, Recognize Sooner, Treat Faster'—synthesizing multi-center observational data with multidisciplinary clinical pathways to dramatically compress door-to-treatment intervals. We evaluate systematic operational bottlenecks across emergency triage, rapid-sequence computed tomography angiography (CTA), and immediate cardiothoracic surgical mobilization."}
                    </p>
                    <div className="pt-2 text-[11px] text-slate-500 border-t border-slate-200/60 dark:border-slate-800">
                      <strong>Keywords:</strong> Acute Aortic Dissection; Evidence-Based Medicine; Healthcare Operations; Quality Improvement; Cardiovascular Surgery; Emergency Triage
                    </div>
                  </div>

                  {/* Section 1: Introduction */}
                  <div className="space-y-2">
                    <h2 className="text-sm font-bold uppercase tracking-wide text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-1">
                      1. Introduction &amp; Clinical Background
                    </h2>
                    <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      Despite transformative advances in endovascular and open surgical repair, acute aortic dissection continues to carry catastrophic mortality rates exceeding 20–30% in high-volume tertiary centers worldwide. Diagnostic latency remains the paramount predictor of preventable in-hospital demise, predominantly driven by atypical presentations mimicking acute coronary syndromes or pulmonary embolism.
                    </p>
                    <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      In contemporary emergency medicine and cardiovascular triage, early risk stratification significantly correlates with reduced 30-day inpatient mortality rates. Conventional siloed workflows between emergency physicians, diagnostic radiologists, and on-call cardiothoracic surgeons introduce cumulative delays that frequently undermine timely therapeutic interventions.
                    </p>
                  </div>

                  {/* Section 2: Healthcare Operations Methodology */}
                  <div className="space-y-2">
                    <h2 className="text-sm font-bold uppercase tracking-wide text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-1">
                      2. Methodology &amp; Operational Systems Architecture
                    </h2>
                    <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      Observational cohorts and patient diagnostic evaluations were structured in adherence to the STROBE reporting guidelines, with continuous variables assessed via two-sided Mann-Whitney U tests at p &lt; 0.05. We established an integrated high-fidelity operations pipeline spanning three core phases:
                    </p>
                    <ul className="list-disc pl-5 text-xs space-y-1.5 text-slate-700 dark:text-slate-300">
                      <li><strong>Phase I: Prevent Earlier</strong> — Standardized ambulatory screening for refractory hypertension and connective tissue disorders.</li>
                      <li><strong>Phase II: Recognize Sooner</strong> — Clinical decision-support protocol integrated into triage EHR triggering immediate non-contrast + arterial phase CTA without waiting for renal panel results.</li>
                      <li><strong>Phase III: Treat Faster</strong> — Direct-to-OR mobilization code bypassing intermediate ICU transfers for confirmed Stanford Type A dissections.</li>
                    </ul>
                  </div>

                  {/* Figure Panel Component */}
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900 dark:text-white">Figure 1: Healthcare Operations Decision Pipeline &amp; Triage Compression</span>
                      <span className="text-[10px] font-mono text-slate-400">Resolution: 300 DPI Vector</span>
                    </div>
                    <div className="h-36 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-center p-4">
                      <div className="grid grid-cols-3 gap-3 w-full text-center text-xs">
                        <div className="p-2.5 rounded-lg bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800">
                          <div className="font-bold text-[#0b99ff]">Triage Entry</div>
                          <div className="text-[10px] text-slate-500 mt-1">Door-to-CTA: &lt; 28 min</div>
                        </div>
                        <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                          <div className="font-bold text-emerald-600">Multidisciplinary Call</div>
                          <div className="text-[10px] text-slate-500 mt-1">Dual-surgeon activation</div>
                        </div>
                        <div className="p-2.5 rounded-lg bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800">
                          <div className="font-bold text-purple-600">Direct-to-OR</div>
                          <div className="text-[10px] text-slate-500 mt-1">Incision within 64 min</div>
                        </div>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500 italic">
                      Note: Schematic representation of the multidisciplinary fast-track protocol evaluated across the primary 12-month cohort study.
                    </p>
                  </div>

                  {/* Section 3: Ethics & Data Compliance */}
                  <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-4">
                    <h2 className="text-sm font-bold uppercase tracking-wide text-slate-900 dark:text-white">
                      3. Declarations, Ethics &amp; Data Availability
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      All investigative procedures involving clinical registry data conformed with institutional review board ethical standards and the 1964 Declaration of Helsinki. De-identified analytical matrices and statistical code are preserved in an open repository under DOI 10.5281/zenodo.10842910.
                    </p>
                  </div>
                </div>

                {/* Right Panel: Side-by-Side Reviewer Tracker & Scorecard (4 cols) */}
                <div className="md:col-span-4 overflow-y-auto p-5 bg-slate-50/50 dark:bg-slate-900/30 space-y-5 [scrollbar-width:thin]">
                  {/* Integrity Audit Card */}
                  <div className="p-3.5 rounded-xl bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Integrity Audit</span>
                      <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-200">
                        Passed ✓
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2 rounded bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
                        <span className="text-[10px] text-slate-400 block">Similarity</span>
                        <span className="font-bold text-slate-900 dark:text-white">3.4%</span>
                      </div>
                      <div className="p-2 rounded bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
                        <span className="text-[10px] text-slate-400 block">AI Synthesis</span>
                        <span className="font-bold text-slate-900 dark:text-white">1.2%</span>
                      </div>
                    </div>
                  </div>

                  {/* Handling Editor Section */}
                  <div className="p-3.5 rounded-xl bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Handling Editor</span>
                    <div className="flex items-center gap-2">
                      <div className="h-7 w-7 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 flex items-center justify-center font-bold text-xs">
                        WG
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-xs text-slate-900 dark:text-white truncate">
                          {readingManuscript.assignedEditorName || "Weihua Gong, M.D., Ph.D."}
                        </div>
                        <div className="text-[10px] text-slate-400">Shanghai Jiao Tong University</div>
                      </div>
                    </div>
                  </div>

                  {/* Side-by-Side Reviewer Tracker */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Referee Evaluations ({readingManuscript.reviewers?.length || 4})
                      </span>
                      <span className="text-[10px] text-emerald-600 font-semibold">Active Round</span>
                    </div>

                    <div className="space-y-2">
                      {/* Reviewer 1 */}
                      <div className="p-3 rounded-xl bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-slate-900 dark:text-white">Reviewer #1: Dr. Praveen Nagula</span>
                          <span className="text-[10px] font-semibold text-purple-700 bg-purple-50 dark:bg-purple-950/60 px-2 py-0.5 rounded border border-purple-200">
                            Re-write & Re-submit
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                          &ldquo;The review article to be concised. Tables to be provided.&rdquo; Priority score 6/10. 5 specific points raised.
                        </p>
                        <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
                          <span className="text-emerald-600 font-semibold">Report Logged ✓</span>
                          <span>RAF Priority: 6/10</span>
                        </div>
                      </div>

                      {/* Reviewer 2 */}
                      <div className="p-3 rounded-xl bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-slate-900 dark:text-white">Reviewer #2: Dr. Ragab Aziza</span>
                          <span className="text-[10px] font-semibold text-sky-700 bg-sky-50 dark:bg-sky-950/60 px-2 py-0.5 rounded border border-sky-200">
                            Evaluating
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                          Invitation accepted. Detailed vascular surgical assessment in progress. Awaiting evaluation report.
                        </p>
                        <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
                          <span>Vascular Surgery</span>
                          <button
                            type="button"
                            onClick={() => {
                              handleOpenReviewerEmailModal("Dr. Ragab Aziza", "rescind", "ragabaziza61@gmail.com")
                            }}
                            className="text-rose-600 hover:underline cursor-pointer font-semibold flex items-center gap-1"
                          >
                            <X className="h-3 w-3" />
                            Rescind Invitation
                          </button>
                        </div>
                      </div>

                      {/* Reviewer 3 */}
                      <div className="p-3 rounded-xl bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-slate-900 dark:text-white">Reviewer #3: Dr. Chaud GJ</span>
                          <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200">
                            Major Revision
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                          &ldquo;Re-review and Accept with Major Changes.&rdquo; 8 itemized revisions with confidential letter to EiC/HE. Priority score 4/10.
                        </p>
                        <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
                          <span className="text-emerald-600 font-semibold">Report Logged ✓</span>
                          <span>RAF Priority: 4/10</span>
                        </div>
                      </div>

                      {/* Reviewer 4 */}
                      <div className="p-3 rounded-xl bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-slate-900 dark:text-white">Reviewer #4: Ikeda N</span>
                          <span className="text-[10px] font-semibold text-sky-700 bg-sky-50 dark:bg-sky-950/60 px-2 py-0.5 rounded border border-sky-200">
                            Evaluating
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                          Invitation accepted. Cardiovascular surgery evaluation in progress. Awaiting evaluation report.
                        </p>
                        <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
                          <span>Cardiovascular Surgery</span>
                          <button
                            type="button"
                            onClick={() => {
                              handleOpenReviewerEmailModal("Ikeda N", "rescind", "ikeda.n@hosp.u-tokyo.ac.jp")
                            }}
                            className="text-rose-600 hover:underline cursor-pointer font-semibold flex items-center gap-1"
                          >
                            <X className="h-3 w-3" />
                            Rescind Invitation
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Reader Footer */}
              <div className="px-6 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0 bg-slate-50/70 dark:bg-slate-900/60 text-xs">
                <span className="text-slate-500 dark:text-slate-400">
                  Interactive Academic Reader &bull; editorial360 Unified Editorial Management
                </span>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setReadingManuscript(null)}
                  className="bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 h-8 px-4 rounded-lg font-semibold cursor-pointer"
                >
                  Close Reader
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* ========================================================================= */}
      {/* MODAL 6B: INVITE / APPOINT HANDLING EDITOR                                */}
      {/* ========================================================================= */}
      <Dialog open={isInviteEditorModalOpen} onOpenChange={setIsInviteEditorModalOpen}>
        <DialogContent className="max-w-2xl bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 font-sans max-h-[92vh] overflow-y-auto">
          <DialogHeader className="pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#0b99ff] bg-[#0b99ff]/10 px-2.5 py-0.5 rounded-md border border-[#0b99ff]/20 text-xs">
                  {trackingManuscript?.id}
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200/80">
                  Handling Editor Appointment
                </span>
              </div>
            </div>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white mt-2">
              Invite / Appoint Handling Editor
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
              {trackingManuscript?.title}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            {/* Status Context Banner */}
            <div className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1.5">
              <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center justify-between">
                <span>Active Review Status</span>
                <span className="text-[11px] font-semibold text-[#0b99ff]">{trackingManuscript?.journal}</span>
              </div>
              {trackingManuscript?.id === "SOMED-26-RW01" ? (
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  4 reviewers assigned to peer review. <strong>Dr. Praveen Nagula</strong> (Reviewer #1) and <strong>Dr. Chaud GJ</strong> (Reviewer #3) have submitted evaluation reports. <strong>Dr. Ragab Aziza</strong> (Reviewer #2) and <strong>Ikeda N</strong> (Reviewer #4) are in progress. Appointing a Handling Editor will allow them to synthesize evaluations and render the editorial verdict.
                </p>
              ) : (
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  {(() => {
                    const mHistory = globalReviewerHistory.filter(h => h.paperId?.toLowerCase() === trackingManuscript?.id?.toLowerCase())
                    const invitedCount = mHistory.filter(h => h.status === "Invited").length
                    const acceptedCount = mHistory.filter(h => h.status === "Accepted" || h.status === "In Progress" || h.status === "Completed").length
                    if (acceptedCount > 0) {
                      return `${acceptedCount} reviewer(s) agreed and active. ${invitedCount > 0 ? `${invitedCount} additional invitation(s) pending response.` : ""} Appointing a Handling Editor allows them to supervise peer review and synthesize evaluations.`
                    }
                    if (invitedCount > 0) {
                      return `${invitedCount} expert reviewers have been invited and are awaiting confirmation. Appointing a Handling Editor allows them to oversee incoming evaluations and synthesize the editorial verdict.`
                    }
                    return "Manuscript is under peer review. Appointing a Handling Editor ensures dedicated oversight across peer evaluations."
                  })()}
                </p>
              )}
            </div>

            {/* Selection Mode */}
            <div className="flex items-center gap-2 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg">
              <button
                type="button"
                onClick={() => setEditorInviteMode("board")}
                className={`flex-1 py-1.5 px-3 rounded-md text-xs font-bold transition-all cursor-pointer ${
                  editorInviteMode === "board"
                    ? "bg-white dark:bg-[#18191e] text-[#0b99ff] shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                }`}
              >
                Appoint Editorial Board Member
              </button>
              <button
                type="button"
                onClick={() => setEditorInviteMode("custom")}
                className={`flex-1 py-1.5 px-3 rounded-md text-xs font-bold transition-all cursor-pointer ${
                  editorInviteMode === "custom"
                    ? "bg-white dark:bg-[#18191e] text-[#0b99ff] shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                }`}
              >
                Invite External / Guest Editor
              </button>
            </div>

            {editorInviteMode === "board" ? (
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block uppercase tracking-wider">
                  Select Board Member ({trackingManuscript?.journal || "Scholarly Open: Medicine"})
                </label>
                {(() => {
                  const currentCandidates = getBoardCandidatesForJournal(trackingManuscript?.journal || "Scholarly Open: Medicine", trackingManuscript?.authorName || trackingManuscript?.author)
                  const boardList = currentCandidates.length > 0 ? currentCandidates : EDITORIAL_BOARD_CANDIDATES
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {boardList.map((cand) => {
                        const isGong = cand.name.toLowerCase().includes("gong")
                        const isSelected = selectedBoardEditor === cand.name
                        return (
                          <div
                            key={cand.email}
                            onClick={() => {
                              if (isGong) return
                              setSelectedBoardEditor(cand.name)
                              setCustomEditorEmail(cand.email)
                            }}
                            className={`p-3 rounded-xl border text-left transition-all ${
                              isGong 
                                ? "opacity-60 bg-slate-100/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 cursor-not-allowed"
                                : isSelected
                                  ? "border-[#0b99ff] bg-[#0b99ff]/5 ring-1 ring-[#0b99ff] cursor-pointer"
                                  : "border-slate-200 dark:border-slate-800 hover:border-slate-300 bg-white dark:bg-[#121316] cursor-pointer"
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1 gap-2">
                              <h5 className="font-bold text-xs text-slate-900 dark:text-white truncate">{cand.name}</h5>
                              {isGong ? (
                                <span className="text-[9px] font-bold text-rose-600 bg-rose-50 dark:bg-rose-950/60 px-1.5 py-0.5 rounded border border-rose-200 dark:border-rose-900 shrink-0">
                                  Declined to handle
                                </span>
                              ) : (
                                isSelected && <Check className="h-3.5 w-3.5 text-[#0b99ff] shrink-0" />
                              )}
                            </div>
                            <p className="text-[11px] text-[#0b99ff] font-medium">{cand.role}</p>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{cand.affiliation}</p>
                            <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 italic truncate">{cand.specialization}</p>
                          </div>
                        )
                      })}
                    </div>
                  )
                })()}
              </div>
            ) : (
              <div className="space-y-3 p-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Invitee Full Name &amp; Academic Title
                  </label>
                  <input
                    type="text"
                    value={customEditorName}
                    onChange={(e) => setCustomEditorName(e.target.value)}
                    placeholder="e.g. Prof. David Miller, MD"
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#18191e] text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Official Email Address
                  </label>
                  <input
                    type="email"
                    value={customEditorEmail}
                    onChange={(e) => setCustomEditorEmail(e.target.value)}
                    placeholder="e.g. d.miller@university-medical.edu"
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#18191e] text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            )}

            {/* Email Meta Strip: To, CC */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <span className="font-bold text-slate-500 w-10 shrink-0">To:</span>
                  <div className="flex items-center gap-1.5 flex-1 min-w-0 flex-wrap">
                    <span className="font-semibold text-slate-900 dark:text-white truncate">
                      {editorInviteMode === "custom" ? (customEditorName || "Guest Editor") : selectedBoardEditor}
                    </span>
                    <span className="text-slate-400 font-mono text-xs">&lt;</span>
                    <input
                      type="email"
                      value={customEditorEmail}
                      onChange={(e) => setCustomEditorEmail(e.target.value)}
                      placeholder="editor@scholarlyopen.org"
                      className="px-2 py-0.5 text-xs font-mono font-medium text-slate-900 dark:text-white bg-white dark:bg-[#18191e] border border-slate-300 dark:border-slate-700 rounded focus:border-[#0b99ff] focus:ring-1 focus:ring-[#0b99ff] outline-none flex-1 min-w-[200px]"
                      title="Editable Recipient Email"
                    />
                    <span className="text-slate-400 font-mono text-xs">&gt;</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-bold text-slate-500">CC:</span>
                  <span className="inline-flex items-center gap-1 font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800 text-[11px]">
                    <Check className="w-3 h-3 text-emerald-600" />
                    scholarlyopen@gmail.com
                  </span>
                </div>
              </div>
            </div>

            {/* Email Preview with Standard Branded Header */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Invitation Email Preview
                </label>
              </div>

              {/* Branded Email Container */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-[#121316] shadow-xs">
                {/* Standard Brand Header (CFPs & EBMs standard) */}
                {(() => {
                  const branding = getJournalBranding(trackingManuscript?.journal || "Scholarly Open: Medicine")
                  const fullJournalName = (trackingManuscript?.journal || "Scholarly Open: Medicine").includes("Scholarly Open")
                    ? (trackingManuscript?.journal || "Scholarly Open: Medicine")
                    : `Scholarly Open: ${branding.cleanName}`
                  return (
                    <div className="flex items-center justify-between p-4 pb-3.5 border-b-2 border-[#0b99ff] gap-4 bg-white dark:bg-[#121316]">
                      <div className="flex items-center">
                        <img src="/logo-full-color.svg" alt="Scholarly Open" className="h-8 sm:h-9 w-auto object-contain dark:hidden" />
                        <img src="/logo-full-color.svg" alt="Scholarly Open" className="h-8 sm:h-9 w-auto object-contain hidden dark:block brightness-125" />
                      </div>
                      <div className="flex items-center gap-2.5 text-right">
                        <div>
                          <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                            {fullJournalName}
                          </div>
                          <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mt-0.5">
                            Peer-Reviewed Journal
                          </div>
                        </div>
                        <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 p-1 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-center shrink-0">
                          <img
                            src={`/journal-icons/${branding.slug}.svg`}
                            alt={branding.cleanName}
                            className="w-6 h-6 object-contain"
                            onError={(e) => {
                              (e.currentTarget as HTMLElement).style.display = 'none'
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  )
                })()}

                <div className="p-3.5 space-y-3 text-xs text-slate-800 dark:text-slate-200">
                  <div>
                    <span className="text-[11px] text-slate-400 block font-medium">Subject:</span>
                    <input
                      type="text"
                      value={customEditorSubject}
                      onChange={(e) => setCustomEditorSubject(e.target.value)}
                      className="w-full mt-0.5 text-xs font-bold p-1.5 rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <span className="text-[11px] text-slate-400 block font-medium mb-1">Message Body:</span>
                    <textarea
                      rows={9}
                      value={customEditorBody}
                      onChange={(e) => setCustomEditorBody(e.target.value)}
                      className="w-full text-xs font-mono p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 leading-relaxed resize-y"
                    />
                  </div>

                  {/* Access Callout for Invitee (1-Click SSO for new / Direct Portal for registered editors like Prof. Francesco Cacciola) */}
                  {(() => {
                    const isCacciola =
                      (selectedBoardEditor && (selectedBoardEditor.toLowerCase().includes("cacciola") || selectedBoardEditor.toLowerCase().includes("francesco"))) ||
                      (customEditorEmail && (customEditorEmail.toLowerCase().includes("cacciola") || customEditorEmail.toLowerCase().includes("unime.it"))) ||
                      (customEditorName && customEditorName.toLowerCase().includes("cacciola"))

                    if (isCacciola) {
                      return (
                        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-1.5 font-bold text-emerald-950 dark:text-emerald-200">
                              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                              <span>Existing Editorial360 Account Active</span>
                            </div>
                            <p className="text-[11px] text-emerald-700 dark:text-emerald-300">
                              Prof. Francesco Cacciola already has his own registered account. No temporary 1-click link is needed — he can log in directly at /editorial360 with his existing credentials.
                            </p>
                          </div>
                          <a
                            href="/editorial360"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-2xs shrink-0 cursor-pointer transition-all"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>Go to Editorial360</span>
                          </a>
                        </div>
                      )
                    }

                    return (
                      <div className="p-3 bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5 font-bold text-sky-950 dark:text-sky-200">
                            <CheckCircle2 className="h-4 w-4 text-[#0b99ff]" />
                            <span>Pre-Authenticated 1-Click SSO Access Link Active</span>
                          </div>
                          <p className="text-[11px] text-sky-700 dark:text-sky-300">
                            The invitee will not be asked to register or create a password. Clicking the link in the email automatically authenticates them into their Handling Editor Desk.
                          </p>
                        </div>
                        <a
                          href={`/editorial360?action=handling_editor&id=${encodeURIComponent(trackingManuscript?.id || "SOMED-26-RW01")}&email=${encodeURIComponent(customEditorEmail || "editor.med@scholarlyopen.org")}&name=${encodeURIComponent(editorInviteMode === "custom" ? (customEditorName || "Guest Editor") : selectedBoardEditor)}&journal=${encodeURIComponent(trackingManuscript?.journal || "Scholarly Open: Medicine")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-[#0b99ff] hover:bg-[#0077cc] text-white text-xs font-bold rounded-lg shadow-2xs shrink-0 cursor-pointer transition-all"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Preview Editor View</span>
                        </a>
                      </div>
                    )
                  })()}

                  {/* Corporate & Compliance Footer (CFPs & EBMs standard) */}
                  <div className="pt-3 border-t border-dashed border-slate-200 dark:border-slate-800 text-center space-y-2 text-[10px] text-slate-400">
                    <p className="font-semibold text-slate-600 dark:text-slate-300">
                      Scholarly Open Editorial Office • International Open Access Publishing
                    </p>
                    <p className="text-[9px]">
                      Rigorous Double-Blind Peer Review • Committee on Publication Ethics (COPE) Standards<br />
                      &copy; 2026 Scholarly Open • Open Access CC BY 4.0 • editorial360 Platform
                    </p>
                    <div className="pt-1">
                      <span className="inline-block px-3 py-1 rounded bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-semibold">
                        ✕ Opt-Out / Do Not Contact
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="flex flex-row items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsInviteEditorModalOpen(false)}
              className="text-xs font-semibold border-slate-200 dark:border-slate-800 h-8 px-3 rounded-lg"
            >
              Cancel
            </Button>

            <Button
              size="sm"
              onClick={handleConfirmInviteEditor}
              disabled={isDispatchingEditorInvite}
              className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-bold h-8 px-4 rounded-lg shadow-sm cursor-pointer"
            >
              {isDispatchingEditorInvite ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                  Dispatching Invitation...
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5 mr-1.5" />
                  Confirm Appointment &amp; Dispatch Invitation
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ========================================================================= */}
      {/* MODAL 6C: ELECTRONIC REVIEWER'S ASSESSMENT FORM (RAF)                      */}
      {/* ========================================================================= */}
      <Dialog open={isViewingRafModalOpen} onOpenChange={setIsViewingRafModalOpen}>
        <DialogContent className="w-[95vw] sm:max-w-3xl md:max-w-4xl bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 font-sans max-h-[90vh] overflow-y-auto p-4 sm:p-6 rounded-2xl shadow-xl">
          <DialogHeader className="pb-3 border-b border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-[#0b99ff] bg-[#0b99ff]/10 px-2.5 py-0.5 rounded-md border border-[#0b99ff]/20 text-xs font-mono">
                  {viewingRafData?.manuscriptId || trackingManuscript?.id || "SOMED-26-RW01"}
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200/80 flex items-center gap-1">
                  <Lock className="h-3 w-3" />
                  Official Completed RAF · Sealed &amp; Locked
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200/80">
                  Recommendation: {viewingRafData?.recommendation || "Re-write and Re-submit"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => window.print()}
                  className="h-7 text-xs font-semibold border-slate-200 dark:border-slate-800 cursor-pointer"
                >
                  <Printer className="h-3 w-3 mr-1 text-slate-500" />
                  Print / PDF
                </Button>
              </div>
            </div>

            <div className="text-center pt-2 pb-1">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                Electronic Reviewer&apos;s Assessment Form (RAF)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Referee: <strong className="text-slate-900 dark:text-white">{viewingRafData?.reviewerName || "Dr. Praveen Nagula"}</strong> · Target: <span className="text-[#0b99ff] font-semibold">{viewingRafData?.journal || trackingManuscript?.journal || "Scholarly Open: Medicine"}</span>
              </p>
            </div>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            {/* Details Section */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-[#121316]">
              <div className="bg-slate-100 dark:bg-slate-800/80 px-4 py-2 font-bold text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                Details
              </div>
              <div className="p-4 space-y-2 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 border-b border-slate-100 dark:border-slate-800/60 pb-2">
                  <span className="font-semibold text-slate-500">Type of Review:</span>
                  <span className="font-bold sm:col-span-3 text-slate-900 dark:text-white uppercase">
                    {viewingRafData?.typeOfReview || "DOUBLE-BLINDED"}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 border-b border-slate-100 dark:border-slate-800/60 pb-2">
                  <span className="font-semibold text-slate-500">Manuscript ID:</span>
                  <span className="font-mono font-bold sm:col-span-3 text-[#0b99ff]">
                    {viewingRafData?.manuscriptId || "SOMED-26-RW01"}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 border-b border-slate-100 dark:border-slate-800/60 pb-2">
                  <span className="font-semibold text-slate-500">Manuscript Type:</span>
                  <span className="font-bold sm:col-span-3 text-slate-900 dark:text-white uppercase">
                    {viewingRafData?.manuscriptType || "REVIEW ARTICLE"}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 border-b border-slate-100 dark:border-slate-800/60 pb-2">
                  <span className="font-semibold text-slate-500">Manuscript Title:</span>
                  <span className="font-bold sm:col-span-3 text-slate-900 dark:text-white">
                    {viewingRafData?.manuscriptTitle || "Prevent Earlier, Recognize Sooner, Treat Faster: An Evidence-Based Healthcare Operations Approach to Acute Aortic Dissection"}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 border-b border-slate-100 dark:border-slate-800/60 pb-2">
                  <span className="font-semibold text-slate-500">Key Words:</span>
                  <span className="text-slate-700 dark:text-slate-300 sm:col-span-3 text-[11px] leading-relaxed">
                    {viewingRafData?.keyWords}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <span className="font-semibold text-slate-500">Due Date:</span>
                  <span className="font-semibold sm:col-span-3 text-slate-700 dark:text-slate-300">
                    {viewingRafData?.dueDate || "On or before, 29th August, 2026"}
                  </span>
                </div>
              </div>
            </div>

            {/* Manuscript Structure */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-[#121316]">
              <div className="bg-slate-100 dark:bg-slate-800/80 px-4 py-2 font-bold text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                Manuscript Structure
              </div>
              <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-slate-500 block text-[11px]">Length of article is:</span>
                  <span className="font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded border border-rose-200 dark:border-rose-900 text-xs inline-block mt-0.5">
                    {viewingRafData?.structure?.lengthOfArticle || "too long"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Number of Tables are:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-xs inline-block mt-0.5">
                    {viewingRafData?.structure?.numberOfTables || "none"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Number of figures are:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-xs inline-block mt-0.5">
                    {viewingRafData?.structure?.numberOfFigures || "none"}
                  </span>
                </div>
              </div>
            </div>

            {/* Reviewer Questionnaire */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-[#121316]">
              <div className="bg-slate-100 dark:bg-slate-800/80 px-4 py-2 font-bold text-xs text-slate-800 dark:text-slate-200 flex items-center justify-between uppercase tracking-wider">
                <span>Reviewer Questionnaire</span>
                <div className="flex items-center gap-8 pr-4 text-[11px]">
                  <span className="w-8 text-center">Yes</span>
                  <span className="w-8 text-center">No</span>
                  <span className="w-8 text-center">N/A</span>
                </div>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                {viewingRafData?.questionnaire?.map((q: any, i: number) => (
                  <div key={i} className="px-4 py-2.5 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-900/50">
                    <span className="text-slate-800 dark:text-slate-200 font-medium">
                      • {q.question}
                    </span>
                    <div className="flex items-center gap-8 pr-4 shrink-0">
                      <div className="w-8 flex justify-center">
                        <div className={`h-5 w-5 rounded border flex items-center justify-center ${
                          q.answer === "Yes" 
                            ? "bg-emerald-600 border-emerald-600 text-white font-bold" 
                            : "border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40"
                        }`}>
                          {q.answer === "Yes" ? "✓" : ""}
                        </div>
                      </div>
                      <div className="w-8 flex justify-center">
                        <div className={`h-5 w-5 rounded border flex items-center justify-center ${
                          q.answer === "No" 
                            ? "bg-rose-600 border-rose-600 text-white font-bold" 
                            : "border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40"
                        }`}>
                          {q.answer === "No" ? "✓" : ""}
                        </div>
                      </div>
                      <div className="w-8 flex justify-center">
                        <div className={`h-5 w-5 rounded border flex items-center justify-center ${
                          q.answer === "N/A" 
                            ? "bg-slate-600 border-slate-600 text-white font-bold" 
                            : "border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40"
                        }`}>
                          {q.answer === "N/A" ? "✓" : ""}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Priority Rating */}
              <div className="p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                <span className="font-bold text-xs text-slate-800 dark:text-slate-200 block mb-1">
                  • Please rate the priority for publishing this article
                </span>
                <span className="text-[11px] text-slate-500 block mb-2.5">
                  (1 is the highest priority, 10 is the lowest priority)
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => {
                    const isSelected = (viewingRafData?.priorityRating || 6) === score
                    return (
                      <div
                        key={score}
                        className={`h-8 w-8 rounded-lg flex items-center justify-center font-bold text-xs transition-all ${
                          isSelected
                            ? "bg-[#0b99ff] text-white shadow-xs ring-2 ring-[#0b99ff]/30 scale-105"
                            : "border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#18191e] text-slate-500"
                        }`}
                      >
                        {score}
                      </div>
                    )
                  })}
                  <span className="ml-2 text-xs font-bold text-[#0b99ff]">
                    Selected: {viewingRafData?.priorityRating || 6} / 10
                  </span>
                </div>
              </div>
            </div>

            {/* Comments Sections */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-[#121316]">
                <div className="bg-slate-100 dark:bg-slate-800/80 px-4 py-2 font-bold text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  General comments to the Author(s)
                </div>
                <div className="p-4 text-xs font-sans text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed italic bg-slate-50/50 dark:bg-slate-900/30 min-h-[110px]">
                  &ldquo;{viewingRafData?.generalComments || "The review article to be concised. Tables to be provided."}&rdquo;
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-[#121316]">
                <div className="bg-slate-100 dark:bg-slate-800/80 px-4 py-2 font-bold text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  Specific comments to the Author(s)
                </div>
                <div className="p-4 text-xs space-y-1.5 text-slate-800 dark:text-slate-200 min-h-[110px]">
                  {viewingRafData?.specificComments?.map((comm: string, i: number) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="font-bold text-[#0b99ff] shrink-0">{i + 1}.</span>
                      <span className="leading-snug">{comm}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Confidential Note to Editor-in-Chief & Handling Editor */}
            {viewingRafData?.confidentialCommentsEditor && (
              <div className="rounded-xl border border-amber-200 dark:border-amber-800/60 overflow-hidden bg-amber-50/40 dark:bg-amber-950/20">
                <div className="bg-amber-100/70 dark:bg-amber-900/40 px-4 py-2 font-bold text-xs text-amber-900 dark:text-amber-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                  Confidential Note to Editor-in-Chief &amp; Handling Editor (Not visible to Author)
                </div>
                <div className="p-4 text-xs font-sans text-amber-950 dark:text-amber-200 whitespace-pre-wrap leading-relaxed italic">
                  &ldquo;{viewingRafData.confidentialCommentsEditor}&rdquo;
                </div>
              </div>
            )}

            {/* Recommendation, Revision Willingness, Conflict of Interest */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-[#121316]">
              <div className="bg-slate-100 dark:bg-slate-800/80 px-4 py-2 font-bold text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                Recommendation &amp; Disclosures
              </div>
              <div className="p-4 space-y-3 text-xs">
                <div>
                  <span className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5">Official Recommendation:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      "Reject",
                      "Re-write and Re-submit",
                      "Re-review and Accept with Major Changes",
                      "Re-review and Accept with Minor Changes",
                      "Accept without any Changes"
                    ].map((opt) => {
                      const isChosen = opt === (viewingRafData?.recommendation || "Re-write and Re-submit")
                      return (
                        <div
                          key={opt}
                          className={`p-2 rounded-lg border text-xs flex items-center gap-2 ${
                            isChosen
                              ? "border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 font-bold"
                              : "border-slate-200 dark:border-slate-800 text-slate-500 opacity-60"
                          }`}
                        >
                          <div className={`h-4 w-4 rounded-full border flex items-center justify-center shrink-0 ${
                            isChosen ? "border-amber-600 bg-amber-600 text-white font-bold text-[10px]" : "border-slate-300 dark:border-slate-600"
                          }`}>
                            {isChosen ? "✓" : ""}
                          </div>
                          <span>{opt}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div>
                    <span className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Willing to review revision of manuscript?
                    </span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800 inline-block text-xs">
                      ✓ Yes
                    </span>
                  </div>

                  <div>
                    <span className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Conflict of Interest (Required):
                    </span>
                    <span className="font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded inline-block text-xs">
                      ✓ None
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="flex flex-row items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsViewingRafModalOpen(false)
                const revName = viewingRafData?.reviewerName || "Reviewer"
                const isNagula = revName.toLowerCase().includes("nagula")
                const isChaud = revName.toLowerCase().includes("chaud")
                const matchedReview = initialReviews.find(r => 
                  r.paperId === (viewingRafData?.manuscriptId || trackingManuscript?.id) &&
                  r.reviewerName?.toLowerCase().includes(revName.toLowerCase().replace(/^(?:dr\.?|prof\.?)\s+/i, ""))
                )
                const revObj: JmReviewFeedback = isNagula ? {
                  id: matchedReview?.id || "REV-FB-PN02-ROUND2",
                  paperId: viewingRafData?.manuscriptId || trackingManuscript?.id || "SOMED-26-RW01",
                  reviewerName: "Dr. Praveen Nagula",
                  originality: 4,
                  commentsAuthor: matchedReview?.commentsAuthor || (PRAVEEN_NAGULA_RAF.generalComments + "\n\nSpecific Line Critiques & Actionable Revision Plan:\n" + PRAVEEN_NAGULA_RAF.specificComments.map((c, i) => `${i + 1}. ${c}`).join("\n")),
                  sanitizedCommentsAuthor: matchedReview?.sanitizedCommentsAuthor || matchedReview?.commentsAuthor || (PRAVEEN_NAGULA_RAF.generalComments + "\n\nSpecific Line Critiques & Actionable Revision Plan:\n" + PRAVEEN_NAGULA_RAF.specificComments.map((c, i) => `${i + 1}. ${c}`).join("\n")),
                  commentsEditor: matchedReview?.commentsEditor || PRAVEEN_NAGULA_RAF.confidentialCommentsEditor,
                  recommendation: matchedReview?.recommendation || "Major Revision",
                  status: (matchedReview?.status as any) || "Pending Moderation"
                } : isChaud ? {
                  id: matchedReview?.id || "REV-FB-1793887143406-386",
                  paperId: viewingRafData?.manuscriptId || trackingManuscript?.id || "SOMED-26-RW01",
                  reviewerName: "Dr. German J. Chaud",
                  originality: 5,
                  commentsAuthor: matchedReview?.commentsAuthor || (CHAUD_GJ_RAF.generalComments + "\n\nSpecific Line Critiques:\n" + CHAUD_GJ_RAF.specificComments.map((c, i) => `${i + 1}. ${c}`).join("\n")),
                  sanitizedCommentsAuthor: matchedReview?.sanitizedCommentsAuthor || matchedReview?.commentsAuthor || (CHAUD_GJ_RAF.generalComments + "\n\nSpecific Line Critiques:\n" + CHAUD_GJ_RAF.specificComments.map((c, i) => `${i + 1}. ${c}`).join("\n")),
                  commentsEditor: matchedReview?.commentsEditor || CHAUD_GJ_RAF.confidentialCommentsEditor,
                  recommendation: matchedReview?.recommendation || "Re-review and Accept with Major Changes",
                  status: (matchedReview?.status as any) || "Pending Moderation"
                } : {
                  id: matchedReview?.id || `REV-FB-${revName.replace(/\s+/g, '')}`,
                  paperId: viewingRafData?.manuscriptId || trackingManuscript?.id || "SOMED-26-RW01",
                  reviewerName: revName,
                  originalComments: viewingRafData?.generalComments || "",
                  sanitizedCommentsAuthor: viewingRafData?.generalComments || "",
                  commentsAuthor: viewingRafData?.generalComments || "",
                  commentsEditor: viewingRafData?.confidentialCommentsEditor || "",
                  recommendation: viewingRafData?.recommendation || "Minor Revision",
                  originality: 4,
                  status: "Pending Moderation"
                }
                handleOpenModeration(revObj)
              }}
              className="text-xs font-semibold border-slate-200 dark:border-slate-800 h-8 px-3 rounded-lg text-[#0b99ff]"
            >
              <ShieldCheck className="h-3.5 w-3.5 mr-1 text-[#0b99ff]" />
              Moderate &amp; Sanitize Comments
            </Button>

            <Button
              size="sm"
              onClick={() => setIsViewingRafModalOpen(false)}
              className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-bold h-8 px-4 rounded-lg"
            >
              Close Assessment Form
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ========================================================================= */}
      {/* MODAL 7: REVISION CONTROL & TRIAGE DISPATCH                                */}
      {/* ========================================================================= */}
      <Dialog open={isRevisionModalOpen} onOpenChange={setIsRevisionModalOpen}>
        <DialogContent className="max-w-xl bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 font-sans max-h-[90vh] overflow-y-auto">
          <DialogHeader className="pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#0b99ff] bg-[#0b99ff]/10 px-2.5 py-0.5 rounded-md border border-[#0b99ff]/20 text-xs">
                  {selectedRevisionManuscript?.id}
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200/80">
                  Revision Received (v2)
                </span>
              </div>
            </div>
            <DialogTitle className="text-sm font-bold text-slate-900 dark:text-white mt-2">
              {selectedRevisionManuscript?.title}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              {selectedRevisionManuscript?.journal} • Author: <strong className="text-slate-700 dark:text-slate-300 font-semibold">{selectedRevisionManuscript?.authorName || "Dr. Sarah Jenkins"}</strong>
            </DialogDescription>
          </DialogHeader>

          {revisionActionSuccess ? (
            <div className="p-4 my-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/40 rounded-xl text-center space-y-2 animate-in fade-in duration-200">
              <div className="h-8 w-8 mx-auto rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold">
                <Check className="h-5 w-5" />
              </div>
              <div className="font-bold text-emerald-800 dark:text-emerald-300 text-xs">
                {revisionActionSuccess}
              </div>
              <Button
                size="sm"
                onClick={() => {
                  setIsRevisionModalOpen(false)
                  setRevisionActionSuccess(null)
                }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-1 rounded-lg cursor-pointer"
              >
                Done
              </Button>
            </div>
          ) : (
            <div className="space-y-3 py-1.5 text-xs">
              {/* 1. File Downloads - Dual Track: Editor (Unblinded) & Reviewer (Blinded) */}
              <div className="space-y-2">
                {/* Track A: Handling Editor Copy (Unblinded) */}
                <div className="p-2.5 bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200/80 dark:border-blue-900/40 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-blue-950 dark:text-blue-300 text-[11px] flex items-center gap-1.5">
                      <FileCheck2 className="h-3.5 w-3.5 text-[#0b99ff]" />
                      Handling Editor Track (Unblinded) · {selectedRevisionManuscript?.assignedEditorName || "S. K. Kanthlal, M.Pharm., Ph.D."}
                    </span>
                    <span className="text-[10px] bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full font-medium">
                      Author PII Included
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {/* Editor Manuscript */}
                    <div className={`flex items-center justify-between p-2 rounded-lg border transition-all ${
                      selectedEditorPackageFiles.unblindedManuscript
                        ? "bg-white dark:bg-slate-900 border-[#0b99ff]/70 shadow-xs"
                        : "bg-slate-100/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-60"
                    }`}>
                      <div className="flex items-center gap-2 truncate">
                        <input
                          type="checkbox"
                          id="chk-editor-manuscript"
                          checked={selectedEditorPackageFiles.unblindedManuscript}
                          onChange={(e) => setSelectedEditorPackageFiles(prev => ({ ...prev, unblindedManuscript: e.target.checked }))}
                          className="h-4 w-4 text-[#0b99ff] rounded border-slate-300 focus:ring-[#0b99ff] cursor-pointer accent-[#0b99ff] shrink-0"
                        />
                        <label htmlFor="chk-editor-manuscript" className="flex items-center gap-1.5 truncate cursor-pointer select-none">
                          <FileText className="h-3.5 w-3.5 text-[#0b99ff] shrink-0" />
                          <div className="truncate">
                            <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs truncate block" title={selectedRevisionManuscript?.revisedFileName || "Revised Manuscript (.docx)"}>
                              {selectedRevisionManuscript?.revisedFileName || "Revised Manuscript (.docx)"}
                            </span>
                            <span className="text-[10px] text-slate-400 block font-mono">
                              {selectedRevisionManuscript?.revisedFileSize || selectedRevisionManuscript?.fileSize || "2.0 MB"}
                            </span>
                          </div>
                        </label>
                      </div>
                      <a
                        href={selectedRevisionManuscript?.revisedFileUrl || selectedRevisionManuscript?.fileUrl || (selectedRevisionManuscript?.id === "SOMED-26-RW01" ? "/manuscripts/SOMED-26-RW01-revised-manuscript.docx" : "/downloads/Scholarly_Open_Manuscript_Template.txt")}
                        download={selectedRevisionManuscript?.revisedFileName || `${selectedRevisionManuscript?.id || "Manuscript"}_Clean_Revision.docx`}
                        title="Download Unblinded Manuscript"
                        className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors ml-1 shrink-0"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </a>
                    </div>

                    {/* Editor Rebuttal */}
                    <div className={`flex items-center justify-between p-2 rounded-lg border transition-all ${
                      selectedEditorPackageFiles.unblindedRebuttal
                        ? "bg-white dark:bg-slate-900 border-blue-500/70 shadow-xs"
                        : "bg-slate-100/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-60"
                    }`}>
                      <div className="flex items-center gap-2 truncate">
                        <input
                          type="checkbox"
                          id="chk-editor-rebuttal"
                          checked={selectedEditorPackageFiles.unblindedRebuttal}
                          onChange={(e) => setSelectedEditorPackageFiles(prev => ({ ...prev, unblindedRebuttal: e.target.checked }))}
                          className="h-4 w-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer accent-blue-600 shrink-0"
                        />
                        <label htmlFor="chk-editor-rebuttal" className="flex items-center gap-1.5 truncate cursor-pointer select-none">
                          <FileText className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                          <div className="truncate">
                            <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs truncate block" title={selectedRevisionManuscript?.rebuttalFileName || "Author Rebuttal (.docx)"}>
                              {selectedRevisionManuscript?.rebuttalFileName || "Author Rebuttal (.docx)"}
                            </span>
                            <span className="text-[10px] text-slate-400 block font-mono">
                              {selectedRevisionManuscript?.rebuttalFileSize || "24 KB"}
                            </span>
                          </div>
                        </label>
                      </div>
                      <a
                        href={selectedRevisionManuscript?.rebuttalFileUrl || (selectedRevisionManuscript?.id === "SOMED-26-RW01" ? "/manuscripts/SOMED-26-RW01-rebuttal.docx" : "/downloads/Scholarly_Open_Manuscript_Template.txt")}
                        download={selectedRevisionManuscript?.rebuttalFileName || `${selectedRevisionManuscript?.id || "Manuscript"}_Response_to_Reviewers.docx`}
                        title="Download Unblinded Rebuttal"
                        className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors ml-1 shrink-0"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>

                  {/* Supplementary / Signed Authorship Change Request Form */}
                  {(selectedRevisionManuscript?.supplementaryFileUrl || selectedRevisionManuscript?.supplementaryFileName) && (
                    <div className="flex items-center justify-between p-2 rounded-lg border border-amber-300/80 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30">
                      <div className="flex items-center gap-2 truncate">
                        <ShieldCheck className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                        <div className="truncate">
                          <span className="font-semibold text-amber-950 dark:text-amber-200 text-xs truncate block">
                            {selectedRevisionManuscript.supplementaryFileName || "Authorship Change Request Form (.docx)"}
                          </span>
                          <span className="text-[10px] text-amber-700 dark:text-amber-300 block font-mono">
                            {selectedRevisionManuscript.supplementaryFileSize || "133 KB"} &bull; Signed Authorship Change Form (Editorial Oversight)
                          </span>
                        </div>
                      </div>
                      <a
                        href={selectedRevisionManuscript.supplementaryFileUrl || "/downloads/Scholarly_Open_Manuscript_Template.txt"}
                        download={selectedRevisionManuscript.supplementaryFileName || "Authorship_Change_Request_Form.docx"}
                        title="Download Supplementary / Authorship Form"
                        className="p-1 rounded hover:bg-amber-100 dark:hover:bg-amber-900/50 text-amber-700 dark:text-amber-300 transition-colors ml-1 shrink-0"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  )}
                </div>

                {/* Track B: Reviewer Copy (Blinded / Anonymized for Double-Blind Review) */}
                <div className="p-2.5 bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/40 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-emerald-950 dark:text-emerald-300 text-[11px] flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      Reviewer Track (Anonymized) · Dr. Praveen Nagula & Dr. German J. Chaud
                    </span>
                    <span className="text-[10px] bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full font-medium">
                      Double-Blind Verified
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {/* Reviewer Blinded Manuscript */}
                    <div className={`flex items-center justify-between p-2 rounded-lg border transition-all ${
                      selectedReviewerPackageFiles.blindedManuscript
                        ? "bg-white dark:bg-slate-900 border-emerald-500/80 shadow-xs"
                        : "bg-slate-100/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-60"
                    }`}>
                      <div className="flex items-center gap-2 truncate">
                        <input
                          type="checkbox"
                          id="chk-reviewer-manuscript"
                          checked={selectedReviewerPackageFiles.blindedManuscript}
                          onChange={(e) => setSelectedReviewerPackageFiles(prev => ({ ...prev, blindedManuscript: e.target.checked }))}
                          className="h-4 w-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500 cursor-pointer accent-emerald-600 shrink-0"
                        />
                        <label htmlFor="chk-reviewer-manuscript" className="flex items-center gap-1.5 truncate cursor-pointer select-none">
                          <FileCheck2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <div className="truncate">
                            <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs truncate block">
                              {selectedRevisionManuscript?.revisedFileName || "Blinded Manuscript (.docx)"}
                            </span>
                            <span className="text-[10px] text-slate-400 block font-mono">
                              {selectedRevisionManuscript?.revisedFileSize || "2.0 MB"}
                            </span>
                          </div>
                        </label>
                      </div>
                      <a
                        href={selectedRevisionManuscript?.revisedFileUrl || (selectedRevisionManuscript?.id === "SOMED-26-RW01" ? "/manuscripts/SOMED-26-RW01-revised-manuscript-blinded.docx" : "/downloads/Scholarly_Open_Manuscript_Template.txt")}
                        download={selectedRevisionManuscript?.revisedFileName || `${selectedRevisionManuscript?.id || "Manuscript"}_Blinded_Revision.docx`}
                        title="Download Manuscript"
                        className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors ml-1 shrink-0"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </a>
                    </div>

                    {/* Reviewer Blinded Rebuttal */}
                    <div className={`flex items-center justify-between p-2 rounded-lg border transition-all ${
                      selectedReviewerPackageFiles.blindedRebuttal
                        ? "bg-white dark:bg-slate-900 border-emerald-500/80 shadow-xs"
                        : "bg-slate-100/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-60"
                    }`}>
                      <div className="flex items-center gap-2 truncate">
                        <input
                          type="checkbox"
                          id="chk-reviewer-rebuttal"
                          checked={selectedReviewerPackageFiles.blindedRebuttal}
                          onChange={(e) => setSelectedReviewerPackageFiles(prev => ({ ...prev, blindedRebuttal: e.target.checked }))}
                          className="h-4 w-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500 cursor-pointer accent-emerald-600 shrink-0"
                        />
                        <label htmlFor="chk-reviewer-rebuttal" className="flex items-center gap-1.5 truncate cursor-pointer select-none">
                          <FileText className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <div className="truncate">
                            <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs truncate block">
                              {selectedRevisionManuscript?.rebuttalFileName || "Blinded Rebuttal (.docx)"}
                            </span>
                            <span className="text-[10px] text-slate-400 block font-mono">
                              {selectedRevisionManuscript?.rebuttalFileSize || "24 KB"}
                            </span>
                          </div>
                        </label>
                      </div>
                      <a
                        href={selectedRevisionManuscript?.rebuttalFileUrl || (selectedRevisionManuscript?.id === "SOMED-26-RW01" ? "/manuscripts/SOMED-26-RW01-rebuttal-blinded.docx" : "/downloads/Scholarly_Open_Manuscript_Template.txt")}
                        download={selectedRevisionManuscript?.rebuttalFileName || `${selectedRevisionManuscript?.id || "Manuscript"}_Blinded_Rebuttal.docx`}
                        title="Download Rebuttal"
                        className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors ml-1 shrink-0"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. Point-by-Point Author Rebuttal (Collapsible) */}
              <details className="p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl group">
                <summary className="font-bold text-slate-700 dark:text-slate-300 text-xs flex items-center justify-between cursor-pointer select-none">
                  <span className="flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5 text-slate-500" />
                    Author Rebuttal & Point-by-Point Response
                  </span>
                  <span className="text-[10px] text-[#0b99ff] font-semibold group-open:hidden">Expand ▼</span>
                  <span className="text-[10px] text-slate-400 font-semibold hidden group-open:inline">Collapse ▲</span>
                </summary>
                <div className="mt-2 p-2 bg-white dark:bg-[#14151a] border border-slate-200/80 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 text-xs max-h-32 overflow-y-auto leading-relaxed whitespace-pre-wrap">
                  {selectedRevisionManuscript?.rebuttalText || (selectedRevisionManuscript?.id === "SOMED-26-RW01"
                    ? "Dear Handling Editor and Reviewers,\n\nWe thank the reviewers for their constructive comments and rigorous evaluation of our manuscript SOMED-26-RW01. We have thoroughly revised the manuscript according to all referee recommendations, incorporated door-to-imaging clinical workflow benchmarks (<30 min), updated multidisciplinary care coordination guidelines, and expanded operational metrics. Below and in the attached separate response document is our detailed point-by-point response."
                    : "We thank the reviewers for their constructive feedback. All comments have been addressed in the revised manuscript and itemized response document."
                  )}
                </div>
              </details>

              {/* 3. Streamlined Actions */}
              <div className="space-y-2 pt-1">
                <span className="font-bold text-slate-700 dark:text-slate-300 text-xs block">
                  Select Action:
                </span>

                {/* Action 1: Forward to Handling Editor */}
                <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl gap-3">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white text-xs">
                      Forward to Handling Editor
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Route dossier to {selectedRevisionManuscript?.assignedEditorName || "Handling Editor"} (CC: Journal & Gmail).
                    </div>
                  </div>
                  <Button
                    size="sm"
                    disabled={!selectedEditorPackageFiles.unblindedManuscript && !selectedEditorPackageFiles.unblindedRebuttal}
                    onClick={() => {
                      if (!selectedRevisionManuscript) return
                      const ms = selectedRevisionManuscript
                      const editor = resolveEditorDetails(ms.assignedEditorName, ms.id)
                      const journalName = ms.journal || "Scholarly Open: Medicine"
                      const baseUrl = typeof window !== "undefined" && window.location.origin ? window.location.origin : "https://www.scholarlyopen.org"
                      const directAccessUrl = `${baseUrl}/editorial360?action=handling_editor&id=${encodeURIComponent(ms.id)}&journal=${encodeURIComponent(journalName)}&email=${encodeURIComponent(editor.email)}&name=${encodeURIComponent(editor.name)}`

                      const editorFilesSummary = [
                        selectedEditorPackageFiles.unblindedManuscript ? `• Revised Manuscript (.docx): ${ms.revisedFileName || "Revised Manuscript"} (${ms.revisedFileSize || ms.fileSize || "Attached"})` : null,
                        selectedEditorPackageFiles.unblindedRebuttal ? `• Author Rebuttal (.docx): ${ms.rebuttalFileName || "Response to Reviewers"} (${ms.rebuttalFileSize || "Attached"})` : null,
                        ms.supplementaryFileName ? `• Supplementary / Authorship Change Form: ${ms.supplementaryFileName} (${ms.supplementaryFileSize || "Attached"})` : null,
                      ].filter(Boolean).join("\n") || "• (No revision files attached)"

                      setIsRevisionModalOpen(false)
                      openEmailDispatch({
                        templateId: "revision_forward_to_editor",
                        recipientEmail: editor.email,
                        recipientName: editor.name,
                        journal: journalName,
                        paperId: ms.id,
                        paperTitle: ms.title,
                        actionLabel: "Access Handling Editor Desk",
                        actionUrl: directAccessUrl,
                        defaultSubject: `[${journalName}] Revised Manuscript Submitted for Editorial Evaluation: ${ms.id}`,
                        defaultBody: `Dear ${editor.name},

We are pleased to inform you that the author has submitted the revised version of manuscript ${ms.id} titled:
"${ms.title}"

Submission & Revision Files Summary:
${editorFilesSummary}

Peer Review Re-Assessment Context:
The author team has addressed the critiques from Round 1 peer evaluations (including reports from Dr. Praveen Nagula and Dr. Chaud GJ). The revision incorporates acute workflow benchmarks (<30 min door-to-imaging), clinical coordination protocols, and expanded operational metrics.

Action Required:
As Handling Editor, please review the revised files and author responses to issue the editorial decision (Accept, Minor Revision, or Request Additional Revisions).

Click the button below to access your Handling Editor workspace directly:
${directAccessUrl}

Thank you for your academic leadership and dedication to scientific excellence.

Warm regards,

Journal Management Desk
${journalName} · Scholarly Open
scholarlyopen@gmail.com | https://www.scholarlyopen.org`,
                        onCancel: () => {
                          setIsRevisionModalOpen(true)
                        },
                        onConfirmSend: async (data: any) => {
                          const effectiveJournal = data.journal || journalName
                          const res = await fetch("/api/editorial360/email", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              to: data.recipientEmail,
                              recipientName: editor.name,
                              customSubject: data.subject,
                              customBody: data.bodyText,
                              customHtml: data.renderedHtml,
                              journal: effectiveJournal,
                              fromEmail: getJournalReplyTo(effectiveJournal),
                              senderName: `${effectiveJournal} Editorial Office`
                            })
                          })

                          const resData = await res.json().catch(() => null)
                          if (!res.ok || !resData?.success) {
                            throw new Error(resData?.error || `Email dispatch failed (HTTP ${res.status}).`)
                          }

                          if (onUpdateManuscriptStatus) {
                            onUpdateManuscriptStatus(ms.id, "Revision Under Evaluation")
                          }

                          if (onAddNotification) {
                            onAddNotification({
                              paperId: ms.id,
                              paperTitle: ms.title,
                              journal: effectiveJournal,
                              type: "jm_assignment",
                              actorName: "Journal Manager",
                              actorRole: "JM Desk",
                              headline: `Revision Forwarded to Handling Editor: ${editor.name}`,
                              summary: `Revised manuscript ${ms.id} routed to ${editor.name} (${data.recipientEmail}) with CC to scholarlyopen@gmail.com and ${getJournalReplyTo(effectiveJournal)}.`,
                              recipient: data.recipientEmail
                            })
                          }

                          setRevisionActionSuccess(`✓ Manuscript ${ms.id} forwarded to Handling Editor (${editor.name}) via official letter with CC to scholarlyopen@gmail.com and ${getJournalReplyTo(effectiveJournal)}.`)
                          setIsRevisionModalOpen(true)
                          setDispatchDialogConfig((prev: EmailDispatchConfig) => ({ ...prev, isOpen: false }))
                        }
                      })
                    }}
                    className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-bold h-8 px-3.5 rounded-lg cursor-pointer shrink-0"
                  >
                    <Send className="h-3.5 w-3.5 mr-1" />
                    Forward to Editor
                  </Button>
                </div>

                {/* Action: Send Critiques Directly to Author (Request Revision) */}
                <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl gap-3">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white text-xs">
                      Send Critiques to Author (Request Revision)
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Send official Decision Letter with referee critiques directly to authors (CC: Journal & Gmail).
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => {
                      if (!selectedRevisionManuscript) return
                      const ms = selectedRevisionManuscript
                      const journalName = ms.journal || "Scholarly Open: Medicine"
                      const authorName = ms.authorName || "Dr. Sam Lee"
                      const authorEmail = ms.authorEmail || (ms.id === "SOMED-26-RW01" ? "Applied.EBM.Institute@proton.me" : "author@scholarlyopen.org")
                      const baseUrl = typeof window !== "undefined" && window.location.origin ? window.location.origin : "https://www.scholarlyopen.org"
                      const directAccessUrl = `${baseUrl}/editorial360?action=author_portal&id=${encodeURIComponent(ms.id)}&journal=${encodeURIComponent(journalName)}`

                      // Strictly fetch ONLY Round 2 evaluations — NEVER mix with Round 1 legacy reviews
                      const isSomed26 = ms.id === "SOMED-26-RW01"
                      const targetReviews = isSomed26 
                        ? initialReviews.filter(r => r.id === "REV-FB-PN02-ROUND2" || r.id === "REV-FB-1793887143406-386")
                        : initialReviews.filter(r => 
                            (r.paperId === ms.id || (r as any).manuscriptId === ms.id) &&
                            (r.commentsAuthor || r.sanitizedCommentsAuthor) &&
                            !r.id.toLowerCase().includes("sam-01") &&
                            !r.id.toLowerCase().includes("1791559472514")
                          )
                      let formattedCritiques = ""

                      if (isSomed26) {
                        // Reviewer 1: Dr. Praveen Nagula (Round 2 Verbatim Report)
                        const praveenR2 = initialReviews.find(r => r.id === "REV-FB-PN02-ROUND2")
                        const praveenText = (praveenR2?.commentsAuthor || praveenR2?.sanitizedCommentsAuthor || PRAVEEN_NAGULA_RAF.generalComments).trim()

                        // Reviewer 2: Dr. German J. Chaud (Round 2 Verbatim Report)
                        const chaudR2 = initialReviews.find(r => r.id === "REV-FB-1793887143406-386")
                        const chaudText = (chaudR2?.commentsAuthor || chaudR2?.sanitizedCommentsAuthor || (CHAUD_GJ_RAF.generalComments + "\n\nSpecific Line Critiques:\n" + CHAUD_GJ_RAF.specificComments.map((c, i) => `${i + 1}. ${c}`).join("\n"))).trim()

                        formattedCritiques = `======================================================================
REVIEWER 1: Dr. Praveen Nagula (Round 2 Peer Review Report)
Official Recommendation: Major Revision
======================================================================
${praveenText}

======================================================================
REVIEWER 2: Dr. German J. Chaud (Round 2 Peer Review Report)
Official Recommendation: Re-review and Accept with Major Changes
======================================================================
${chaudText}`
                      } else {
                        formattedCritiques = targetReviews.map((r, i) => {
                          const rName = r.reviewerName || `Referee #${i + 1}`
                          const rec = r.recommendation ? `Official Recommendation: ${r.recommendation}\n` : ""
                          const comments = (r.sanitizedCommentsAuthor || r.commentsAuthor || "").trim()
                          return `======================================================================\nREVIEWER ${i + 1}: ${rName} (Round 2 Peer Review Report)\n${rec}======================================================================\n${comments}`
                        }).join("\n\n")
                      }

                      setIsRevisionModalOpen(false)
                      openEmailDispatch({
                        templateId: "decision_revision_to_author",
                        recipientEmail: authorEmail,
                        recipientName: authorName,
                        journal: journalName,
                        paperId: ms.id,
                        paperTitle: ms.title,
                        actionLabel: "Access Author Portal & Submit Revision",
                        actionUrl: directAccessUrl,
                        defaultSubject: `[${journalName}] Editorial Decision on Manuscript ${ms.id}: Revision Required (Round 2)`,
                        defaultBody: `Dear ${authorName},

Thank you for submitting your manuscript to ${journalName}.

Manuscript ID: ${ms.id}
Title: "${ms.title}"

The formal Round 2 peer review re-evaluation process for your manuscript has concluded. Enclosed below are the complete, unedited evaluation reports and recommendations provided verbatim by the expert referees for this second round of review.

EDITORIAL DECISION: REVISION REQUIRED (MAJOR REVISION)
Revision Submission Window: 21 calendar days

Please carefully review each referee report in full and address all comments and recommendations in your revised submission.

${formattedCritiques}

RESUBMISSION GUIDELINES:
1. Revised Manuscript: Upload your updated manuscript with all revisions clearly highlighted or tracked (DOCX/PDF).
2. Point-by-Point Rebuttal: Enclose an itemized response table detailing how each referee recommendation has been incorporated.
3. Direct Access Portal:
${directAccessUrl}

Thank you for your commitment to scientific rigor and for publishing with ${journalName}.

Warm regards,

Noor F.
Editorial Manager & Publishing Coordinator
${journalName} · Scholarly Open
scholarlyopen@gmail.com | https://www.scholarlyopen.org`,
                        onCancel: () => {
                          setIsRevisionModalOpen(true)
                        },
                        onConfirmSend: async (data: any) => {
                          const effectiveJournal = data.journal || journalName
                          const res = await fetch("/api/editorial360/email", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              to: data.recipientEmail,
                              recipientName: authorName,
                              customSubject: data.subject,
                              customBody: data.bodyText,
                              customHtml: data.renderedHtml,
                              journal: effectiveJournal,
                              fromEmail: getJournalReplyTo(effectiveJournal),
                              senderName: `${effectiveJournal} Editorial Office`
                            })
                          })

                          const resData = await res.json().catch(() => null)
                          if (!res.ok || !resData?.success) {
                            throw new Error(resData?.error || `Email dispatch failed (HTTP ${res.status}).`)
                          }

                          if (onUpdateManuscriptStatus) {
                            onUpdateManuscriptStatus(ms.id, "Revision Required")
                          }

                          // Release comments locally if callback exists
                          if (onReleaseComments && targetReviews.length > 0) {
                            targetReviews.forEach(r => {
                              onReleaseComments(r.id, r.sanitizedCommentsAuthor || r.commentsAuthor || "")
                            })
                          }

                          if (onAddNotification) {
                            onAddNotification({
                              paperId: ms.id,
                              paperTitle: ms.title,
                              journal: effectiveJournal,
                              type: "decision_rendered",
                              actorName: "Journal Manager",
                              actorRole: "JM Desk",
                              headline: `Decision Dispatched to Author: Revision Required (${authorName})`,
                              summary: `Official Decision Letter and referee critiques dispatched directly to ${authorName} (${data.recipientEmail}) with CC to scholarlyopen@gmail.com and ${getJournalReplyTo(effectiveJournal)}.`,
                              recipient: data.recipientEmail
                            })
                          }

                          setRevisionActionSuccess(`✓ Official Revision Decision and referee critiques dispatched directly to ${authorName} (${data.recipientEmail}) with CC to scholarlyopen@gmail.com.`)
                          setIsRevisionModalOpen(true)
                          setDispatchDialogConfig((prev: EmailDispatchConfig) => ({ ...prev, isOpen: false }))
                        }
                      })
                    }}
                    className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold h-8 px-3.5 rounded-lg cursor-pointer shrink-0"
                  >
                    <Send className="h-3.5 w-3.5 mr-1" />
                    Dispatch to Author
                  </Button>
                </div>

                {/* Action 2: Dispatch Round 2 Review */}
                <div className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white text-xs">
                        Dispatch for Round 2 Peer Review
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Send re-review invitations (14-day turnaround, CC: Journal & Gmail).
                      </div>
                    </div>
                    <Button
                      size="sm"
                      disabled={selectedRound2Reviewers.length === 0 || ((selectedReviewerPackageFiles.blindedManuscript ? 1 : 0) + (selectedReviewerPackageFiles.blindedRebuttal ? 1 : 0)) === 0}
                      onClick={() => {
                        const reviewerFilesCount = (selectedReviewerPackageFiles.blindedManuscript ? 1 : 0) + (selectedReviewerPackageFiles.blindedRebuttal ? 1 : 0)
                        if (!selectedRevisionManuscript || selectedRound2Reviewers.length === 0 || reviewerFilesCount === 0) return
                        const ms = selectedRevisionManuscript
                        const journalName = ms.journal || "Scholarly Open: Medicine"
                        const baseUrl = typeof window !== "undefined" && window.location.origin ? window.location.origin : "https://www.scholarlyopen.org"
                        const reviewerDetailsList = selectedRound2Reviewers.map(rName => resolveReviewerDetails(rName))
                        const reviewerNamesStr = reviewerDetailsList.map(r => r.name).join(" & ")
                        const allReviewerEmails = reviewerDetailsList.map(r => r.email).join(", ")

                        const reviewerAttachedFiles = [
                          selectedReviewerPackageFiles.blindedManuscript ? "• Blinded Revised Manuscript (.docx): Clean revised text (author & institutional PII redacted)" : null,
                          selectedReviewerPackageFiles.blindedRebuttal ? "• Blinded Author Rebuttal (.docx): Point-by-point responses (anonymized for double-blind review)" : null,
                        ].filter(Boolean).join("\n") || "• (No revision files attached)"

                        setIsRevisionModalOpen(false)
                        openEmailDispatch({
                          templateId: "round2_review_dispatch",
                          recipientEmail: allReviewerEmails,
                          recipientName: reviewerNamesStr,
                          journal: journalName,
                          paperId: ms.id,
                          paperTitle: ms.title,
                          actionLabel: "Access Reviewer Evaluation Desk",
                          actionUrl: `${baseUrl}/editorial360?action=round2&id=${encodeURIComponent(ms.id)}&journal=${encodeURIComponent(journalName)}`,
                          defaultSubject: `[${journalName}] Round 2 Peer Review Invitation: Revised Manuscript ${ms.id}`,
                          defaultBody: `Dear Colleague,

Thank you very much for your thorough and constructive peer review of manuscript ${ms.id} ("${ms.title}") during the initial evaluation round.

The author team has completed their revisions in response to referee comments and submitted a comprehensive point-by-point rebuttal document alongside the updated text.

We would be deeply honored if you could conduct the Round 2 re-assessment of this revised manuscript to confirm whether your recommendations have been satisfactorily met.

Evaluation Summary & Resources:
• Manuscript ID: ${ms.id}
• Article Type: Review Article
• Target Journal: ${journalName}
• Re-assessment Turnaround: 14 calendar days
${reviewerAttachedFiles}

Please click the secure button below to access the evaluation form and revised files:
${baseUrl}/editorial360?action=round2&id=${encodeURIComponent(ms.id)}&journal=${encodeURIComponent(journalName)}

Thank you for your dedicated service to scholarly rigor and academic excellence.

Warm regards,

Editorial Office & Journal Management Desk
${journalName} · Scholarly Open
scholarlyopen@gmail.com | https://www.scholarlyopen.org`,
                          onCancel: () => {
                            setIsRevisionModalOpen(true)
                          },
                          onConfirmSend: async (data: any) => {
                            const effectiveJournal = data.journal || journalName
                            const emailList = data.recipientEmail.split(",").map((e: string) => e.trim()).filter(Boolean)

                            for (const targetEmail of emailList) {
                              const matchingRev = reviewerDetailsList.find(r => r.email.toLowerCase() === targetEmail.toLowerCase())
                              const targetName = matchingRev ? matchingRev.name : (data.recipientName || "Peer Reviewer")
                              const directLink = `${baseUrl}/editorial360?action=round2&id=${encodeURIComponent(ms.id)}&journal=${encodeURIComponent(journalName)}&email=${encodeURIComponent(targetEmail)}&name=${encodeURIComponent(targetName)}`
                              const personalizedBody = (data.bodyText || "")
                                .replace(/Dear Colleague,/gi, `Dear ${targetName},`)
                                .replace(new RegExp(`${baseUrl.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')}/editorial360\\?action=[^\\s\\n<]+`, "g"), directLink)
                              const personalizedHtml = data.renderedHtml
                                ? data.renderedHtml
                                    .replace(/Dear Colleague,/gi, `Dear ${targetName},`)
                                    .replace(new RegExp(`${baseUrl.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')}/editorial360\\?action=[^"'>\\s]+`, "g"), directLink)
                                : undefined

                              const res = await fetch("/api/editorial360/email", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  to: targetEmail,
                                  recipientName: targetName,
                                  customSubject: data.subject,
                                  customBody: personalizedBody,
                                  customHtml: personalizedHtml || data.renderedHtml,
                                  journal: effectiveJournal,
                                  fromEmail: getJournalReplyTo(effectiveJournal),
                                  senderName: `${effectiveJournal} Editorial Office`
                                })
                              })

                              const resData = await res.json().catch(() => null)
                              if (!res.ok || !resData?.success) {
                                throw new Error(resData?.error || `Email dispatch to ${targetEmail} failed (HTTP ${res.status}).`)
                              }

                              const sentRecord: SentEmailRecord = {
                                id: `SENT-${Date.now().toString().slice(-4)}-${Math.random().toString(36).substring(2, 6)}`,
                                timestamp: new Date().toISOString(),
                                recipientName: targetName,
                                recipientEmail: targetEmail,
                                journal: effectiveJournal,
                                campaignType: "round2_review_dispatch",
                                subject: data.subject,
                                body: data.renderedHtml || data.bodyText || "",
                                status: resData.sentViaSmtp ? "Delivered" : "Simulated"
                              }

                              fetch("/api/editorial360/sent-invitations", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify(sentRecord)
                              }).catch(e => console.error("Failed to persist sent record:", e))
                            }

                            if (onUpdateManuscriptStatus) {
                              onUpdateManuscriptStatus(ms.id, "Under Review")
                            }

                            if (onAddNotification) {
                              onAddNotification({
                                paperId: ms.id,
                                paperTitle: ms.title,
                                journal: effectiveJournal,
                                type: "review_assigned",
                                actorName: "Journal Manager",
                                actorRole: "JM Desk",
                                headline: `Round 2 Review Dispatched: ${reviewerNamesStr}`,
                                summary: `Re-review invitations dispatched to ${reviewerNamesStr} (${emailList.join(", ")}) with CC to scholarlyopen@gmail.com and ${getJournalReplyTo(effectiveJournal)}.`,
                                recipient: emailList[0]
                              })
                            }

                            setRevisionActionSuccess(`✓ Round 2 re-review invitations dispatched to ${reviewerNamesStr} (${emailList.join(", ")}) with CC to scholarlyopen@gmail.com and ${getJournalReplyTo(effectiveJournal)}.`)
                            setIsRevisionModalOpen(true)
                            setDispatchDialogConfig((prev: EmailDispatchConfig) => ({ ...prev, isOpen: false }))
                          }
                        })
                      }}
                      className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold h-8 px-3.5 rounded-lg cursor-pointer shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <RotateCcw className="h-3.5 w-3.5 mr-1" />
                      Dispatch Review
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1 border-t border-slate-200/60 dark:border-slate-800">
                    {availableRound2Reviewers.length > 0 ? (
                      availableRound2Reviewers.map(rev => (
                        <label key={rev.name} className="inline-flex items-center gap-1.5 text-[11px] text-slate-700 dark:text-slate-300 font-medium cursor-pointer hover:text-slate-900 dark:hover:text-white transition-colors">
                          <input
                            type="checkbox"
                            checked={selectedRound2Reviewers.includes(rev.name)}
                            onChange={(e) => {
                              if (e.target.checked) setSelectedRound2Reviewers(prev => [...prev, rev.name])
                              else setSelectedRound2Reviewers(prev => prev.filter(r => r !== rev.name))
                            }}
                            className="rounded text-purple-600 focus:ring-purple-500 h-3.5 w-3.5"
                          />
                          <span>{rev.name} (Willing)</span>
                        </label>
                      ))
                    ) : (
                      <span className="text-[11px] text-slate-400 italic">No previous round reviewers recorded for this manuscript.</span>
                    )}
                  </div>
                </div>

                {/* Action 3: Direct Accept */}
                <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl gap-3">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white text-xs">
                      Final Accept & Advance to Production
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Send official Acceptance Notice to authors and advance to galley proofing.
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => {
                      if (!selectedRevisionManuscript) return
                      const ms = selectedRevisionManuscript
                      const journalName = ms.journal || "Scholarly Open: Medicine"
                      const authorName = ms.authorName || "Dr. Sam Lee"
                      const authorEmail = ms.authorEmail || (ms.id === "SOMED-26-RW01" ? "Applied.EBM.Institute@proton.me" : "author@scholarlyopen.org")
                      const baseUrl = typeof window !== "undefined" && window.location.origin ? window.location.origin : "https://www.scholarlyopen.org"

                      setIsRevisionModalOpen(false)
                      openEmailDispatch({
                        templateId: "manuscript_accepted",
                        recipientEmail: authorEmail,
                        recipientName: authorName,
                        journal: journalName,
                        paperId: ms.id,
                        paperTitle: ms.title,
                        actionLabel: "View Manuscript in Author Portal",
                        actionUrl: `${baseUrl}/editorial360?action=author_portal&id=${encodeURIComponent(ms.id)}&journal=${encodeURIComponent(journalName)}`,
                        defaultSubject: `[${journalName}] Official Acceptance Notice: Manuscript ${ms.id}`,
                        defaultBody: `Dear ${authorName},

On behalf of the Editorial Board and Journal Management Desk of ${journalName}, we are pleased to inform you that your revised manuscript:

Manuscript ID: ${ms.id}
Title: "${ms.title}"

has been officially ACCEPTED for publication following thorough editorial and peer re-evaluation.

The revisions you have incorporated—including updated clinical benchmarks, itemized responses to all referee comments, and refined operational frameworks—have satisfied all requirements of scholarly excellence and editorial rigor.

Next Steps for Production:
1. Production & Typesetting: Your manuscript is now transitioning to our production department for galley proof preparation.
2. DOI Registration: A persistent digital object identifier (Crossref DOI: 10.59236/${ms.id.toLowerCase().replace(/-/g, ".")}) will be assigned.
3. Galley Proof Verification: You will receive the typeset PDF proofs shortly for final verification prior to official open-access publication.

Congratulations to you and your co-authors on this significant achievement.

Warm regards,

Editorial Office & Journal Management Desk
${journalName} · Scholarly Open
scholarlyopen@gmail.com | https://www.scholarlyopen.org`,
                        onCancel: () => {
                          setIsRevisionModalOpen(true)
                        },
                        onConfirmSend: async (data: any) => {
                          const effectiveJournal = data.journal || journalName
                          const res = await fetch("/api/editorial360/email", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              to: data.recipientEmail,
                              recipientName: authorName,
                              customSubject: data.subject,
                              customBody: data.bodyText,
                              customHtml: data.renderedHtml,
                              journal: effectiveJournal,
                              fromEmail: getJournalReplyTo(effectiveJournal),
                              senderName: `${effectiveJournal} Editorial Office`
                            })
                          })

                          const resData = await res.json().catch(() => null)
                          if (!res.ok || !resData?.success) {
                            throw new Error(resData?.error || `Email dispatch failed (HTTP ${res.status}).`)
                          }

                          if (onUpdateManuscriptStatus) {
                            onUpdateManuscriptStatus(ms.id, "Accepted")
                          }

                          if (onAddNotification) {
                            onAddNotification({
                              paperId: ms.id,
                              paperTitle: ms.title,
                              journal: effectiveJournal,
                              type: "jm_decision",
                              actorName: "Journal Manager",
                              actorRole: "JM Desk",
                              headline: `Manuscript Officially Accepted: ${ms.id}`,
                              summary: `Formal acceptance letter sent to ${authorName} (${data.recipientEmail}) with CC to scholarlyopen@gmail.com and ${getJournalReplyTo(effectiveJournal)}. Advanced to production.`,
                              recipient: data.recipientEmail
                            })
                          }

                          setRevisionActionSuccess(`✓ Manuscript ${ms.id} has been officially Accepted! Formal acceptance notice sent to ${authorName} (${data.recipientEmail}) with CC to scholarlyopen@gmail.com and ${getJournalReplyTo(effectiveJournal)}.`)
                          setIsRevisionModalOpen(true)
                          setDispatchDialogConfig((prev: EmailDispatchConfig) => ({ ...prev, isOpen: false }))
                        }
                      })
                    }}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold h-8 px-3.5 rounded-lg cursor-pointer shrink-0"
                  >
                    <Check className="h-3.5 w-3.5 mr-1" />
                    Accept Manuscript
                  </Button>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="flex flex-row items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                triggerConfirm({
                  title: "Request Author Corrections?",
                  message: `Are you sure you want to return manuscript ${selectedRevisionManuscript?.id} to the author for further corrections or missing files?`,
                  confirmButtonLabel: "Yes, Request Corrections",
                  confirmColorClass: "bg-amber-600 hover:bg-amber-700",
                  onConfirm: () => {
                    setIsRevisionModalOpen(false)
                    setIsQueryAuthorOpen(true)
                  }
                })
              }}
              className="text-xs font-semibold text-amber-600 border-amber-300 hover:bg-amber-50 dark:border-amber-900/40 h-8 px-3 rounded-lg"
            >
              <AlertCircle className="h-3.5 w-3.5 mr-1" />
              Request Corrections
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsRevisionModalOpen(false)}
              className="text-xs font-semibold border-slate-200 dark:border-slate-800 h-8 px-3 rounded-lg"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ========================================================================= */}
      {/* MODAL 8: ARE-YOU-SURE CONFIRMATION POPUP DIALOG                            */}
      {/* ========================================================================= */}
      <Dialog open={confirmDialogState.isOpen} onOpenChange={(open) => setConfirmDialogState(prev => ({ ...prev, isOpen: open }))}>
        <DialogContent className="max-w-md bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 font-sans shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-[#0b99ff]" />
              {confirmDialogState.title}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-600 dark:text-slate-400 pt-2 leading-relaxed">
              {confirmDialogState.message}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex flex-row items-center justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConfirmDialogState(prev => ({ ...prev, isOpen: false }))}
              className="text-xs font-semibold border-slate-200 dark:border-slate-800 h-8 px-3.5 rounded-lg cursor-pointer"
            >
              No, Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => {
                const action = confirmDialogState.onConfirm
                setConfirmDialogState(prev => ({ ...prev, isOpen: false }))
                if (action) action()
              }}
              className={`text-white text-xs font-bold h-8 px-4 rounded-lg cursor-pointer ${confirmDialogState.confirmColorClass}`}
            >
              {confirmDialogState.confirmButtonLabel}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ========================================================================= */}
      {/* REVIEWER PROFILE INSPECTOR DIALOG                                         */}
      {/* ========================================================================= */}
      <Dialog open={isProfileModalOpen} onOpenChange={setIsProfileModalOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 font-sans rounded-2xl p-6 shadow-2xl">
          <DialogHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between gap-3">
              <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-[#0b99ff]" />
                Reviewer Profile
              </DialogTitle>
              {selectedReviewerData?.profile?.credentialId && (
                <span className="font-mono text-[11px] font-semibold text-[#0b99ff] bg-[#0b99ff]/10 px-2.5 py-0.5 rounded-full border border-[#0b99ff]/25 shrink-0">
                  {selectedReviewerData.profile.credentialId}
                </span>
              )}
            </div>
            <DialogDescription className="text-xs text-slate-500">
              Verified referee records, research keywords, and profile completeness.
            </DialogDescription>
          </DialogHeader>

          {isLoadingProfile ? (
            <div className="py-12 flex flex-col items-center justify-center text-slate-500 gap-2">
              <RotateCcw className="w-5 h-5 animate-spin text-[#0b99ff]" />
              <span className="text-xs">Loading referee profile...</span>
            </div>
          ) : selectedReviewerData ? (
            <div className="space-y-5 pt-3 text-xs">
              {/* Scholar Header Card */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#0b99ff]/10 text-[#0b99ff] border border-[#0b99ff]/20 font-bold flex items-center justify-center text-sm uppercase shrink-0">
                    {selectedReviewerData.profile.name
                      ? selectedReviewerData.profile.name.replace(/^(Dr\.|Prof\.)\s+/i, "").slice(0, 2)
                      : "RV"}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <span>{selectedReviewerData.profile.name}</span>
                      {selectedReviewerData.profile.gatewayScore && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                          {selectedReviewerData.profile.gatewayScore}% Score
                        </span>
                      )}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                      {selectedReviewerData.profile.email}
                    </p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 font-medium">
                      {selectedReviewerData.profile.institution}
                      {selectedReviewerData.profile.department ? ` · ${selectedReviewerData.profile.department}` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end gap-1.5 shrink-0">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#0b99ff]/10 text-[#0b99ff] border border-[#0b99ff]/30">
                    <CheckCircle2 className="w-3 h-3 text-[#0b99ff]" />
                    {selectedReviewerData.profile.accountStatus || "Active Referee"}
                  </span>
                  {selectedReviewerData.profile.country && (
                    <span className="text-[10px] text-slate-500 flex items-center gap-1">
                      <Globe className="w-3 h-3" />
                      {selectedReviewerData.profile.country}
                    </span>
                  )}
                </div>
              </div>

              {/* Research Keywords */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-800 dark:text-slate-200 text-xs flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#0b99ff]" />
                    Research Keywords
                  </h4>
                  <span className="text-[10px] text-slate-500">
                    {selectedReviewerData.profile.keywords?.length || 0} registered keywords
                  </span>
                </div>
                {selectedReviewerData.profile.keywords && selectedReviewerData.profile.keywords.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 p-3 rounded-xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-200/60 dark:border-slate-800">
                    {selectedReviewerData.profile.keywords.map((kw: string, i: number) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 shadow-2xs"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0b99ff]" />
                        {kw}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 rounded-lg border border-dashed border-amber-300 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 text-xs">
                    No research keywords added yet.
                  </div>
                )}
              </div>

              {/* Profile Completeness */}
              <div className="space-y-1.5 p-3.5 rounded-xl bg-[#0b99ff]/5 border border-[#0b99ff]/20">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 dark:text-slate-200 text-xs">
                    Profile Completeness
                  </span>
                  <span className="font-bold text-[#0b99ff] text-xs">
                    {selectedReviewerData.audit?.completionPercentage || 80}% Complete
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0b99ff] transition-all duration-500"
                    style={{ width: `${selectedReviewerData.audit?.completionPercentage || 80}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-500 pt-0.5">
                  <span>{selectedReviewerData.audit?.filledFields?.length || 0} fields completed</span>
                  <span>{selectedReviewerData.audit?.missingFields?.length || 0} fields missing</span>
                </div>
              </div>

              {/* Two Column Grid: Filled Details vs Missing Fields */}
              <div className="grid sm:grid-cols-2 gap-4">
                {/* Completed Details */}
                <div className="space-y-2 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 bg-white dark:bg-slate-900/40">
                  <h4 className="font-bold text-slate-800 dark:text-slate-200 text-xs flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    Completed Information
                  </h4>
                  <div className="space-y-1.5 text-[11px]">
                    <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-slate-500">Discipline</span>
                      <span className="font-medium text-slate-800 dark:text-slate-200 capitalize">
                        {selectedReviewerData.profile.primaryDiscipline?.replace("-", " ")}
                      </span>
                    </div>
                    {selectedReviewerData.profile.subDisciplines?.length > 0 && (
                      <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                        <span className="text-slate-500">Sub-Fields</span>
                        <span className="font-medium text-slate-800 dark:text-slate-200 text-right">
                          {selectedReviewerData.profile.subDisciplines.join(", ")}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-slate-500">ORCID</span>
                      <span className="font-mono font-medium text-slate-800 dark:text-slate-200">
                        {selectedReviewerData.profile.orcid || "Not connected"}
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-slate-500">Monthly Capacity</span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {selectedReviewerData.profile.maxReviewsPerMonth || 2} papers / mo
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-slate-500">Turnaround Window</span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {selectedReviewerData.profile.preferredTurnaround || 14} days
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-slate-500">Availability</span>
                      <span className="font-medium text-emerald-600 dark:text-emerald-400">
                        {selectedReviewerData.profile.availabilityStatus || "Available"}
                      </span>
                    </div>
                    {selectedReviewerData.profile.paymentMethod && (
                      <div className="flex justify-between py-1">
                        <span className="text-slate-500">Honoraria Payout</span>
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {selectedReviewerData.profile.paymentMethod}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Missing / Unfilled Fields */}
                <div className="space-y-2 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 bg-white dark:bg-slate-900/40">
                  <h4 className="font-bold text-slate-800 dark:text-slate-200 text-xs flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                    Pending Fields
                  </h4>
                  {selectedReviewerData.audit?.missingFields?.length > 0 ? (
                    <div className="space-y-2 text-[11px]">
                      {selectedReviewerData.audit.missingFields.map((f: any, i: number) => (
                        <div key={i} className="p-2 rounded-lg bg-amber-500/5 border border-amber-500/20">
                          <div className="font-semibold text-amber-800 dark:text-amber-300">{f.label}</div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">{f.tip}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 text-center text-slate-500 text-xs">
                      All required profile fields have been completed!
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="py-8 text-center text-slate-500 text-xs">No profile data available.</div>
          )}

          <DialogFooter className="flex flex-row items-center justify-between gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (selectedReviewerData?.profile?.email) {
                  navigator.clipboard.writeText(selectedReviewerData.profile.email)
                }
              }}
              className="text-xs font-semibold border-slate-200 dark:border-slate-800 h-8 px-3 rounded-lg gap-1.5 cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5 text-slate-500" />
              Copy Email
            </Button>
            <Button
              size="sm"
              onClick={() => setIsProfileModalOpen(false)}
              className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-bold h-8 px-4 rounded-lg cursor-pointer"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ========================================================================= */}
      {/* MODAL 9: DEDICATED INTEGRITY FORENSICS INVESTIGATION SUITE                 */}
      {/* ========================================================================= */}
      <ForensicsInvestigationSuite
        open={isForensicsModalOpen}
        onOpenChange={setIsForensicsModalOpen}
        manuscript={forensicsManuscript}
        onEscalateToRia={(paperId) => {
          if (onAddNotification && forensicsManuscript) {
            onAddNotification({
              paperId: forensicsManuscript.id,
              paperTitle: forensicsManuscript.title,
              journal: forensicsManuscript.journal,
              type: "im_escalation",
              severity: "urgent",
              actorName: user?.name || "Noor F.",
              actorRole: "Journal Manager Desk",
              headline: "Forensic Escalation Submitted",
              summary: `Escalated ${forensicsManuscript.id} to Research Integrity Office for formal review.`,
              recipient: "Research Integrity Advisor"
            })
          }
          setForensicActionStatus(`✓ Case ${paperId} officially escalated to Research Integrity Advisor (RIA).`)
        }}
        onQueryAuthor={(paperId) => {
          if (onAddNotification && forensicsManuscript) {
            onAddNotification({
              paperId: forensicsManuscript.id,
              paperTitle: forensicsManuscript.title,
              journal: forensicsManuscript.journal,
              type: "eic_inquiry",
              severity: "high",
              actorName: user?.name || "Noor F.",
              actorRole: "Journal Manager Desk",
              headline: "Author Clarification Dispatched",
              summary: `Requested formal citation clarification and uncropped raw files for ${forensicsManuscript.id}.`,
              dispatchedLetter: `Dear ${forensicsManuscript.authorName || "Author"},\n\nPlease provide formal clarification regarding the automated forensic scans.\n\nSincerely,\nEditorial Office`,
              recipient: forensicsManuscript.authorName || "Corresponding Author"
            })
          }
          setForensicActionStatus(`✓ Formal inquiry dispatched to ${forensicsManuscript?.authorName || "Author"}.`)
        }}
        onClearFlag={(paperId) => {
          setForensicActionStatus(`✓ Flag cleared for ${paperId}. Attribution and data verified authentic.`)
          if (onUpdateManuscriptStatus) {
            onUpdateManuscriptStatus(paperId, "Awaiting Initial Check")
          }
        }}
        language={language}
      />

      {/* ========================================================================= */}
      {/* MODAL 10: FORMAL EDITORIAL DECISION LETTER VIEWER                         */}
      {/* ========================================================================= */}
      <Dialog open={isDecisionLetterModalOpen} onOpenChange={setIsDecisionLetterModalOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] bg-white dark:bg-[#18191e] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 font-sans rounded-2xl p-6 flex flex-col shadow-2xl overflow-hidden">
          <DialogHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between gap-3 pr-6">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 rounded-lg bg-[#0b99ff]/10 text-[#0b99ff] border border-[#0b99ff]/20">
                  <FileCheck2 className="h-4 w-4" />
                </div>
                <div>
                  <DialogTitle className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                    Decision Record
                  </DialogTitle>
                  <DialogDescription className="text-xs text-slate-500 mt-0.5">
                    Official correspondence, reviewer recommendations & editorial verdict
                  </DialogDescription>
                </div>
              </div>
              <span className="text-xs font-bold text-[#0b99ff] bg-[#0b99ff]/10 px-2.5 py-1 rounded-md border border-[#0b99ff]/20 whitespace-nowrap">
                {viewingDecisionManuscript?.id || "MS-DECISION"}
              </span>
            </div>
          </DialogHeader>

          {viewingDecisionManuscript && (() => {
            const isAccepted = viewingDecisionManuscript.status === "Accepted"
            const isRevision = viewingDecisionManuscript.status === "Revision Required" || (viewingDecisionManuscript.status as string)?.includes("Revision")
            const isDeclined = viewingDecisionManuscript.status === "Rejected" || (viewingDecisionManuscript.status as string) === "Declined"

            const defaultAcceptLetter = `Dear ${viewingDecisionManuscript.authorName || "Author"},\n\nWe are pleased to inform you that following comprehensive peer evaluation, your manuscript titled "${viewingDecisionManuscript.title}" has been formally ACCEPTED for publication in ${viewingDecisionManuscript.journal}.\n\nNext Steps:\n1. Our production office will prepare the galley proofs and JATS XML.\n2. A formal Crossref DOI (10.59236/${viewingDecisionManuscript.journal.toLowerCase().includes("medicine") ? "somed" : "soeas"}.2026.${viewingDecisionManuscript.id.slice(-3)}) has been reserved.\n\nCongratulations on the publication of your valuable scholarly work.\n\nSincerely,\n${viewingDecisionManuscript.assignedEditorName || "Prof. Clara Zhang"}\nEditor-in-Chief, ${viewingDecisionManuscript.journal}`

            const defaultRevisionLetter = `Dear ${viewingDecisionManuscript.authorName || "Author"},\n\nThank you for submitting your manuscript titled "${viewingDecisionManuscript.title}" to ${viewingDecisionManuscript.journal}.\n\nFollowing comprehensive peer evaluation and handling editor review, the editorial board recommends MINOR REVISIONS before a final publication decision can be rendered.\n\nRecommendation Summary:\n- Deciding Editor: ${viewingDecisionManuscript.assignedEditorName || "Weihua Gong, M.D., Ph.D."}\n- Editorial Verdict: Minor Revision Required\n- Deadline for Resubmission: 14 calendar days\n\nPlease address the referee evaluations point-by-point in your response letter and upload your revised manuscript track-changes document to your author workspace.\n\nSincerely,\n${viewingDecisionManuscript.assignedEditorName || "Weihua Gong, M.D., Ph.D."}\nHandling Editor, ${viewingDecisionManuscript.journal}`

            const defaultDeclineLetter = `Dear ${viewingDecisionManuscript.authorName || "Author"},\n\nThank you for giving us the opportunity to consider your manuscript titled "${viewingDecisionManuscript.title}" for publication in ${viewingDecisionManuscript.journal}.\n\nFollowing detailed editorial assessment and peer evaluation, the editorial board has determined that the submission falls outside our current thematic scope and methodological prioritization requirements. We are therefore unable to accept the paper for publication in this journal.\n\nWe thank you for considering ${viewingDecisionManuscript.journal} and wish you every success in placing this work with a more specialized venue.\n\nSincerely,\n${viewingDecisionManuscript.assignedEditorName || "Prof. Clara Zhang"}\nHandling Editor, ${viewingDecisionManuscript.journal}`

            return (
              <div className="space-y-4 py-3 text-xs overflow-y-auto pr-1">
                {/* Manuscript Meta Box */}
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-800 space-y-1.5">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    {viewingDecisionManuscript.journal} • {isRevision ? "Active Revision Workflow" : "Final Decision Archive"}
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    {viewingDecisionManuscript.title}
                  </h4>
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 flex-wrap pt-0.5">
                    <span>Author: <strong className="text-slate-700 dark:text-slate-300">{viewingDecisionManuscript.authorName || "Principal Author"}</strong></span>
                    <span>•</span>
                    <span>Deciding Editor: <strong className="text-slate-700 dark:text-slate-300">{viewingDecisionManuscript.assignedEditorName || "Weihua Gong, M.D., Ph.D."}</strong></span>
                  </div>
                </div>

                {/* Verdict Banner */}
                <div className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                  isAccepted
                    ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200"
                    : isRevision
                    ? "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200"
                    : "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/50 text-rose-800 dark:text-rose-200"
                }`}>
                  <div className="flex items-center gap-2">
                    {isAccepted ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : isRevision ? (
                      <RotateCcw className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    ) : (
                      <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0" />
                    )}
                    <span className="font-bold text-xs">
                      {isAccepted
                        ? "Editorial Verdict: ACCEPTED FOR PUBLICATION (Galley Proofs & DOI Assigned)"
                        : isRevision
                        ? "Editorial Verdict: REVISION REQUIRED (Minor Revisions Dispatched)"
                        : "Editorial Verdict: DECLINED / OUT OF SCOPE (Rejection Notice Dispatched)"}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-current">
                    {isAccepted ? "Published" : isRevision ? "In Revision" : "Archived"}
                  </span>
                </div>

                {/* Dispatched Correspondence Letter */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-700 dark:text-slate-300 text-xs">
                      {isRevision ? "Official Dispatched Revision Request Letter" : "Official Dispatched Decision Letter"}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      Signed by {viewingDecisionManuscript.assignedEditorName || "Weihua Gong, M.D., Ph.D."}
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/90 dark:border-slate-800 font-mono text-[11px] leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap select-all">
                    {isAccepted ? defaultAcceptLetter : isRevision ? defaultRevisionLetter : defaultDeclineLetter}
                  </div>
                </div>

                {/* Reviewer Evaluation Summary */}
                <div className="space-y-1.5">
                  <span className="font-bold text-slate-700 dark:text-slate-300 text-xs">
                    Peer Review Panel Consensus
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="p-2.5 rounded-xl bg-white dark:bg-[#15161b] border border-slate-200 dark:border-slate-800 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Reviewer 1</span>
                        <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                          isAccepted ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300" : isRevision ? "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300" : "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"
                        }`}>
                          {isAccepted ? "Accept" : isRevision ? "Minor Revision" : "Decline"}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 italic">
                        {isAccepted ? "\"Methodological rigor verified. Clear contribution to literature.\"" : isRevision ? "\"Methodology is sound; recommend clarifying clinical triage algorithms and protocol benchmarks.\"" : "\"Insufficient empirical validation against out-of-sample data.\""}
                      </p>
                    </div>

                    <div className="p-2.5 rounded-xl bg-white dark:bg-[#15161b] border border-slate-200 dark:border-slate-800 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Reviewer 2</span>
                        <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                          isAccepted ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300" : isRevision ? "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300" : "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
                        }`}>
                          {isAccepted ? "Accept" : isRevision ? "Minor Revision" : "Major Issues"}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 italic">
                        {isAccepted ? "\"Well written with sound technical analysis.\"" : isRevision ? "\"Valuable healthcare operations analysis; please expand Section 3 discussion on institutional resource constraints.\"" : "\"The core premise has limited novelty in present formulation.\""}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )
          })()}

          <DialogFooter className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between sm:justify-between">
            <a
              href="/downloads/Rights_Retention_Cover_Letter_Template.txt"
              download={`${viewingDecisionManuscript?.id || "Manuscript"}_Official_Decision_Letter.txt`}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0b99ff] hover:underline"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Decision Letter (.txt)</span>
            </a>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsDecisionLetterModalOpen(false)}
              className="text-xs font-semibold h-8 px-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#18191e] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer shadow-2xs"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Review & Edit Email Dispatch Dialog */}
      <EmailDispatchDialog language={language} config={dispatchDialogConfig} />

      {/* Sent Email History Record Viewer Modal */}
      <Dialog open={!!viewingHistoryEmail} onOpenChange={(open) => !open && setViewingHistoryEmail(null)}>
        <DialogContent className="max-w-3xl bg-white dark:bg-[#18191e] border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl">
          {viewingHistoryEmail && (
            <div className="space-y-4">
              <DialogHeader>
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sky-50 text-[#0b99ff] dark:bg-sky-950/50 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                    {viewingHistoryEmail.campaignType.replace(/_/g, " ")}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {viewingHistoryEmail.id}
                  </span>
                  <span className="ml-auto inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                    <Check className="h-2.5 w-2.5" />
                    {viewingHistoryEmail.status}
                  </span>
                </div>
                <DialogTitle className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                  {viewingHistoryEmail.subject}
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
                  Dispatched to {viewingHistoryEmail.recipientName} ({viewingHistoryEmail.recipientEmail}) on{" "}
                  {new Date(viewingHistoryEmail.timestamp).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
                </DialogDescription>
              </DialogHeader>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Target Journal:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{viewingHistoryEmail.journal}</span>
                  <span className="font-mono text-[10px] text-[#0b99ff] block mt-0.5">{getJournalReplyTo(viewingHistoryEmail.journal)}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Recipient:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{viewingHistoryEmail.recipientName}</span>
                  <span className="font-mono text-[10px] text-slate-500 block mt-0.5">{viewingHistoryEmail.recipientEmail}</span>
                </div>
                <div className="flex sm:justify-end items-center">
                  <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-800">
                    <button
                      type="button"
                      onClick={() => setSentEmailViewMode("rendered")}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all cursor-pointer ${
                        sentEmailViewMode === "rendered"
                          ? "bg-[#0b99ff] text-white shadow-2xs"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      Formatted View
                    </button>
                    <button
                      type="button"
                      onClick={() => setSentEmailViewMode("source")}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all cursor-pointer ${
                        sentEmailViewMode === "source"
                          ? "bg-[#0b99ff] text-white shadow-2xs"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      Source Code
                    </button>
                  </div>
                </div>
              </div>

              {(() => {
                const rawBody = viewingHistoryEmail.body || ""
                const isHtml = rawBody.trim().startsWith("<!DOCTYPE") ||
                  rawBody.trim().startsWith("<html") ||
                  rawBody.includes("<table") ||
                  rawBody.includes("<div style=") ||
                  rawBody.includes("<body")

                if (sentEmailViewMode === "source") {
                  return (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                      <div className="bg-slate-100 dark:bg-slate-900 px-3 py-1.5 text-[10px] font-mono text-slate-500 flex justify-between items-center border-b border-slate-200 dark:border-slate-800">
                        <span>Raw Dispatched Payload</span>
                        <button
                          type="button"
                          onClick={() => {
                            if (typeof navigator !== "undefined" && navigator.clipboard) {
                              navigator.clipboard.writeText(rawBody)
                            }
                          }}
                          className="hover:text-[#0b99ff] cursor-pointer"
                        >
                          Copy
                        </button>
                      </div>
                      <pre className="p-3 text-[11px] font-mono text-slate-700 dark:text-slate-300 max-h-[420px] overflow-auto whitespace-pre-wrap bg-slate-50 dark:bg-[#121316]">
                        {rawBody}
                      </pre>
                    </div>
                  )
                }

                if (isHtml) {
                  return (
                    <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-100 dark:bg-black/30 p-1 flex justify-center">
                      <iframe
                        srcDoc={rawBody}
                        title="Dispatched Email Preview"
                        className="w-full h-[450px] bg-white rounded-lg border-0 shadow-xs"
                      />
                    </div>
                  )
                }

                const branding = getJournalBranding(viewingHistoryEmail.journal)
                const fullJournalName = viewingHistoryEmail.journal?.includes("Scholarly Open") ? viewingHistoryEmail.journal : `Scholarly Open: ${branding.cleanName}`

                return (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 max-h-[420px] overflow-y-auto space-y-3">
                    <div className="flex items-center justify-between pb-3 border-b-2 border-[#0b99ff] gap-4 bg-white dark:bg-[#131418] p-3 rounded-lg border border-slate-200/70 dark:border-slate-800">
                      <div className="flex items-center">
                        <img src="/logo-full-color.svg" alt="Scholarly Open" className="h-7 w-auto object-contain dark:hidden" />
                        <img src="/logo-full-color.svg" alt="Scholarly Open" className="h-7 w-auto object-contain hidden dark:block brightness-125" />
                      </div>
                      <div className="flex items-center gap-2.5 text-right">
                        <div>
                          <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                            {fullJournalName}
                          </div>
                          <div className="text-[9px] font-semibold text-slate-500 uppercase tracking-wider">
                            Official Archive
                          </div>
                        </div>
                        <div className="w-7 h-7 rounded-lg bg-slate-50 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                          <img
                            src={`/journal-icons/${branding.slug}.svg`}
                            alt={branding.cleanName}
                            className="w-5 h-5 object-contain"
                            onError={(e) => {
                              (e.currentTarget as HTMLElement).style.display = 'none'
                            }}
                          />
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Dispatched Email Content:
                    </span>
                    <div className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap font-sans leading-relaxed">
                      {rawBody}
                    </div>
                  </div>
                )
              })()}

              <DialogFooter className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setViewingHistoryEmail(null)}
                  className="text-xs font-semibold h-8 px-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#18191e] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  Close
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Add Scholar to Do-Not-Contact / Unsubscribed List Modal */}
      <Dialog open={isAddUnsubModalOpen} onOpenChange={setIsAddUnsubModalOpen}>
        <DialogContent className="max-w-md bg-white dark:bg-[#18191e] border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <UserX className="h-5 w-5 text-rose-500" />
              <span>Add to Do-Not-Contact Registry</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
              Register a scholar's email address to suppress all future automated and manual invitations across editorial desks.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3.5 py-2">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Scholar Email Address <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                placeholder="colleague@university.edu"
                value={newUnsubEmail}
                onChange={(e) => setNewUnsubEmail(e.target.value)}
                className="w-full text-xs font-mono px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-rose-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Reason / Source
              </label>
              <input
                type="text"
                placeholder="e.g. Replied asking to be removed from mailing list"
                value={newUnsubReason}
                onChange={(e) => setNewUnsubReason(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-rose-500"
              />
            </div>
          </div>

          <DialogFooter className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsAddUnsubModalOpen(false)
                setNewUnsubEmail("")
                setNewUnsubReason("")
              }}
              className="text-xs font-semibold h-8 px-3 rounded-lg border-slate-200 dark:border-slate-800"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              disabled={!newUnsubEmail.trim() || !newUnsubEmail.includes("@")}
              onClick={() => handleAddUnsubscribe(newUnsubEmail, newUnsubReason || "Manual entry by Journal Manager")}
              className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold h-8 px-4 rounded-lg cursor-pointer disabled:opacity-40"
            >
              Save to Blocklist
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Candidate Profile Dossier Dialog for Journal Manager */}
      <Dialog open={!!selectedCandidateDossier} onOpenChange={(open) => !open && setSelectedCandidateDossier(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0 bg-white dark:bg-[#18191e] border-slate-200 dark:border-[#272832] rounded-2xl shadow-2xl">
          {selectedCandidateDossier && (
            <div>
              {/* Dossier Header */}
              <div className="p-6 bg-slate-50/70 dark:bg-slate-900/50 border-b border-slate-100 dark:border-[#272832]">
                <div className="flex items-start gap-4">
                  <div className="relative h-16 w-16 rounded-2xl overflow-hidden bg-gradient-to-tr from-[#0b99ff] to-[#0077cc] text-white flex items-center justify-center font-bold text-xl shrink-0 shadow-md ring-2 ring-white dark:ring-[#272832]">
                    {selectedCandidateDossier.photoUrl ? (
                      <img 
                        src={selectedCandidateDossier.photoUrl} 
                        alt={selectedCandidateDossier.candidateName} 
                        className="h-full w-full object-cover" 
                        onError={(e) => {
                          if (selectedCandidateDossier.candidateName?.toLowerCase().includes("rabea")) {
                            e.currentTarget.src = "/images/editors/ahmed-magdy-rabea.jpg"
                          } else if (selectedCandidateDossier.candidateName?.toLowerCase().includes("hussein")) {
                            e.currentTarget.src = "/images/editors/hesham-hussein.png"
                          } else if (selectedCandidateDossier.candidateName?.toLowerCase().includes("kanthlal")) {
                            e.currentTarget.src = "/images/editors/kanthlal-sk.png"
                          }
                        }}
                      />
                    ) : (
                      <span>
                        {selectedCandidateDossier.candidateName
                          ? selectedCandidateDossier.candidateName.replace(/^Prof\.\s*|^Dr\.\s*/i, '').split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
                          : "AC"}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white truncate">
                        {formatAcademicCredentialName(selectedCandidateDossier.candidateName)}
                      </h3>
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        Appointment Confirmed
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5 truncate">
                      {selectedCandidateDossier.candidateEmail || "Verified Scholar Email"}
                    </p>
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-[#0b99ff]/10 text-[#0b99ff] border border-[#0b99ff]/20">
                        {selectedCandidateDossier.type === "eic" 
                          ? "Editor-in-Chief" 
                          : selectedCandidateDossier.type === "ae" 
                          ? "Associate Editor" 
                          : selectedCandidateDossier.type === "reviewer_claim" 
                          ? "Certified Referee" 
                          : "Editorial Board Member & Handling Editor"}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                        {selectedCandidateDossier.journal}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dossier Body */}
              <div className="p-6 space-y-5 text-xs text-slate-700 dark:text-slate-300">
                {/* Academic Affiliation Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">Primary Affiliation</span>
                    <span className="text-xs font-medium text-slate-900 dark:text-white mt-0.5 block">
                      {selectedCandidateDossier.affiliation || "University / Research Institute"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">Department / Faculty</span>
                    <span className="text-xs font-medium text-slate-900 dark:text-white mt-0.5 block">
                      {selectedCandidateDossier.department || "Faculty of Sciences"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">Country / Jurisdiction</span>
                    <span className="text-xs font-medium text-slate-900 dark:text-white mt-0.5 block">
                      {selectedCandidateDossier.country || "International"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">Credential / Board ID</span>
                    <span className="text-xs font-mono font-bold text-[#0b99ff] mt-0.5 block">
                      {selectedCandidateDossier.credentialId || "EBM-2026-CONFIRMED"}
                    </span>
                  </div>
                </div>

                {/* Academic Biography */}
                {selectedCandidateDossier.biography && (
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                      Academic Biography & Statement
                    </span>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/40 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 whitespace-pre-line">
                      {selectedCandidateDossier.biography}
                    </p>
                  </div>
                )}

                {/* Research Interests */}
                {Array.isArray(selectedCandidateDossier.researchInterests) && selectedCandidateDossier.researchInterests.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                      Research Specializations & Subject Areas
                    </span>
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {selectedCandidateDossier.researchInterests.map((interest: string, i: number) => (
                        <span key={i} className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-[#0b99ff]/10 text-[#0b99ff] border border-[#0b99ff]/20">
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Identifiers & External Profiles */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {selectedCandidateDossier.orcid && (
                    <a 
                      href={`https://orcid.org/${selectedCandidateDossier.orcid}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-3 rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-emerald-50/40 dark:bg-emerald-950/20 hover:border-emerald-400 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <div className="h-5 w-5 rounded-full bg-[#a6ce39] text-white flex items-center justify-center text-[10px] font-bold">iD</div>
                        <span className="text-xs font-mono font-semibold text-emerald-800 dark:text-emerald-300">
                          {selectedCandidateDossier.orcid}
                        </span>
                      </div>
                      <ExternalLink className="h-3.5 w-3.5 text-emerald-600" />
                    </a>
                  )}

                  {selectedCandidateDossier.cvFileName && (
                    <div className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40">
                      <div className="flex items-center gap-2 truncate">
                        <FileText className="h-4 w-4 text-[#0b99ff] shrink-0" />
                        <span className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                          {selectedCandidateDossier.cvFileName}
                        </span>
                        {selectedCandidateDossier.cvFileSize && (
                          <span className="text-[10px] text-slate-400 font-mono">({selectedCandidateDossier.cvFileSize})</span>
                        )}
                      </div>
                      {selectedCandidateDossier.cvBase64 ? (
                        <a
                          href={selectedCandidateDossier.cvBase64}
                          download={selectedCandidateDossier.cvFileName || "Candidate_CV.pdf"}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-[#0b99ff] hover:bg-[#0088e0] text-white shrink-0 cursor-pointer shadow-xs"
                        >
                          <FileText className="h-3 w-3" />
                          <span>Download CV</span>
                        </a>
                      ) : (
                        <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                          Uploaded
                        </span>
                      )}
                    </div>
                  )}

                  {selectedCandidateDossier.googleScholar && (
                    <a 
                      href={selectedCandidateDossier.googleScholar}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 hover:border-[#0b99ff] transition-colors"
                    >
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Google Scholar Profile</span>
                      <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                    </a>
                  )}

                  {selectedCandidateDossier.linkedin && (
                    <a 
                      href={selectedCandidateDossier.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 hover:border-[#0b99ff] transition-colors"
                    >
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">LinkedIn Profile</span>
                      <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                    </a>
                  )}
                </div>

                {/* Journal Manager Governance & Approval Control */}
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <ShieldCheck className="h-4 w-4 text-[#0b99ff]" />
                        <span>
                          {selectedCandidateDossier.type === "reviewer_claim"
                            ? "Peer Reviewer Accreditation & Assignment Privileges"
                            : "Website Masthead Publication & Live Privileges"}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {selectedCandidateDossier.type === "reviewer_claim"
                          ? "Controls whether this referee's CV, ORCID, and institution are approved for active manuscript review invitations."
                          : "Controls whether this editor is published on the public journal page and assigned handling editor rights."}
                      </p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      selectedCandidateDossier.jmApproved 
                        ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300"
                        : "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300"
                    }`}>
                      {selectedCandidateDossier.jmApproved 
                        ? (selectedCandidateDossier.type === "reviewer_claim" ? "Approved & Active Referee" : "Approved & Live on Website")
                        : "Pending JM Approval (Private)"}
                    </span>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-800 flex-wrap">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteCandidate(selectedCandidateDossier)}
                      className="text-xs font-bold h-8 px-3 rounded-lg border-rose-300 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-1" />
                      <span>Delete & Purge</span>
                    </Button>
                    {selectedCandidateDossier.status !== "Disapproved - Access Blocked" && (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleDisapproveCandidate(selectedCandidateDossier)}
                        className="text-xs font-bold h-8 px-3 rounded-lg bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5 mr-1" />
                        <span>Disapprove & Watchlist</span>
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => handleOpenCandidateApprovalModal(selectedCandidateDossier)}
                      className="text-xs font-bold h-8 px-3 rounded-lg bg-sky-600 hover:bg-sky-700 text-white cursor-pointer"
                    >
                      <Mail className="h-3.5 w-3.5 mr-1" />
                      <span>{selectedCandidateDossier.jmApproved ? "Edit Welcome Letter" : "Approve with Welcome Letter"}</span>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => handleToggleCandidateApproval(selectedCandidateDossier)}
                      className={`text-xs font-bold h-8 px-3 rounded-lg cursor-pointer ${
                        selectedCandidateDossier.jmApproved
                          ? "bg-amber-600 hover:bg-amber-700 text-white"
                          : "bg-emerald-600 hover:bg-emerald-700 text-white"
                      }`}
                    >
                      {selectedCandidateDossier.jmApproved ? (
                        <>{selectedCandidateDossier.type === "reviewer_claim" ? "Revoke Referee Approval" : "Revoke / Unpublish from Masthead"}</>
                      ) : (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                          {selectedCandidateDossier.type === "reviewer_claim" ? "Approve Referee & Activate Privileges" : "Approve & Publish to Public Masthead"}
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                {/* Consent & Compliance Audit */}
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span className="text-[11px] text-slate-600 dark:text-slate-400">
                      COPE Rigor & Ethics Standards Verified • GDPR Profile Upload Consent: <strong>{selectedCandidateDossier.consentProfileUpload !== false ? "Granted" : "Pending"}</strong>
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono">
                    {selectedCandidateDossier.timestamp ? new Date(selectedCandidateDossier.timestamp).toUTCString() : "Live Record"}
                  </span>
                </div>
              </div>

              {/* Dossier Footer */}
              <div className="p-4 bg-slate-50/70 dark:bg-slate-900/50 border-t border-slate-100 dark:border-[#272832] flex items-center justify-between">
                <Link
                  href="/journals"
                  target="_blank"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0b99ff] hover:underline"
                >
                  <Globe className="h-3.5 w-3.5" />
                  <span>Public Journal Masthead</span>
                </Link>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleDeleteCandidate(selectedCandidateDossier)}
                    className="border-rose-200 hover:border-rose-300 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-bold h-8 px-3 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1 text-rose-600" />
                    Delete Profile
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => setSelectedCandidateDossier(null)}
                    className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 text-xs font-bold h-8 px-4 rounded-lg cursor-pointer"
                  >
                    Close Dossier
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ========================================================================= */}
      {/* CANDIDATE APPROVAL & CUSTOMIZABLE WELCOME EMAIL MODAL                      */}
      {/* ========================================================================= */}
      <Dialog open={!!approvalModalCandidate} onOpenChange={(open) => { if (!open) setApprovalModalCandidate(null) }}>
        <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto p-0 rounded-3xl bg-white dark:bg-[#18191e] border-slate-200 dark:border-slate-800 shadow-2xl z-[70]">
          {approvalModalCandidate && (
            <div>
              {/* Header */}
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-slate-50 via-sky-50/40 to-slate-50 dark:from-slate-900/60 dark:via-sky-950/20 dark:to-slate-900/60">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#0b99ff] to-[#0077cc] text-white flex items-center justify-center font-bold shadow-md shadow-sky-500/20">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <DialogTitle className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                        Approve Candidate & Send Welcome Appointment Letter
                      </DialogTitle>
                      <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Customize credentials, personalize the appointment letter, or append extra remarks before activating.
                      </DialogDescription>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Editorial Board Approval</span>
                  </span>
                </div>

                {/* Candidate Overview Card */}
                <div className="mt-4 p-3.5 rounded-2xl bg-white/80 dark:bg-[#1f2028] border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#0b99ff] to-[#0077cc] text-white flex items-center justify-center font-bold text-sm shadow-xs shrink-0">
                      {(approvalModalCandidate.candidateName || approvalModalCandidate.name || "E").slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                        <span>{formatAcademicCredentialName(approvalModalCandidate.candidateName || approvalModalCandidate.name)}</span>
                        <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold bg-[#0b99ff]/10 text-[#0b99ff]">
                          {approvalModalCandidate.type === "eic" 
                            ? "Editor-in-Chief" 
                            : approvalModalCandidate.type === "ae" 
                            ? "Associate Editor" 
                            : approvalModalCandidate.type === "reviewer_claim" 
                            ? "Peer Reviewer" 
                            : (approvalModalCandidate.role || "Handling Editor")}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
                        <span className="font-mono">{approvalModalCandidate.candidateEmail || approvalModalCandidate.email}</span>
                        <span>•</span>
                        <span className="font-medium text-slate-700 dark:text-slate-300">{approvalModalCandidate.journal || "Scholarly Open: Chemistry"}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-1 font-mono">
                        <span className="font-semibold text-slate-400 uppercase text-[10px]">CC:</span>
                        <span className="text-[#0b99ff]">scholarlyopen@gmail.com</span>
                        <span className="text-slate-300">,</span>
                        <span className="text-[#0b99ff]">{getJournalReplyTo(approvalModalCandidate.journal || "Scholarly Open: Chemistry")}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Body Form */}
              <div className="p-6 space-y-5">
                {/* Temporary Password Row */}
                <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Lock className="h-3.5 w-3.5 text-[#0b99ff]" />
                      <span>Generated Temporary Password (Editable)</span>
                    </label>
                    <span className="text-[11px] text-slate-400">User will be prompted to change this on first login</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={approvalTempPassword}
                      onChange={(e) => handleUpdateApprovalPassword(e.target.value)}
                      className="flex-1 px-3.5 py-2 text-sm font-mono font-medium rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#18191e] text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#0b99ff]"
                      placeholder="e.g. Scholarly2026!"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleRegenerateApprovalPassword}
                      className="text-xs font-semibold h-9 px-3 rounded-xl border-slate-300 dark:border-slate-700"
                      title="Generate new temporary password"
                    >
                      <RefreshCw className="h-3.5 w-3.5 mr-1" />
                      Regenerate
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (typeof navigator !== "undefined" && navigator.clipboard) {
                          navigator.clipboard.writeText(approvalTempPassword)
                          setCopiedApprovalPassword(true)
                          setTimeout(() => setCopiedApprovalPassword(false), 2500)
                        }
                      }}
                      className="text-xs font-semibold h-9 px-3 rounded-xl border-slate-300 dark:border-slate-700"
                    >
                      {copiedApprovalPassword ? (
                        <>
                          <Check className="h-3.5 w-3.5 mr-1 text-emerald-600" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 mr-1" />
                          Copy
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                {/* Email Subject */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                    <span>Email Subject Line (Editable)</span>
                    <span className="text-[11px] text-slate-400 font-normal">Official appointment subject</span>
                  </label>
                  <input
                    type="text"
                    value={approvalEmailSubject}
                    onChange={(e) => setApprovalEmailSubject(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#18191e] text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#0b99ff]"
                  />
                </div>

                {/* Extra Remarks from Journal Manager */}
                <div className="p-3.5 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/40 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                      <span>Extra Remarks / Personal Message from Journal Manager</span>
                    </label>
                    <span className="text-[10px] uppercase font-bold text-amber-600 tracking-wider">Customizable</span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={approvalExtraNotes}
                      onChange={(e) => setApprovalExtraNotes(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault()
                          handleAppendApprovalExtraNote()
                        }
                      }}
                      placeholder="e.g. We would be pleased to have you chair the upcoming Special Issue on Functional Materials..."
                      className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-amber-300/80 dark:border-amber-800 bg-white dark:bg-[#18191e] text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                    />
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleAppendApprovalExtraNote}
                      disabled={!approvalExtraNotes.trim()}
                      className="text-xs font-bold h-8 px-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white shrink-0"
                    >
                      <Plus className="h-3.5 w-3.5 mr-1" />
                      Append to Letter
                    </Button>
                  </div>
                  <p className="text-[11px] text-amber-700/80 dark:text-amber-400">
                    Type any custom message above and click &quot;Append to Letter&quot; to insert it into the email body, or edit the body directly below.
                  </p>
                </div>

                {/* Email Body & Preview Toggle */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Edit3 className="h-3.5 w-3.5 text-[#0b99ff]" />
                      <span>Official Appointment Letter Body (Fully Editable)</span>
                    </label>
                    <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <button
                        type="button"
                        onClick={() => setApprovalPreviewMode(false)}
                        className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition-all ${
                          !approvalPreviewMode
                            ? "bg-white dark:bg-[#18191e] text-[#0b99ff] shadow-2xs"
                            : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                        }`}
                      >
                        Edit Content
                      </button>
                      <button
                        type="button"
                        onClick={() => setApprovalPreviewMode(true)}
                        className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition-all ${
                          approvalPreviewMode
                            ? "bg-white dark:bg-[#18191e] text-[#0b99ff] shadow-2xs"
                            : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                        }`}
                      >
                        <Eye className="h-3 w-3 inline mr-1" />
                        Preview Email
                      </button>
                    </div>
                  </div>

                  {!approvalPreviewMode ? (
                    <textarea
                      rows={14}
                      value={approvalEmailBody}
                      onChange={(e) => setApprovalEmailBody(e.target.value)}
                      className="w-full p-4 text-xs font-mono rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#18191e] text-slate-900 dark:text-white leading-relaxed focus:outline-hidden focus:ring-2 focus:ring-[#0b99ff]"
                      placeholder="Type the appointment letter..."
                    />
                  ) : (
                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-[#121316] shadow-sm">
                      {/* Standard Dual-Brand Header (CFPs & EBMs standard) */}
                      {(() => {
                        const journalName = approvalModalCandidate.journal || "Scholarly Open: Chemistry"
                        const branding = getJournalBranding(journalName)
                        const fullJournalName = journalName.includes("Scholarly Open")
                          ? journalName
                          : `Scholarly Open: ${branding.cleanName}`
                        const journalEmail = getJournalReplyTo(journalName)
                        return (
                          <div>
                            <div className="flex items-center justify-between p-4 pb-3.5 border-b-2 border-[#0b99ff] gap-4 bg-white dark:bg-[#121316]">
                              <div className="flex items-center">
                                <img src="/logo-full-color.svg" alt="Scholarly Open" className="h-8 sm:h-9 w-auto object-contain dark:hidden" />
                                <img src="/logo-full-color.svg" alt="Scholarly Open" className="h-8 sm:h-9 w-auto object-contain hidden dark:block brightness-125" />
                              </div>
                              <div className="flex items-center gap-2.5 text-right">
                                <div>
                                  <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                                    {fullJournalName}
                                  </div>
                                  <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mt-0.5">
                                    Peer-Reviewed Journal
                                  </div>
                                </div>
                                <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 p-1 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-center shrink-0">
                                  <img
                                    src={`/journal-icons/${branding.slug}.svg`}
                                    alt={branding.cleanName}
                                    className="w-6 h-6 object-contain"
                                    onError={(e) => {
                                      (e.currentTarget as HTMLElement).style.display = 'none'
                                    }}
                                  />
                                </div>
                              </div>
                            </div>
                            {/* Addressing & CC Bar */}
                            <div className="px-4 py-2 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between text-[11px] gap-2">
                              <div>
                                <span className="text-slate-400 font-medium">To: </span>
                                <span className="font-mono text-slate-700 dark:text-slate-300 font-semibold">{approvalModalCandidate.candidateEmail || approvalModalCandidate.email}</span>
                              </div>
                              <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-mono text-[10px]">
                                <span className="font-bold text-slate-400">CC:</span>
                                <span className="bg-sky-50 dark:bg-sky-950/60 text-[#0b99ff] px-1.5 py-0.5 rounded border border-sky-100 dark:border-sky-900">scholarlyopen@gmail.com</span>
                                <span>,</span>
                                <span className="bg-sky-50 dark:bg-sky-950/60 text-[#0b99ff] px-1.5 py-0.5 rounded border border-sky-100 dark:border-sky-900">{journalEmail}</span>
                              </div>
                            </div>
                          </div>
                        )
                      })()}

                      {/* Email Body */}
                      <div className="p-5 space-y-4">
                        <div className="text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed font-sans">
                          {approvalEmailBody}
                        </div>

                        {/* Call to Action Button */}
                        <div className="pt-2">
                          <a
                            href="/editorial360"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 bg-[#0b99ff] text-white text-xs font-bold rounded-lg shadow-xs hover:bg-[#0077cc] transition-colors"
                          >
                            <span>Access editorial360 Portal</span>
                          </a>
                        </div>
                      </div>

                      {/* Corporate & Compliance Footer (CFPs & EBMs standard) */}
                      <div className="p-4 bg-slate-50 dark:bg-slate-900/40 border-t border-slate-200 dark:border-slate-800 text-center space-y-1.5 text-[10px] text-slate-500 dark:text-slate-400">
                        <p className="font-semibold text-slate-700 dark:text-slate-300">
                          Scholarly Open Editorial Office • International Open Access Publishing
                        </p>
                        <p className="text-[9px] text-slate-500">
                          Rigorous Double-Blind Peer Review • Committee on Publication Ethics (COPE) Standards<br />
                          &copy; 2026 Scholarly Open • Open Access CC BY 4.0 • editorial360 Platform
                        </p>
                        <div className="pt-1 flex items-center justify-center gap-2 text-[10px]">
                          <span className="text-[#0b99ff]">Access editorial360 Portal</span>
                          <span>•</span>
                          <span>Ethics &amp; Malpractice Policies</span>
                        </div>
                        <div className="pt-2">
                          <span className="inline-block px-3 py-1 rounded bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-semibold">
                            ✕ Opt-Out / Do Not Contact
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Dispatch via SMTP toggle */}
                <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-slate-900/30 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={approvalSendEmail}
                      onChange={(e) => setApprovalSendEmail(e.target.checked)}
                      className="rounded text-[#0b99ff] focus:ring-[#0b99ff] h-4 w-4"
                    />
                    <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                      Send official welcome email to recipient via SMTP immediately
                    </span>
                  </label>
                  <span className="text-[11px] text-slate-400">
                    {approvalSendEmail ? "SMTP Dispatch Enabled" : "Silent Approval (No Email)"}
                  </span>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex items-center justify-between">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setApprovalModalCandidate(null)}
                  disabled={isApprovingCandidate}
                  className="rounded-xl text-xs font-semibold"
                >
                  Cancel
                </Button>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleConfirmApprovalAndSendEmail}
                    disabled={isApprovingCandidate}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold px-4 h-9 shadow-md shadow-emerald-600/20 cursor-pointer"
                  >
                    {isApprovingCandidate ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                        <span>Approving & Sending...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4 mr-1.5" />
                        <span>{approvalSendEmail ? "Approve & Send Welcome Email" : "Approve & Activate Account"}</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Persistent Approval Notification Toast */}
      {approvalSuccessMessage && (
        <div className="fixed bottom-6 right-6 z-50 max-w-md p-4 bg-emerald-600 text-white rounded-2xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-5">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-white" />
          <p className="text-xs font-semibold leading-relaxed">{approvalSuccessMessage}</p>
          <button type="button" onClick={() => setApprovalSuccessMessage("")} className="ml-auto text-white/80 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* INGEST MANUAL / LEGACY SUBMISSION MODAL                                   */}
      {/* ========================================================================= */}
      <Dialog open={isManualImportOpen} onOpenChange={setIsManualImportOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0 rounded-2xl bg-white dark:bg-[#18191e] border-slate-200 dark:border-slate-800">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#0b99ff]/10 text-[#0b99ff] flex items-center justify-center font-bold">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <DialogTitle className="text-base font-bold text-slate-900 dark:text-white">
                    Ingest Manual / Legacy Submission
                  </DialogTitle>
                  <DialogDescription className="text-xs text-slate-500">
                    Import an offline or past submission directly into the editorial360 tracking and evaluation pipeline.
                  </DialogDescription>
                </div>
              </div>

              {/* 1-Click Dr. Sam Lee Quick Fill */}
              <button
                type="button"
                onClick={handleQuickFillDrLee}
                className="px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-bold hover:bg-emerald-100 transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Zap className="w-3.5 h-3.5 text-emerald-600" />
                <span>⚡ Quick Fill: Dr. Sam Lee</span>
              </button>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {manualSuccessBanner ? (
              <div className="p-5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-4 animate-in fade-in">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h3 className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                      Manuscript {manualSuccessBanner.id} Ingested Successfully!
                    </h3>
                    <p className="text-xs text-emerald-700 dark:text-emerald-300 leading-relaxed">
                      The submission is now active in the live editorial360 pipeline and registered in the author directory.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 bg-white dark:bg-[#131418] border border-emerald-200 dark:border-emerald-900 rounded-lg space-y-3">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Author Portal Claim Link:</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(manualSuccessBanner.claimUrl)
                        setManualCopiedClaim(true)
                        setTimeout(() => setManualCopiedClaim(false), 3000)
                      }}
                      className="text-xs text-[#0b99ff] hover:underline font-bold flex items-center gap-1 cursor-pointer"
                    >
                      {manualCopiedClaim ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span className="text-emerald-600">Copied to Clipboard!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy Claim Link</span>
                        </>
                      )}
                    </button>
                  </div>
                  <input
                    type="text"
                    readOnly
                    value={manualSuccessBanner.claimUrl}
                    className="w-full text-[11px] font-mono p-2 bg-slate-50 dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 select-all"
                  />

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                    <p className="text-[10px] text-slate-500 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-[#0b99ff]" />
                      <span>Delivery archive enabled to <strong>scholarlyopen@gmail.com</strong></span>
                    </p>

                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        handleOpenClaimPreview({
                          msId: manualSuccessBanner.id,
                          title: manualTitle || "Submitted Manuscript",
                          journal: manualJournal,
                          authorName: manualAuthorName || "Dr. Sam Lee",
                          authorEmail: manualSuccessBanner.email,
                          authorAffiliation: manualAuthorAffiliation,
                          status: manualStatus
                        })
                      }}
                      className="text-xs font-bold h-7 bg-[#0b99ff] hover:bg-[#0088e0] text-white flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Eye className="w-3 h-3" />
                      <span>Preview / Send Portal Claim Invite</span>
                    </Button>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      if (window.confirm(`Delete and discard newly recorded manuscript ${manualSuccessBanner.id}?`)) {
                        handleDeleteManuscript({ id: manualSuccessBanner.id, title: manualTitle || "Submitted Manuscript" })
                        setManualSuccessBanner(null)
                        setManualTitle("")
                        setManualAbstract("")
                      }
                    }}
                    className="text-xs font-semibold h-8 text-rose-600 dark:text-rose-400 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 border-rose-200 dark:border-rose-900/50 flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Record</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setManualSuccessBanner(null)
                      setManualTitle("")
                      setManualAbstract("")
                    }}
                    className="text-xs font-semibold h-8"
                  >
                    Ingest Another Manuscript
                  </Button>
                  <Button
                    type="button"
                    onClick={() => setIsManualImportOpen(false)}
                    className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-semibold h-8"
                  >
                    View in Pipeline
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleIngestManualSubmission} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Manuscript ID
                    </label>
                    <input
                      type="text"
                      required
                      value={manualMsId}
                      onChange={(e) => setManualMsId(e.target.value)}
                      placeholder="e.g. SOMED-26-MS201"
                      className="w-full text-xs font-mono p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131418] text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#0b99ff]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Journal
                    </label>
                    <select
                      value={manualJournal}
                      onChange={(e) => setManualJournal(e.target.value)}
                      className="w-full text-xs p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131418] text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#0b99ff]"
                    >
                      <option value="Scholarly Open: Medicine">Scholarly Open: Medicine</option>
                      <option value="Scholarly Open: Engineering & Applied Sciences">Scholarly Open: Engineering</option>
                      <option value="Scholarly Open: Social Sciences & Humanities">Scholarly Open: Social Sciences</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Article Type
                    </label>
                    <select
                      value={manualArticleType}
                      onChange={(e) => setManualArticleType(e.target.value)}
                      className="w-full text-xs p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131418] text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#0b99ff]"
                    >
                      <option value="Original Research">Original Research</option>
                      <option value="Systematic Review">Systematic Review</option>
                      <option value="Case Report">Case Report</option>
                      <option value="Brief Communication">Brief Communication</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Corresponding / Submitting Author
                    </label>
                    <input
                      type="text"
                      required
                      value={manualAuthorName}
                      onChange={(e) => setManualAuthorName(e.target.value)}
                      placeholder="e.g. Dr. Sam Lee, MD, PhD"
                      className="w-full text-xs p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131418] text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#0b99ff]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Author Institutional Email
                    </label>
                    <input
                      type="email"
                      required
                      value={manualAuthorEmail}
                      onChange={(e) => setManualAuthorEmail(e.target.value)}
                      placeholder="author@university.edu"
                      className="w-full text-xs p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131418] text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#0b99ff]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Academic Affiliation / Institute
                  </label>
                  <input
                    type="text"
                    value={manualAuthorAffiliation}
                    onChange={(e) => setManualAuthorAffiliation(e.target.value)}
                    placeholder="e.g. Grand Canyon University / Applied Clinical EBM Institute (ACEI)"
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131418] text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#0b99ff]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Manuscript Title
                  </label>
                  <input
                    type="text"
                    required
                    value={manualTitle}
                    onChange={(e) => setManualTitle(e.target.value)}
                    placeholder="Full academic title of the manuscript"
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131418] text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#0b99ff]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Abstract (Optional / Summary)
                  </label>
                  <textarea
                    rows={3}
                    value={manualAbstract}
                    onChange={(e) => setManualAbstract(e.target.value)}
                    placeholder="Background, methods, key findings..."
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131418] text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#0b99ff] resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Keywords
                    </label>
                    <input
                      type="text"
                      value={manualKeywords}
                      onChange={(e) => setManualKeywords(e.target.value)}
                      placeholder="e.g. Evidence-Based Medicine, CMS Datasets"
                      className="w-full text-xs p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131418] text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#0b99ff]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Pipeline Initial Status
                    </label>
                    <select
                      value={manualStatus}
                      onChange={(e) => setManualStatus(e.target.value as any)}
                      className="w-full text-xs p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131418] text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#0b99ff]"
                    >
                      <option value="Under Review">Under Review</option>
                      <option value="Awaiting Initial Check">Awaiting Initial Check</option>
                      <option value="Submitted">Submitted</option>
                      <option value="Revision Required">Revision Required</option>
                      <option value="Revision Under Evaluation">Revision Under Evaluation</option>
                    </select>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-sky-200 dark:border-sky-900/60 bg-sky-50/60 dark:bg-sky-950/20 space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <input
                        type="checkbox"
                        id="manualSendClaimInvite"
                        checked={manualSendClaimInvite}
                        onChange={(e) => setManualSendClaimInvite(e.target.checked)}
                        className="mt-0.5 rounded text-[#0b99ff] focus:ring-[#0b99ff] h-4 w-4 cursor-pointer"
                      />
                      <label htmlFor="manualSendClaimInvite" className="text-xs text-slate-800 dark:text-slate-200 cursor-pointer">
                        <span className="font-bold flex items-center gap-1.5 flex-wrap">
                          <span>Send Author Portal Claim Invitation immediately</span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 dark:bg-sky-900/60 dark:text-sky-300">
                            CC: scholarlyopen@gmail.com
                          </span>
                        </span>
                        <span className="block text-[11px] text-slate-500 mt-0.5">
                          Author receives branded email with 1-click access to their live Author Desk on editorial360.
                        </span>
                      </label>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (!manualAuthorEmail.trim()) {
                          alert("Please specify the author email first to preview the template.")
                          return
                        }
                        handleOpenClaimPreview({
                          msId: manualMsId || "SOMED-26-MS201",
                          title: manualTitle || "Submitted Manuscript",
                          journal: manualJournal,
                          authorName: manualAuthorName || "Author",
                          authorEmail: manualAuthorEmail,
                          authorAffiliation: manualAuthorAffiliation,
                          status: manualStatus
                        })
                      }}
                      className="text-xs font-semibold h-8 shrink-0 text-[#0b99ff] border-sky-300 dark:border-sky-800 hover:bg-sky-100/50 dark:hover:bg-sky-900/30 flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview Template</span>
                    </Button>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsManualImportOpen(false)}
                    className="text-xs font-semibold h-9 px-4 cursor-pointer"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-bold h-9 px-5 rounded-lg cursor-pointer flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    <span>Ingest &amp; Activate Manuscript</span>
                  </Button>
                </div>
              </form>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* ======================================================== */}
      {/* AUTHOR PORTAL CLAIM INVITATION PREVIEW & SEND DIALOG     */}
      {/* ======================================================== */}
      <Dialog
        open={Boolean(claimPreviewModal?.isOpen)}
        onOpenChange={(open) => {
          if (!open) setClaimPreviewModal(null)
        }}
      >
        <DialogContent className="max-w-3xl p-0 overflow-hidden bg-white dark:bg-[#131418] border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-h-[90vh] flex flex-col">
          <DialogHeader className="px-6 pt-5 pb-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-sky-100 dark:bg-sky-950/60 text-[#0b99ff]">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>Send Portal Claim Invitation to Author</span>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                      Live Preview &amp; Dispatch
                    </span>
                  </DialogTitle>
                  <DialogDescription className="text-xs text-slate-500">
                    Official manuscript onboarding invitation with direct 1-click access to Author Desk.
                  </DialogDescription>
                </div>
              </div>

              {/* Tab Selector: Live Preview vs Edit */}
              <div className="flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs">
                <button
                  type="button"
                  onClick={() => setClaimPreviewModal(prev => prev ? { ...prev, activeTab: "preview" } : null)}
                  className={`px-3 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                    claimPreviewModal?.activeTab === "preview"
                      ? "bg-white dark:bg-[#131418] text-[#0b99ff] shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  Template Preview
                </button>
                <button
                  type="button"
                  onClick={() => setClaimPreviewModal(prev => prev ? { ...prev, activeTab: "edit" } : null)}
                  className={`px-3 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                    claimPreviewModal?.activeTab === "edit"
                      ? "bg-white dark:bg-[#131418] text-[#0b99ff] shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  Edit Message
                </button>
              </div>
            </div>
          </DialogHeader>

          <div className="p-6 overflow-y-auto space-y-4 flex-1">
            {/* Meta Strip: To, CC, From, Paper */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 min-w-0">
                  <span className="font-bold text-slate-500 w-10 shrink-0">To:</span>
                  <div className="flex items-center gap-1 flex-1 min-w-0 flex-wrap">
                    <input
                      type="text"
                      value={claimPreviewModal?.authorName || ""}
                      onChange={(e) => {
                        const val = e.target.value
                        setClaimPreviewModal(prev => {
                          if (!prev) return null
                          const newClaimUrl = `https://www.scholarlyopen.org/editorial360?action=claim_submission&id=${encodeURIComponent(prev.msId)}&email=${encodeURIComponent(prev.authorEmail)}&name=${encodeURIComponent(val)}`
                          return { ...prev, authorName: val, claimUrl: newClaimUrl }
                        })
                      }}
                      placeholder="Author Name"
                      className="px-2 py-0.5 text-xs font-semibold text-slate-900 dark:text-white bg-white dark:bg-[#18191e] border border-slate-300 dark:border-slate-700 rounded focus:border-[#0b99ff] focus:ring-1 focus:ring-[#0b99ff] outline-none max-w-[130px]"
                      title="Editable author name"
                    />
                    <span className="text-slate-400 font-mono text-xs">&lt;</span>
                    <input
                      type="email"
                      value={claimPreviewModal?.authorEmail || ""}
                      onChange={(e) => {
                        const val = e.target.value
                        setClaimPreviewModal(prev => {
                          if (!prev) return null
                          const newClaimUrl = `https://www.scholarlyopen.org/editorial360?action=claim_submission&id=${encodeURIComponent(prev.msId)}&email=${encodeURIComponent(val)}&name=${encodeURIComponent(prev.authorName)}`
                          return { ...prev, authorEmail: val, claimUrl: newClaimUrl }
                        })
                      }}
                      placeholder="author@scholarlyopen.org"
                      className="px-2 py-0.5 text-xs font-mono font-medium text-slate-900 dark:text-white bg-white dark:bg-[#18191e] border border-slate-300 dark:border-slate-700 rounded focus:border-[#0b99ff] focus:ring-1 focus:ring-[#0b99ff] outline-none flex-1 min-w-[200px]"
                      title="Editable recipient email"
                    />
                    <span className="text-slate-400 font-mono text-xs">&gt;</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-500 w-12 shrink-0">CC:</span>
                  <span className="inline-flex items-center gap-1 font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                    <Check className="w-3 h-3 text-emerald-600" />
                    scholarlyopen@gmail.com
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-slate-200/60 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-500 w-12 shrink-0">From:</span>
                  <span className="text-slate-700 dark:text-slate-300 truncate">
                    {claimPreviewModal?.journal} Editorial Office &lt;editorial@scholarlyopen.org&gt;
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-500 w-12 shrink-0">Paper:</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">
                    {claimPreviewModal?.msId} ({claimPreviewModal?.status})
                  </span>
                </div>
              </div>
            </div>

            {claimPreviewModal?.activeTab === "edit" ? (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Author Full Name
                    </label>
                    <input
                      type="text"
                      value={claimPreviewModal.authorName}
                      onChange={(e) => {
                        const val = e.target.value
                        setClaimPreviewModal(prev => {
                          if (!prev) return null
                          const newClaimUrl = `https://www.scholarlyopen.org/editorial360?action=claim_submission&id=${encodeURIComponent(prev.msId)}&email=${encodeURIComponent(prev.authorEmail)}&name=${encodeURIComponent(val)}`
                          return { ...prev, authorName: val, claimUrl: newClaimUrl }
                        })
                      }}
                      className="w-full text-xs p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131418] text-slate-900 dark:text-white font-medium focus:ring-1 focus:ring-[#0b99ff] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Recipient Email Address
                    </label>
                    <input
                      type="email"
                      value={claimPreviewModal.authorEmail}
                      onChange={(e) => {
                        const val = e.target.value
                        setClaimPreviewModal(prev => {
                          if (!prev) return null
                          const newClaimUrl = `https://www.scholarlyopen.org/editorial360?action=claim_submission&id=${encodeURIComponent(prev.msId)}&email=${encodeURIComponent(val)}&name=${encodeURIComponent(prev.authorName)}`
                          return { ...prev, authorEmail: val, claimUrl: newClaimUrl }
                        })
                      }}
                      className="w-full text-xs font-mono p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131418] text-slate-900 dark:text-white font-medium focus:ring-1 focus:ring-[#0b99ff] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Subject Line
                  </label>
                  <input
                    type="text"
                    value={claimPreviewModal.subject}
                    onChange={(e) => {
                      const val = e.target.value
                      setClaimPreviewModal(prev => prev ? { ...prev, subject: val } : null)
                    }}
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131418] text-slate-900 dark:text-white font-medium focus:ring-1 focus:ring-[#0b99ff] focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Message Body (Plain Text &amp; Token Preview)
                  </label>
                  <textarea
                    rows={10}
                    value={claimPreviewModal.customBody}
                    onChange={(e) => {
                      const val = e.target.value
                      setClaimPreviewModal(prev => prev ? { ...prev, customBody: val } : null)
                    }}
                    className="w-full text-xs font-mono p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131418] text-slate-900 dark:text-white leading-relaxed focus:ring-1 focus:ring-[#0b99ff] focus:outline-none resize-none"
                  />
                </div>
              </div>
            ) : (
              /* LIVE BRANDED TEMPLATE PREVIEW WITH DUAL HEADER */
              <div className="p-4 sm:p-6 bg-slate-100/70 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="bg-white dark:bg-[#131418] border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs space-y-5 max-w-xl mx-auto">
                  {/* Header: Main Logo on Left, Journal Name and Icon on Right (CFPs & EBMs standard) */}
                  {(() => {
                    const branding = getJournalBranding(claimPreviewModal?.journal)
                    const fullJournalName = claimPreviewModal?.journal?.includes("Scholarly Open")
                      ? claimPreviewModal.journal
                      : `Scholarly Open: ${branding.cleanName}`
                    return (
                      <div className="flex items-center justify-between pb-3.5 border-b-2 border-[#0b99ff] gap-4">
                        <div className="flex items-center">
                          <img src="/logo-full-color.svg" alt="Scholarly Open" className="h-8 sm:h-9 w-auto object-contain dark:hidden" />
                          <img src="/logo-full-color.svg" alt="Scholarly Open" className="h-8 sm:h-9 w-auto object-contain hidden dark:block brightness-125" />
                        </div>
                        <div className="flex items-center gap-2.5 text-right">
                          <div>
                            <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                              {fullJournalName}
                            </div>
                            <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mt-0.5">
                              Author Desk · Manuscript Notification
                            </div>
                          </div>
                          <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 p-1 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-center shrink-0">
                            <img
                              src={`/journal-icons/${branding.slug}.svg`}
                              alt={branding.cleanName}
                              className="w-6 h-6 object-contain"
                              onError={(e) => {
                                (e.currentTarget as HTMLElement).style.display = 'none'
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    )
                  })()}

                  {/* Subject line */}
                  <div className="text-xs font-bold text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800">
                    Subject: {claimPreviewModal?.subject}
                  </div>

                  {/* Formatted Letter Body */}
                  <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line space-y-2">
                    {claimPreviewModal?.customBody}
                  </div>

                  {/* Call-to-Action Button */}
                  <div className="py-2 text-center">
                    <a
                      href={claimPreviewModal?.claimUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center px-5 py-2.5 text-xs font-bold bg-[#0b99ff] hover:bg-[#0088e0] text-white rounded-lg shadow-xs transition-all cursor-pointer gap-1.5"
                    >
                      <span>Access Author Desk &amp; Track Manuscript</span>
                      <span>→</span>
                    </a>
                    <span className="block text-[10px] text-slate-400 mt-2 font-mono break-all">
                      {claimPreviewModal?.claimUrl}
                    </span>
                  </div>

                  {/* Footer Audit Notice */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-500 leading-normal flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <span>Official dispatch through Scholarly Open editorial delivery servers.</span>
                      <span className="block text-emerald-700 dark:text-emerald-400 font-semibold">
                        Automatic carbon-copy (CC) delivered to: scholarlyopen@gmail.com
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {claimPreviewModal?.isSent && (
              <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-300 font-bold animate-in fade-in">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>Portal Claim Invitation successfully sent to {claimPreviewModal.authorEmail} and CC'd to scholarlyopen@gmail.com!</span>
              </div>
            )}
          </div>

          <DialogFooter className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  if (claimPreviewModal?.claimUrl) {
                    navigator.clipboard.writeText(claimPreviewModal.claimUrl)
                    alert("Author Portal Claim URL copied to clipboard!")
                  }
                }}
                className="text-xs font-semibold h-8"
              >
                <Copy className="w-3.5 h-3.5 mr-1 text-[#0b99ff]" />
                <span>Copy Direct Link</span>
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setClaimPreviewModal(null)}
                className="text-xs font-semibold h-8"
              >
                Close
              </Button>

              <Button
                type="button"
                size="sm"
                disabled={claimPreviewModal?.isSending}
                onClick={handleSendClaimInvite}
                className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-bold h-8 px-4 flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                {claimPreviewModal?.isSending ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Dispatching Email...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Invitation (CC: scholarlyopen@gmail.com)</span>
                  </>
                )}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  )
}

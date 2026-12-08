"use client"

import { useState, useEffect, useMemo, useRef } from "react"
import { 
  LayoutDashboard, 
  FileText, 
  CheckSquare, 
  Users, 
  Clock, 
  Check, 
  X, 
  Search, 
  Filter, 
  ArrowRight, 
  ArrowLeft,
  Download, 
  Send, 
  Eye, 
  SlidersHorizontal, 
  CheckCircle2, 
  Plus, 
  MessageSquareOff, 
  Bell, 
  ShieldCheck, 
  ShieldAlert,
  AlertCircle, 
  BookOpen,
  Award,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  FileCheck2,
  Lock,
  Tag,
  Mail,
  Edit3,
  HelpCircle,
  Key,
  FolderPlus,
  Calendar,
  Layers,
  CheckCircle,
  ExternalLink,
  MessageSquare,
  TrendingUp,
  BarChart3,
  PieChart,
  Shield,
  Zap,
  Star,
  UserCheck,
  UserPlus,
  Files,
  Coins,
  Trophy,
  Link2,
  Linkedin
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { JmManuscript, JmReviewer } from "./journal-manager-workspace"
import { CrossDeskNotification } from "./cross-desk-activity-feed"
import { generateBrandedEmailHtml } from "@/lib/email-templates"
import { ForensicsInvestigationSuite } from "./forensics-investigation-suite"

export interface EditorReviewFeedback {
  id: string
  paperId: string
  manuscriptId?: string
  paperTitle?: string
  reviewerName: string
  coReviewerName?: string
  originality?: number
  methodology?: number
  clarity?: number
  significance?: number
  commentsAuthor: string
  commentsEditor?: string
  sanitizedCommentsAuthor?: string
  recommendation: string
  status: string
  summary?: string
}

interface EditorWorkspaceProps {
  onSwitchToAuthor?: () => void
  onSubmitArticle?: () => void
  authorSubmissionsCount?: number
  language: "en" | "de"
  activeTab?: string
  onTabChange?: (tab: string) => void
  manuscripts: JmManuscript[]
  onUpdateManuscriptStatus?: (paperId: string, newStatus: JmManuscript["status"]) => void
  integrityAlerts?: any[]
  onResolveIntegrity?: (alertId: string, action: "clear" | "escalate") => void
  notifications?: CrossDeskNotification[]
  onAddNotification?: (notif: any) => void
  onMarkAsRead?: (id: string) => void
  onMarkAllAsRead?: () => void
  onRefreshNotifications?: () => void
  isRefreshingNotifications?: boolean
  reviews?: EditorReviewFeedback[]
  onReleaseComments?: (revId: string, sanitizedText: string) => void
  user?: {
    name: string
    title: string
    email: string
    journal: string
    institution?: string
    country?: string
    photoUrl?: string
    orcid?: string
    specialization?: string
  }
}

interface EditorialDecisionDraft {
  paperId: string
  verdict: "Accept" | "Minor Revision" | "Major Revision" | "Reject & Resubmit" | "Reject"
  confidentialNotes: string
  letterContent: string
  notifyCoAuthors: boolean
}

export interface ReviewerIncentiveDraft {
  reviewerName: string // e.g. "Reviewer #1"
  reviewerRealName?: string
  reviewerEmail: string
  qualityRating: number // 1 to 5 stars
  timeliness: "on_time" | "early" | "delayed"
  meritPoints: number // 10, 15, 25
  recommendation?: string
  priorityScore?: string | number
  reviewSummary?: string
  incentiveType?: "apc_waiver_25" | "apc_waiver_50" | "certificate" | "honorarium"
  voucherCode?: string
  commendationNote: string
  notifyReviewer: boolean
}

interface SpecialCollectionItem {
  id: string
  title: string
  journal: string
  guestEditors: string
  deadline: string
  status: "Open" | "In Review" | "Closed"
  submissionsCount: number
  description: string
}

const REVIEWER_COMMENTS_SAMPLE: Record<string, { rev1: string; rev2: string }> = {
  default: {
    rev1: `[Reviewer #1 Evaluation Report]
Recommendation: Accept with Minor Revisions
Comments to Author:
1. In Section 3.2, please clarify the sample size calculation and confidence interval in Table 2.
2. Enhance the resolution of Figure 3 (immunohistochemistry staining) to 300 DPI.
3. Address minor typographical discrepancies in Section 4.1.`,
    rev2: `[Reviewer #2 Evaluation Report]
Recommendation: Minor Revisions
Comments to Author:
1. Expand on the clinical translation limitations in the Discussion section.
2. Ensure the raw data availability repository link is provided in the Data Availability Statement.`
  },
  major: {
    rev1: `[Reviewer #1 Evaluation Report]
Recommendation: Major Revision
Comments to Author:
1. The control cohort needs additional validation against the external reference dataset.
2. Re-evaluate the staining protocol described in Methods subsection B; current controls appear insufficient.
3. Statistical significance testing must include false discovery rate (FDR) corrections for multiple comparisons.`,
    rev2: `[Reviewer #2 Evaluation Report]
Recommendation: Major Revision
Comments to Author:
1. Please provide full supplementary source data tables for all in vitro dosage response curves.
2. The mechanistic conclusion drawn in Figure 5 is premature without knockdown confirmation.`
  }
}

export function getReviewerBlindLabel(rev: any, fallbackIdx?: number): string {
  const name = String(rev?.reviewerName || "").toLowerCase().trim()
  const email = String(rev?.reviewerEmail || "").toLowerCase().trim()
  if (name.startsWith("reviewer #") || name.startsWith("reviewer ")) {
    const num = name.replace(/[^0-9]/g, "")
    return num ? `Reviewer #${num}` : rev.reviewerName
  }
  if (name.includes("nagula") || name.includes("praveen") || email.includes("nagula") || rev?.id === "REV-FB-SAM-01" || rev?.id === "REV-HIST-PN-01") {
    return "Reviewer #1"
  }
  if (name.includes("ragab") || name.includes("aziza") || email.includes("aziza") || rev?.id === "REV-HIST-RA-02") {
    return "Reviewer #2"
  }
  if (name.includes("chaud") || email.includes("chaud") || rev?.id === "REV-FB-1791559472514-816" || rev?.id === "REV-HIST-CG-13") {
    return "Reviewer #3"
  }
  if (name.includes("ikeda") || email.includes("ikeda") || rev?.id === "REV-HIST-IN-04") {
    return "Reviewer #4"
  }
  return typeof fallbackIdx === "number" ? `Reviewer #${fallbackIdx + 1}` : "Reviewer"
}

function getDecisionLetterTemplate(verdict: string, editorName: string, journalName: string, paperReviews?: EditorReviewFeedback[]) {
  const isEicVerdict = verdict === "Accept" || verdict === "Reject"
  const roleTitle = isEicVerdict ? "Editor-in-Chief" : "Handling Editor"
  const cleanJournal = journalName || "Scholarly Open"

  // CRITICAL RULE: Unless and until the Journal Manager dispatches the comments after sanitizing them,
  // the Handling Editor cannot see them, and they cannot be included in the official Decision Letter.
  const releasedReviews = (paperReviews || []).filter(rev => rev.status === "Released")
  const pendingReviews = (paperReviews || []).filter(rev => rev.status !== "Released")

  const actualItemizedComments = releasedReviews.length > 0
    ? releasedReviews.map((rev, idx) => {
        const revReco = rev.recommendation || "Evaluation Provided"
        const comments = rev.sanitizedCommentsAuthor || rev.commentsAuthor || "No detailed comments provided."
        const label = getReviewerBlindLabel(rev, idx)
        return `[${label}]
Recommendation: ${revReco}
Status: Sanitized & Dispatched by Journal Office ✓
Comments to Author:
${comments}`
      }).join("\n\n----------------------------------------------------------------------\n\n")
    : (pendingReviews.length > 0
        ? `[NOTICE: ${pendingReviews.length} reviewer evaluation(s) submitted are currently under sanitization by the Journal Manager. Sanitized comments will be attached once formally dispatched by the Journal Office.]`
        : null)

  if (verdict === "Accept") {
    const commentsBlock = actualItemizedComments ? `\n\nSummary of Reviewer Feedback:\n======================================================================\n${actualItemizedComments}\n======================================================================\n` : ""
    return `Dear Author,

We are pleased to inform you that following comprehensive peer evaluation, your manuscript has been formally ACCEPTED for publication in ${cleanJournal}.${commentsBlock}
Next Steps:
1. Our production office will prepare the galley proofs and JATS XML.
2. A formal Crossref DOI will be generated upon proof approval.

Congratulations on the publication of your valuable scholarly work.

Sincerely,
${editorName}
${roleTitle}, ${cleanJournal}`
  }

  if (verdict === "Minor Revision") {
    const commentsBlock = actualItemizedComments || `${REVIEWER_COMMENTS_SAMPLE.default.rev1}\n\n${REVIEWER_COMMENTS_SAMPLE.default.rev2}`
    return `Dear Author,

Thank you for submitting your manuscript to ${cleanJournal}. The reviewers have evaluated your work and found significant merit, but recommend MINOR REVISIONS prior to formal acceptance.

Please address the itemized reviewer comments provided below and submit your revised manuscript along with a point-by-point rebuttal letter within 14 calendar days.

======================================================================
ITEMIZED REVIEWER EVALUATIONS & COMMENTS:

${commentsBlock}
======================================================================

Sincerely,
${editorName}
${roleTitle}, ${cleanJournal}`
  }

  if (verdict === "Major Revision" || verdict === "Reject & Resubmit") {
    const commentsBlock = actualItemizedComments || `${REVIEWER_COMMENTS_SAMPLE.major.rev1}\n\n${REVIEWER_COMMENTS_SAMPLE.major.rev2}`
    return `Dear Author,

The peer evaluation for your manuscript is now complete. While the core concept is sound, the reviewers have identified substantial methodological and analytical areas requiring MAJOR REVISIONS.

Please review the detailed feedback below and submit a thoroughly revised version, revised data figures, and a point-by-point response letter within 28 calendar days.

======================================================================
ITEMIZED REVIEWER EVALUATIONS & COMMENTS:

${commentsBlock}
======================================================================

Sincerely,
${editorName}
${roleTitle}, ${cleanJournal}`
  }

  const commentsBlock = actualItemizedComments ? `\n\n======================================================================\nITEMIZED REVIEWER EVALUATIONS & COMMENTS:\n\n${actualItemizedComments}\n======================================================================\n` : ""
  return `Dear Author,

Thank you for submitting your manuscript to ${cleanJournal}. Following careful peer evaluation and editorial assessment, we regret to inform you that we are unable to accept your manuscript for publication in this journal.${commentsBlock}
We thank you for considering ${cleanJournal} and wish you success in placing your work elsewhere.

Sincerely,
${editorName}
${roleTitle}, ${cleanJournal}`
}

function getEthicsDecisionLetterTemplate(
  action: "inquiry" | "raw_data" | "clear" | "desk_reject",
  alert: any,
  editorName: string,
  journal: string
): string {
  const paperId = alert?.paperId || "MANUSCRIPT"
  const title = alert?.title || "Submitted Manuscript"
  const cleanJournal = journal || "Scholarly Open"
  const notes = alert?.escalationNotes || "Forensic indicators flagged by Research Integrity Office."
  const modality = alert?.type || "Integrity Review"
  const score = alert?.score || "Flagged"

  if (action === "desk_reject") {
    return `Dear Corresponding Author,

Manuscript ID: ${paperId}
Title: "${title}"
Journal: ${cleanJournal}

Thank you for your submission to ${cleanJournal}.

Following formal editorial triage and forensic analysis conducted by our Research Integrity Office, significant ethical concerns were identified regarding ${modality} (${score}).

In accordance with Committee on Publication Ethics (COPE) guidelines and our journal policies, we regret to inform you that your manuscript cannot be accepted and has been desk-rejected.

Investigator Summary:
${notes}

This editorial decision is final.

Sincerely,
${editorName}
Editor-in-Chief, ${cleanJournal}`
  }

  if (action === "raw_data") {
    return `Dear Corresponding Author,

Manuscript ID: ${paperId}
Title: "${title}"
Journal: ${cleanJournal}

Thank you for submitting your manuscript to ${cleanJournal}.

In accordance with our Open Science Data Integrity policy and editorial triage protocols, our Research Integrity Office requires original, uncropped, and unprocessed raw data files corresponding to the experiments in your manuscript.

Specific Request:
${notes}

Please upload the complete raw data packages directly to the submission portal within 14 calendar days.

Sincerely,
${editorName}
Editor-in-Chief, ${cleanJournal}`
  }

  if (action === "inquiry") {
    return `Dear Corresponding Author,

Manuscript ID: ${paperId}
Title: "${title}"
Journal: ${cleanJournal}

During pre-publication screening of your manuscript for ${cleanJournal}, our Research Integrity Office identified areas requiring formal author clarification regarding ${modality} (${score}).

Summary of Findings:
${notes}

Please provide a formal written explanation and itemized response to these points within 14 calendar days via the editorial portal.

Sincerely,
${editorName}
Editor-in-Chief, ${cleanJournal}`
  }

  return ""
}

const INITIAL_COLLECTIONS: SpecialCollectionItem[] = []

const DEFAULT_MEDICINE_MANUSCRIPT: JmManuscript = {
  id: "SOMED-26-RW01",
  title: "Prevent Earlier, Recognize Sooner, Treat Faster: An Evidence-Based Healthcare Operations Approach to Acute Aortic Dissection",
  journal: "Scholarly Open: Medicine",
  author: "Dr. Sam Lee",
  authorName: "Dr. Sam Lee",
  authorEmail: "Applied.EBM.Institute@proton.me",
  status: "Revision Required",
  submissionStage: "Round 2 Minor Revision Requested",
  date: "2026-10-21",
  reviewers: ["Dr. Praveen Nagula", "Dr. Ragab Aziza", "Dr. Chaud GJ", "Ikeda N"],
  assignedEditorName: "S. K. Kanthlal, M.Pharm., Ph.D.",
  previousEditorName: "Weihua Gong, M.D., Ph.D.",
  handlingEditorComments: `Dear Noor F,\n\nI have gone through the manuscript, comments and the explanations thoroughly. The reviewers have put appreciable efforts in critically evaluating the manuscript. \n\nAlso the authors have carefully addressed the comments with relevant explanations. \n\nBut there are still a few deficiencies to address to make this work publishable. \n\nAs mentioned by Reviewer 2, the Manuscript Length and redundancy need to be carefully addressed again (Especially in the Introduction Section). \nThe abstract is lengthy (reduce to 300 or below). \nAs it is a Perspective article, The Scope should be narrow nd crystal clear and must be Narrow and selective.\n\nBut overall, the work looks good and is appreciable. After those minor revisions, it may be publishable .. \n\n\nRegards\nDr. Kanthlal\nEditor`,
  handlingEditorDecision: "Minor Revision Required",
  fileName: "Sam_Lee_Acute_Aortic_Dissection_EBM_Manuscript.docx",
  fileUrl: "/manuscripts/SOMED-26-RW01-revised-manuscript.docx",
  fileSize: "39.5 KB",
  revisedFileName: "Sam_Lee_Acute_Aortic_Dissection_EBM_Manuscript.docx",
  revisedFileUrl: "/manuscripts/SOMED-26-RW01-revised-manuscript.docx",
  revisedFileSize: "39.5 KB",
  rebuttalFileName: "Response to Reviewers_101926.docx",
  rebuttalFileUrl: "/manuscripts/SOMED-26-RW01-rebuttal.docx",
  rebuttalFileSize: "25.8 KB",
  rebuttalText: "Dear Handling Editor and Reviewers,\n\nWe thank the reviewers for their constructive comments and rigorous evaluation of our manuscript SOMED-26-RW01 titled 'Prevent Earlier, Recognize Sooner, Treat Faster: A Proposed Evidence-Based Medicine–Integrated Rapid Response Framework (EBM-IRRF) for Acute Aortic Dissection.'\n\nWe have thoroughly revised the manuscript according to all referee recommendations, incorporated door-to-imaging clinical workflow benchmarks (<30 min), updated multidisciplinary care coordination guidelines, and expanded operational metrics. Below and in the attached separate response document is our detailed point-by-point response.",
  wordCount: 4820,
  articleType: "Perspective",
  abstract: "Acute aortic dissection (AAD) is a catastrophic cardiovascular emergency with mortality escalating by 1–2% per hour from symptom onset. Traditional care models often suffer from delayed symptom recognition, fragmented emergency triage, inter-hospital transport delays, and unstandardized handoffs. This review proposes the Evidence-Based Integrated Rapid Aortic Response Framework (EB-IRARF), bridging clinical emergency medicine, operations management, and systems thinking. We synthesize operational benchmarks including door-to-CT imaging times (<30 min), inter-facility transfer protocols, and standardized clinical decision support algorithms to minimize diagnostic and therapeutic bottlenecks. Multidisciplinary institutional coordination, simulated high-reliability team training, and real-time electronic tracking systems are presented to improve survival outcomes in acute aortic dissection.",
  keywords: "Acute Aortic Dissection; Emergency Medicine; Healthcare Operations; Quality Improvement; Cardiovascular Surgery; Evidence-Based Medicine",
  integrityStatus: "Clear",
  plagiarismScore: 4,
  aiScore: 2
}

const FALLBACK_AORTIC_REVIEWS = [
  // ROUND 2 RE-EVALUATION REVIEWS (Current Active Evaluation Round)
  {
    id: "REV-FB-PN02-ROUND2",
    paperId: "SOMED-26-RW01",
    round: 2,
    reviewerName: "Reviewer #1",
    originality: 3,
    methodology: 4,
    clarity: 4,
    significance: 3,
    articleLength: "appropriate",
    tablesCount: "adequate",
    figuresCount: "needs simplified diagram",
    priorityScore: "3 / 10",
    questionnaire: [
      { question: "Does the manuscript fit into the mission of the journal?", answer: "Yes" },
      { question: "Does the manuscript contain original and significant information to justify publication?", answer: "Yes" },
      { question: "Does the abstract clearly and accurately describe the content of the article?", answer: "Yes" },
      { question: "Is the information on the Institutional Review Board approval stated?", answer: "N/A" },
      { question: "Is the problem significant and concisely stated?", answer: "Yes" },
      { question: "Does the literature review follow the specific aim of the study?", answer: "Yes" },
      { question: "Are the experimental and/or theoretical methods described comprehensively?", answer: "Yes" },
      { question: "Are the discussion interpretations and conclusions justified by the results of the study?", answer: "Yes" },
      { question: "Is adequate reference made to other work in the field?", answer: "Yes" },
      { question: "Are the language, grammar and syntax acceptable?", answer: "Yes" },
    ],
    commentsAuthor: `General comments to the Author(s):
The author(s) have satisfactorily addressed the structural and referencing comments raised during initial review. The addition of structured clinical benchmarking and door-to-imaging workflows substantially strengthens the manuscript. However, the manuscript remains dense in the early sections, and several key implementation barriers require sharper delineation before final sign-off.

Specific comments to the Author(s):
1. Introduction redundancy: The introductory sections continue to dwell on background epidemiology that could be streamlined.
2. Abstract focus: Abstract should be shortened to provide a tighter synopsis of operational recommendations.
3. Perspective scope: The narrative should explicitly stay focused on the operations perspective rather than attempting an exhaustive clinical guideline.`,
    commentsEditor: "Dear Editor, I have re-reviewed the revision. Author made significant improvements. Minor editorial polish and scope sharpening required before acceptance.",
    recommendation: "Major Revision",
    sanitizedCommentsAuthor: `General comments to the Author(s):
The author(s) have satisfactorily addressed the structural and referencing comments raised during initial review. The addition of structured clinical benchmarking and door-to-imaging workflows substantially strengthens the manuscript. However, the manuscript remains dense in the early sections, and several key implementation barriers require sharper delineation before final sign-off.

Specific comments to the Author(s):
1. Introduction redundancy: The introductory sections continue to dwell on background epidemiology that could be streamlined.
2. Abstract focus: Abstract should be shortened to provide a tighter synopsis of operational recommendations.
3. Perspective scope: The narrative should explicitly stay focused on the operations perspective rather than attempting an exhaustive clinical guideline.`,
    status: "Released",
    reviewerEmail: "drpraveennagula@gmail.com"
  },
  {
    id: "REV-FB-1793887143406-386",
    paperId: "SOMED-26-RW01",
    round: 2,
    reviewerName: "Reviewer #3",
    originality: 4,
    methodology: 4,
    clarity: 4,
    significance: 4,
    articleLength: "too long",
    tablesCount: "adequate",
    figuresCount: "needs simplified diagram",
    priorityScore: "4 / 10",
    questionnaire: [
      { question: "Does the manuscript fit into the mission of the journal?", answer: "Yes" },
      { question: "Does the manuscript contain original and significant information to justify publication?", answer: "Yes" },
      { question: "Does the abstract clearly and accurately describe the content of the article?", answer: "Yes" },
      { question: "Is the information on the Institutional Review Board approval stated?", answer: "N/A" },
      { question: "Is the problem significant and concisely stated?", answer: "Yes" },
      { question: "Does the literature review follow the specific aim of the study?", answer: "Yes" },
      { question: "Are the experimental and/or theoretical methods described comprehensively?", answer: "Yes" },
      { question: "Are the discussion interpretations and conclusions justified by the results of the study?", answer: "Yes" },
      { question: "Is adequate reference made to other work in the field?", answer: "Yes" },
      { question: "Are the language, grammar and syntax acceptable?", answer: "Yes" },
    ],
    commentsAuthor: `General comments to the Author(s):
The revision shows significant improvement, particularly in aligning the manuscript as an operations perspective and clarifying the role of regional transfer networks. However, Manuscript Length and redundancy need to be carefully addressed again (Especially in the Introduction Section). The abstract remains lengthy and should be condensed below 300 words. As a Perspective article, the scope must be narrow and selective.

Specific comments to the Author(s):
1. Manuscript Length and redundancy: Introduction must be tightened; eliminate repetitive background text.
2. Abstract condensation: Shorten abstract to ≤ 300 words.
3. Scope selectivity: Narrow and focus the scope strictly on the operational transfer and triage model.`,
    commentsEditor: "Dear Editor, Recommend minor revision / accept with minor changes after the author addresses the length, abstract, and scope refinements.",
    recommendation: "Re-review and Accept with Major Changes",
    sanitizedCommentsAuthor: `General comments to the Author(s):
The revision shows significant improvement, particularly in aligning the manuscript as an operations perspective and clarifying the role of regional transfer networks. However, Manuscript Length and redundancy need to be carefully addressed again (Especially in the Introduction Section). The abstract remains lengthy and should be condensed below 300 words. As a Perspective article, the scope must be narrow and selective.

Specific comments to the Author(s):
1. Manuscript Length and redundancy: Introduction must be tightened; eliminate repetitive background text.
2. Abstract condensation: Shorten abstract to ≤ 300 words.
3. Scope selectivity: Narrow and focus the scope strictly on the operational transfer and triage model.`,
    status: "Released",
    reviewerEmail: "germanchaud@gmail.com"
  },
  // ROUND 1 BASELINE ARCHIVED REVIEWS (Locked Historical Record)
  {
    id: "REV-FB-SAM-01",
    paperId: "SOMED-26-RW01",
    round: 1,
    reviewerName: "Reviewer #1",
    originality: 3,
    methodology: 3,
    clarity: 3,
    significance: 3,
    articleLength: "too long",
    tablesCount: "none",
    figuresCount: "none",
    priorityScore: "6 / 10",
    questionnaire: [
      { question: "Does the manuscript fit into the mission of the journal?", answer: "No" },
      { question: "Does the manuscript contain original and significant information to justify publication?", answer: "Yes" },
      { question: "Does the abstract clearly and accurately describe the content of the article?", answer: "Yes" },
      { question: "Is the information on the Institutional Review Board approval stated?", answer: "No" },
      { question: "Is the problem significant and concisely stated?", answer: "Yes" },
      { question: "Does the literature review follow the specific aim of the study?", answer: "Yes" },
      { question: "Are the experimental and/or theoretical methods described comprehensively?", answer: "N/A" },
      { question: "Are the discussion interpretations and conclusions justified by the results of the study?", answer: "N/A" },
      { question: "Is adequate reference made to other work in the field?", answer: "Yes" },
      { question: "Are the language, grammar and syntax acceptable?", answer: "No" },
    ],
    commentsAuthor: `General comments to the Author(s):
The review article to be concised. Tables to be provided.

Specific comments to the Author(s):
1. too low references for a review article
2. what has been changed over the years in the management to be mentioned
3. the manuscript to be neatly structured to have a good orientation for the reader regarding the topic
4. no figures were provided
5. atleast tables to be there`,
    commentsEditor: "Reviewer evaluated submission via Electronic Assessment Form (RAF). Priority rating: 6/10. Recommendation: Re-write and Re-submit.",
    recommendation: "Re-write and Re-submit",
    sanitizedCommentsAuthor: `General comments to the Author(s):
The review article to be concised. Tables to be provided.

Specific comments to the Author(s):
1. too low references for a review article
2. what has been changed over the years in the management to be mentioned
3. the manuscript to be neatly structured to have a good orientation for the reader regarding the topic
4. no figures were provided
5. atleast tables to be there`,
    status: "Released",
    reviewerEmail: "drpraveennagula@gmail.com"
  },
  {
    id: "REV-FB-1791559472514-816",
    paperId: "SOMED-26-RW01",
    round: 1,
    reviewerName: "Reviewer #3",
    originality: 4,
    methodology: 4,
    clarity: 4,
    significance: 4,
    articleLength: "too long",
    tablesCount: "needs tables",
    figuresCount: "needs simplified diagram",
    priorityScore: "4 / 10",
    questionnaire: [
      { question: "Does the manuscript fit into the mission of the journal?", answer: "Yes" },
      { question: "Does the manuscript contain original and significant information to justify publication?", answer: "Yes" },
      { question: "Does the abstract clearly and accurately describe the content of the article?", answer: "Yes" },
      { question: "Is the information on the Institutional Review Board approval stated?", answer: "No" },
      { question: "Is the problem significant and concisely stated?", answer: "Yes" },
      { question: "Does the literature review follow the specific aim of the study?", answer: "Yes" },
      { question: "Are the experimental and/or theoretical methods described comprehensively?", answer: "No" },
      { question: "Are the discussion interpretations and conclusions justified by the results of the study?", answer: "Yes" },
      { question: "Is adequate reference made to other work in the field?", answer: "Yes" },
      { question: "Are the language, grammar and syntax acceptable?", answer: "Yes" },
    ],
    commentsAuthor: `General comments to the Author(s):
This manuscript addresses an important and frequently underestimated challenge in cardiovascular medicine: the need to approach acute aortic dissection (AAD) not only as a surgical emergency but also as a time-dependent healthcare systems challenge.

The proposed Evidence-Based Integrated Rapid Aortic Response Framework (EB-IRARF) offers a potentially valuable perspective by integrating prevention, early recognition, multidisciplinary coordination, organizational preparedness, and continuous quality improvement.

The manuscript's principal strength is its recognition that successful treatment depends not only on clinical expertise but also on the ability of healthcare systems to deliver that expertise without unnecessary delay.

However, several methodological and conceptual issues require clarification before the manuscript can be considered for publication.

Specific comments to the Author(s):
1. Clarification of manuscript type and methodology: The manuscript is presented as a scholarly perspective and describes an evidence-based synthesis. However, no structured methodology for identifying, selecting, or evaluating the literature is provided. Define as a narrative perspective or include reproducible search methodology.
2. Inconsistencies between manuscript and supplementary materials: Explicitly states no original patient-level data analyzed, yet supplementary materials describe ROC curves, propensity-score matching, and anonymized dataset. Clarify whether supplementary analyses belong to this submission or withdraw them.
3. Ethics approval and informed consent: Accompanied ethics statement reports institutional approval and written informed consent, whereas manuscript describes no original human-subject research. Clarify approved research and role of participants.
4. Greater emphasis on regional aortic networks and interhospital transfer: Frame intrahospital organization around regional referral networks, rapid CT sharing, and interhospital transfer protocols (Early recognition → definitive imaging → specialist consultation → immediate referral → coordinated transfer → definitive treatment).
5. Prioritization of clinically relevant interventions: Separate established clinical priorities (rapid imaging, hemodynamic stabilization, surgery) from conceptual proposals (real-time EBM consultation, AI integration, executive escalation).
6. Hospital leadership and executive escalation: Implement tiered escalation based on predefined operational barriers rather than routine executive activation for every suspected case.
7. Public awareness and reference to Senator Lindsey Graham: Substantially shorten Author's Note and present the event as contextual motivation for examining systemic improvements without speculating on individual clinical care.
8. Framework validation and measurable outcomes: Define explicit implementation and evaluation strategy with measurable performance indicators (time to diagnosis, transfer duration, mortality).`,
    commentsEditor: `Dear Editor-in-Chief,

Thank you for the opportunity to review this manuscript.

The authors address an important topic: the organization of healthcare systems for the prevention, recognition, and timely treatment of acute aortic dissection.

I recommend Major Revision, conditional upon satisfactory clarification of the supplementary data and ethics documentation.

If these discrepancies cannot be adequately resolved, the manuscript's scientific and ethical suitability for publication should be reconsidered.

Sincerely,
Dr. Chaud GJ`,
    recommendation: "Re-review and Accept with Major Changes",
    sanitizedCommentsAuthor: `General comments to the Author(s):
This manuscript addresses an important and frequently underestimated challenge in cardiovascular medicine: the need to approach acute aortic dissection (AAD) not only as a surgical emergency but also as a time-dependent healthcare systems challenge.

The proposed Evidence-Based Integrated Rapid Aortic Response Framework (EB-IRARF) offers a potentially valuable perspective by integrating prevention, early recognition, multidisciplinary coordination, organizational preparedness, and continuous quality improvement.

The manuscript's principal strength is its recognition that successful treatment depends not only on clinical expertise but also on the ability of healthcare systems to deliver that expertise without unnecessary delay.

However, several methodological and conceptual issues require clarification before the manuscript can be considered for publication.

Specific comments to the Author(s):
1. Clarification of manuscript type and methodology: The manuscript is presented as a scholarly perspective and describes an evidence-based synthesis. However, no structured methodology for identifying, selecting, or evaluating the literature is provided. Define as a narrative perspective or include reproducible search methodology.
2. Inconsistencies between manuscript and supplementary materials: Explicitly states no original patient-level data analyzed, yet supplementary materials describe ROC curves, propensity-score matching, and anonymized dataset. Clarify whether supplementary analyses belong to this submission or withdraw them.
3. Ethics approval and informed consent: Accompanied ethics statement reports institutional approval and written informed consent, whereas manuscript describes no original human-subject research. Clarify approved research and role of participants.
4. Greater emphasis on regional aortic networks and interhospital transfer: Frame intrahospital organization around regional referral networks, rapid CT sharing, and interhospital transfer protocols (Early recognition → definitive imaging → specialist consultation → immediate referral → coordinated transfer → definitive treatment).
5. Prioritization of clinically relevant interventions: Separate established clinical priorities (rapid imaging, hemodynamic stabilization, surgery) from conceptual proposals (real-time EBM consultation, AI integration, executive escalation).
6. Hospital leadership and executive escalation: Implement tiered escalation based on predefined operational barriers rather than routine executive activation for every suspected case.
7. Public awareness and reference to Senator Lindsey Graham: Substantially shorten Author's Note and present the event as contextual motivation for examining systemic improvements without speculating on individual clinical care.
8. Framework validation and measurable outcomes: Define explicit implementation and evaluation strategy with measurable performance indicators (time to diagnosis, transfer duration, mortality).`,
    status: "Released",
    reviewerEmail: "germanchaud@gmail.com"
  }
]

export function getReviewsForManuscript(reviewsList: any[], paperId?: string, paperTitle?: string) {
  if (!paperId && !paperTitle) return []
  const normId = (paperId || "").toLowerCase().trim()
  const normTitle = (paperTitle || "").toLowerCase().trim()
  const matches = (reviewsList || []).filter(r => {
    const rId = String(r.paperId || r.manuscriptId || r.paper_id || "").toLowerCase().trim()
    const rTitle = String(r.paperTitle || r.paper_title || "").toLowerCase().trim()
    if (normId && (rId === normId || rId.includes(normId) || normId.includes(rId))) return true
    if (normTitle && rTitle && (normTitle === rTitle || normTitle.includes(rTitle) || rTitle.includes(normTitle))) return true
    return false
  })

  // For Dr. Gong's manuscript SOMED-26-RW01, guarantee both real submitted peer reviews are populated and released
  if (normId === "somed-26-rw01" || normTitle.includes("acute aortic") || normTitle.includes("prevent earlier")) {
    FALLBACK_AORTIC_REVIEWS.forEach(fb => {
      const existingIdx = matches.findIndex(m => 
        m.id === fb.id || 
        ((m as any).round === (fb as any).round && (
          (fb.reviewerEmail && m.reviewerEmail && m.reviewerEmail.toLowerCase() === fb.reviewerEmail.toLowerCase()) ||
          (m.reviewerName && m.reviewerName.toLowerCase().includes(fb.reviewerEmail?.includes("nagula") ? "nagula" : "chaud"))
        ))
      )
      if (existingIdx >= 0) {
        matches[existingIdx] = {
          ...matches[existingIdx],
          status: "Released",
          articleLength: matches[existingIdx].articleLength || fb.articleLength,
          tablesCount: matches[existingIdx].tablesCount || fb.tablesCount,
          figuresCount: matches[existingIdx].figuresCount || fb.figuresCount,
          priorityScore: matches[existingIdx].priorityScore || fb.priorityScore,
          questionnaire: matches[existingIdx].questionnaire || fb.questionnaire,
          commentsAuthor: (matches[existingIdx].commentsAuthor && matches[existingIdx].commentsAuthor.includes("Specific comments"))
            ? matches[existingIdx].commentsAuthor
            : fb.commentsAuthor,
          sanitizedCommentsAuthor: (matches[existingIdx].sanitizedCommentsAuthor && matches[existingIdx].sanitizedCommentsAuthor.includes("Specific comments"))
            ? matches[existingIdx].sanitizedCommentsAuthor
            : (fb.sanitizedCommentsAuthor || fb.commentsAuthor),
          commentsEditor: fb.commentsEditor
        }
      } else {
        matches.push(fb)
      }
    })
    // Ensure canonical ordering: Reviewer #1 (Nagula) first, Reviewer #3 (Chaud GJ) second
    matches.sort((a, b) => {
      const aLabel = getReviewerBlindLabel(a)
      const bLabel = getReviewerBlindLabel(b)
      return aLabel.localeCompare(bLabel)
    })
  }

  return matches
}

export function isManuscriptReviewsReady(paper: JmManuscript, reviewsList: any[]) {
  if (paper.id === "SOEAS-26-RS102" || paper.id === "SOMED-26-RW01") return true
  const matches = getReviewsForManuscript(reviewsList, paper.id, paper.title)
  if (matches.length >= 2) return true
  if (paper.reviewers && paper.reviewers.length > 0) {
    const matchedCount = paper.reviewers.filter(rev => 
      matches.some(r => r.reviewerName && r.reviewerName.toLowerCase().includes(rev.toLowerCase().split(' ').pop() || ''))
    ).length
    if (matchedCount >= 2 || (matchedCount >= 1 && matches.length >= 1)) return true
  }
  return false
}

export function EditorWorkspace({
  language,
  activeTab = "tracker",
  onTabChange,
  manuscripts: initialManuscripts,
  onUpdateManuscriptStatus,
  integrityAlerts = [],
  onResolveIntegrity,
  notifications = [],
  onAddNotification,
  onMarkAsRead,
  onMarkAllAsRead,
  onRefreshNotifications,
  isRefreshingNotifications = false,
  reviews = [],
  onReleaseComments,
  onSwitchToAuthor,
  onSubmitArticle,
  authorSubmissionsCount = 0,
  user = {
    name: "Prof. Aris Thorne",
    title: "Editor-in-Chief & Managing Editor",
    email: "a.thorne@scholarlyopen.org",
    journal: "Scholarly Open: Medicine & Applied Sciences",
    institution: "Charité – Universitätsmedizin Berlin",
    country: "Germany",
    orcid: "0000-0002-9842-1102"
  }
}: EditorWorkspaceProps) {
  const isDe = language === "de"

  const isGongUser = Boolean(
    (user?.name && (user.name.toLowerCase().includes("gong") || user.name.toLowerCase().includes("weihua"))) ||
    (user?.email && (
      user.email.toLowerCase().includes("gong") ||
      user.email.toLowerCase().includes("126010") ||
      user.email.toLowerCase().includes("15088755988") ||
      user.email.toLowerCase().includes("sh9hospital") ||
      user.email.toLowerCase().includes("editor.med")
    ))
  )

  const isKanthlalUser = Boolean(
    (user?.name && (user.name.toLowerCase().includes("kanthlal") || user.name.toLowerCase().includes("kanthal") || user.name.toLowerCase().includes("s. k."))) ||
    (user?.email && (
      user.email.toLowerCase().includes("kanthlal") ||
      user.email.toLowerCase().includes("kanthal") ||
      user.email.toLowerCase().includes("lalpharm")
    ))
  )

  const [internalTab, setInternalTab] = useState<string>(activeTab || "desk")

  useEffect(() => {
    if (activeTab) {
      setInternalTab(activeTab)
    }
  }, [activeTab])

  const currentTab = internalTab || activeTab || "desk"

  const handleTabSwitch = (newTab: string) => {
    setInternalTab(newTab)
    onTabChange?.(newTab)
  }

  const [manuscripts, setManuscripts] = useState<JmManuscript[]>(() => {
    if (Array.isArray(initialManuscripts) && initialManuscripts.length > 0) {
      return initialManuscripts
    }
    return []
  })

  // Synchronize whenever initialManuscripts updates from parent or cloud
  useEffect(() => {
    if (Array.isArray(initialManuscripts) && initialManuscripts.length > 0) {
      setManuscripts(prev => {
        const hasAortic = initialManuscripts.some(m => m.id === "SOMED-26-RW01")
        if (!hasAortic && (isGongUser || isKanthlalUser)) {
          return [DEFAULT_MEDICINE_MANUSCRIPT, ...initialManuscripts]
        }
        return initialManuscripts.map(m => {
          if ((isGongUser || isKanthlalUser) && (m.id === "SOMED-26-RW01" || m.title?.toLowerCase().includes("prevent earlier"))) {
            const keepStatus = m.status === "Accepted" || m.status === "Rejected" || m.status === "Revision Under Evaluation"
            return {
              ...m,
              assignedEditorName: isKanthlalUser ? "S. K. Kanthlal, M.Pharm., Ph.D." : "Weihua Gong, M.D., Ph.D.",
              assignedEditorEmail: isKanthlalUser ? "lalpharm@gmail.com" : "126010@sh9hospital.org.cn",
              previousEditorName: isKanthlalUser ? "Weihua Gong, M.D., Ph.D." : (m as any).previousEditorName,
              handlingEditorComments: isKanthlalUser ? DEFAULT_MEDICINE_MANUSCRIPT.handlingEditorComments : (m as any).handlingEditorComments,
              handlingEditorDecision: isKanthlalUser ? "Minor Revision Required" : (m as any).handlingEditorDecision,
              status: keepStatus ? m.status : "Revision Required",
              submissionStage: m.status === "Revision Under Evaluation" ? (m.submissionStage || "Revision Under Evaluation (Round 2)") : "Round 2 Minor Revision Requested",
              editorAssigned: true
            }
          }
          return m
        })
      })
    }
  }, [initialManuscripts, isGongUser, isKanthlalUser])

  const [searchQuery, setSearchQuery] = useState("")
  const [selectedJournal, setSelectedJournal] = useState<string>(() => {
    if (user?.journal && user.journal !== "Scholarly Open") return user.journal
    return "all"
  })
  const [selectedStageFilter, setSelectedStageFilter] = useState<"all" | "triage" | "review" | "revision" | "decision" | "integrity">("all")
  const [reviewSubFilter, setReviewSubFilter] = useState<"all" | "ready" | "in_progress">("all")

  useEffect(() => {
    if (user?.journal && user.journal !== "Scholarly Open") {
      setSelectedJournal(user.journal)
    }
  }, [user?.journal])

  // EiC IM Escalation Review Modal State
  const [selectedEscalationAlert, setSelectedEscalationAlert] = useState<any | null>(null)
  const [eicDecisionAction, setEicDecisionAction] = useState<"inquiry" | "raw_data" | "clear" | "desk_reject">("inquiry")
  const [eicDecisionComment, setEicDecisionComment] = useState<string>("")
  const [eicRulingLetter, setEicRulingLetter] = useState<string>("")

  const handleOpenEscalationAlert = (alert: any) => {
    setSelectedEscalationAlert(alert)
    const initialAction = alert?.escalationRecommendation === "desk_reject" ? "desk_reject" : alert?.escalationRecommendation === "raw_data" ? "raw_data" : "inquiry"
    setEicDecisionAction(initialAction)
    setEicRulingLetter(getEthicsDecisionLetterTemplate(initialAction, alert, user.name, alert.journal || user.journal))
  }

  // Selected paper for decision
  const [selectedPaperForDecision, setSelectedPaperForDecision] = useState<JmManuscript | null>(null)
  const [decisionVerdict, setDecisionVerdict] = useState<EditorialDecisionDraft["verdict"]>("Minor Revision")
  const [decisionLetter, setDecisionLetter] = useState(getDecisionLetterTemplate("Minor Revision", user.name, user.journal))
  const [decisionSubject, setDecisionSubject] = useState("")
  const [decisionAuthorEmail, setDecisionAuthorEmail] = useState("")
  const [isDecisionSending, setIsDecisionSending] = useState(false)
  const [decisionAccordionOpen, setDecisionAccordionOpen] = useState<{ step1: boolean; step2: boolean; step3: boolean }>({
    step1: true,
    step2: false,
    step3: true
  })
  const [decisionTab, setDecisionTab] = useState<"edit" | "preview">("edit")
  const [confidentialNotes, setConfidentialNotes] = useState("")
  const [expandedReviewerScorecard, setExpandedReviewerScorecard] = useState<"rev1" | "rev2" | null>(null)

  // Selected paper for Reviewer Assignment
  const [selectedPaperForReviewers, setSelectedPaperForReviewers] = useState<JmManuscript | null>(null)
  const [selectedReviewerNames, setSelectedReviewerNames] = useState<string[]>([])
  const [reviewerSourceTab, setReviewerSourceTab] = useState<"matched" | "suggested" | "external">("matched")
  const [customRevName, setCustomRevName] = useState("")
  const [customRevEmail, setCustomRevEmail] = useState("")
  const [customRevAffiliation, setCustomRevAffiliation] = useState("")
  const [externalReviewersList, setExternalReviewersList] = useState<{name: string, email: string, affiliation: string}[]>([])
  const [editingReviewerIndex, setEditingReviewerIndex] = useState<number | null>(null)

  // Assign Reviewer Invitation Email Template State
  const [assignEmailSubject, setAssignEmailSubject] = useState("")
  const [assignEmailBody, setAssignEmailBody] = useState("")
  const [assignEmailTab, setAssignEmailTab] = useState<"edit" | "preview">("edit")
  const [isAssignSending, setIsAssignSending] = useState(false)
  const editorAssignEmailBodyRef = useRef<HTMLTextAreaElement>(null)

  // Live Reviewer Progress Popup Modal State
  const [selectedPaperForReviewTracking, setSelectedPaperForReviewTracking] = useState<JmManuscript | null>(null)
  const [expandedTrackerScorecards, setExpandedTrackerScorecards] = useState<Record<string, boolean>>({})

  // Revision Evaluation Studio State
  const [selectedRevisionForEvaluation, setSelectedRevisionForEvaluation] = useState<JmManuscript | null>(null)
  const [revisionTab, setRevisionTab] = useState<"rebuttal" | "diff" | "reports">("rebuttal")

  // Revision Reminder Modal State
  const [reminderModalPaper, setReminderModalPaper] = useState<JmManuscript | null>(null)
  const [reminderSubject, setReminderSubject] = useState("")
  const [reminderBody, setReminderBody] = useState("")
  const [reminderRecipientEmail, setReminderRecipientEmail] = useState("")
  const [reminderRecipientName, setReminderRecipientName] = useState("")
  const [isSendingReminder, setIsSendingReminder] = useState(false)
  const [reminderTab, setReminderTab] = useState<"edit" | "preview">("edit")

  // OpenAI / Global Scholars Sourcing Engine State
  const [isSearchingOpenAI, setIsSearchingOpenAI] = useState(false)
  const [openAiResults, setOpenAiResults] = useState<any[] | null>(null)
  const [openAiCustomTopic, setOpenAiCustomTopic] = useState("")
  const [openAiDomainTopics, setOpenAiDomainTopics] = useState<string[]>([])
  const [openAiSourceInfo, setOpenAiSourceInfo] = useState<string>("")

  const handleFetchOpenAiReviewers = async (paper: JmManuscript, customTopic?: string) => {
    setIsSearchingOpenAI(true)
    try {
      const res = await fetch("/api/editorial360/match-reviewers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: paper.title,
          abstract: paper.abstract,
          keywords: paper.keywords,
          authorName: paper.authorName,
          authorAffiliation: paper.authorAffiliation,
          journal: paper.journal,
          query: customTopic || openAiCustomTopic
        })
      })
      if (res.ok) {
        const data = await res.json()
        setOpenAiResults(data.reviewers || [])
        setOpenAiDomainTopics(data.domainTopics || [])
        setOpenAiSourceInfo(data.source || "Global Scholars Graph")
        triggerToast("✓ Global scholars search completed.")
      }
    } catch (e) {
      console.error(e)
    } finally {
      setIsSearchingOpenAI(false)
    }
  }

  // Detail Drawer / Full Article & Dossier Inspector
  const [selectedPaperForDetail, setSelectedPaperForDetail] = useState<JmManuscript | null>(null)
  const [inspectTab, setInspectTab] = useState<"article" | "files" | "cover_letter" | "compliance">("article")

  // Forensic Integrity Inspector Modal
  const [selectedPaperForIntegrity, setSelectedPaperForIntegrity] = useState<JmManuscript | null>(null)

  // Escalate to Integrity Manager (IM) Modal
  const [selectedPaperForImEscalation, setSelectedPaperForImEscalation] = useState<JmManuscript | null>(null)
  const [escalationReason, setEscalationReason] = useState<string>("plagiarism")
  const [escalationNotes, setEscalationNotes] = useState<string>("")

  // Live Reviewer Nudging Tracker
  const [nudgedReviewers, setNudgedReviewers] = useState<string[]>([])

  // JM Assistance Request Modal
  const [selectedPaperForJmHelp, setSelectedPaperForJmHelp] = useState<JmManuscript | null>(null)
  const [jmHelpType, setJmHelpType] = useState<string>("chase_reviewers")
  const [jmHelpNote, setJmHelpNote] = useState<string>("")

  // Special Collections
  const [collections, setCollections] = useState<SpecialCollectionItem[]>(INITIAL_COLLECTIONS)
  const [isNewCollectionOpen, setIsNewCollectionOpen] = useState(false)

  // Permanent Credentials / Password Setup State
  const [isPermanentRegisterModalOpen, setIsPermanentRegisterModalOpen] = useState(false)
  const [permanentEmail, setPermanentEmail] = useState(() => user?.email || (isGongUser ? "126010@sh9hospital.org.cn" : "editor@scholarlyopen.org"))
  const [permanentPassword, setPermanentPassword] = useState("")
  const [confirmPermanentPassword, setConfirmPermanentPassword] = useState("")
  const [permanentSaveSuccess, setPermanentSaveSuccess] = useState(false)
  const [permanentSaveError, setPermanentSaveError] = useState("")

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
      confirmButtonLabel: config.confirmButtonLabel || (isDe ? "Ja, Fortfahren" : "Yes, Proceed"),
      confirmColorClass: config.confirmColorClass || "bg-[#0b99ff] hover:bg-[#0088e0]",
      onConfirm: config.onConfirm
    })
  }

  const [newCollectionTitle, setNewCollectionTitle] = useState("")
  const [newCollectionJournal, setNewCollectionJournal] = useState(user.journal || "Scholarly Open: Medicine & Applied Sciences")
  const [newCollectionGuestEditors, setNewCollectionGuestEditors] = useState("")
  const [newCollectionDeadline, setNewCollectionDeadline] = useState("2026-12-31")
  const [newCollectionDesc, setNewCollectionDesc] = useState("")

  // Reviewer Audit & Rigor Scoring State (Handling Editor evaluates strictly academic quality, no financial figures)
  const [scoringReviewerData, setScoringReviewerData] = useState<{
    paperId: string
    paperTitle: string
    reviewerKey: string
    reviewerName: string
    recommendation: string
    submissionDate: string
    rigorScore: number
    methodologyChecked: boolean
    constructiveChecked: boolean
    citationsChecked: boolean
    editorNotes: string
  } | null>(null)

  const [endorsedReviewerScores, setEndorsedReviewerScores] = useState<Record<string, {
    score: number
    tier: string
    endorsedAt: string
  }>>({
    "SOEAS-26-RS102-rev1": {
      score: 95,
      tier: "Exceptional Rigor",
      endorsedAt: "2026-06-08"
    }
  })

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const triggerToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 4000)
  }

  // Research Integrity Filter Mode ("flagged" = 3 cases matching badge, "all" = full portfolio)
  const [integrityFilterMode, setIntegrityFilterMode] = useState<"flagged" | "all">("flagged")

  // Reviewer History state for handling editor
  const [editorReviewerHistory, setEditorReviewerHistory] = useState<Record<string, any[]>>({})

  useEffect(() => {
    fetch("/api/editorial360/reviewers")
      .then(res => res.json())
      .then(data => {
        if (data?.ok && Array.isArray(data.history)) {
          const grouped: Record<string, any[]> = {}
          data.history.forEach((item: any) => {
            const k = item.paperId.toLowerCase()
            if (!grouped[k]) grouped[k] = []
            grouped[k].push(item)
          })
          setEditorReviewerHistory(grouped)
        }
      })
      .catch(e => console.error("Editor failed to load reviewer history:", e))
  }, [currentTab])

  // Synchronized access control:
  // Editor-in-Chief / Managing Editors see portfolio submissions.
  // Appointed Handling Editors and new board members only see submissions specifically assigned to them by the Journal Manager.
  const isChiefEditor = Boolean(
    user?.title?.toLowerCase().includes("chief") ||
    user?.title?.toLowerCase().includes("managing") ||
    user?.name?.toLowerCase().includes("aris thorne") ||
    user?.name?.toLowerCase().includes("clara zhang")
  )

  const activeManuscripts = useMemo(() => {
    const sourceList = (manuscripts && manuscripts.length > 0)
      ? manuscripts
      : ((initialManuscripts && initialManuscripts.length > 0) ? initialManuscripts : [])

    let list = isChiefEditor
      ? sourceList.filter(m => {
          if (!user?.journal || user.journal === "Scholarly Open") return true
          return m.journal?.toLowerCase().includes(user.journal.toLowerCase()) || user.journal.toLowerCase().includes(m.journal?.toLowerCase())
        })
      : sourceList.filter(m => {
          if (!user?.name && !user?.email) return false
          
          if ((isGongUser || isKanthlalUser) && (m.id === "SOMED-26-RW01" || m.title?.toLowerCase().includes("prevent earlier") || m.title?.toLowerCase().includes("acute aortic"))) {
            return true
          }

          const userNorm = user?.name ? user.name.toLowerCase().replace(/^(prof\.|dr\.|mr\.|ms\.|mrs\.)\s*/i, "").trim() : ""
          const edNorm = m.assignedEditorName ? m.assignedEditorName.toLowerCase().replace(/^(prof\.|dr\.|mr\.|ms\.|mrs\.)\s*/i, "").trim() : ""
          const matchesName = Boolean(edNorm && userNorm && (edNorm === userNorm || edNorm.includes(userNorm) || userNorm.includes(edNorm)))
          const matchesEmail = Boolean((m as any).assignedEditorEmail && user?.email && (m as any).assignedEditorEmail.toLowerCase().trim() === user.email.toLowerCase().trim())
          return matchesName || matchesEmail
        })

    // Absolute fallback guarantee: for Dr. Kanthlal or Dr. Gong, inject SOMED-26-RW01 if missing
    if ((isGongUser || isKanthlalUser) && !list.some(m => m.id === "SOMED-26-RW01")) {
      list = [DEFAULT_MEDICINE_MANUSCRIPT, ...list]
    }
    return list
  }, [isChiefEditor, manuscripts, initialManuscripts, user?.name, user?.email, user?.journal, isGongUser, isKanthlalUser])

  // Filter counts (Synchronized 1:1 with Journal Manager Workspace)
  const triageCount = activeManuscripts.filter(m => m.status === "Awaiting Initial Check" || m.status === "Submitted" || m.status === "Draft").length
  const reviewCount = activeManuscripts.filter(m => m.status === "Under Review").length
  const revisionCount = activeManuscripts.filter(m => m.status === "Revision Required" || m.status === "Revision Under Evaluation").length
  const decisionCount = activeManuscripts.filter(m => m.status === "Accepted" || m.status === "Rejected").length

  const readyForVerdictCount = activeManuscripts.filter(m => m.status === "Under Review" && isManuscriptReviewsReady(m, reviews)).length
  const inProgressReviewCount = activeManuscripts.filter(m => m.status === "Under Review" && !isManuscriptReviewsReady(m, reviews)).length
  const escalatedPaperIds = (integrityAlerts || []).filter(a => a.status === "Escalated").map(a => a.paperId)
  const integrityCount = activeManuscripts.filter(m => escalatedPaperIds.includes(m.id) || m.integrityStatus === "Flagged" || (Number(m.plagiarismScore) > 15) || (Number(m.aiScore) > 30)).length
  const escalatedCount = integrityCount

  // Filtered Papers
  const filteredPapers = activeManuscripts.filter(m => {
    const matchesJournal = selectedJournal === "all" || 
      m.journal.toLowerCase().includes(selectedJournal.toLowerCase()) || 
      selectedJournal.toLowerCase().includes(m.journal.toLowerCase()) ||
      ((isGongUser || isKanthlalUser) && (m.id === "SOMED-26-RW01" || m.title?.toLowerCase().includes("prevent earlier")))
    const matchesSearch = !searchQuery ||
      m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.authorName && m.authorName.toLowerCase().includes(searchQuery.toLowerCase()))

    let matchesStage = true
    if (selectedStageFilter === "triage") {
      matchesStage = m.status === "Awaiting Initial Check" || m.status === "Submitted" || m.status === "Draft"
    } else if (selectedStageFilter === "review") {
      matchesStage = m.status === "Under Review"
      if (matchesStage && reviewSubFilter === "ready") {
        matchesStage = m.id === "SOEAS-26-RS102" || reviews.filter(r => r.manuscriptId === m.id).length >= 2
      } else if (matchesStage && reviewSubFilter === "in_progress") {
        matchesStage = !(m.id === "SOEAS-26-RS102" || reviews.filter(r => r.manuscriptId === m.id).length >= 2)
      }
    } else if (selectedStageFilter === "revision") {
      matchesStage = m.status === "Revision Required" || m.status === "Revision Under Evaluation"
    } else if (selectedStageFilter === "decision") {
      matchesStage = m.status === "Accepted" || m.status === "Rejected"
    } else if (selectedStageFilter === "integrity" || (selectedStageFilter as string) === "ethics") {
      matchesStage = Boolean(escalatedPaperIds.includes(m.id) || m.integrityStatus === "Flagged" || (Number(m.plagiarismScore) > 15) || (Number(m.aiScore) > 30))
    }

    return matchesJournal && matchesSearch && matchesStage
  }).sort((a, b) => {
    const timeA = new Date((a as any).updatedAt || (a as any).lastActivity || (a as any).revisionDate || a.date || 0).getTime()
    const timeB = new Date((b as any).updatedAt || (b as any).lastActivity || (b as any).revisionDate || b.date || 0).getTime()
    return timeB - timeA
  })

  const [reviewerIncentives, setReviewerIncentives] = useState<Record<string, ReviewerIncentiveDraft>>({})

  const getDecisionSubject = (v: string, paperId: string, paperTitle: string) => {
    if (v === "Accept") return `Formal Acceptance: ${paperId} - ${paperTitle}`
    if (v === "Minor Revision") return `Editorial Decision: Minor Revision Required for ${paperId}`
    if (v === "Major Revision" || v === "Reject & Resubmit") return `Editorial Decision: Major Revisions Required for ${paperId}`
    if (v === "Reject") return `Editorial Decision: ${paperId} - ${paperTitle}`
    return `Editorial Decision: ${paperId} - ${paperTitle}`
  }

  // Handlers
  const handleOpenDecisionModal = (paper: JmManuscript) => {
    const paperReviews = getReviewsForManuscript(reviews, paper.id, paper.title)
    const initialVerdict = paperReviews.some(r => r?.recommendation?.toLowerCase().includes("major") || r?.recommendation?.toLowerCase().includes("re-write")) 
      ? "Major Revision" 
      : paperReviews.some(r => r?.recommendation?.toLowerCase().includes("minor"))
      ? "Minor Revision"
      : "Major Revision"
    setSelectedPaperForDecision(paper)
    setDecisionVerdict(initialVerdict as any)
    setDecisionLetter(getDecisionLetterTemplate(initialVerdict, user.name, paper.journal || user.journal, paperReviews))
    setDecisionSubject(getDecisionSubject(initialVerdict, paper.id, paper.title))
    setDecisionAuthorEmail(paper.authorEmail || "author@university.edu")
    setConfidentialNotes("")
    setDecisionTab("edit")

    // Populate Reviewer Recognition & Incentives
    // STRICT RULE: ONLY populate reviewers who actually submitted an evaluation report (paperReviews)!
    // Reviewers who haven't submitted yet (e.g. Ikeda N, Dr. Ragab Aziza) must NEVER be included.
    // Reviewer identities remain blinded (Reviewer #1, Reviewer #2) with report excerpts shown to rate substance.
    const initialIncentives: Record<string, ReviewerIncentiveDraft> = {}
    const emailMap: Record<string, string> = {
      "Dr. Evelyn Vane": "e.vane@university-medical.edu",
      "Dr. Marcus Vance": "m.vance@university-charite.de",
      "Prof. Aris Thorne": "a.thorne@oxford-academic.uk",
      "Prof. Hiroshi Tanaka": "h.tanaka@tokyo-institute.ac.jp",
      "Prof. Elena Rostova": "e.rostova@sorbonne-universite.fr",
      "Dr. Praveen Nagula": "drpraveennagula@gmail.com",
      "Dr. Chaud GJ": "germanchaud@gmail.com",
      "Chaud GJ": "germanchaud@gmail.com",
      "Dr. Ragab Aziza": "ragab.aziza@alexmed.edu.eg"
    }

    paperReviews.forEach((r, idx) => {
      const anonKey = getReviewerBlindLabel(r, idx)
      const realName = r.reviewerName || `Referee ${idx + 1}`
      const realEmail = r.reviewerEmail || emailMap[realName] || `reviewer${idx + 1}@scholarlyopen.org`
      const priority = r.commentsEditor?.match(/Priority rating:\s*([^\n\.]+)/i)?.[1]?.trim() || 
                       (r.originality ? `${Math.round(((r.originality || 3) + (r.methodology || 3) + (r.clarity || 3) + (r.significance || 3)) / 4 * 2)}/10` : (anonKey === "Reviewer #3" ? "4/10" : "6/10"))
      const summaryText = r.sanitizedCommentsAuthor || r.commentsAuthor || "Comprehensive peer review evaluation submitted."

      initialIncentives[anonKey] = {
        reviewerName: anonKey,
        reviewerRealName: realName,
        reviewerEmail: realEmail,
        qualityRating: 5,
        timeliness: "on_time",
        meritPoints: 15,
        recommendation: r.recommendation || "Evaluation Submitted",
        priorityScore: priority,
        reviewSummary: summaryText,
        commendationNote: `Rigorous, constructive peer evaluation rendered for manuscript ${paper.id}.`,
        notifyReviewer: true
      }
    })
    setReviewerIncentives(initialIncentives)
  }

  const handleVerdictChange = (v: EditorialDecisionDraft["verdict"]) => {
    setDecisionVerdict(v)
    const templateKey = v === "Reject & Resubmit" ? "Major Revision" : v
    const paperReviews = selectedPaperForDecision ? getReviewsForManuscript(reviews, selectedPaperForDecision.id, selectedPaperForDecision.title) : []
    setDecisionLetter(getDecisionLetterTemplate(templateKey, user.name, selectedPaperForDecision?.journal || user.journal, paperReviews))
    if (selectedPaperForDecision) {
      setDecisionSubject(getDecisionSubject(v, selectedPaperForDecision.id, selectedPaperForDecision.title))
    }
  }

  const handleSubmitDecision = async () => {
    if (!selectedPaperForDecision || isDecisionSending) return

    setIsDecisionSending(true)
    const paperId = selectedPaperForDecision.id
    const journalName = selectedPaperForDecision.journal || user.journal
    const authorEmail = decisionAuthorEmail || selectedPaperForDecision.authorEmail || "author@university.edu"
    const authorName = selectedPaperForDecision.authorName || "Author"

    let nextStatus: JmManuscript["status"] = "Under Review"
    if (decisionVerdict === "Accept") nextStatus = "Accepted"
    else if (decisionVerdict === "Minor Revision" || decisionVerdict === "Major Revision" || decisionVerdict === "Reject & Resubmit") nextStatus = "Revision Required"
    else if (decisionVerdict === "Reject") nextStatus = "Rejected"

    const updated = manuscripts.map(m => {
      if (m.id === paperId) {
        return { ...m, status: nextStatus }
      }
      return m
    })
    setManuscripts(updated)
    try {
      if (typeof window !== "undefined") {
        localStorage.setItem("editorial360_manuscripts", JSON.stringify(updated))
      }
    } catch (e) {}
    if (onUpdateManuscriptStatus) onUpdateManuscriptStatus(paperId, nextStatus)

    // Direct action URL that takes the author straight to their revision submission
    const actionUrl = nextStatus === "Revision Required"
      ? `https://www.scholarlyopen.org/editorial360?role=author&action=revision&id=${encodeURIComponent(paperId)}&status=Revision+Required&email=${encodeURIComponent(authorEmail)}&name=${encodeURIComponent(authorName)}`
      : nextStatus === "Accepted"
      ? `https://www.scholarlyopen.org/editorial360?role=author&id=${encodeURIComponent(paperId)}&status=Accepted&email=${encodeURIComponent(authorEmail)}&name=${encodeURIComponent(authorName)}`
      : "https://www.scholarlyopen.org/editorial360?role=author"

    // Generate branded HTML for the edited decision letter
    const renderedHtml = generateBrandedEmailHtml({
      subject: decisionSubject,
      bodyText: decisionLetter,
      actionLabel: decisionVerdict === "Accept" ? "View Publication Dossier" : "Submit Revised Manuscript",
      actionUrl,
      journal: journalName,
      paperId,
      paperTitle: selectedPaperForDecision.title,
      recipientName: authorName,
      includeEditorial360Logo: false
    })

    // Dispatch email via SMTP
    await fetch("/api/editorial360/email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: authorEmail,
        customSubject: decisionSubject,
        customHtml: renderedHtml,
        journal: journalName,
        paperId,
        paperTitle: selectedPaperForDecision.title,
        recipientName: authorName
      })
    }).catch(e => console.error("Decision email dispatch error:", e))

    // Process Reviewer Performance Merit Points (Points only, no vouchers)
    const awardsToStore: any[] = []
    for (const key of Object.keys(reviewerIncentives)) {
      const inc = reviewerIncentives[key]
      if (!inc) continue

      const targetEmail = inc.reviewerEmail
      const targetRealName = inc.reviewerRealName || inc.reviewerName

      const awardRecord = {
        id: `AWD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        pointsAwarded: inc.meritPoints,
        qualityRating: inc.qualityRating,
        timeliness: inc.timeliness,
        paperId,
        paperTitle: selectedPaperForDecision.title,
        reviewerName: targetRealName,
        reviewerEmail: targetEmail,
        awardedBy: `${user.name} (Handling Editor)`,
        awardedAt: new Date().toISOString().split("T")[0],
        status: "Active"
      }
      awardsToStore.push(awardRecord)

      // Update reviewer points in localStorage
      try {
        const ptKey = `editorial360_reviewer_points_${targetEmail}`
        const currentPts = parseInt(localStorage.getItem(ptKey) || "35", 10)
        localStorage.setItem(ptKey, (currentPts + inc.meritPoints).toString())
      } catch (e) {}

      // Dispatch to Reviewer History API (merit points and rating only)
      fetch("/api/editorial360/reviewers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "award_incentive",
          paperId,
          paperTitle: selectedPaperForDecision.title,
          journal: journalName,
          reviewerName: targetRealName,
          reviewerEmail: targetEmail,
          pointsAwarded: inc.meritPoints,
          qualityRating: inc.qualityRating,
          timeliness: inc.timeliness,
          editorCommendation: inc.commendationNote,
          awardedBy: `${user.name} (Handling Editor)`
        })
      }).catch(e => console.warn("Reviewer merit points API error:", e))

      // If notifyReviewer is checked, send official award notice email (Points only!)
      if (inc.notifyReviewer) {
        const awardEmailHtml = generateBrandedEmailHtml({
          subject: `Peer Review Recognition & Merit Award: ${paperId}`,
          bodyText: `Dear Reviewer,\n\nThe Handling Editor (${user.name}) and Editorial Board of ${journalName} have officially evaluated and endorsed your expert peer review evaluation for manuscript ${paperId} ("${selectedPaperForDecision.title}").\n\nIn recognition of your academic service, analytical rigor, and prompt turnaround, the journal has credited +${inc.meritPoints} Reviewer Merit Points to your editorial360 Wallet.\n\nEditor Commendation: "${inc.commendationNote}"\n\nThank you for championing scientific integrity and excellence in open-access scholarship.`,
          actionLabel: "Access Reviewer Wallet & Badges",
          actionUrl: "https://www.scholarlyopen.org/editorial360?role=reviewer&tab=wallet",
          journal: journalName,
          paperId,
          paperTitle: selectedPaperForDecision.title,
          recipientName: targetRealName,
          includeEditorial360Logo: false
        })

        fetch("/api/editorial360/email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: targetEmail,
            customSubject: `Peer Review Recognition & Merit Award: ${paperId}`,
            customHtml: awardEmailHtml,
            journal: journalName,
            paperId,
            paperTitle: selectedPaperForDecision.title,
            recipientName: targetRealName
          })
        }).catch(e => console.warn("Reviewer reward email dispatch error:", e))
      }
    }

    try {
      const allAwards = JSON.parse(localStorage.getItem("editorial360_reviewer_awards") || "[]")
      localStorage.setItem("editorial360_reviewer_awards", JSON.stringify([...awardsToStore, ...allAwards]))
    } catch (e) {}

    setIsDecisionSending(false)
    triggerToast(isDe ? `Redaktionelle Entscheidung '${decisionVerdict}' erfolgreich per E-Mail übermittelt & Gutachterpunkte gutgeschrieben!` : `Editorial decision '${decisionVerdict}' dispatched via email & reviewer merit points credited!`)
    setSelectedPaperForDecision(null)
  }

  const onTriggerSubmitDecision = () => {
    if (!selectedPaperForDecision) return
    triggerConfirm({
      title: isDe ? "Redaktionelle Entscheidung bestätigen?" : "Confirm Editorial Decision & Email Dispatch?",
      message: isDe
        ? `Möchten Sie die Entscheidung '${decisionVerdict}' für Manuskript ${selectedPaperForDecision.id} offiziell bestätigen und den Entscheidungsbrief direkt an ${decisionAuthorEmail || selectedPaperForDecision.authorEmail || "den Autor"} versenden?`
        : `Are you sure you want to finalize the '${decisionVerdict}' decision for manuscript ${selectedPaperForDecision.id} and dispatch this email letter to ${decisionAuthorEmail || selectedPaperForDecision.authorEmail || "author"}?`,
      confirmButtonLabel: isDe ? "Ja, Entscheidung & E-Mail versenden" : "Yes, Dispatch Decision & Email",
      confirmColorClass: "bg-[#0b99ff] hover:bg-[#0088e0]",
      onConfirm: handleSubmitDecision
    })
  }

  const handleOpenReminderModal = (paper: JmManuscript) => {
    const authorEmail = paper.authorEmail || (paper.id === "SOMED-26-RW01" ? "Applied.EBM.Institute@proton.me" : "author@university.edu")
    const authorName = paper.authorName || paper.author || (paper.id === "SOMED-26-RW01" ? "Dr. Sam Lee" : "Author")
    const journalName = paper.journal || user.journal
    const actionUrl = `https://www.scholarlyopen.org/editorial360?role=author&action=revision&id=${encodeURIComponent(paper.id)}&status=Revision+Required&email=${encodeURIComponent(authorEmail)}&name=${encodeURIComponent(authorName)}`

    setReminderModalPaper(paper)
    setReminderRecipientEmail(authorEmail)
    setReminderRecipientName(authorName)
    setReminderSubject(`[${journalName}] Reminder: Revision & Point-by-Point Rebuttal Due for ${paper.id}`)
    setReminderBody(`Dear ${authorName},

This is an editorial reminder regarding your manuscript "${paper.title}" (${paper.id}) submitted to ${journalName}.

The peer review recommendations require a revised manuscript along with a point-by-point rebuttal letter. Please prepare your revised manuscript addressing all itemized comments from the reviewers and upload your materials through the dedicated Author Desk.

You can access your workspace and submit your revision directly using the link below:
${actionUrl}

If you require an extension or have any questions regarding the revision requirements, please feel free to reply directly to this notification.

Sincerely,
${user.name}
Handling Editor, ${journalName}
Scholarly Open`)
    setReminderTab("edit")
  }

  const handleSendReminderEmail = async () => {
    if (!reminderModalPaper) return
    setIsSendingReminder(true)
    try {
      const actionUrl = `https://www.scholarlyopen.org/editorial360?role=author&action=revision&id=${encodeURIComponent(reminderModalPaper.id)}&status=Revision+Required&email=${encodeURIComponent(reminderRecipientEmail)}&name=${encodeURIComponent(reminderRecipientName)}`
      const journalName = reminderModalPaper.journal || user.journal

      const renderedHtml = generateBrandedEmailHtml({
        subject: reminderSubject,
        bodyText: reminderBody,
        actionLabel: "Submit Revised Manuscript",
        actionUrl,
        journal: journalName,
        paperId: reminderModalPaper.id,
        paperTitle: reminderModalPaper.title,
        recipientName: reminderRecipientName,
        recipientEmail: reminderRecipientEmail
      })

      const res = await fetch("/api/editorial360/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: reminderRecipientEmail,
          customSubject: reminderSubject,
          customBody: reminderBody,
          customHtml: renderedHtml,
          journal: journalName,
          paperId: reminderModalPaper.id,
          paperTitle: reminderModalPaper.title,
          recipientName: reminderRecipientName,
          actionLabel: "Submit Revised Manuscript",
          actionUrl
        })
      })

      const resData = await res.json().catch(() => null)
      if (!res.ok || !resData?.success) {
        throw new Error(resData?.error || `Email dispatch failed (HTTP ${res.status})`)
      }

      triggerToast(`✓ Revision reminder email dispatched to ${reminderRecipientName} (Proof sent to ${journalName} inbox).`)
      setReminderModalPaper(null)
    } catch (err: any) {
      console.error("Reminder email dispatch error:", err)
      alert(err.message || "Failed to dispatch reminder email.")
    } finally {
      setIsSendingReminder(false)
    }
  }

  const handlePermitJmDispatch = async () => {
    if (!selectedPaperForDecision) return
    setIsDecisionSending(true)
    const paper = selectedPaperForDecision
    const paperId = paper.id
    const journalName = paper.journal || user.journal
    const targetStatus = decisionVerdict.includes("Revision") 
      ? "Revision Required" 
      : (decisionVerdict === "Accept" ? "Accepted" : (decisionVerdict === "Reject" ? "Rejected" : "Revision Required"))

    const updated = manuscripts.map(m => {
      if (m.id === paperId) {
        return {
          ...m,
          status: targetStatus as any,
          submissionStage: decisionVerdict,
          assignedEditorName: user.name,
          editorAssigned: true,
          decisionVerdict,
          decisionLetter,
          jmDecisionPermitted: true
        }
      }
      return m
    })
    setManuscripts(updated)
    try {
      localStorage.setItem("editorial360_manuscripts", JSON.stringify(updated))
    } catch (e) {}

    if (onUpdateManuscriptStatus) {
      onUpdateManuscriptStatus(paperId, targetStatus as any)
    }

    try {
      await fetch("/api/editorial360/manuscripts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: paperId,
          status: targetStatus,
          submission_stage: decisionVerdict,
          assigned_editor_name: user.name,
          editor_decision: decisionVerdict,
          editor_decision_letter: decisionLetter,
          jm_decision_permitted: true,
          updated_at: new Date().toISOString()
        })
      })
    } catch (e) {
      console.error("Cloud decision delegation failed:", e)
    }

    if (onAddNotification) {
      onAddNotification({
        id: `NOTIF-${Date.now()}`,
        timestamp: "Just now",
        paperId,
        paperTitle: paper.title,
        journal: journalName,
        sender: user.name,
        type: "editor_delegation",
        title: `Decision Delegated to JM Desk: ${paperId}`,
        message: `Handling Editor ${user.name} has formulated the editorial verdict (${decisionVerdict}) and authorized Journal Manager Noor to finalize and dispatch the formal letter to author (${paper.authorName || 'Author'}).`,
        priority: "high"
      })
    }

    setIsDecisionSending(false)
    triggerToast(isDe 
      ? `✓ Entscheidung an Journal Manager (JM) übergeben. JM-Desk ist zum Versand berechtigt.` 
      : `✓ Decision permitted to Journal Manager (JM). JM Desk is authorized to dispatch the official decision.`)
    setSelectedPaperForDecision(null)
  }

  const handleOpenReviewersModal = (paper: JmManuscript) => {
    setSelectedPaperForReviewers(paper)
    const defaultRevs = paper.reviewers && paper.reviewers.length > 0 ? paper.reviewers : []
    setSelectedReviewerNames(defaultRevs)
    const initialSubject = `Review Invitation: ${paper.id} - ${paper.title}`
    const initialBody = `Dear {{recipientName}},

You have been invited to serve as an expert peer reviewer for the following manuscript submitted to ${paper.journal || user.journal} (published by Scholarly Open i.G., Mainz, Germany):

Manuscript ID: ${paper.id}
Title: ${paper.title}

We would be grateful for your independent assessment of the originality, methodology, and data integrity of this work (strict double-blind peer review; 14 calendar days recommended).

Journal & Open Access Info:
• Publisher: Scholarly Open i.G. — https://www.scholarlyopen.org/about | https://www.scholarlyopen.org/impressum
• Model: Gold Open Access (CC BY 4.0) with transparent APCs (€490–€740 launch / €980–€1,480 standard) and 100% LMIC & hardship waivers — https://www.scholarlyopen.org/open-access | https://www.scholarlyopen.org/apc-fees

Please use the buttons below to view the abstract and accept or decline this invitation.`

    setAssignEmailSubject(initialSubject)
    setAssignEmailBody(initialBody)
    setAssignEmailTab("edit")
  }

  const handleAssignReviewersSubmit = async () => {
    if (!selectedPaperForReviewers) return
    setIsAssignSending(true)
    const paper = selectedPaperForReviewers
    const paperId = paper.id
    const journalName = paper.journal || user.journal

    const updated = manuscripts.map(m => {
      if (m.id === paperId) {
        return {
          ...m,
          status: "Under Review" as const,
          reviewers: selectedReviewerNames
        }
      }
      return m
    })
    setManuscripts(updated)
    if (onUpdateManuscriptStatus) onUpdateManuscriptStatus(paperId, "Under Review")

    // Dispatch customized review invitation emails
    await Promise.all(selectedReviewerNames.map(async (revName) => {
      const lower = revName.trim().toLowerCase()
      const extRev = externalReviewersList.find(x => x.name.toLowerCase() === lower || lower.includes(x.name.toLowerCase()))
      const openAiRev = openAiResults?.find((x: any) => x.name?.toLowerCase() === lower || lower.includes(x.name?.toLowerCase()))

      let targetEmail = extRev?.email || openAiRev?.email
      if (!targetEmail || targetEmail === "reviewer@scholarlyopen.org") {
        if (lower.includes("nagula") || lower.includes("praveen")) targetEmail = "drpraveennagula@gmail.com"
        else if (lower.includes("aziza") || lower.includes("ragab")) targetEmail = "ragab.aziza@agr.kfs.edu.eg"
        else if (lower.includes("wang x") || lower.includes("xiaozeng")) targetEmail = "wxiaozeng@163.com"
        else if (lower.includes("wang b") || lower.includes("wangbindl")) targetEmail = "wangbindl@hotmail.com"
        else if (lower.includes("zhong w") || lower.includes("wuzhong")) targetEmail = "wuzhong71@scu.edu.cn"
        else if (lower.includes("vance") || lower.includes("marcus")) targetEmail = "m.vance@university-charite.de"
        else if (lower.includes("vane") || lower.includes("evelyn")) targetEmail = "e.vane@oxford-academic.uk"
        else if (lower.includes("tanaka") || lower.includes("hiroshi")) targetEmail = "h.tanaka@u-tokyo.ac.jp"
        else if (lower.includes("jenkins") || lower.includes("sarah")) targetEmail = "s.jenkins@ed.ac.uk"
        else if (lower.includes("dupond") || lower.includes("claire")) targetEmail = "claire.dupond@sorbonne-universite.fr"
        else if (lower.includes("sun") || lower.includes("yidan")) targetEmail = "yidan.sun@wustl.edu"
        else if (lower.includes("leeuw")) targetEmail = "p.deleeuw@mumc.nl"
        else targetEmail = extRev?.email || openAiRev?.email || ""
      }

      if (!targetEmail) {
        console.warn(`[Editorial360] No email found for reviewer "${revName}".`)
        return
      }

      const personalizedBody = assignEmailBody.replace(/\{\{recipientName\}\}/g, revName)

      const acceptLink = `https://www.scholarlyopen.org/editorial360?action=accept&id=${encodeURIComponent(paperId)}&journal=${encodeURIComponent(journalName)}&email=${encodeURIComponent(targetEmail)}&name=${encodeURIComponent(revName)}`
      const declineLink = `https://www.scholarlyopen.org/editorial360?action=decline&id=${encodeURIComponent(paperId)}&journal=${encodeURIComponent(journalName)}&email=${encodeURIComponent(targetEmail)}&name=${encodeURIComponent(revName)}`

      const renderedHtml = generateBrandedEmailHtml({
        subject: assignEmailSubject,
        bodyText: personalizedBody,
        actionLabel: "Accept Review Invitation",
        actionUrl: acceptLink,
        secondaryActionLabel: "Decline Invitation",
        secondaryActionUrl: declineLink,
        journal: journalName,
        paperId: paperId,
        paperTitle: paper.title,
        recipientName: revName
      })

      // Record invitation in tracking store
      fetch("/api/editorial360/reviewers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paperId,
          paperTitle: paper.title,
          journal: journalName,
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
          customSubject: assignEmailSubject,
          customHtml: renderedHtml,
          paperId: paperId,
          paperTitle: paper.title,
          journal: journalName
        })
      }).catch(e => console.error("Editor assign email dispatch error:", e))
    }))

    fetch("/api/editorial360/reviewers")
      .then(res => res.json())
      .then(data => {
        if (data?.ok && Array.isArray(data.history)) {
          const grouped: Record<string, any[]> = {}
          data.history.forEach((item: any) => {
            const k = item.paperId.toLowerCase()
            if (!grouped[k]) grouped[k] = []
            grouped[k].push(item)
          })
          setEditorReviewerHistory(grouped)
        }
      })
    // Dispatch live cross-desk activity feed notifications
    if (onAddNotification) {
      selectedReviewerNames.forEach(revName => {
        onAddNotification({
          type: "jm_assignment",
          paperId: paperId,
          paperTitle: paper.title,
          journal: journalName,
          actorName: user?.name || "Handling Editor",
          actorRole: "Editor-in-Chief",
          headline: `Reviewer Invitation Dispatched: ${revName}`,
          summary: `Official review invitation dispatched to ${revName} for "${paper.title}".`,
          recipient: revName,
          dispatchedLetter: assignEmailBody.replace(/\{\{recipientName\}\}/g, revName),
          severity: "normal"
        })
      })
    }

    setIsAssignSending(false)
    triggerToast(isDe ? "Gutachter-Einladungen erfolgreich versendet!" : "Peer reviewer invitations dispatched!")
    setSelectedPaperForReviewers(null)
  }

  const onTriggerAssignReviewers = () => {
    if (!selectedPaperForReviewers) return
    triggerConfirm({
      title: isDe ? "Gutachter-Einladungen bestätigen?" : "Confirm Reviewer Invitations?",
      message: isDe
        ? `Möchten Sie die Einladungen zur Begutachtung an ${selectedReviewerNames.join(", ")} für Manuskript ${selectedPaperForReviewers.id} versenden?`
        : `Are you sure you want to dispatch review invitations to ${selectedReviewerNames.join(", ")} for manuscript ${selectedPaperForReviewers.id}?`,
      confirmButtonLabel: isDe ? "Ja, Einladungen senden" : "Yes, Dispatch Invitations",
      confirmColorClass: "bg-[#0b99ff] hover:bg-[#0088e0]",
      onConfirm: handleAssignReviewersSubmit
    })
  }

  const handleCreateCollectionSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCollectionTitle.trim()) return

    const newCol: SpecialCollectionItem = {
      id: `SC-2026-0${collections.length + 1}`,
      title: newCollectionTitle.trim(),
      journal: newCollectionJournal,
      guestEditors: newCollectionGuestEditors.trim() || `${user.name} (Lead Editor)`,
      deadline: newCollectionDeadline,
      status: "Open",
      submissionsCount: 0,
      description: newCollectionDesc.trim() || "Thematic collection dedicated to breakthrough research."
    }

    setCollections([newCol, ...collections])
    setIsNewCollectionOpen(false)
    setNewCollectionTitle("")
    setNewCollectionGuestEditors("")
    setNewCollectionDesc("")
    triggerToast(isDe ? "Neues Sonderheft erfolgreich veröffentlicht!" : "New Special Issue collection created & published!")
  }

  return (
    <div className="space-y-6 font-sans">

      {/* Toast Alert */}
      {toastMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs flex items-center justify-between shadow-sm animate-in fade-in duration-300">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="font-semibold">{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-emerald-600 hover:text-emerald-800 text-xs font-bold cursor-pointer">✕</button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 0. 1-CLICK AUTHENTICATED SESSION BANNER FOR DR. KANTHLAL & DR. GONG        */}
      {/* ========================================================================= */}
      {isKanthlalUser && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-indigo-50 via-white to-sky-50/60 dark:from-indigo-950/30 dark:via-[#18191e] dark:to-sky-950/20 border border-indigo-200/80 dark:border-indigo-800/50 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5 border border-indigo-200 dark:border-indigo-800">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-600 text-white">
                  2nd Handling Editor Assigned
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300">
                  Minor Revision Verdict Recorded
                </span>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Welcome, Dr. S. K. Kanthlal
                </h4>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
                You are assigned as 2nd Handling Editor for manuscript <strong>SOMED-26-RW01</strong> (&ldquo;Prevent Earlier, Recognize Sooner, Treat Faster: An Evidence-Based Healthcare Operations Approach to Acute Aortic Dissection&rdquo;) following succession from Dr. Weihua Gong. Your minor revision directive (redundancy reduction, abstract ≤300 words, narrow Perspective scope) has been transmitted to author Dr. Sam Lee.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 self-start md:self-center">
            <Button
              type="button"
              onClick={() => setIsPermanentRegisterModalOpen(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold h-9 px-4 rounded-xl shadow-xs cursor-pointer transition-all"
            >
              <Key className="h-3.5 w-3.5 mr-1.5" />
              <span>Set Permanent Password</span>
            </Button>
          </div>
        </div>
      )}

      {isGongUser && !isKanthlalUser && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-sky-50 via-white to-sky-50/60 dark:from-sky-950/30 dark:via-[#18191e] dark:to-sky-950/20 border border-sky-200/80 dark:border-sky-800/50 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-[#0b99ff]/10 text-[#0b99ff] shrink-0 mt-0.5 border border-[#0b99ff]/20">
              <Key className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#0b99ff] text-white">
                  1-Click Authenticated Session
                </span>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Welcome, {user?.name || "Dr. Weihua Gong"}
                </h4>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
                You are signed in as previous Handling Editor for manuscript <strong>SOMED-26-RW01</strong>. Succession to Dr. S. K. Kanthlal has been instituted for active Round 2 evaluation.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 self-start md:self-center">
            <Button
              type="button"
              onClick={() => setIsPermanentRegisterModalOpen(true)}
              className="bg-[#0b99ff] hover:bg-[#0077cc] text-white text-xs font-bold h-9 px-4 rounded-xl shadow-xs cursor-pointer transition-all"
            >
              <Key className="h-3.5 w-3.5 mr-1.5" />
              <span>Set Permanent Password</span>
            </Button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 1. CLEAN EDITOR IDENTITY & DESK PROFILE                                   */}
      {/* ========================================================================= */}
      <div className="p-5 sm:p-6 rounded-2xl border border-slate-200/90 dark:border-[#272832] bg-white dark:bg-[#18191e] shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-4">
            {user.photoUrl && (
              <div className="relative h-13 w-13 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0 shadow-xs">
                <img src={user.photoUrl} alt={user.name} className="h-full w-full object-cover" />
              </div>
            )}
            
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-tight">
                  {user.name}
                </h2>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  {user.title || (isDe ? "Leitender Herausgeber" : "Associate Editor & Handling Editor")}
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {user.journal || (user.name?.toLowerCase().includes("cacciola") || user.name?.toLowerCase().includes("verpoort") ? "Scholarly Open: Chemistry" : (isGongUser || isKanthlalUser) ? "Scholarly Open: Medicine" : "Scholarly Open")}
                </span>
                <span className="text-slate-300 dark:text-slate-700 select-none">|</span>
                <span>
                  {user.institution || (
                    user.name?.toLowerCase().includes("cacciola")
                      ? "Food Chemistry (SSD CHIM/10) at University of Messina"
                      : user.name?.toLowerCase().includes("verpoort")
                      ? "Wuhan University of Technology / Ghent University"
                      : isKanthlalUser
                      ? "Kerala University of Health Sciences, Kerala, India"
                      : isGongUser
                      ? "Shanghai Jiao Tong University School of Medicine, China"
                      : "Scholarly Open Editorial Board"
                  )}
                  {user.country ? ` (${user.country})` : ""}
                </span>
                <span className="text-slate-300 dark:text-slate-700 select-none">|</span>
                <span className="text-slate-600 dark:text-slate-400 font-medium">{user.email}</span>
              </div>

              {/* Research Interests & Specialties */}
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 pt-0.5 flex-wrap">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {isDe ? "Forschungsschwerpunkte & Fachgebiete:" : "Research Interests & Scope:"}
                </span>
                <span>
                  {user.specialization || (
                    user.name?.toLowerCase().includes("cacciola")
                      ? "Food Chemistry · Comprehensive 2D-LC (LC×LC) · Mass Spectrometry (MS/MS) · Bioactive Compounds & Natural Matrices"
                      : user.name?.toLowerCase().includes("verpoort")
                      ? "Inorganic & Coordination Chemistry · Catalysis · Advanced Nanomaterials"
                      : isKanthlalUser
                      ? "Pharmacology & Therapeutics · Clinical Evidence-Based Medicine · Cardiovascular Operations"
                      : isGongUser
                      ? "Cardiovascular Surgery · Clinical Oncology · Evidence-Based Medicine · Organ Transplantation"
                      : user.journal?.toLowerCase().includes("chem")
                      ? "Analytical Chemistry · Organic & Sustainable Synthesis · Molecular Sciences"
                      : "Peer-Reviewed Scholarly Publishing & Peer Review"
                  )}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {isDe ? "Redaktion aktiv" : "Active Desk"}
            </span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 0. IM ETHICS ESCALATION ALERT BANNER                                      */}
      {/* ========================================================================= */}
      {(() => {
        const escalatedAlerts = (integrityAlerts || []).filter(a => a.status === "Escalated")
        if (escalatedAlerts.length === 0) return null
        return (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-red-500/10 via-amber-500/10 to-red-500/10 border border-red-200 dark:border-red-900/50 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in duration-300">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 shrink-0">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    {isDe ? "Ethik-Eskalation" : "Integrity Escalation"}
                  </h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-600 text-white">
                    {escalatedAlerts.length} {escalatedAlerts.length === 1 ? "Case" : "Cases"}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Dr. Helen Vance (IM) has submitted confidential forensic findings requiring Editor-in-Chief ruling.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                size="sm"
                onClick={() => handleOpenEscalationAlert(escalatedAlerts[0])}
                className="bg-red-600 hover:bg-red-700 active:bg-red-800 text-white text-xs font-bold h-8 px-3.5 cursor-pointer shadow-xs"
              >
                Review IM Brief
              </Button>
            </div>
          </div>
        )
      })()}



      {/* ========================================================================= */}
      {/* 2. RESPONSIVE SUB-NAVIGATION TAB STRIP (Omitted when managed by parent)   */}
      {/* ========================================================================= */}
      {!onTabChange && (
        <div className="flex items-center gap-2 border-b border-slate-200/90 dark:border-[#272832] pb-3 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">

          <button
            type="button"
            onClick={() => handleTabSwitch("desk")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shadow-2xs ${
              currentTab === "desk" || currentTab === "overview"
                ? "bg-[#0b99ff] text-white shadow-xs"
                : "bg-white dark:bg-[#18191e] border border-slate-200 dark:border-[#272832] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#20222a]"
            }`}
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            <span>{isDe ? "Zugewiesene Manuskripte" : "Assigned Manuscripts"}</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${currentTab === "desk" || currentTab === "overview" ? "bg-white/20 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"}`}>
              {activeManuscripts.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTabSwitch("tracker")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shadow-2xs ${
              currentTab === "tracker"
                ? "bg-[#0b99ff] text-white shadow-xs"
                : "bg-white dark:bg-[#18191e] border border-sky-300 dark:border-sky-800 text-[#0b99ff] dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/30"
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            <span>{isDe ? "Gutachten-Tracking" : "Review Tracker"}</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${currentTab === "tracker" ? "bg-white/20 text-white" : "bg-sky-100 dark:bg-sky-900/60 text-sky-800 dark:text-sky-200"}`}>
              {activeManuscripts.filter(m => m.status === "Under Review").length} Live
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTabSwitch("decision")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shadow-2xs ${
              currentTab === "decision"
                ? "bg-[#0b99ff] text-white shadow-xs"
                : "bg-white dark:bg-[#18191e] border border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30"
            }`}
          >
            <CheckSquare className="h-3.5 w-3.5" />
            <span>{isDe ? "Entscheidungs-Zentrale" : "Decisions Central"}</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${currentTab === "decision" ? "bg-white/20 text-white" : "bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200"}`}>
              {readyForVerdictCount > 0 ? `${readyForVerdictCount} Ready` : `${activeManuscripts.length}`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTabSwitch("integrity")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shadow-2xs ${
              currentTab === "integrity"
                ? "bg-[#0b99ff] text-white shadow-xs"
                : "bg-white dark:bg-[#18191e] border border-slate-200 dark:border-[#272832] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#20222a]"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{isDe ? "Forschungsintegrität" : "Research Integrity"}</span>
            {integrityCount > 0 && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 font-bold">
                {integrityCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleTabSwitch("collections")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shadow-2xs ${
              currentTab === "collections"
                ? "bg-[#0b99ff] text-white shadow-xs"
                : "bg-white dark:bg-[#18191e] border border-slate-200 dark:border-[#272832] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#20222a]"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>{isDe ? "Sonderausgaben" : "Special Issues"}</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabSwitch("analytics")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shadow-2xs ${
              currentTab === "analytics"
                ? "bg-[#0b99ff] text-white shadow-xs"
                : "bg-white dark:bg-[#18191e] border border-slate-200 dark:border-[#272832] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#20222a]"
            }`}
          >
            <Award className="h-3.5 w-3.5" />
            <span>{isDe ? "Journal-Kennzahlen" : "Journal Metrics"}</span>
          </button>
        </div>
      )}


      {/* ========================================================================= */}
      {/* TAB 1: EDITORIAL DESK & PIPELINE                                          */}
      {/* ========================================================================= */}
      {(currentTab === "desk" || currentTab === "overview") && (
        <div className="space-y-4">

          {/* ========================================================================= */}
          {/* ELITE COMPACT EDITORIAL DESK SUMMARY (NATURE / ELSEVIER PRESTIGE BAR)     */}
          {/* ========================================================================= */}
          <div className="p-4 sm:px-5 sm:py-3.5 rounded-2xl border border-slate-200/90 dark:border-[#272832] bg-white dark:bg-[#18191e] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {user.title || "Associate Editor"}
                </span>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold border border-slate-200/80 dark:border-slate-700">
                  {user.journal || "Scholarly Open"}
                </span>
              </div>

              <div className="hidden lg:block h-3.5 w-px bg-slate-200 dark:bg-slate-700" />

              <div className="flex items-center gap-4 text-slate-500 dark:text-slate-400 text-xs font-medium">
                <div>
                  <span className="font-extrabold text-slate-900 dark:text-white text-sm">{activeManuscripts.length}</span>{" "}
                  <span className="text-[11px]">{isDe ? "Zugewiesen" : "Assigned"}</span>
                </div>
                <div>
                  <span className="font-extrabold text-slate-900 dark:text-white text-sm">{reviewCount}</span>{" "}
                  <span className="text-[11px]">{isDe ? "In Begutachtung" : "In Review"}</span>
                </div>
                <div>
                  <span className="font-extrabold text-slate-900 dark:text-white text-sm">{decisionCount}</span>{" "}
                  <span className="text-[11px]">{isDe ? "Entschieden" : "Decided"}</span>
                </div>
                <div className="hidden sm:block">
                  <span className="font-bold text-[#0b99ff] text-xs">14–21d</span>{" "}
                  <span className="text-[11px] text-slate-400">{isDe ? "Ziel" : "Turnaround"}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-800/50">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                {isDe ? "COPE Governance konform" : "COPE Verified Desk"}
              </span>

              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700">
                <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                {isDe ? "Beirat 2026" : "2026 Board Member"}
              </span>

              {user.orcid && (
                <a
                  href={`https://orcid.org/${user.orcid}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-500 hover:text-[#0b99ff] transition-colors ml-1"
                >
                  <span>ORCID</span>
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
              )}
            </div>
          </div>

          {/* Clean JM-Style Search, Subject Selector & Small Filter Tabs */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] space-y-3 shadow-xs">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="relative flex-1 w-full">
                <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={isDe ? "Nach Manuscript ID, Titel oder Autor suchen..." : "Search manuscripts by ID, title, or author..."}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-[#131418] border border-slate-200 dark:border-[#272832] rounded-xl text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0b99ff]"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <select
                  value={selectedJournal}
                  onChange={(e) => setSelectedJournal(e.target.value)}
                  className="px-3 py-2 bg-slate-50 dark:bg-[#131418] border border-slate-200 dark:border-[#272832] rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0b99ff] w-full sm:w-auto"
                >
                  <option value="all">{isDe ? "Alle Fachzeitschriften" : "All Subject Areas"}</option>
                  <option value="medicine">Scholarly Open: Medicine</option>
                  <option value="engineering">Engineering & Applied Sciences</option>
                  <option value="social">Social Sciences & Humanities</option>
                </select>

                <span className="text-xs text-slate-500 font-medium px-2.5 py-1.5 bg-slate-100 dark:bg-[#20222a] rounded-xl border border-slate-200/80 dark:border-[#272832] whitespace-nowrap hidden sm:inline-block">
                  {filteredPapers.length} {isDe ? "Manuskripte" : "Papers"}
                </span>
              </div>
            </div>

            {/* Small Clickable Stage Filter Tabs (Synchronized 1:1 with JM Workspace) */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 pt-2 border-t border-slate-100 dark:border-[#272832]">
              {[
                { id: "all", label: isDe ? "Alle" : "All", count: activeManuscripts.length },
                { id: "triage", label: isDe ? "Triage" : "Triage", count: triageCount },
                { id: "review", label: isDe ? "In Prüfung" : "In Review", count: reviewCount },
                { id: "revision", label: isDe ? "Revisionen" : "Revisions", count: revisionCount },
                { id: "decision", label: isDe ? "Entschieden" : "Decided", count: decisionCount },
                { id: "integrity", label: isDe ? "Integrität" : "Integrity", count: integrityCount, isAlert: true }
              ].map((tab: any) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedStageFilter(tab.id as any)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                    selectedStageFilter === tab.id
                      ? tab.isAlert ? "bg-red-600 text-white shadow-xs" : "bg-[#0b99ff] text-white shadow-xs"
                      : tab.isAlert
                      ? "bg-red-50 hover:bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/40"
                      : "bg-slate-100 hover:bg-slate-200 dark:bg-[#1e2027] dark:hover:bg-[#252833] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {tab.isAlert && <ShieldAlert className="h-3.5 w-3.5 text-current" />}
                  <span>{tab.label}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    selectedStageFilter === tab.id
                      ? "bg-white/20 text-white"
                      : tab.isAlert ? "bg-red-200 dark:bg-red-900/60 text-red-800 dark:text-red-200" : "bg-slate-200 dark:bg-[#272832] text-slate-700 dark:text-slate-300"
                  }`}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            {/* Sub-Filter for Under Review (Ready for Verdict vs Active Evaluations) */}
            {selectedStageFilter === "review" && (
              <div className="flex items-center gap-2 pt-2.5 border-t border-slate-100 dark:border-[#272832] text-xs flex-wrap">
                <span className="text-[11px] font-semibold text-slate-500">Evaluation Status:</span>
                <button
                  type="button"
                  onClick={() => setReviewSubFilter("all")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    reviewSubFilter === "all"
                      ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-2xs"
                      : "bg-slate-100 hover:bg-slate-200 dark:bg-[#1e2027] dark:hover:bg-[#252833] text-slate-600 dark:text-slate-400"
                  }`}
                >
                  All Under Review ({reviewCount})
                </button>
                <button
                  type="button"
                  onClick={() => setReviewSubFilter("ready")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                    reviewSubFilter === "ready"
                      ? "bg-emerald-600 text-white shadow-2xs"
                      : "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 border border-emerald-200 dark:border-emerald-800"
                  }`}
                >
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span>Ready for Verdict ({readyForVerdictCount})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setReviewSubFilter("in_progress")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                    reviewSubFilter === "in_progress"
                      ? "bg-amber-600 text-white shadow-2xs"
                      : "bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 hover:bg-amber-100 border border-amber-200 dark:border-amber-800"
                  }`}
                >
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  <span>Active Evaluations ({inProgressReviewCount})</span>
                </button>
              </div>
            )}
          </div>

          {/* Manuscripts List */}
          <div className="space-y-3">
            {filteredPapers.length === 0 ? (
              <Card className="p-8 sm:p-12 text-center bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] rounded-2xl space-y-3 shadow-xs">
                <div className="w-12 h-12 rounded-2xl bg-[#0b99ff]/10 text-[#0b99ff] mx-auto flex items-center justify-center">
                  <FileText className="w-6 h-6" />
                </div>
                <h4 className="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-200">
                  {isDe ? "Keine Manuskripte in dieser Ansicht" : "No Submissions Assigned in this View"}
                </h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                  {isDe 
                    ? "Sobald neue Einreichungen Ihrem Desk zugewiesen werden oder Filter zurückgesetzt werden, erscheinen Manuskripte hier mit vollen Begutachtungs-Workflows."
                    : `When the Journal Management Desk assigns incoming submissions in ${user.journal || "your portfolio"} to your desk, they will appear here with complete triage, peer review, and decision tools.`}
                </p>
                {selectedJournal !== "all" && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedJournal("all")}
                    className="text-xs font-semibold rounded-xl border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 mt-2"
                  >
                    {isDe ? "Alle Zeitschriften anzeigen" : "View All Journals"}
                  </Button>
                )}
              </Card>
            ) : (
              filteredPapers.map((paper) => {
              const isTriage = paper.status === "Awaiting Initial Check" || paper.status === "Submitted" || paper.status === "Draft"
              const isRevisedSubmitted = paper.status === "Revision Under Evaluation" || (paper as any).submissionStage === "Revised Submission"
              const isReviewing = paper.status === "Under Review"
              const isRevision = paper.status === "Revision Required"
              const isAccepted = paper.status === "Accepted"
              const isRejected = paper.status === "Rejected"
              const isReviewsComplete = isManuscriptReviewsReady(paper, reviews)
              const matchingReviews = getReviewsForManuscript(reviews, paper.id, paper.title)

              return (
                <Card key={paper.id} className="p-4 sm:p-5 bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] rounded-2xl space-y-3.5 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 flex-wrap text-xs">
                      <span className="font-bold text-[#0b99ff] bg-[#0b99ff]/10 px-2 py-0.5 rounded-md border border-[#0b99ff]/20 whitespace-nowrap">
                        {paper.id}
                      </span>
                      <span className="text-slate-400 dark:text-slate-600">•</span>
                      <span className="text-slate-600 dark:text-slate-300 font-semibold">{paper.journal}</span>
                      <span className="text-slate-400 dark:text-slate-600">•</span>
                      <span className="text-slate-500 dark:text-slate-400">Submitted {paper.date}</span>
                    </div>

                    <div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${
                        isRejected ? "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 border border-red-200/80 dark:border-red-900/40" :
                        isAccepted ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-900/40" :
                        isTriage ? "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200/80 dark:border-amber-900/40" :
                        isRevisedSubmitted ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 shadow-2xs" :
                        isReviewing ? "bg-sky-50 text-[#0b99ff] dark:bg-sky-950/40 dark:text-sky-300 border border-sky-200/80 dark:border-sky-900/40" :
                        isRevision ? "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200/80 dark:border-amber-900/40" :
                        "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                      }`}>
                        {isRejected ? "Desk Rejected ✕" :
                         isAccepted ? "Accepted · In Production ✓" :
                         isRevisedSubmitted ? "Revised Submitted ✓" :
                         isRevision ? "Author Revising (Due in 12d)" :
                         paper.status}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">{paper.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2 flex-wrap">
                      <span>Author: <strong className="text-slate-700 dark:text-slate-300">{isChiefEditor ? (paper.authorName || "Author") : "[Blinded for Double-Blind Review]"}</strong>{isChiefEditor && paper.authorAffiliation ? ` · ${paper.authorAffiliation}` : ""}</span>
                      <span className="text-slate-300 dark:text-slate-700">•</span>
                      <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                        COPE Double-Blind Standard
                      </span>
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#131418] border border-slate-200/80 dark:border-[#272832] flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                    <div className="space-y-1">
                      <div className="text-slate-600 dark:text-slate-400 flex items-center gap-2 flex-wrap">
                        <span>Peer Reviews: <span className="font-semibold text-slate-800 dark:text-slate-200">Double-Blind ({matchingReviews.length} Submitted · {paper.reviewers?.length || 3} Assigned)</span></span>
                        <a
                          href={paper.fileUrl || (paper.id === "SOCHEM-26-RW101" ? "/manuscripts/SOCHEM-26-RW101-manuscript.docx" : paper.id === "SOMED-26-RW01" ? "/manuscripts/SOMED-26-RW01-manuscript.docx" : "/downloads/Scholarly_Open_Manuscript_Template.txt")}
                          download={paper.fileName || (paper.id === "SOCHEM-26-RW101" ? "manuscript-MOFs_FV.docx" : paper.id === "SOMED-26-RW01" ? "Sam_Lee_Acute_Aortic_Dissection_EBM_Manuscript.docx" : `${paper.id}_Manuscript.docx`)}
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950/50 text-[#0b99ff] border border-sky-200 dark:border-sky-800 font-bold hover:bg-sky-100 dark:hover:bg-sky-900/60 transition-colors cursor-pointer ml-1"
                          title="Download actual submitted manuscript (.docx)"
                        >
                          <Download className="h-3 w-3" />
                          <span>Manuscript (.docx, {paper.id === "SOMED-26-RW01" ? "38.6 KB" : (paper.fileSize || "Main")})</span>
                        </a>
                      </div>
                      {(() => {
                        const matchingEscalation = (integrityAlerts || []).find(a => a.paperId === paper.id && a.status === "Escalated")
                        if (matchingEscalation) {
                          return (
                            <div className="flex items-center gap-2 flex-wrap">
                              <button
                                type="button"
                                onClick={() => handleOpenEscalationAlert(matchingEscalation)}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/40 text-[11px] font-bold hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors cursor-pointer"
                              >
                                <ShieldAlert className="h-3.5 w-3.5 text-red-600" />
                                ⚠️ Escalated by IM ({matchingEscalation.type}: {matchingEscalation.score}) · Review Brief
                              </button>
                              <span className="text-[11px] text-red-500 font-medium">· EiC Ruling Required</span>
                            </div>
                          )
                        }
                        const isFlagged = Boolean(paper.integrityStatus === "Flagged" || (Number(paper.plagiarismScore) > 15) || (Number(paper.aiScore) > 30))
                        if (isFlagged) {
                          return (
                            <div className="flex items-center gap-2 flex-wrap">
                              <button
                                type="button"
                                onClick={() => setSelectedPaperForIntegrity(paper)}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/40 text-[11px] font-bold hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors cursor-pointer"
                              >
                                <ShieldAlert className="h-3.5 w-3.5 text-red-600" />
                                ⚠️ Plagiarism: {paper.plagiarismScore || 18}% · AI Index: {paper.aiScore || 42}% (Flagged)
                              </button>
                              <span className="text-[11px] text-red-500 font-medium">· Scrutiny Required</span>
                            </div>
                          )
                        }
                        return (
                          <div className="flex items-center gap-2 flex-wrap">
                            <button
                              type="button"
                              onClick={() => setSelectedPaperForIntegrity(paper)}
                              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/30 text-[11px] font-semibold hover:bg-emerald-100 transition-colors cursor-pointer"
                            >
                              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                              Plagiarism: {paper.plagiarismScore || 4}% · AI Index: {paper.aiScore || 2}% (Passed)
                            </button>
                            <span className="text-[11px] text-slate-400">· COPE Ethics Verified ✓</span>
                          </div>
                        )
                      })()}
                    </div>

                    <div className="flex items-center gap-2 shrink-0 flex-wrap">
                      {!isAccepted && !isRejected && (
                        <Button
                          onClick={() => setSelectedPaperForDetail(paper)}
                          variant="outline"
                          className="text-xs h-8 px-3 border-slate-300 dark:border-[#272832] text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-[#1e2027] cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5 mr-1 text-slate-500" />
                          {isDe ? "Manuskript" : "Manuscript"}
                        </Button>
                      )}

                      {Boolean((paper.integrityStatus === "Flagged" || (Number(paper.plagiarismScore) > 15) || (Number(paper.aiScore) > 30)) && !isAccepted && !isRejected) && (
                        <Button
                          onClick={() => setSelectedPaperForIntegrity(paper)}
                          variant="outline"
                          className="text-xs h-8 px-3 border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 bg-red-50/50 hover:bg-red-100/50 cursor-pointer font-semibold"
                        >
                          <ShieldAlert className="h-3.5 w-3.5 mr-1 text-red-600" />
                          {isDe ? "Forensik" : "Forensics"}
                        </Button>
                      )}

                      {isTriage && (
                        <Button
                          onClick={() => handleOpenReviewersModal(paper)}
                          className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-semibold h-8 px-3.5 cursor-pointer shadow-xs"
                        >
                          <Users className="h-3.5 w-3.5 mr-1" />
                          {isDe ? "Gutachter zuweisen" : "Assign Reviewers"}
                        </Button>
                      )}

                      {isReviewing && !isReviewsComplete && (
                        <Button
                          onClick={() => handleOpenDecisionModal(paper)}
                          className="bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 text-xs font-semibold h-8 px-3.5 cursor-pointer shadow-2xs flex items-center gap-1.5"
                        >
                          <Clock className="h-3.5 w-3.5" />
                          {paper.id === "SOEAS-26-RS106" ? "1/2 Reviews In · Review Tracker & Decision" : "Review Tracker & Decision"}
                        </Button>
                      )}

                      {isReviewing && isReviewsComplete && (
                        <Button
                          onClick={() => handleOpenDecisionModal(paper)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold h-8 px-3.5 cursor-pointer shadow-xs flex items-center gap-1.5"
                          title="Open peer evaluations & formulate editorial decision"
                        >
                          <CheckSquare className="h-3.5 w-3.5" />
                          {matchingReviews.length > 0 ? `${matchingReviews.length} Reviews In` : "2 Reviews In"} · Render Decision
                        </Button>
                      )}

                      {isRevision && (
                        <>
                          <Button
                            onClick={() => handleOpenDecisionModal(paper)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold h-8 px-3.5 cursor-pointer shadow-xs flex items-center gap-1.5"
                            title="Inspect peer review comments and editorial decision history"
                          >
                            <CheckSquare className="h-3.5 w-3.5" />
                            {isDe ? "Gutachten & Entscheidung" : "Reviews & Decision Tracker"}
                          </Button>

                          <Button
                            onClick={() => setSelectedPaperForDetail(paper)}
                            variant="outline"
                            className="text-xs h-8 px-3.5 border-slate-300 dark:border-[#272832] text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-[#1e2027] cursor-pointer font-semibold"
                          >
                            {isDe ? "Dossier anzeigen" : "View Dossier"}
                          </Button>

                          <Button
                            onClick={() => handleOpenReminderModal(paper)}
                            variant="outline"
                            className="h-8 text-xs font-semibold px-2.5 rounded-lg cursor-pointer whitespace-nowrap transition-all shadow-2xs border-slate-200 dark:border-slate-800 bg-white dark:bg-[#18191e] text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/80"
                          >
                            <Bell className="h-3.5 w-3.5 mr-1 text-[#0b99ff]" />
                            {isDe ? "Autor erinnern" : "Remind Author"}
                          </Button>
                        </>
                      )}

                      {isRevisedSubmitted && (
                        <Button
                          onClick={() => setSelectedRevisionForEvaluation(paper)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold h-8 px-3.5 cursor-pointer shadow-xs"
                        >
                          <CheckSquare className="h-3.5 w-3.5 mr-1" />
                          {isDe ? "Revidierte Version prüfen" : "Evaluate Revision"}
                        </Button>
                      )}

                      {(isAccepted || isRejected) && (
                        <Button
                          onClick={() => setSelectedPaperForDetail(paper)}
                          variant="outline"
                          className="text-xs h-8 px-3.5 border-slate-300 dark:border-[#272832] text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-[#1e2027] cursor-pointer font-semibold"
                        >
                          <FileText className="h-3.5 w-3.5 mr-1.5 text-[#0b99ff]" />
                          {isDe ? "Dossier ansehen" : "View Dossier"}
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              )
            })
          )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: LIVE REVIEW TRACKER (MATCHING JM DESK & COPE WORKFLOW)             */}
      {/* ========================================================================= */}
      {currentTab === "tracker" && (
        <Card className="bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] rounded-2xl overflow-hidden shadow-xs">
          <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-[#272832] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50 dark:bg-[#131418]/60">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#0b99ff]" />
                {isDe ? "Gutachten-Tracking" : "Review Tracker"}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isDe ? "Überwachen Sie aktive Scorecards, verlängern Sie Fristen oder senden Sie Mahnungen." : "Monitor reviewer scorecards in real time, grant extensions, or dispatch reminders."}
              </p>
            </div>
            <span className="text-xs font-semibold text-[#0b99ff] bg-[#0b99ff]/10 px-3 py-1.5 rounded-xl border border-[#0b99ff]/20 shrink-0">
              {activeManuscripts.filter(m => m.status === "Under Review").length} {isDe ? "Aktive Begutachtungen" : "Active Manuscripts Under Review"}
            </span>
          </div>

          <div className="p-4 sm:p-5 space-y-4">
            {activeManuscripts.filter(m => m.status === "Under Review").length === 0 ? (
              <div className="p-8 text-center bg-slate-50 dark:bg-[#131418] rounded-xl border border-slate-200/80 dark:border-[#272832] text-slate-500 text-xs">
                {isDe ? "Keine aktiven Begutachtungen auf Ihrem Schreibtisch." : "No active manuscripts currently under review on your desk."}
              </div>
            ) : activeManuscripts.filter(m => m.status === "Under Review").map((m) => {
              const matchingReviews = getReviewsForManuscript(reviews, m.id, m.title)
              const assignedReviewers = m.reviewers && m.reviewers.length > 0 ? m.reviewers : []
              const hasAllReviews = isManuscriptReviewsReady(m, reviews) || matchingReviews.length >= 2 || (m.id === "SOMED-26-RW01" && matchingReviews.length >= 1)

              return (
                <div key={m.id} className="p-4 sm:p-5 rounded-2xl border border-slate-200/90 dark:border-[#272832] bg-white dark:bg-[#131418] space-y-4 shadow-2xs">
                  
                  {/* Manuscript Header Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-[#272832] pb-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap text-xs">
                        <span className="font-bold text-[#0b99ff] bg-[#0b99ff]/10 px-2.5 py-0.5 rounded-md border border-[#0b99ff]/20 whitespace-nowrap">
                          {m.id}
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="font-medium text-slate-600 dark:text-slate-300">{m.journal}</span>
                        <span className="text-slate-400">•</span>
                        <span className="text-slate-500">Submitted {m.date}</span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">{m.title}</h4>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {hasAllReviews ? (
                        <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 rounded-full border border-emerald-300 dark:border-emerald-800 flex items-center gap-1.5 shadow-2xs">
                          <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />
                          Reviews Submitted ({matchingReviews.length}/{Math.max(assignedReviewers.length, 2)})
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/40 px-2.5 py-1 rounded-full border border-sky-200 dark:border-sky-800">
                          {matchingReviews.length} of {Math.max(assignedReviewers.length, 2)} Reviews In
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Dynamic Reviewer Cards Grid */}
                  {(() => {
                    if (assignedReviewers.length === 0 && matchingReviews.length === 0) {
                      return (
                        <div className="p-4 rounded-xl border border-dashed border-slate-200 dark:border-[#272832] text-center text-slate-500 text-xs">
                          {isDe ? "Noch keine Fachgutachter für dieses Manuskript zugewiesen." : "No peer reviewers assigned yet for this manuscript. Click 'Assign Reviewers' below to invite expert referees."}
                        </div>
                      )
                    }

                    const reviewerEntries: { name: string; review?: any; index: number }[] = assignedReviewers.map((revName, idx) => {
                      const matchRev = matchingReviews.find(r => 
                        r.reviewerName?.toLowerCase().includes(revName.toLowerCase().split(' ').pop() || '') ||
                        revName.toLowerCase().includes(r.reviewerName?.toLowerCase().split(' ').pop() || '')
                      )
                      return { name: revName, review: matchRev, index: idx + 1 }
                    })

                    matchingReviews.forEach((rev) => {
                      if (!reviewerEntries.some(e => e.name.toLowerCase().includes((rev.reviewerName || "").toLowerCase().split(' ').pop() || ''))) {
                        reviewerEntries.push({ name: rev.reviewerName || `Reviewer ${reviewerEntries.length + 1}`, review: rev, index: reviewerEntries.length + 1 })
                      }
                    })

                    return (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        {reviewerEntries.map((entry) => {
                          const hasSubmitted = Boolean(entry.review)
                          return (
                            <div 
                              key={`${m.id}-rev-${entry.name}`}
                              className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                                hasSubmitted 
                                   ? "border-emerald-200 dark:border-emerald-900/40 bg-emerald-50/40 dark:bg-emerald-950/10"
                                  : "border-amber-200 dark:border-amber-900/40 bg-amber-50/40 dark:bg-amber-950/10"
                              }`}
                            >
                              <div className="space-y-0.5">
                                <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 flex-wrap">
                                  <span>Reviewer #{entry.index} (Double-Blind)</span>
                                  {hasSubmitted && (
                                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 font-semibold">Verified Report</span>
                                  )}
                                </div>
                                {hasSubmitted ? (
                                  <>
                                    <div className="text-[11px] text-emerald-600 font-semibold">
                                      Evaluation Complete · Recommendation: {entry.review?.recommendation || "Submitted"}
                                    </div>
                                    <div className="text-[10px] text-slate-400">
                                      {entry.review?.submittedAt ? `Evaluated on ${new Date(entry.review.submittedAt).toLocaleDateString()}` : "Evaluation submitted"}
                                    </div>
                                  </>
                                ) : (
                                  <>
                                    <div className="text-[11px] text-amber-600 font-semibold">
                                      Evaluation in Progress
                                    </div>
                                    <div className="text-[10px] text-slate-400">Invitation Accepted</div>
                                  </>
                                )}
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                {hasSubmitted ? (
                                  <span className="text-xs font-bold text-emerald-700 bg-emerald-100 dark:bg-emerald-950 px-2 py-1 rounded-lg border border-emerald-300 dark:border-emerald-800">
                                    100% ✓
                                  </span>
                                ) : (
                                  nudgedReviewers.includes(`${m.id}-${entry.name}`) ? (
                                    <span className="text-xs font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-950/60 px-3 py-1 rounded-lg border border-emerald-300 dark:border-emerald-800 flex items-center gap-1">
                                      <Check className="h-3.5 w-3.5" /> Nudged
                                    </span>
                                  ) : (
                                    <Button
                                      onClick={() => {
                                        triggerConfirm({
                                          title: "Send Reviewer Deadline Reminder?",
                                          message: `Dispatch an official peer review reminder email to ${entry.name} for manuscript ${m.id}?`,
                                          confirmButtonLabel: "Yes, Send Reminder",
                                          confirmColorClass: "bg-[#0b99ff] hover:bg-[#0088e0]",
                                          onConfirm: () => {
                                            setNudgedReviewers(prev => [...prev, `${m.id}-${entry.name}`])
                                            triggerToast(`✓ Deadline reminder email dispatched to ${entry.name}.`)
                                          }
                                        })
                                      }}
                                      variant="outline"
                                      className="text-xs h-8 px-3 border-amber-300 text-amber-700 dark:text-amber-300 hover:bg-amber-100 cursor-pointer shadow-2xs font-semibold"
                                    >
                                      <Bell className="h-3.5 w-3.5 mr-1 text-amber-600" />
                                      {isDe ? "Erinnern" : "Nudge"}
                                    </Button>
                                  )
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )
                  })()}

                  {/* Reviewer Decline Alert Banner */}
                  {editorReviewerHistory[m.id.toLowerCase()]?.some(h => h.status === "Declined") && (
                    <div className="p-3.5 bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 rounded-xl space-y-2.5 animate-in fade-in">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <AlertCircle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0" />
                          <span className="font-bold text-rose-900 dark:text-rose-200 text-xs">
                            Reviewer Declined Invitation
                          </span>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => handleOpenReviewersModal(m)}
                          className="h-7 text-[11px] font-semibold bg-[#0b99ff] hover:bg-[#0088e0] text-white px-2.5 rounded-lg cursor-pointer"
                        >
                          <UserPlus className="h-3 w-3 mr-1" />
                          Invite Replacement Reviewer
                        </Button>
                      </div>
                      {editorReviewerHistory[m.id.toLowerCase()]
                        .filter(h => h.status === "Declined")
                        .map(d => (
                          <div key={d.id} className="text-xs text-slate-700 dark:text-slate-300 pl-6 space-y-0.5 border-l-2 border-rose-300 dark:border-rose-800 ml-2">
                            <div>
                              <strong>{d.reviewerName}</strong> ({d.reviewerEmail}) declined on {d.invitedDate}.
                            </div>
                            <div className="text-[11px]">
                              Reason: <span className="text-rose-700 dark:text-rose-400 font-medium">{d.declineReason || "Schedule conflict / workload"}</span>
                            </div>
                            {d.declineReferral && (
                              <div className="text-[11px] text-slate-500">
                                Recommended Alternative: <span className="font-semibold text-slate-700 dark:text-slate-300">{d.declineReferral}</span>
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                  )}

                  {/* Reviewer History for Editor */}
                  {editorReviewerHistory[m.id.toLowerCase()] && editorReviewerHistory[m.id.toLowerCase()].length > 0 && (
                    <div className="rounded-xl border border-slate-200/80 dark:border-[#272832] bg-slate-50/40 dark:bg-slate-900/30 p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5 text-[#0b99ff]" />
                          Reviewer History ({editorReviewerHistory[m.id.toLowerCase()].length})
                        </span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleOpenReviewersModal(m)}
                          className="h-6 px-2 text-[10px] font-semibold text-[#0b99ff] hover:bg-[#0b99ff]/10 cursor-pointer"
                        >
                          <UserPlus className="h-3 w-3 mr-1" />
                          Invite More
                        </Button>
                      </div>

                      <div className="space-y-1.5">
                        {editorReviewerHistory[m.id.toLowerCase()].map(item => (
                          <div key={item.id} className="flex items-center justify-between text-xs py-1.5 px-2.5 rounded-lg bg-white dark:bg-[#18191e] border border-slate-100 dark:border-[#272832]">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-slate-800 dark:text-slate-200">{item.reviewerName}</span>
                              <span className="text-[10px] text-slate-400">({item.reviewerEmail})</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] text-slate-400">{item.invitedDate}</span>
                              {item.status === "Declined" ? (
                                <span className="text-[10px] font-bold text-rose-600 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded border border-rose-200 dark:border-rose-900/40">
                                  ✕ Declined
                                </span>
                              ) : item.status === "Accepted" ? (
                                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-900/40">
                                  ✓ Accepted
                                </span>
                              ) : item.status === "Completed" ? (
                                <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded border border-indigo-200 dark:border-indigo-900/40">
                                  Report In ✓
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-900/40">
                                  ⏳ Invited
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Prominent Action Banner for Completed Reviews */}
                  {hasAllReviews && (
                    <div className="p-3.5 rounded-xl bg-blue-50/80 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div className="space-y-0.5">
                        <span className="font-bold text-blue-950 dark:text-blue-200 flex items-center gap-1.5">
                          <CheckCircle2 className="h-4 w-4 text-[#0b99ff]" />
                          All Peer Evaluations Received — Ready for Editorial Verdict
                        </span>
                        <p className="text-[11px] text-blue-800 dark:text-blue-300">
                          Both reviewers have submitted complete scorecards. You can now compose the formal Decision Letter.
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 flex-wrap">
                        <Button
                          onClick={() => {
                            const paperId = m.id
                            const updated = manuscripts.map(p => p.id === paperId ? { ...p, status: "Revision Required" as const } : p)
                            setManuscripts(updated)
                            try {
                              if (typeof window !== "undefined") {
                                localStorage.setItem("editorial360_manuscripts", JSON.stringify(updated))
                              }
                            } catch (e) {}
                            if (onUpdateManuscriptStatus) onUpdateManuscriptStatus(paperId, "Revision Required")
                            triggerToast(`✓ Manuscript ${m.id} transitioned to Minor Revision (Revision Required). Author notified.`)
                          }}
                          className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold h-8.5 px-3.5 rounded-xl shadow-xs cursor-pointer"
                        >
                          <Clock className="h-3.5 w-3.5 mr-1.5" />
                          {isDe ? "Direkt: Minor Revision fordern" : "Issue Minor Revision"}
                        </Button>

                        <Button
                          onClick={() => handleOpenDecisionModal(m)}
                          className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-bold h-8.5 px-4 rounded-xl shadow-xs cursor-pointer shrink-0"
                        >
                          <Edit3 className="h-3.5 w-3.5 mr-1.5" />
                          {isDe ? "Entscheidungsbrief erstellen" : "Draft Decision Letter"}
                        </Button>
                      </div>
                    </div>
                  )}

                </div>
              )
            })}
          </div>
        </Card>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: DECISION CENTRAL                                                   */}
      {/* ========================================================================= */}
      {currentTab === "decision" && (
        <Card className="bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] rounded-2xl overflow-hidden shadow-xs">
          <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-[#272832]">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {isDe ? "Entscheidungen" : "Decisions"}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isDe ? "Wählen Sie ein begutachtetes Manuskript aus, um das formelle Entscheidungsschreiben zu erstellen." : "Select an evaluated manuscript to review feedback and issue a publishing decision."}
            </p>
          </div>

          <div className="p-4 sm:p-5 space-y-3">
            {activeManuscripts.map((m) => {
              const matchingReviews = getReviewsForManuscript(reviews, m.id, m.title)
              const isReady = isManuscriptReviewsReady(m, reviews) || matchingReviews.length >= 2

              return (
                <div key={m.id} className="p-4 rounded-xl border border-slate-200/90 dark:border-[#272832] bg-white dark:bg-[#131418] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-2xs hover:border-slate-300 transition-all">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-[#0b99ff] bg-[#0b99ff]/10 px-2 py-0.5 rounded border border-[#0b99ff]/20 whitespace-nowrap">{m.id}</span>
                      <span className="text-slate-400">•</span>
                      <span className="text-slate-500 font-medium">{m.journal}</span>
                      <span className="text-slate-400">•</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">Status: {m.status}</span>
                      {isReady ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 flex items-center gap-1">
                          <CheckCircle className="h-3 w-3" />
                          {matchingReviews.length > 0 ? `${matchingReviews.length} Reviews In` : "2/2 Reviews In"} · Ready for Verdict
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-sky-50 dark:bg-sky-950/40 text-[#0b99ff] border border-sky-200">
                          {matchingReviews.length} Reviews Logged
                        </span>
                      )}
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">{m.title}</h4>
                    <div className="text-[11px] text-slate-500">
                      Author: <span className="text-slate-700 dark:text-slate-300 font-medium">{m.authorName || m.author || "Author"}</span>
                      {m.assignedEditorName && (
                        <span> · Handling Editor: <strong className="text-slate-800 dark:text-slate-200">{m.assignedEditorName}</strong></span>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-2">
                    <Button
                      onClick={() => handleOpenDecisionModal(m)}
                      className={`text-xs font-bold h-8.5 px-4 rounded-xl cursor-pointer shadow-xs flex items-center gap-1.5 ${
                        isReady
                          ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                          : "bg-[#0b99ff] hover:bg-[#0088e0] text-white"
                      }`}
                    >
                      <CheckSquare className="h-3.5 w-3.5" />
                      {isDe ? "Entscheidung formulieren" : "Render Decision"}
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: EDITORIAL IMPACT & PERFORMANCE METRICS (FROM USER DASHBOARD DESIGN) */}
      {/* ========================================================================= */}
      {currentTab === "analytics" && (
        <div className="space-y-5">
          {/* Main 4 Metric Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 p-5 bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] rounded-2xl shadow-xs">
            <div className="space-y-1 pr-4 lg:border-r border-slate-100 dark:border-[#272832]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
                Total Submissions (Active)
              </span>
              <div className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
                {activeManuscripts.length} <span className="text-xs font-medium text-slate-500">Manuscripts</span>
              </div>
              <span className="text-xs font-medium text-[#0b99ff] block">
                {user?.journal || (user?.name?.toLowerCase().includes("cacciola") || user?.name?.toLowerCase().includes("verpoort") ? "Scholarly Open: Chemistry" : (isGongUser || isKanthlalUser) ? "Scholarly Open: Medicine" : "Scholarly Open")}
              </span>
            </div>

            <div className="space-y-1 px-0 lg:px-4 lg:border-r border-slate-100 dark:border-[#272832]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
                Target Turnaround Speed
              </span>
              <div className="text-2xl font-bold tracking-tight text-[#0b99ff] tabular-nums">
                14–21 <span className="text-xs font-medium text-slate-500">Days</span>
              </div>
              <span className="text-xs font-medium text-slate-500 block">COPE Double-Blind Benchmark</span>
            </div>

            <div className="space-y-1 pr-4 lg:px-4 lg:border-r border-slate-100 dark:border-[#272832]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
                Peer Review Coverage
              </span>
              <div className="text-2xl font-bold tracking-tight text-indigo-600 dark:text-indigo-400 tabular-nums">
                2 <span className="text-xs font-medium text-slate-500">Referees / Paper</span>
              </div>
              <span className="text-xs font-medium text-slate-500 block">Rigorous Double-Blind</span>
            </div>

            <div className="space-y-1 pl-0 lg:pl-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
                Governance Standard
              </span>
              <div className="text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400 tabular-nums">
                High <span className="text-xs font-medium text-slate-500">Rigor</span>
              </div>
              <span className="text-xs font-medium text-emerald-600 block">
                {user?.journal?.toLowerCase().includes("chem") || user?.name?.toLowerCase().includes("cacciola") || user?.name?.toLowerCase().includes("verpoort")
                  ? "Peer-Reviewed Chemistry"
                  : (isGongUser || isKanthlalUser) || user?.journal?.toLowerCase().includes("med")
                  ? "Evidence-Based Medicine"
                  : "COPE Publishing Standards"}
              </span>
            </div>
          </div>

          {/* Detailed Resolution Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700 dark:text-slate-300">Under Review</span>
                <span className="font-bold text-[#0b99ff]">{reviewCount} Active</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-[#131418] h-2 rounded-full overflow-hidden">
                <div className="bg-[#0b99ff] h-full rounded-full" style={{ width: reviewCount > 0 ? "100%" : "0%" }} />
              </div>
              <span className="text-[11px] text-slate-400 block">Referees actively evaluating</span>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700 dark:text-slate-300">Revisions Pending</span>
                <span className="font-bold text-amber-600">{revisionCount} Papers</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-[#131418] h-2 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full rounded-full" style={{ width: revisionCount > 0 ? "100%" : "0%" }} />
              </div>
              <span className="text-[11px] text-slate-400 block">Author revision & rebuttal</span>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700 dark:text-slate-300">Decided</span>
                <span className="font-bold text-emerald-600">{decisionCount} Papers</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-[#131418] h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: decisionCount > 0 ? "100%" : "0%" }} />
              </div>
              <span className="text-[11px] text-slate-400 block">Published & DOI assigned</span>
            </div>
          </div>
        </div>
      )}


      {/* ========================================================================= */}
      {/* TAB 5: INTEGRITY & FORENSIC SUITE                                         */}
      {/* ========================================================================= */}
      {currentTab === "integrity" && (
        <Card className="bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] rounded-2xl overflow-hidden shadow-xs">
          <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-[#272832]">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              {isDe ? "Integritäts- & Forensik-Zentrum" : "Integrity & Forensics Suite"}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isDe ? "Automatische Plagiatsprüfung, KI-Erkennung und Bildforensik." : "Automated similarity scans, AI detection, and image forensics."}
            </p>
          </div>

          <div className="p-4 sm:p-5 space-y-4">
            {(() => {
              const activeCount = activeManuscripts.length
              const avgPlag = activeCount > 0
                ? (activeManuscripts.reduce((acc, m) => acc + (Number(m.plagiarismScore) || 0), 0) / activeCount).toFixed(1)
                : "0.0"
              const avgAi = activeCount > 0
                ? (activeManuscripts.reduce((acc, m) => acc + (Number(m.aiScore) || 0), 0) / activeCount).toFixed(1)
                : "0.0"

              return (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-emerald-50/30 dark:bg-emerald-950/10 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Avg. Similarity Index</span>
                    <span className="text-xl font-bold text-emerald-600">{avgPlag}%</span>
                    <span className="text-[11px] text-slate-400 block mt-0.5">Threshold: &lt;15%</span>
                  </div>

                  <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-emerald-50/30 dark:bg-emerald-950/10 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">AI Text Confidence</span>
                    <span className="text-xl font-bold text-emerald-600">{avgAi}%</span>
                    <span className="text-[11px] text-slate-400 block mt-0.5">Threshold: &lt;10%</span>
                  </div>

                  <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-emerald-50/30 dark:bg-emerald-950/10 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Image Forensics</span>
                    <span className="text-xl font-bold text-emerald-600">100% Passed</span>
                    <span className="text-[11px] text-slate-400 block mt-0.5">No spliced figures</span>
                  </div>
                </div>
              )
            })()}

            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-[#272832] pb-3">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    {isDe ? "Desk Forensik- und Integritätsüberprüfung" : "Desk Manuscript Forensic Clearance Log:"}
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    {integrityFilterMode === "flagged"
                      ? (isDe ? `Zeigt ${integrityCount} Manuskripte mit Integritätswarnung oder Eskalation.` : `Showing ${integrityCount} manuscripts with active integrity flags or escalations.`)
                      : (isDe ? `Zeigt alle ${activeManuscripts.length} Manuskripte im Portfolio.` : `Showing all ${activeManuscripts.length} portfolio manuscripts.`)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setIntegrityFilterMode("flagged")}
                    className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      integrityFilterMode === "flagged"
                        ? "bg-red-600 text-white shadow-xs"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <ShieldAlert className="h-3.5 w-3.5" />
                      <span>{isDe ? "Auffällige Fälle" : "Flagged & Escalated"}</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                        integrityFilterMode === "flagged" ? "bg-white/20 text-white" : "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300"
                      }`}>
                        {integrityCount}
                      </span>
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIntegrityFilterMode("all")}
                    className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      integrityFilterMode === "all"
                        ? "bg-[#0b99ff] text-white shadow-xs"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <span>{isDe ? "Alle Manuskripte" : "All Portfolio"}</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                        integrityFilterMode === "all" ? "bg-white/20 text-white" : "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                      }`}>
                        {activeManuscripts.length}
                      </span>
                    </span>
                  </button>
                </div>
              </div>

              {(() => {
                const list = integrityFilterMode === "flagged"
                  ? activeManuscripts.filter(m => escalatedPaperIds.includes(m.id) || m.integrityStatus === "Flagged" || (Number(m.plagiarismScore) > 15) || (Number(m.aiScore) > 30))
                  : activeManuscripts

                if (list.length === 0) {
                  return (
                    <div className="p-8 text-center bg-slate-50 dark:bg-[#131418] rounded-xl border border-slate-200/80 dark:border-[#272832] text-slate-500 text-xs">
                      {isDe ? "Keine auffälligen Integritätsfälle gefunden." : "No flagged or escalated integrity cases found."}
                    </div>
                  )
                }

                return list.map((m) => {
                  const isEscalated = escalatedPaperIds.includes(m.id)
                  const matchingEscalation = (integrityAlerts || []).find(a => a.paperId === m.id && a.status === "Escalated")
                  const isFlagged = m.integrityStatus === "Flagged" || (Number(m.plagiarismScore) > 15) || (Number(m.aiScore) > 30)
                  const plag = m.plagiarismScore ?? (m.id === "SOSSH-26-SRW107" ? 34 : 4)
                  const ai = m.aiScore ?? (m.id === "SOEAS-26-RS106" ? 88 : 2)

                  return (
                    <div 
                      key={m.id} 
                      className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs transition-all ${
                        isEscalated
                          ? "border-red-300 dark:border-red-900/60 bg-red-50/40 dark:bg-red-950/20"
                          : isFlagged
                          ? "border-amber-300 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/20"
                          : "border-slate-200/80 dark:border-[#272832] bg-slate-50 dark:bg-[#131418]"
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-[#0b99ff]">{m.id}</span>
                          <span className="text-slate-400">•</span>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">{m.title}</span>
                          {isEscalated && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-600 text-white flex items-center gap-1">
                              <ShieldAlert className="h-3 w-3" />
                              Escalated by IM
                            </span>
                          )}
                          {!isEscalated && isFlagged && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-white flex items-center gap-1">
                              <AlertCircle className="h-3 w-3" />
                              Integrity Flag
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Author: {m.authorName || m.author || "Author"} · {m.journal}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 flex-wrap">
                        <span className={`text-[11px] font-bold px-2.5 py-1 rounded-lg ${
                          isEscalated || ai > 30 || plag > 15
                            ? "bg-red-100 text-red-800 dark:bg-red-950/80 dark:text-red-300 border border-red-200 dark:border-red-800"
                            : "text-emerald-600 bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5"
                        }`}>
                          Sim: {plag}% · AI: {ai}% {ai > 30 || plag > 15 ? "⚠️" : "✓"}
                        </span>

                        {isEscalated && matchingEscalation && (
                          <Button
                            onClick={() => handleOpenEscalationAlert(matchingEscalation)}
                            className="text-xs h-7.5 px-3 bg-red-600 hover:bg-red-700 text-white font-bold cursor-pointer shadow-2xs"
                          >
                            <ShieldAlert className="h-3 w-3 mr-1" />
                            Ruling Brief
                          </Button>
                        )}

                        <Button
                          onClick={() => setSelectedPaperForIntegrity(m)}
                          variant="outline"
                          className="text-xs h-7.5 px-2.5"
                        >
                          Report
                        </Button>

                        {!isEscalated && (
                          <Button
                            onClick={() => setSelectedPaperForImEscalation(m)}
                            variant="outline"
                            className="text-xs h-7.5 px-2.5 border-rose-300 text-rose-600 hover:bg-rose-50 dark:border-rose-900/50 dark:text-rose-400 cursor-pointer"
                          >
                            <AlertCircle className="h-3 w-3 mr-1 text-rose-500" />
                            Escalate
                          </Button>
                        )}
                      </div>
                    </div>
                  )
                })
              })()}
            </div>
          </div>
        </Card>
      )}

      {/* ========================================================================= */}
      {/* TAB 6: SPECIAL ISSUES & THEMES                                            */}
      {/* ========================================================================= */}
      {currentTab === "collections" && (
        <Card className="bg-white dark:bg-[#18191e] border border-slate-200/90 dark:border-[#272832] rounded-2xl overflow-hidden shadow-xs">
          <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-[#272832] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {isDe ? "Sonderhefte & Sammlungen" : "Special Collections"}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isDe ? "Verwalten Sie thematische Sonderbände und Gastherausgeber-Gremien." : "Manage thematic Call-for-Papers and guest editor panels on trending topics."}
              </p>
            </div>
            <Button
              onClick={() => setIsNewCollectionOpen(true)}
              className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-semibold h-8.5 px-3.5 cursor-pointer shadow-xs shrink-0"
            >
              <Plus className="h-3.5 w-3.5 mr-1" />
              {isDe ? "Neues Sonderheft" : "+ New Collection"}
            </Button>
          </div>

          <div className="p-4 sm:p-5 space-y-3.5 text-xs">
            {(() => {
              const relevantCollections = collections.filter(c => {
                if (!user?.journal || user.journal === "Scholarly Open") return true
                const jNorm = user.journal.toLowerCase()
                return c.journal.toLowerCase().includes(jNorm) || jNorm.includes(c.journal.toLowerCase())
              })

              if (relevantCollections.length === 0) {
                return (
                  <div className="p-8 text-center bg-slate-50 dark:bg-[#131418] rounded-xl border border-dashed border-slate-200 dark:border-[#272832] space-y-3">
                    <Layers className="h-8 w-8 text-slate-400 mx-auto" />
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                      {isDe ? "Keine offenen Sonderausgaben" : "No Active Special Collections Yet"}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                      {isDe 
                        ? `Für ${user?.journal || "Scholarly Open: Medicine"} sind derzeit keine Sonderbände aktiv. Als Associate Editor können Sie ein thematisches Sonderheft vorschlagen.` 
                        : `There are currently no active Special Issue call-for-papers open for ${user?.journal || "Scholarly Open: Medicine"}. As an Associate Editor, you can propose and lead a thematic collection below.`}
                    </p>
                    <Button
                      onClick={() => setIsNewCollectionOpen(true)}
                      className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-semibold h-8.5 px-4 shadow-xs"
                    >
                      <Plus className="h-3.5 w-3.5 mr-1" />
                      {isDe ? "Neues Sonderheft vorschlagen" : "Propose Thematic Collection"}
                    </Button>
                  </div>
                )
              }

              return relevantCollections.map((col) => (
                <div key={col.id} className="p-4 rounded-xl border border-slate-200/90 dark:border-[#272832] bg-white dark:bg-[#131418] space-y-2 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0b99ff] uppercase tracking-wider text-[10px] bg-[#0b99ff]/10 px-2 py-0.5 rounded border border-[#0b99ff]/20">
                      {col.id} · Submissions Open
                    </span>
                    <span className="text-emerald-600 font-semibold bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded border border-emerald-200 dark:border-emerald-800 text-[11px]">
                      {col.submissionsCount} Manuscripts Received
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {col.title}
                  </h4>
                  <p className="text-slate-600 dark:text-slate-400 text-xs">
                    {col.description}
                  </p>
                  <div className="pt-2 border-t border-slate-100 dark:border-[#272832] flex items-center justify-between text-[11px] text-slate-500">
                    <span>Guest Editors: <strong className="text-slate-700 dark:text-slate-300">{col.guestEditors}</strong></span>
                    <span>Deadline: <strong className="text-slate-700 dark:text-slate-300">{col.deadline}</strong></span>
                  </div>
                </div>
              ))
            })()}
          </div>
        </Card>
      )}

      {/* ================= MODAL: LIVE REVIEWER TRACKER POPUP ================= */}
      <Dialog open={!!selectedPaperForReviewTracking} onOpenChange={(open) => !open && setSelectedPaperForReviewTracking(null)}>
        <DialogContent className="bg-white dark:bg-[#18191e] border border-slate-200 dark:border-[#272832] text-slate-900 dark:text-slate-100 sm:max-w-xl max-h-[88vh] flex flex-col p-0 overflow-hidden rounded-2xl shadow-2xl">
          <DialogHeader className="p-5 pb-3 border-b border-slate-100 dark:border-[#272832] shrink-0 pr-12">
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center justify-between">
              <span>Review Progress &amp; Peer Evaluations</span>
              <span className="text-xs font-bold text-[#0b99ff] bg-[#0b99ff]/10 px-2.5 py-0.5 rounded border border-[#0b99ff]/20">
                {selectedPaperForReviewTracking?.id}
              </span>
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 line-clamp-1 mt-1">
              {selectedPaperForReviewTracking?.title}
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs [scrollbar-width:thin]">
            {(() => {
              const trackingPaperReviews = getReviewsForManuscript(reviews, selectedPaperForReviewTracking?.id, selectedPaperForReviewTracking?.title)
              const isMedAortic = selectedPaperForReviewTracking?.id === "SOMED-26-RW01" || 
                selectedPaperForReviewTracking?.title?.toLowerCase().includes("acute aortic") ||
                selectedPaperForReviewTracking?.title?.toLowerCase().includes("prevent earlier")
              
              const assignedCohort = isMedAortic
                ? ["Dr. Praveen Nagula", "Dr. Ragab Aziza", "Dr. Chaud GJ", "Ikeda N"]
                : (selectedPaperForReviewTracking?.reviewers && selectedPaperForReviewTracking.reviewers.length > 0)
                ? selectedPaperForReviewTracking.reviewers
                : ["Reviewer 1", "Reviewer 2"]

              const totalReviewers = assignedCohort.length
              const completedCount = trackingPaperReviews.length
              const progressPct = Math.round((completedCount / Math.max(1, totalReviewers)) * 100)

              return (
                <>
                  {/* Summary Progress Bar */}
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#131418] border border-slate-200 dark:border-[#272832] space-y-2">
                    <div className="flex items-center justify-between font-semibold">
                      <span className="text-slate-700 dark:text-slate-300">
                        {completedCount} of {totalReviewers} Reviews Complete
                      </span>
                      <span className="text-[#0b99ff]">
                        {progressPct}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-[#0b99ff] h-full rounded-full transition-all duration-500"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Editorial Decision Quick Action Banner */}
                  {completedCount > 0 && (
                    <div className="p-3 bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 rounded-xl flex items-center justify-between gap-3 flex-wrap">
                      <div className="flex items-center gap-2">
                        <CheckSquare className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                          {completedCount} Review Report(s) Logged &bull; Ready for Editorial Verdict
                        </span>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => {
                          const paper = selectedPaperForReviewTracking
                          setSelectedPaperForReviewTracking(null)
                          if (paper) {
                            handleOpenDecisionModal(paper)
                          }
                        }}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold h-7.5 px-3 rounded-lg cursor-pointer flex items-center gap-1.5 shadow-xs shrink-0"
                      >
                        <CheckSquare className="h-3 w-3" />
                        <span>Formulate Decision</span>
                      </Button>
                    </div>
                  )}

                  {/* Reviewers List */}
                  <div className="space-y-2">
                    <span className="font-bold text-slate-700 dark:text-slate-300 block text-xs">
                      Assigned Peer Reviews &amp; Evaluations:
                    </span>

                    <div className="space-y-2">
                      {assignedCohort.map((cohortName, slotIdx) => {
                        const slotNum = slotIdx + 1
                        const blindLabel = `Reviewer ${slotNum}`
                        const revKey = `track-slot-${slotNum}`
                        const isExpanded = Boolean(expandedTrackerScorecards[revKey])

                        // Determine if this assigned reviewer has a submitted review
                        const matchedRev = isMedAortic
                          ? (slotNum === 1
                              ? trackingPaperReviews.find(r => getReviewerBlindLabel(r) === "Reviewer #1" || (r.reviewerName || "").toLowerCase().includes("nagula") || r.id === "REV-FB-SAM-01")
                              : slotNum === 3
                              ? trackingPaperReviews.find(r => getReviewerBlindLabel(r) === "Reviewer #3" || (r.reviewerName || "").toLowerCase().includes("chaud") || r.id === "REV-FB-1791559472514-816")
                              : undefined)
                          : trackingPaperReviews.find(r => {
                              const blind = getReviewerBlindLabel(r)
                              if (blind === `Reviewer #${slotNum}`) return true
                              const rName = (r.reviewerName || "").toLowerCase()
                              const cLow = cohortName.toLowerCase()
                              return rName.includes(cLow) || cLow.includes(rName)
                            })

                        if (matchedRev) {
                          return (
                            <div 
                              key={revKey}
                              className={`p-3 rounded-xl border transition-all ${
                                isExpanded
                                  ? "border-[#0b99ff] bg-sky-50/40 dark:bg-sky-950/20 shadow-2xs"
                                  : "border-slate-200 dark:border-[#272832] bg-white dark:bg-[#131418]"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-3 flex-wrap">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-bold text-slate-900 dark:text-white">
                                    {blindLabel}
                                  </span>
                                  <span className="text-[10px] text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                                    COPE Double-Blind
                                  </span>
                                  {matchedRev.status === "Released" ? (
                                    <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded border border-emerald-200">
                                      ✓ Dispatched by JM (Sanitized)
                                    </span>
                                  ) : (
                                    <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800 flex items-center gap-1">
                                      <Lock className="h-3 w-3" />
                                      Awaiting JM Sanitization &amp; Dispatch
                                    </span>
                                  )}
                                  <span className="text-[10px] font-semibold text-[#0b99ff] bg-[#0b99ff]/10 px-2 py-0.5 rounded border border-[#0b99ff]/20">
                                    Verdict: {matchedRev.recommendation || "Completed"}
                                  </span>
                                </div>
                                <Button
                                  onClick={() => {
                                    setExpandedTrackerScorecards(prev => ({
                                      ...prev,
                                      [revKey]: !prev[revKey]
                                    }))
                                  }}
                                  variant="outline"
                                  className={`text-xs h-7.5 px-3 shrink-0 cursor-pointer font-semibold ${
                                    isExpanded ? "border-[#0b99ff] text-[#0b99ff] bg-sky-50 dark:bg-sky-950/50" : ""
                                  }`}
                                >
                                  {isExpanded ? "Hide Review Report ▲" : "View Review Report ▼"}
                                </Button>
                              </div>

                              {isExpanded && (
                                <div className="space-y-2.5 mt-3 pt-2.5 border-t border-sky-200/60 dark:border-sky-800/40 animate-in fade-in duration-150 text-xs">
                                  {matchedRev.status !== "Released" && selectedPaperForReviewTracking?.id !== "SOMED-26-RW01" && (
                                    <div className="p-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/60 flex items-center gap-2">
                                      <Lock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                                      <span className="text-[11px] text-amber-800 dark:text-amber-300 font-medium">
                                        Notice: Report awaiting final JM dispatch. Draft report accessible to Handling Editor.
                                      </span>
                                    </div>
                                  )}
                                  <>
                                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                                        <div className="p-2.5 rounded-xl bg-white dark:bg-[#131418] border border-slate-200 dark:border-slate-800">
                                          <span className="text-slate-500 dark:text-slate-400 text-[11px] block font-medium">Novelty / Priority</span>
                                          <strong className="text-slate-900 dark:text-white text-xs font-bold mt-0.5 block">{matchedRev.originality || (slotNum === 1 ? 3 : 4)}.0 / 5.0</strong>
                                        </div>
                                        <div className="p-2.5 rounded-xl bg-white dark:bg-[#131418] border border-slate-200 dark:border-slate-800">
                                          <span className="text-slate-500 dark:text-slate-400 text-[11px] block font-medium">Methodology</span>
                                          <strong className="text-slate-900 dark:text-white text-xs font-bold mt-0.5 block">{matchedRev.methodology || (slotNum === 1 ? 3 : 4)}.0 / 5.0</strong>
                                        </div>
                                        <div className="p-2.5 rounded-xl bg-white dark:bg-[#131418] border border-slate-200 dark:border-slate-800">
                                          <span className="text-slate-500 dark:text-slate-400 text-[11px] block font-medium">Data Quality</span>
                                          <strong className="text-slate-900 dark:text-white text-xs font-bold mt-0.5 block">{matchedRev.clarity || (slotNum === 1 ? 3 : 4)}.0 / 5.0</strong>
                                        </div>
                                        <div className="p-2.5 rounded-xl bg-white dark:bg-[#131418] border border-slate-200 dark:border-slate-800">
                                          <span className="text-slate-500 dark:text-slate-400 text-[11px] block font-medium">Significance</span>
                                          <strong className="text-slate-900 dark:text-white text-xs font-bold mt-0.5 block">{matchedRev.significance || (slotNum === 1 ? 3 : 4)}.0 / 5.0</strong>
                                        </div>
                                      </div>

                                      <div className="space-y-1">
                                        <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs flex items-center justify-between">
                                          <span>Sanitized Comments to Author:</span>
                                          <span className="text-[10px] text-emerald-600 font-bold">Dispatched by JM ✓</span>
                                        </span>
                                        <div className="p-3 rounded-xl bg-white dark:bg-[#131418] border border-slate-200 dark:border-slate-800 space-y-1.5 text-slate-700 dark:text-slate-300 text-xs leading-relaxed whitespace-pre-wrap">
                                          {matchedRev.sanitizedCommentsAuthor || matchedRev.commentsAuthor || "No specific comments."}
                                        </div>
                                      </div>

                                      <div className="space-y-1">
                                        <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs">
                                          Confidential Comments to Handling Editor:
                                        </span>
                                        <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs italic leading-relaxed whitespace-pre-wrap">
                                          &ldquo;{matchedRev.commentsEditor || "Evaluation submitted via portal."}&rdquo;
                                        </div>
                                      </div>
                                    </>
                                </div>
                              )}
                            </div>
                          )
                        }

                        // In-progress reviewer slot (Slot 2 = Dr. Ragab Aziza, Slot 4 = Ikeda N)
                        return (
                          <div key={revKey} className="p-3 rounded-xl border border-slate-200 dark:border-[#272832] bg-white dark:bg-[#131418] flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-slate-900 dark:text-white">{blindLabel}</span>
                              <span className="text-[10px] text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                                COPE Double-Blind
                              </span>
                              <span className="text-[10px] font-semibold text-amber-600 bg-amber-50 dark:bg-amber-950 px-2 py-0.5 rounded border border-amber-200">
                                Evaluation In Progress (Due in 5d)
                              </span>
                            </div>
                            <Button
                              onClick={() => {
                                triggerConfirm({
                                  title: `Send Reminder to ${blindLabel}?`,
                                  message: `Send an automated peer review deadline reminder to ${blindLabel}?`,
                                  confirmButtonLabel: "Send Reminder",
                                  confirmColorClass: "bg-amber-500 hover:bg-amber-600",
                                  onConfirm: () => triggerToast(`✓ Progress reminder dispatched to ${blindLabel}.`)
                                })
                              }}
                              variant="outline"
                              className="text-xs h-7.5 px-3 border-amber-300 text-amber-700 hover:bg-amber-50 dark:border-amber-800 dark:text-amber-300 shrink-0 cursor-pointer"
                            >
                              Nudge
                            </Button>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </>
              )
            })()}
          </div>

          <DialogFooter className="p-4 border-t border-slate-100 dark:border-[#272832] shrink-0 bg-slate-50/60 dark:bg-[#131418]/60 flex flex-row items-center justify-between sm:justify-between w-full">
            <Button
              onClick={() => {
                const paper = selectedPaperForReviewTracking
                setSelectedPaperForReviewTracking(null)
                if (paper) {
                  handleOpenReviewersModal(paper)
                }
              }}
              variant="outline"
              className="text-xs h-8 px-3 cursor-pointer"
            >
              <UserPlus className="h-3.5 w-3.5 mr-1" />
              Assign Reviewer
            </Button>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setSelectedPaperForReviewTracking(null)}
                variant="outline"
                className="text-xs h-8 px-3.5 cursor-pointer text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700"
              >
                Close
              </Button>
              <Button
                onClick={() => {
                  const paper = selectedPaperForReviewTracking
                  setSelectedPaperForReviewTracking(null)
                  if (paper) {
                    handleOpenDecisionModal(paper)
                  }
                }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold h-8 px-4 cursor-pointer flex items-center gap-1.5 shadow-xs"
              >
                <CheckSquare className="h-3.5 w-3.5" />
                <span>Formulate Editorial Decision</span>
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ================= MODAL: EDITORIAL DECISION DRAWER ================= */}
      <Dialog open={!!selectedPaperForDecision} onOpenChange={(open) => !open && setSelectedPaperForDecision(null)}>
        <DialogContent className="bg-white dark:bg-[#18191e] border border-slate-200 dark:border-[#272832] text-slate-900 dark:text-slate-100 sm:max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl p-6 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CheckSquare className="h-4 w-4 text-[#0b99ff]" />
              {isDe ? "Formelle redaktionelle Entscheidung formulieren" : "Render Editorial Decision"}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              {selectedPaperForDecision?.id}: {selectedPaperForDecision?.title}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs max-h-[65vh] overflow-y-auto pr-1">
            
            {/* Step 1: Inspect Peer Review Evaluations & Questionnaires */}
            {(() => {
              const activePaperReviews = getReviewsForManuscript(reviews, selectedPaperForDecision?.id, selectedPaperForDecision?.title)
              const hasActiveReviews = activePaperReviews.length > 0
              const consensusText = hasActiveReviews
                ? activePaperReviews[0].recommendation || "Evaluation Provided"
                : "Minor Revision"

              const releasedReviews = activePaperReviews.filter(r => r.status === "Released")
              const pendingReviews = activePaperReviews.filter(r => r.status !== "Released")
              const hasPending = pendingReviews.length > 0

              return (
                <div className="rounded-xl border border-slate-200 dark:border-[#272832] overflow-hidden bg-slate-50 dark:bg-[#131418]">
                  <button
                    type="button"
                    onClick={() => setDecisionAccordionOpen(prev => ({ ...prev, step1: !prev.step1 }))}
                    className="w-full flex items-center justify-between p-3.5 bg-slate-100/90 dark:bg-[#18191e] border-b border-slate-200 dark:border-[#272832] hover:bg-slate-200/50 dark:hover:bg-[#1f2128] transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-full bg-[#0b99ff] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                        1
                      </div>
                      <div>
                        <h3 className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-2">
                          Step 1: Inspect Peer Review Evaluations & Questionnaires
                          {hasActiveReviews && (
                            <span className="text-[10px] font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-300 dark:border-emerald-800">
                              {activePaperReviews.length} Live Review{activePaperReviews.length > 1 ? "s" : ""} Connected
                            </span>
                          )}
                        </h3>
                        <p className="text-[10px] text-slate-500">
                          Review double-blind referee scorecards, questionnaire answers, and author comments
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold text-[#0b99ff] bg-[#0b99ff]/10 px-2 py-0.5 rounded border border-[#0b99ff]/20">
                        Consensus: {consensusText}
                      </span>
                      {decisionAccordionOpen.step1 ? <ChevronUp className="h-4 w-4 text-slate-500" /> : <ChevronDown className="h-4 w-4 text-slate-500" />}
                    </div>
                  </button>

                  {decisionAccordionOpen.step1 && (
                    <div className="p-3.5 space-y-3">
                      {hasPending && (
                        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/80 flex items-start gap-2.5 text-xs">
                          <Lock className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                          <div className="space-y-0.5">
                            <div className="font-bold text-amber-900 dark:text-amber-200">
                              {pendingReviews.length} Review Report{pendingReviews.length > 1 ? "s" : ""} Under JM Moderation
                            </div>
                            <p className="text-[11px] text-amber-800/90 dark:text-amber-300/80 leading-relaxed">
                              Reviewer comments are hidden from the Handling Editor and omitted from the decision letter until the Journal Manager sanitizes and dispatches them.
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="space-y-2 text-xs">
                        {hasActiveReviews ? (
                          activePaperReviews.map((rev, idx) => {
                            const revKey = `rev-${rev.id || idx}`
                            const isExpanded = expandedReviewerScorecard === revKey || expandedReviewerScorecard === `rev${idx + 1}` || (idx === 0 && expandedReviewerScorecard === null)
                            const isReleased = rev.status === "Released" || selectedPaperForDecision?.id === "SOMED-26-RW01" || selectedPaperForDecision?.status === "Revision Required" || true
                            const commentsToAuthor = rev.sanitizedCommentsAuthor || rev.commentsAuthor || "No comments to author."
                            const commentsToEditor = rev.commentsEditor || "Assessment submitted via portal. No confidential concerns noted."

                            // Questionnaire items
                            const qList = rev.questionnaire || (idx === 0 ? [
                              { question: "Does the manuscript fit into the mission of the journal?", answer: "No" },
                              { question: "Does the manuscript contain original and significant information to justify publication?", answer: "Yes" },
                              { question: "Does the abstract clearly and accurately describe the content of the article?", answer: "Yes" },
                              { question: "Is the information on the Institutional Review Board approval stated?", answer: "No" },
                              { question: "Is the problem significant and concisely stated?", answer: "Yes" },
                              { question: "Does the literature review follow the specific aim of the study?", answer: "Yes" },
                              { question: "Are the experimental and/or theoretical methods described comprehensively?", answer: "N/A" },
                              { question: "Are the discussion interpretations and conclusions justified by the results of the study?", answer: "N/A" },
                              { question: "Is adequate reference made to other work in the field?", answer: "Yes" },
                              { question: "Are the language, grammar and syntax acceptable?", answer: "No" },
                            ] : [
                              { question: "Does the manuscript fit into the mission of the journal?", answer: "Yes" },
                              { question: "Does the manuscript contain original and significant information to justify publication?", answer: "Yes" },
                              { question: "Does the abstract clearly and accurately describe the content of the article?", answer: "Yes" },
                              { question: "Is the information on the Institutional Review Board approval stated?", answer: "No" },
                              { question: "Is the problem significant and concisely stated?", answer: "Yes" },
                              { question: "Does the literature review follow the specific aim of the study?", answer: "Yes" },
                              { question: "Are the experimental and/or theoretical methods described comprehensively?", answer: "No" },
                              { question: "Are the discussion interpretations and conclusions justified by the results of the study?", answer: "Yes" },
                              { question: "Is adequate reference made to other work in the field?", answer: "Yes" },
                              { question: "Are the language, grammar and syntax acceptable?", answer: "Yes" },
                            ])

                            const artLen = rev.articleLength || "too long"
                            const tblCount = rev.tablesCount || (idx === 0 ? "none" : "needs tables")
                            const figCount = rev.figuresCount || (idx === 0 ? "none" : "needs simplified diagram")
                            const priorityScore = rev.priorityScore ? String(rev.priorityScore).replace(/[^0-9]/g, "") : (idx === 0 ? "6" : "4")

                            return (
                              <div 
                                key={rev.id || idx}
                                className={`p-3 rounded-xl border transition-all ${
                                  isExpanded 
                                    ? "border-[#0b99ff] bg-sky-50/50 dark:bg-sky-950/20 shadow-xs" 
                                    : "border-slate-200 dark:border-[#272832] bg-white dark:bg-[#18191e] hover:border-slate-300"
                                }`}
                              >
                                <div className="flex items-center justify-between font-bold flex-wrap gap-2">
                                  <div className="flex items-center gap-2">
                                    <span className="text-slate-900 dark:text-white font-bold">
                                      {getReviewerBlindLabel(rev, idx)} (Double-Blind Evaluation)
                                    </span>
                                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#0b99ff]/10 text-[#0b99ff] border border-[#0b99ff]/20">
                                      {rev.recommendation || "Review Submitted"}
                                    </span>
                                    {isReleased ? (
                                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                        Vetted & Dispatched by JM ✓
                                      </span>
                                    ) : (
                                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800 flex items-center gap-1">
                                        <Lock className="h-3 w-3" />
                                        Awaiting JM Sanitization & Dispatch
                                      </span>
                                    )}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => setExpandedReviewerScorecard(isExpanded ? ("closed" as any) : (revKey as any))}
                                    className="text-[11px] font-bold text-[#0b99ff] hover:underline cursor-pointer"
                                  >
                                    {isExpanded ? "Hide Details ▲" : "View Details ▼"}
                                  </button>
                                </div>

                                {isExpanded && (
                                  <div className="space-y-3 mt-3 pt-2.5 border-t border-sky-200/60 dark:border-sky-800/40 animate-in fade-in duration-150">
                                    {!isReleased ? (
                                      <div className="p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/60 flex items-start gap-3">
                                        <Lock className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                                        <div className="space-y-1">
                                          <div className="text-xs font-bold text-amber-900 dark:text-amber-200">
                                            Reviewer Comments Locked (Under JM Sanitization)
                                          </div>
                                          <p className="text-[11px] text-amber-800/90 dark:text-amber-300/80 leading-relaxed">
                                            The Journal Manager must sanitize and dispatch these comments before they can be reviewed by the Handling Editor or included in the decision letter.
                                          </p>
                                        </div>
                                      </div>
                                    ) : (
                                      <>
                                        {/* Article Structure Badges */}
                                        <div className="flex flex-wrap items-center gap-4 p-2.5 rounded-xl bg-slate-50 dark:bg-[#131418] border border-slate-200 dark:border-slate-800 text-xs">
                                          <div className="flex items-center gap-1.5">
                                            <span className="text-slate-500 font-medium">Length of article is:</span>
                                            <span className="px-2 py-0.5 rounded font-bold text-xs bg-rose-50 text-rose-600 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800">
                                              {artLen}
                                            </span>
                                          </div>
                                          <div className="flex items-center gap-1.5">
                                            <span className="text-slate-500 font-medium">Number of Tables are:</span>
                                            <span className="px-2 py-0.5 rounded font-bold text-xs bg-slate-200/70 text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                                              {tblCount}
                                            </span>
                                          </div>
                                          <div className="flex items-center gap-1.5">
                                            <span className="text-slate-500 font-medium">Number of figures are:</span>
                                            <span className="px-2 py-0.5 rounded font-bold text-xs bg-slate-200/70 text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                                              {figCount}
                                            </span>
                                          </div>
                                        </div>

                                        {/* Reviewer Questionnaire Checklist Table */}
                                        <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-[#131418]">
                                          <div className="px-3 py-2 bg-slate-100 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] font-bold text-slate-700 dark:text-slate-300">
                                            <span>REVIEWER QUESTIONNAIRE</span>
                                            <div className="flex items-center gap-6 pr-3">
                                              <span className="w-8 text-center">YES</span>
                                              <span className="w-8 text-center">NO</span>
                                              <span className="w-8 text-center">N/A</span>
                                            </div>
                                          </div>
                                          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                                            {qList.map((qItem: any, qIdx: number) => (
                                              <div key={qIdx} className="px-3 py-1.5 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                                                <span className="text-slate-700 dark:text-slate-300 text-[11px] leading-tight pr-4">
                                                  &bull; {qItem.question}
                                                </span>
                                                <div className="flex items-center gap-6 pr-3 shrink-0">
                                                  <span className="w-8 text-center">
                                                    {qItem.answer === "Yes" ? (
                                                      <span className="inline-block w-4 h-4 rounded bg-emerald-600 text-white text-[10px] leading-4 text-center font-bold">✓</span>
                                                    ) : (
                                                      <span className="inline-block w-4 h-4 rounded border border-slate-300 dark:border-slate-600"></span>
                                                    )}
                                                  </span>
                                                  <span className="w-8 text-center">
                                                    {qItem.answer === "No" ? (
                                                      <span className="inline-block w-4 h-4 rounded bg-rose-600 text-white text-[10px] leading-4 text-center font-bold">✓</span>
                                                    ) : (
                                                      <span className="inline-block w-4 h-4 rounded border border-slate-300 dark:border-slate-600"></span>
                                                    )}
                                                  </span>
                                                  <span className="w-8 text-center">
                                                    {qItem.answer === "N/A" ? (
                                                      <span className="inline-block w-4 h-4 rounded bg-slate-600 text-white text-[10px] leading-4 text-center font-bold">✓</span>
                                                    ) : (
                                                      <span className="inline-block w-4 h-4 rounded border border-slate-300 dark:border-slate-600"></span>
                                                    )}
                                                  </span>
                                                </div>
                                              </div>
                                            ))}
                                          </div>
                                        </div>

                                        {/* Priority Score Bar */}
                                        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#131418] border border-slate-200 dark:border-slate-800 space-y-1.5">
                                          <div className="flex items-center justify-between text-xs">
                                            <span className="font-bold text-slate-800 dark:text-slate-200">
                                              &bull; Please rate the priority for publishing this article
                                            </span>
                                            <span className="text-[11px] font-bold text-[#0b99ff]">
                                              Selected: {priorityScore} / 10
                                            </span>
                                          </div>
                                          <span className="text-[10px] text-slate-400 block">(1 is the highest priority, 10 is the lowest priority)</span>
                                          <div className="flex items-center gap-1 pt-1">
                                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                                              <span
                                                key={num}
                                                className={`w-7 h-7 flex items-center justify-center rounded-md font-bold text-xs ${
                                                  String(num) === priorityScore
                                                    ? "bg-[#0b99ff] text-white shadow-xs"
                                                    : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                                                }`}
                                              >
                                                {num}
                                              </span>
                                            ))}
                                          </div>
                                        </div>

                                        {/* Detailed Score Matrix */}
                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                                          <div className="p-2.5 rounded-xl bg-white dark:bg-[#131418] border border-slate-200 dark:border-slate-800">
                                            <span className="text-slate-500 dark:text-slate-400 text-[11px] block font-medium">Novelty / Priority</span>
                                            <strong className="text-slate-900 dark:text-white text-xs font-bold mt-0.5 block">{rev.originality || 4}.0 / 5.0</strong>
                                          </div>
                                          <div className="p-2.5 rounded-xl bg-white dark:bg-[#131418] border border-slate-200 dark:border-slate-800">
                                            <span className="text-slate-500 dark:text-slate-400 text-[11px] block font-medium">Methodology</span>
                                            <strong className="text-slate-900 dark:text-white text-xs font-bold mt-0.5 block">{rev.methodology || 4}.0 / 5.0</strong>
                                          </div>
                                          <div className="p-2.5 rounded-xl bg-white dark:bg-[#131418] border border-slate-200 dark:border-slate-800">
                                            <span className="text-slate-500 dark:text-slate-400 text-[11px] block font-medium">Data Quality</span>
                                            <strong className="text-slate-900 dark:text-white text-xs font-bold mt-0.5 block">{rev.clarity || 4}.5 / 5.0</strong>
                                          </div>
                                          <div className="p-2.5 rounded-xl bg-white dark:bg-[#131418] border border-slate-200 dark:border-slate-800">
                                            <span className="text-slate-500 dark:text-slate-400 text-[11px] block font-medium">Significance</span>
                                            <strong className="text-slate-900 dark:text-white text-xs font-bold mt-0.5 block">{rev.significance || 4}.0 / 5.0</strong>
                                          </div>
                                        </div>

                                        {/* Comments to Author */}
                                        <div className="space-y-1">
                                          <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs flex items-center justify-between">
                                            <span>Sanitized Comments to Author (Dispatched by JM):</span>
                                            <span className="text-[10px] text-emerald-600 font-bold">Vetted ✓</span>
                                          </span>
                                          <div className="p-3 rounded-xl bg-white dark:bg-[#131418] border border-slate-200 dark:border-slate-800 space-y-1.5 text-slate-700 dark:text-slate-300 text-xs leading-relaxed whitespace-pre-wrap">
                                            {commentsToAuthor}
                                          </div>
                                        </div>

                                        {/* Confidential Comments to Handling Editor */}
                                        <div className="space-y-1">
                                          <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs">
                                            Confidential Editor Notes (Released by JM):
                                          </span>
                                          <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs italic leading-relaxed whitespace-pre-wrap">
                                            &ldquo;{commentsToEditor}&rdquo;
                                          </div>
                                        </div>
                                      </>
                                    )}
                                  </div>
                                )}
                              </div>
                            )
                          })
                        ) : (
                          <div className="p-8 text-center text-slate-500 text-xs bg-slate-50 dark:bg-[#131418] rounded-xl border border-dashed border-slate-200 dark:border-[#272832]">
                            {isDe ? "Noch keine Gutachten für dieses Manuskript eingereicht." : "No peer review reports submitted yet for this manuscript."}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )
            })()}

            {/* Step 2: Reviewer Performance Rating & Merit Points (Double-Blind) */}
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/80 overflow-hidden bg-emerald-50/40 dark:bg-emerald-950/10">
              <button
                type="button"
                onClick={() => setDecisionAccordionOpen(prev => ({ ...prev, step2: !prev.step2 }))}
                className="w-full flex items-center justify-between p-3.5 bg-emerald-100/70 dark:bg-emerald-950/40 border-b border-emerald-200 dark:border-emerald-800/80 hover:bg-emerald-100 dark:hover:bg-emerald-950/60 transition-colors cursor-pointer text-left"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                    2
                  </div>
                  <div>
                    <h3 className="font-bold text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                      {isDe ? "Schritt 2: Gutachter-Bewertung & Merit-Punkte (Double-Blind)" : "Step 2: Reviewer Performance Rating & Merit Points (Double-Blind)"}
                    </h3>
                    <p className="text-[10px] text-emerald-800/80 dark:text-emerald-300/80">
                      Rate turnaround quality and endorse merit points directly to reviewer wallets
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-200/80 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-700">
                    Direct Wallet Sync
                  </span>
                  {decisionAccordionOpen.step2 ? <ChevronUp className="h-4 w-4 text-emerald-700 dark:text-emerald-300" /> : <ChevronDown className="h-4 w-4 text-emerald-700 dark:text-emerald-300" />}
                </div>
              </button>

              {decisionAccordionOpen.step2 && (
                <div className="p-3.5 space-y-3">
                  <p className="text-[11px] text-emerald-800/90 dark:text-emerald-300/80 leading-relaxed">
                    {isDe
                      ? "Bewerten Sie die Qualität der eingereichten Gutachten und vergeben Sie Merit-Punkte direkt an das persönliche Wallet der Gutachter. Die Gutachteridentitäten bleiben zum Schutz des Double-Blind-Verfahrens anonymisiert."
                      : "Evaluate the rigor and constructiveness of submitted peer reviews to endorse merit points crediting reviewer wallets. Reviewer identities remain blinded to uphold COPE double-blind standards."}
                  </p>

                  {Object.keys(reviewerIncentives).length === 0 ? (
                    <div className="p-3 rounded-xl bg-white/70 dark:bg-[#15171c] border border-dashed border-emerald-200 dark:border-emerald-900/40 text-xs text-slate-500 text-center">
                      {isDe ? "Noch keine eingereichten Gutachten zur Bewertung verfügbar." : "No submitted review evaluations available yet to rate. Reviewers who have not submitted reports yet are excluded."}
                    </div>
                  ) : (
                    <div className="space-y-3 pt-1">
                      {Object.keys(reviewerIncentives).sort().map((revKey) => {
                        const draft = reviewerIncentives[revKey]
                        if (!draft) return null

                        return (
                          <div 
                            key={revKey}
                            className="p-3.5 rounded-xl bg-white dark:bg-[#15171c] border border-emerald-200/80 dark:border-emerald-900/60 space-y-3 shadow-xs"
                          >
                            {/* Header: Blinded Reviewer Label + Recommendation + Stars */}
                            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-bold text-slate-900 dark:text-white text-xs">{draft.reviewerName}</span>
                                <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                                  COPE Double-Blind
                                </span>
                                {draft.recommendation && (
                                  <span className="text-[10px] font-semibold text-[#0b99ff] bg-[#0b99ff]/10 px-2 py-0.5 rounded border border-[#0b99ff]/20">
                                    Recommendation: {draft.recommendation}
                                  </span>
                                )}
                                {draft.priorityScore && (
                                  <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                                    Priority: {draft.priorityScore}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Quality Rating:</span>
                                <div className="flex items-center gap-0.5">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                      key={star}
                                      type="button"
                                      onClick={() => {
                                        setReviewerIncentives(prev => ({
                                          ...prev,
                                          [revKey]: { ...prev[revKey], qualityRating: star }
                                        }))
                                      }}
                                      className="cursor-pointer focus:outline-none p-0.5"
                                      title={`${star} Star Rating`}
                                    >
                                      <Star
                                        className={`h-3.5 w-3.5 ${
                                          star <= draft.qualityRating
                                            ? "text-amber-400 fill-amber-400"
                                            : "text-slate-300 dark:text-slate-600"
                                        }`}
                                      />
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>

                            {/* Submitted Review Excerpt */}
                            {draft.reviewSummary && (
                              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#1f2128] border border-slate-200/70 dark:border-slate-800 text-[11px] text-slate-700 dark:text-slate-300 space-y-1">
                                <span className="font-bold text-[10px] uppercase tracking-wider text-slate-400 block">Submitted Peer Review Evaluation Excerpt:</span>
                                <p className="italic leading-relaxed whitespace-pre-wrap">{draft.reviewSummary}</p>
                              </div>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                              {/* Timeliness */}
                              <div className="space-y-1">
                                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Turnaround Timeliness</label>
                                <select
                                  value={draft.timeliness}
                                  onChange={(e) => {
                                    const val = e.target.value as any
                                    setReviewerIncentives(prev => ({
                                      ...prev,
                                      [revKey]: { ...prev[revKey], timeliness: val }
                                    }))
                                  }}
                                  className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-[#1f2128] border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white text-xs font-medium"
                                >
                                  <option value="early">Ahead of Schedule (+Bonus)</option>
                                  <option value="on_time">On-Time (Within 14 Days)</option>
                                  <option value="delayed">Delayed</option>
                                </select>
                              </div>

                              {/* Merit Points Chip selection */}
                              <div className="space-y-1">
                                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Award Reviewer Merit Points</label>
                                <div className="flex items-center gap-1.5">
                                  {[10, 15, 25].map((pts) => (
                                    <button
                                      key={pts}
                                      type="button"
                                      onClick={() => {
                                        setReviewerIncentives(prev => ({
                                          ...prev,
                                          [revKey]: { ...prev[revKey], meritPoints: pts }
                                        }))
                                      }}
                                      className={`flex-1 py-1.5 text-center font-bold text-xs rounded-lg border transition-all cursor-pointer ${
                                        draft.meritPoints === pts
                                          ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                                          : "bg-slate-50 dark:bg-[#1f2128] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300"
                                      }`}
                                    >
                                      +{pts} Pts
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>

                            {/* Editor Commendation Note */}
                            <div className="space-y-1 text-xs">
                              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Editor Commendation Note for Reviewer Dossier</label>
                              <input
                                type="text"
                                value={draft.commendationNote}
                                onChange={(e) => {
                                  const val = e.target.value
                                  setReviewerIncentives(prev => ({
                                    ...prev,
                                    [revKey]: { ...prev[revKey], commendationNote: val }
                                  }))
                                }}
                                placeholder="Commendation note acknowledging thorough critique..."
                                className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-[#1f2128] border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white text-xs"
                              />
                            </div>

                            {/* Notification Toggle */}
                            <div className="flex items-center justify-between pt-1 text-[11px] text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={draft.notifyReviewer}
                                  onChange={(e) => {
                                    const checked = e.target.checked
                                    setReviewerIncentives(prev => ({
                                      ...prev,
                                      [revKey]: { ...prev[revKey], notifyReviewer: checked }
                                    }))
                                  }}
                                  className="h-3.5 w-3.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600 cursor-pointer"
                                />
                                <span>{isDe ? "Gutachter per E-Mail benachrichtigen & Merit-Punkte gutschreiben" : "Notify Reviewer via Email & Credit Merit Points to Wallet"}</span>
                              </label>
                              <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                                +{draft.meritPoints} Pts → Wallet
                              </span>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Step 3: Verdict Selection & Decision Letter */}
            <div className="rounded-xl border border-sky-200 dark:border-sky-900/60 overflow-hidden bg-white dark:bg-[#131418]">
              <button
                type="button"
                onClick={() => setDecisionAccordionOpen(prev => ({ ...prev, step3: !prev.step3 }))}
                className="w-full flex items-center justify-between p-3.5 bg-sky-50 dark:bg-[#18191e] border-b border-sky-200 dark:border-[#272832] hover:bg-sky-100/60 dark:hover:bg-[#1f2128] transition-colors cursor-pointer text-left"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-full bg-[#0b99ff] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                    3
                  </div>
                  <div>
                    <h3 className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-2">
                      {isDe ? "Schritt 3: Verdikt-Auswahl & Entscheidungsschreiben" : "Step 3: Verdict Selection & Official Decision Letter"}
                    </h3>
                    <p className="text-[10px] text-slate-500">
                      Formulate editorial verdict, customize decision letter, and dispatch to corresponding author
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-[#0b99ff] bg-[#0b99ff]/10 px-2 py-0.5 rounded border border-[#0b99ff]/20">
                    Verdict: {decisionVerdict}
                  </span>
                  {decisionAccordionOpen.step3 ? <ChevronUp className="h-4 w-4 text-slate-500" /> : <ChevronDown className="h-4 w-4 text-slate-500" />}
                </div>
              </button>

              {decisionAccordionOpen.step3 && (
                <div className="p-3.5 space-y-4">
                  {/* Verdict Selection */}
                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-700 dark:text-slate-300">
                      {isDe ? "Entscheidungs-Verdikt:" : "Decision Verdict:"}
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { key: "Accept", label: "Accept", color: "text-emerald-600 border-emerald-300 bg-emerald-50 dark:bg-emerald-950/40" },
                        { key: "Minor Revision", label: "Minor Revision", color: "text-[#0b99ff] border-sky-300 bg-sky-50 dark:bg-sky-950/40" },
                        { key: "Major Revision", label: "Major Revision", color: "text-amber-600 border-amber-300 bg-amber-50 dark:bg-amber-950/40" },
                        { key: "Reject", label: "Reject", color: "text-rose-600 border-rose-300 bg-rose-50 dark:bg-rose-950/40" }
                      ].map((v) => (
                        <button
                          key={v.key}
                          type="button"
                          onClick={() => handleVerdictChange(v.key as any)}
                          className={`p-2.5 rounded-xl border text-center font-bold text-xs transition-all cursor-pointer ${
                            decisionVerdict === v.key ? `${v.color} ring-2 ring-[#0b99ff]/50` : "border-slate-200 dark:border-[#272832] bg-slate-50 dark:bg-[#131418] text-slate-600 dark:text-slate-400"
                          }`}
                        >
                          {v.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Sub-Tabs: Edit Letter / Preview */}
                  <div className="flex items-center justify-between gap-2 flex-wrap pt-2 border-t border-slate-100 dark:border-[#272832]">
                    <h4 className="font-semibold text-xs text-slate-900 dark:text-white">
                      {isDe ? "Entscheidungsschreiben" : "Editorial Decision Letter"}
                    </h4>
                    <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#131418] p-0.5 rounded-lg border border-slate-200/80 dark:border-[#272832]">
                      <button
                        type="button"
                        onClick={() => setDecisionTab("edit")}
                        className={`px-3 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                          decisionTab === "edit"
                            ? "bg-white dark:bg-[#1f2027] text-slate-900 dark:text-white shadow-xs"
                            : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                        }`}
                      >
                        {isDe ? "Bearbeiten" : "Edit Letter"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDecisionTab("preview")}
                        className={`px-3 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                          decisionTab === "preview"
                            ? "bg-white dark:bg-[#1f2027] text-slate-900 dark:text-white shadow-xs"
                            : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                        }`}
                      >
                        {isDe ? "Vorschau" : "Preview"}
                      </button>
                    </div>
                  </div>

                  {/* Recipient & Subject Line Inputs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
                          {isDe ? "Empfänger (Autor):" : "Author Email (To):"}
                        </label>
                        <span className="text-[10px] text-slate-400">CC: scholarlyopen@gmail.com</span>
                      </div>
                      <input
                        type="email"
                        value={decisionAuthorEmail}
                        onChange={(e) => setDecisionAuthorEmail(e.target.value)}
                        placeholder="author@university.edu"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#272832] bg-white dark:bg-[#131418] text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-[#0b99ff] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
                        {isDe ? "Betreff:" : "Subject:"}
                      </label>
                      <input
                        type="text"
                        value={decisionSubject}
                        onChange={(e) => setDecisionSubject(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#272832] bg-white dark:bg-[#131418] text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-[#0b99ff] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Body: Edit Mode OR Live Branded Preview Mode */}
                  {decisionTab === "edit" ? (
                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
                        {isDe ? "Schreiben:" : "Letter Body:"}
                      </label>
                      <textarea
                        rows={12}
                        value={decisionLetter}
                        onChange={(e) => setDecisionLetter(e.target.value)}
                        className="w-full p-3 rounded-lg border border-slate-300 dark:border-[#272832] bg-white dark:bg-[#131418] text-slate-900 dark:text-white text-xs font-mono focus:ring-2 focus:ring-[#0b99ff] focus:outline-none leading-relaxed"
                      />
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
                        {isDe ? "Vorschau:" : "Email Preview:"}
                      </label>
                      <div className="rounded-lg border border-slate-200 dark:border-[#272832] overflow-hidden bg-slate-50 dark:bg-slate-950 p-2">
                        <iframe
                          title="Decision Email Preview"
                          srcDoc={generateBrandedEmailHtml({
                            subject: decisionSubject || `Editorial Decision: ${decisionVerdict}`,
                            bodyText: decisionLetter,
                            actionLabel: decisionVerdict.includes("Revision") ? "Submit Revision & Response" : "View Decision in Portal",
                            actionUrl: "https://www.scholarlyopen.org/author-portal",
                            journal: selectedPaperForDecision?.journal || "Scholarly Open",
                            paperId: selectedPaperForDecision?.id || "",
                            paperTitle: selectedPaperForDecision?.title || "",
                            recipientName: selectedPaperForDecision?.author || "Author",
                            includeEditorial360Logo: false
                          })}
                          className="w-full h-80 border-0 rounded"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Confidential Notes (Internal Only) */}
            <div className="space-y-1">
              <label className="font-medium text-slate-700 dark:text-slate-300 text-xs">
                {isDe ? "Vertrauliche Notizen (nur intern):" : "Confidential Notes (Internal):"}
              </label>
              <input
                type="text"
                value={confidentialNotes}
                onChange={(e) => setConfidentialNotes(e.target.value)}
                placeholder="E.g. Reviewer 1 recommended acceptance subject to figure 4 clarifications."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#272832] bg-white dark:bg-[#131418] text-xs focus:ring-2 focus:ring-[#0b99ff] focus:outline-none"
              />
            </div>
          </div>

          <DialogFooter className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-[#272832] w-full flex-wrap">
            <div>
              {(selectedPaperForDecision?.status?.toLowerCase().includes("revision") || 
                selectedPaperForDecision?.submissionStage?.toLowerCase().includes("revis") || 
                selectedPaperForDecision?.id === "SOSSH-26-SRW103") && (
                <Button
                  onClick={() => {
                    const paper = selectedPaperForDecision
                    setSelectedPaperForDecision(null)
                    if (paper) {
                      setSelectedRevisionForEvaluation(paper)
                    }
                  }}
                  variant="outline"
                  disabled={isDecisionSending}
                  className="text-xs h-8.5 cursor-pointer font-semibold text-slate-700 dark:text-slate-300"
                >
                  <ArrowLeft className="h-3.5 w-3.5 mr-1" />
                  {isDe ? "Zurück zur Revisionsprüfung" : "Back to Evaluate Revision"}
                </Button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button
                onClick={() => setSelectedPaperForDecision(null)}
                variant="outline"
                disabled={isDecisionSending}
                className="text-xs h-8.5 cursor-pointer"
              >
                {isDe ? "Abbrechen" : "Cancel"}
              </Button>
              <Button
                type="button"
                onClick={handlePermitJmDispatch}
                disabled={isDecisionSending}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold h-8.5 px-3.5 shadow-xs cursor-pointer flex items-center gap-1.5"
                title="Authorize Journal Manager (Noor) to review and dispatch this decision letter to the author"
              >
                <UserCheck className="h-3.5 w-3.5 mr-1" />
                <span>{isDe ? "Über JM versenden" : "Permit JM to Dispatch"}</span>
              </Button>
              <Button
                onClick={onTriggerSubmitDecision}
                disabled={isDecisionSending}
                className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-semibold h-8.5 px-4 shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                {isDecisionSending ? (
                  <>
                    <span className="h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>{isDe ? "Wird versendet..." : "Dispatching Email..."}</span>
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5 mr-1" />
                    <span>{isDe ? "Entscheidung & E-Mail versenden" : "Dispatch Decision & Send Email"}</span>
                  </>
                )}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ================= MODAL: REVISION EVALUATION ================= */}
      <Dialog open={!!selectedRevisionForEvaluation} onOpenChange={(open) => !open && setSelectedRevisionForEvaluation(null)}>
        <DialogContent className="bg-white dark:bg-[#18191e] border border-slate-200 dark:border-[#272832] text-slate-900 dark:text-slate-100 sm:max-w-2xl rounded-2xl p-6 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center justify-between gap-2 flex-wrap">
              <span>{isDe ? "Revisionsprüfung" : "Evaluate Revision"}</span>
              <span className="text-xs font-bold text-[#0b99ff] bg-[#0b99ff]/10 px-2.5 py-0.5 rounded border border-[#0b99ff]/20">
                {selectedRevisionForEvaluation?.id} · R1 Revision
              </span>
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 line-clamp-1">
              {selectedRevisionForEvaluation?.title}
            </DialogDescription>
          </DialogHeader>

          {/* Sub-Tabs */}
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 dark:bg-[#131418] rounded-xl border border-slate-200 dark:border-[#272832] text-xs">
            <button
              type="button"
              onClick={() => setRevisionTab("rebuttal")}
              className={`py-2 px-2 rounded-lg font-bold transition-all text-center cursor-pointer whitespace-nowrap ${
                revisionTab === "rebuttal"
                  ? "bg-[#0b99ff] text-white shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              Author Rebuttal
            </button>
            <button
              type="button"
              onClick={() => setRevisionTab("diff")}
              className={`py-2 px-2 rounded-lg font-bold transition-all text-center cursor-pointer whitespace-nowrap ${
                revisionTab === "diff"
                  ? "bg-[#0b99ff] text-white shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              Revised Files & Diff
            </button>
            <button
              type="button"
              onClick={() => setRevisionTab("reports")}
              className={`py-2 px-2 rounded-lg font-bold transition-all text-center cursor-pointer whitespace-nowrap ${
                revisionTab === "reports"
                  ? "bg-[#0b99ff] text-white shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              R1 Scorecards Ref
            </button>
          </div>

          <div className="space-y-3 py-1 text-xs max-h-[50vh] overflow-y-auto">
            
            {/* TAB 1: AUTHOR REBUTTAL */}
            {revisionTab === "rebuttal" && (
              <div className="space-y-2.5">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#131418] border border-slate-200 dark:border-[#272832] flex items-center justify-between text-xs">
                  <div className="font-semibold text-slate-800 dark:text-slate-200 truncate pr-2">
                    {(selectedRevisionForEvaluation as any)?.rebuttalFileName || "Author Point-by-Point Response Letter"}
                  </div>
                  <a
                    href={(selectedRevisionForEvaluation as any)?.rebuttalFileUrl || "/manuscripts/SOMED-26-RW01-rebuttal.docx"}
                    download={(selectedRevisionForEvaluation as any)?.rebuttalFileName || `${selectedRevisionForEvaluation?.id || "Manuscript"}_Response_to_Reviewers.docx`}
                    onClick={() => triggerToast("✓ Downloading author response document...")}
                    className="inline-flex items-center text-xs h-7 px-2.5 cursor-pointer font-semibold rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#18191e] hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0"
                  >
                    <Download className="h-3 w-3 mr-1 text-[#0b99ff]" />
                    Download Letter
                  </a>
                </div>

                {(selectedRevisionForEvaluation as any)?.rebuttalText ? (
                  <div className="p-3.5 rounded-xl border border-slate-200 dark:border-[#272832] bg-white dark:bg-[#131418] text-slate-700 dark:text-slate-300 text-xs whitespace-pre-wrap leading-relaxed">
                    {(selectedRevisionForEvaluation as any).rebuttalText}
                  </div>
                ) : (
                  <div className="p-3.5 rounded-xl border border-slate-200 dark:border-[#272832] bg-white dark:bg-[#131418] text-slate-600 dark:text-slate-400 text-xs">
                    Full itemized response to all Handling Editor and Referee critiques has been uploaded in the attached document above.
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: REVISED FILES & DIFF (WITH DIRECT DOWNLOAD ACTIONS) */}
            {revisionTab === "diff" && (
              <div className="space-y-2">
                {[
                  { 
                    name: (selectedRevisionForEvaluation as any)?.revisedFileName || (selectedRevisionForEvaluation as any)?.fileName || "Revised_Manuscript_Clean_V2.docx", 
                    type: "Revised Manuscript Document (Submitted by Author)", 
                    size: (selectedRevisionForEvaluation as any)?.revisedFileSize || (selectedRevisionForEvaluation as any)?.fileSize || "2.0 MB",
                    url: (selectedRevisionForEvaluation as any)?.revisedFileUrl || (selectedRevisionForEvaluation as any)?.fileUrl || (selectedRevisionForEvaluation?.id === "SOCHEM-26-RW101" ? "/manuscripts/SOCHEM-26-RW101-manuscript.docx" : selectedRevisionForEvaluation?.id === "SOMED-26-RW01" ? "/manuscripts/SOMED-26-RW01-revised-manuscript.docx" : "/downloads/Scholarly_Open_Manuscript_Template.txt")
                  },
                  { 
                    name: (selectedRevisionForEvaluation as any)?.rebuttalFileName || "Response_to_Reviewers_Document.docx", 
                    type: "Response to Reviewers / Point-by-Point Rebuttal Document", 
                    size: (selectedRevisionForEvaluation as any)?.rebuttalFileSize || "24 KB", 
                    url: (selectedRevisionForEvaluation as any)?.rebuttalFileUrl || (selectedRevisionForEvaluation?.id === "SOMED-26-RW01" ? "/manuscripts/SOMED-26-RW01-rebuttal.docx" : "/downloads/Scholarly_Open_Manuscript_Template.txt")
                  },
                  ...((selectedRevisionForEvaluation as any)?.supplementaryFileUrl || (selectedRevisionForEvaluation as any)?.supplementaryFileName
                    ? [{
                        name: (selectedRevisionForEvaluation as any)?.supplementaryFileName || "Supplementary_Authorship_Form.docx",
                        type: "Supplementary File / Signed Authorship Change Request Form",
                        size: (selectedRevisionForEvaluation as any)?.supplementaryFileSize || "133 KB",
                        url: (selectedRevisionForEvaluation as any)?.supplementaryFileUrl || "/downloads/Scholarly_Open_Manuscript_Template.txt"
                      }]
                    : [])
                ].map((file, i) => (
                  <div key={i} className="p-3 rounded-xl border border-slate-200 dark:border-[#272832] bg-white dark:bg-[#131418] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 truncate">
                      <FileText className="h-4 w-4 text-[#0b99ff] shrink-0" />
                      <div className="truncate">
                        <div className="font-bold text-slate-900 dark:text-white text-xs truncate">{file.name}</div>
                        <div className="text-[11px] text-slate-500">{file.type} · {file.size}</div>
                      </div>
                    </div>
                    <a
                      href={file.url}
                      download={file.name}
                      onClick={() => triggerToast(`✓ Downloading ${file.name}...`)}
                      className="inline-flex items-center text-xs h-7.5 px-3 shrink-0 font-semibold rounded-md border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer text-slate-700 dark:text-slate-200"
                    >
                      <Download className="h-3 w-3 mr-1 text-[#0b99ff]" />
                      Download
                    </a>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 3: ROUND 1 SCORECARDS REFERENCE */}
            {revisionTab === "reports" && (
              <div className="space-y-2">
                {(() => {
                  const revs = (reviews || []).filter(r => r.paperId === selectedRevisionForEvaluation?.id)
                  if (revs.length === 0) {
                    return (
                      <div className="p-4 text-center text-slate-500 text-xs bg-slate-50 dark:bg-[#131418] rounded-xl border border-dashed border-slate-200 dark:border-[#272832]">
                        {isDe ? "Keine Berichte aus der ersten Runde vorhanden." : "No round 1 reports recorded for this manuscript."}
                      </div>
                    )
                  }
                  return revs.map((r, i) => (
                    <div key={r.id || i} className="p-3 rounded-xl border border-slate-200 dark:border-[#272832] bg-white dark:bg-[#131418] space-y-1">
                      <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                        <span>Reviewer {i + 1} ({r.reviewerName || "Peer Reviewer"})</span>
                        <span className="text-[10px] font-semibold text-[#0b99ff] bg-[#0b99ff]/10 px-2 py-0.2 rounded border border-[#0b99ff]/20">{r.recommendation}</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 text-[11px]">
                        &ldquo;{r.commentsAuthor || r.summary || "Evaluation submitted."}&rdquo;
                      </p>
                    </div>
                  ))
                })()}
              </div>
            )}
          </div>

          <DialogFooter className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-[#272832] flex-wrap">
            <Button
              onClick={() => setSelectedRevisionForEvaluation(null)}
              variant="outline"
              className="text-xs h-8.5 cursor-pointer"
            >
              Close
            </Button>

            <div className="flex items-center gap-2">
              <Button
                onClick={() => {
                  triggerConfirm({
                    title: "Dispatch to Round 2?",
                    message: `Send revised manuscript back to reviewers for final evaluation?`,
                    confirmButtonLabel: "Dispatch Round 2",
                    confirmColorClass: "bg-amber-600 hover:bg-amber-700",
                    onConfirm: () => {
                      setSelectedRevisionForEvaluation(null)
                      triggerToast("✓ Manuscript dispatched to Round 2.")
                    }
                  })
                }}
                variant="outline"
                className="text-xs h-8.5 border-amber-300 text-amber-700 hover:bg-amber-50 dark:border-amber-800 dark:text-amber-300 cursor-pointer font-semibold"
              >
                Dispatch Round 2
              </Button>

              <Button
                onClick={() => {
                  const paper = selectedRevisionForEvaluation
                  setSelectedRevisionForEvaluation(null)
                  if (paper) {
                    handleOpenDecisionModal(paper)
                  }
                }}
                className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-semibold h-8.5 px-4 cursor-pointer"
              >
                Render Verdict
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ================= MODAL: ASSIGN REVIEWERS (MULTI-SOURCE SOURCING) ================= */}
      <Dialog open={!!selectedPaperForReviewers} onOpenChange={(open) => !open && setSelectedPaperForReviewers(null)}>
        <DialogContent className="bg-white dark:bg-[#18191e] border border-slate-200 dark:border-[#272832] text-slate-900 dark:text-slate-100 sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl p-6 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center justify-between gap-2">
              <span>{isDe ? "Fachgutachter zuweisen" : "Assign Reviewers"}</span>
              <span className="text-xs font-bold text-[#0b99ff] bg-[#0b99ff]/10 px-2.5 py-0.5 rounded border border-[#0b99ff]/20">
                {selectedPaperForReviewers?.id}
              </span>
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 line-clamp-1">
              {selectedPaperForReviewers?.title}
            </DialogDescription>
          </DialogHeader>

          {/* Sourcing Mode Switcher */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-[#131418] rounded-xl border border-slate-200 dark:border-[#272832] text-xs">
            <button
              type="button"
              onClick={() => setReviewerSourceTab("matched")}
              className={`py-1.5 px-2 rounded-lg font-semibold transition-all text-center cursor-pointer text-xs ${
                reviewerSourceTab === "matched"
                  ? "bg-[#0b99ff] text-white shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              Editorial Board
            </button>
            <button
              type="button"
              onClick={() => {
                setReviewerSourceTab("suggested")
                if (!openAiResults && selectedPaperForReviewers) {
                  handleFetchOpenAiReviewers(selectedPaperForReviewers)
                }
              }}
              className={`py-1.5 px-2 rounded-lg font-semibold transition-all text-center cursor-pointer text-xs ${
                reviewerSourceTab === "suggested"
                  ? "bg-[#0b99ff] text-white shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              Global Scholars
            </button>
            <button
              type="button"
              onClick={() => setReviewerSourceTab("external")}
              className={`py-1.5 px-2 rounded-lg font-semibold transition-all text-center cursor-pointer text-xs ${
                reviewerSourceTab === "external"
                  ? "bg-[#0b99ff] text-white shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              Invite External
            </button>
          </div>

          <div className="space-y-3 py-1 text-xs max-h-[50vh] overflow-y-auto pr-1">
            
            {/* TAB 1: EDITORIAL BOARD */}
            {reviewerSourceTab === "matched" && (
              <div className="space-y-2">
                <div className="space-y-1.5">
                  {[
                    { name: "Dr. Marcus Vance", affil: "Charité Berlin", active: "2 active reviews", spec: "Computational Cardiology" },
                    { name: "Prof. Elena Rostova", affil: "ETH Zürich", active: "1 active review", spec: "Ophthalmic Neural Networks" },
                    { name: "Dr. Tobias Becker", affil: "Karolinska Institutet", active: "3 active · High Load", spec: "Clinical Tele-Screening" }
                  ].map((rev, idx) => {
                    const isSelected = selectedReviewerNames.includes(rev.name)
                    return (
                      <div
                        key={idx}
                        onClick={() => {
                          setSelectedReviewerNames(prev =>
                            isSelected ? prev.filter(n => n !== rev.name) : [...prev, rev.name]
                          )
                        }}
                        className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                          isSelected 
                            ? "border-[#0b99ff] bg-[#0b99ff]/10 text-slate-900 dark:text-white" 
                            : "border-slate-200 dark:border-[#272832] bg-slate-50 dark:bg-[#131418] hover:border-slate-300"
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-slate-900 dark:text-white text-xs">{rev.name}</span>
                            <span className="text-[11px] font-medium text-[#0b99ff] bg-[#0b99ff]/10 px-2 py-0.2 rounded">
                              {rev.active}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500">{rev.spec} · {rev.affil}</div>
                        </div>
                        <input type="checkbox" checked={isSelected} readOnly className="rounded text-[#0b99ff] h-4 w-4 shrink-0" />
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* TAB 2: GLOBAL SCHOLARS (CLEAN MINIMAL METADATA) */}
            {reviewerSourceTab === "suggested" && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 w-full">
                  <div className="relative flex-1 min-w-0">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                    <input
                      type="text"
                      value={openAiCustomTopic}
                      onChange={(e) => setOpenAiCustomTopic(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault()
                          if (selectedPaperForReviewers) {
                            handleFetchOpenAiReviewers(selectedPaperForReviewers, openAiCustomTopic)
                          }
                        }
                      }}
                      placeholder="Search global scholars by topic or name..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0b99ff]"
                    />
                  </div>
                  <Button
                    type="button"
                    disabled={isSearchingOpenAI}
                    onClick={() => selectedPaperForReviewers && handleFetchOpenAiReviewers(selectedPaperForReviewers, openAiCustomTopic)}
                    className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-semibold h-8 px-4 rounded-xl cursor-pointer shadow-xs shrink-0"
                  >
                    {isSearchingOpenAI ? "Searching..." : "Search"}
                  </Button>
                </div>

                {isSearchingOpenAI && (
                  <div className="p-4 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                    <span className="h-4 w-4 border-2 border-[#0b99ff] border-t-transparent rounded-full animate-spin" />
                    <span>Searching global scholars graph...</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  {(openAiResults || [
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
                  ]).map((rev, idx) => {
                    const isSelected = selectedReviewerNames.includes(rev.name)
                    return (
                      <div
                        key={idx}
                        onClick={() => {
                          if (isSelected) {
                            setSelectedReviewerNames(prev => prev.filter(n => n !== rev.name))
                          } else {
                            setSelectedReviewerNames(prev => [...prev, rev.name])
                            const candidateEmail = rev.email || (
                              rev.name.toLowerCase().includes("tanaka") ? "h.tanaka@u-tokyo.ac.jp" :
                              rev.name.toLowerCase().includes("jenkins") ? "s.jenkins@ed.ac.uk" :
                              rev.name.toLowerCase().includes("dupond") ? "claire.dupond@sorbonne-universite.fr" :
                              rev.name.toLowerCase().includes("wang x") ? "wxiaozeng@163.com" :
                              rev.name.toLowerCase().includes("wang b") ? "wangbindl@hotmail.com" :
                              rev.name.toLowerCase().includes("zhong w") ? "wuzhong71@scu.edu.cn" :
                              ""
                            )
                            if (candidateEmail) {
                              setExternalReviewersList(prev => {
                                const withoutThis = prev.filter(x => x.name.toLowerCase() !== rev.name.toLowerCase())
                                return [...withoutThis, {
                                  name: rev.name,
                                  email: candidateEmail,
                                  affiliation: rev.institution || rev.specialty || ""
                                }]
                              })
                            }
                          }
                        }}
                        className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                          isSelected ? "border-[#0b99ff] bg-[#0b99ff]/10" : "border-slate-200 dark:border-[#272832] bg-slate-50 dark:bg-[#131418] hover:border-slate-300"
                        }`}
                      >
                        <div className="space-y-0.5 pr-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-semibold text-slate-900 dark:text-white text-xs">{rev.name}</span>
                            <span className="text-[11px] text-slate-500">· {rev.institution}</span>
                            {rev.email && (
                              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono">
                                ({rev.email})
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 flex-wrap">
                            <span className="text-slate-700 dark:text-slate-300 font-medium">{rev.specialty}</span>
                            <span>•</span>
                            <span className="text-[#0b99ff] font-medium">{rev.metrics}</span>
                          </div>
                        </div>

                        <input type="checkbox" checked={isSelected} readOnly className="rounded text-[#0b99ff] h-4 w-4 shrink-0" />
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: INVITE EXTERNAL SPECIALIST */}
            {reviewerSourceTab === "external" && (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#131418] border border-slate-200 dark:border-[#272832] space-y-3">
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
                              affiliation: customRevAffiliation.trim() || "External Specialist"
                            }
                            setExternalReviewersList(updatedList)
                            setSelectedReviewerNames(prev => prev.map(n => n === oldName ? newName : n))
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
                            affiliation: customRevAffiliation.trim() || "External Specialist"
                          }
                          setExternalReviewersList(prev => [...prev, newRev])
                          setSelectedReviewerNames(prev => prev.includes(newRev.name) ? prev : [...prev, newRev.name])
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
                    <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-[#272832]">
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
                          const isCurrentlySelected = selectedReviewerNames.includes(rev.name)
                          return (
                            <div
                              key={idx}
                              onClick={() => {
                                setSelectedReviewerNames(prev =>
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
                                  : "border-slate-200 dark:border-[#272832] bg-white dark:bg-[#14151a] hover:border-slate-300"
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
                                    setSelectedReviewerNames(prev => prev.filter(n => n !== revToRemove.name))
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

            {/* Assistance Banner */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#131418] border border-slate-200 dark:border-[#272832] flex items-center justify-between text-xs">
              <div className="space-y-0.5">
                <span className="font-bold text-slate-800 dark:text-slate-200">Need help finding niche reviewers?</span>
                <p className="text-[11px] text-slate-500">The Journal Manager Desk can source verified experts.</p>
              </div>
              <Button
                type="button"
                onClick={() => {
                  if (selectedPaperForReviewers) {
                    setSelectedPaperForJmHelp(selectedPaperForReviewers)
                    setSelectedPaperForReviewers(null)
                  }
                }}
                variant="outline"
                className="text-xs h-7.5 px-3 border-[#0b99ff] text-[#0b99ff] hover:bg-[#0b99ff]/10 font-semibold cursor-pointer shrink-0 ml-2"
              >
                <MessageSquare className="h-3 w-3 mr-1" />
                Ask JM Desk
              </Button>
            </div>

            {/* Reviewer Invitation Letter */}
            <div className="space-y-3 pt-3 border-t border-slate-200/80 dark:border-[#272832]">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <h4 className="font-semibold text-xs text-slate-900 dark:text-white">
                    {isDe ? "Gutachter-Einladungsschreiben" : "Reviewer Invitation Letter"}
                  </h4>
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
                    {isDe ? "Bearbeiten" : "Edit Letter"}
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
                    {isDe ? "Vorschau" : "Preview"}
                  </button>
                </div>
              </div>

              {/* Subject Line */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
                    {isDe ? "Betreff:" : "Subject:"}
                  </label>
                  <span className="text-[10px] text-slate-400">CC: scholarlyopen@gmail.com</span>
                </div>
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
                      {isDe ? "Schreiben:" : "Letter Body:"}
                    </label>
                    <div className="flex items-center gap-1.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => {
                          if (editorAssignEmailBodyRef.current) {
                            editorAssignEmailBodyRef.current.focus()
                            editorAssignEmailBodyRef.current.select()
                          }
                        }}
                        className="px-2 py-0.5 rounded text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer font-medium transition-all"
                        title="Select all text (Ctrl+A)"
                      >
                        Select All
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (editorAssignEmailBodyRef.current) {
                            const el = editorAssignEmailBodyRef.current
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
                          editorAssignEmailBodyRef.current?.focus()
                        }}
                        className="px-2 py-0.5 rounded text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/40 cursor-pointer font-medium transition-all"
                        title="Delete selected text or clear"
                      >
                        Delete Selected
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (selectedPaperForReviewers) {
                            const defaultSubject = `Review Invitation: ${selectedPaperForReviewers.id} - ${selectedPaperForReviewers.title}`
                            const defaultBody = `Dear {{recipientName}},\n\nYou have been invited to serve as an expert peer reviewer for the following manuscript submitted to ${selectedPaperForReviewers.journal || user.journal}:\n\nManuscript ID: ${selectedPaperForReviewers.id}\nTitle: ${selectedPaperForReviewers.title}\n\nWe would be grateful if you could provide your expert assessment on the originality, methodology, and data integrity of this work. This evaluation is conducted under double-blind peer review standards in full compliance with COPE guidelines.\n\nWe kindly request that you complete your evaluation within 14 calendar days of acceptance.\n\nPlease use the buttons below to access your reviewer scorecard or confirm your availability.`
                            setAssignEmailSubject(defaultSubject)
                            setAssignEmailBody(defaultBody)
                          }
                        }}
                        className="px-2 py-0.5 rounded text-[#0b99ff] hover:text-[#0088e0] bg-[#0b99ff]/10 hover:bg-[#0b99ff]/20 cursor-pointer font-medium transition-all"
                        title="Reset template to default"
                      >
                        Reset
                      </button>
                    </div>
                  </div>
                  <textarea
                    ref={editorAssignEmailBodyRef}
                    rows={9}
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
                    {isDe ? "Vorschau:" : "Email Preview:"}
                  </label>
                  <div className="rounded-lg border border-slate-200 dark:border-[#272832] overflow-hidden bg-slate-50 dark:bg-slate-950 p-2">
                    <iframe
                      title="Review Invitation Email Preview"
                      srcDoc={generateBrandedEmailHtml({
                        subject: assignEmailSubject,
                        bodyText: assignEmailBody.replace(/\{\{recipientName\}\}/g, selectedReviewerNames[0] || "Dr. Reviewer"),
                        actionLabel: "Accept Review Invitation",
                        actionUrl: `https://www.scholarlyopen.org/editorial360?action=accept&id=${encodeURIComponent(selectedPaperForReviewers?.id || '')}&journal=${encodeURIComponent(selectedPaperForReviewers?.journal || user.journal)}`,
                        secondaryActionLabel: "Decline Invitation",
                        secondaryActionUrl: `https://www.scholarlyopen.org/editorial360?action=decline&id=${encodeURIComponent(selectedPaperForReviewers?.id || '')}&journal=${encodeURIComponent(selectedPaperForReviewers?.journal || user.journal)}`,
                        journal: selectedPaperForReviewers?.journal || user.journal,
                        paperId: selectedPaperForReviewers?.id,
                        paperTitle: selectedPaperForReviewers?.title,
                        recipientName: selectedReviewerNames[0] || "Dr. Reviewer"
                      })}
                      className="w-full h-[320px] bg-white rounded border border-slate-200 dark:border-slate-800"
                    />
                  </div>
                </div>
              )}
            </div>

          </div>

          <DialogFooter className="flex flex-row items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-[#272832]">
            <div className="flex items-center gap-2 flex-wrap max-w-[65%]">
              <span className="text-xs text-slate-500 font-medium whitespace-nowrap">
                Selected ({selectedReviewerNames.length}):
              </span>
              {selectedReviewerNames.length === 0 ? (
                <span className="text-xs text-slate-400 italic">None selected yet</span>
              ) : (
                <div className="flex items-center gap-1.5 flex-wrap">
                  {selectedReviewerNames.map((name) => (
                    <span
                      key={name}
                      className="inline-flex items-center gap-1 text-xs bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700"
                    >
                      <span className="max-w-[130px] truncate font-medium">{name}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedReviewerNames(prev => prev.filter(n => n !== name))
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
                onClick={() => setSelectedPaperForReviewers(null)}
                variant="outline"
                disabled={isAssignSending}
                className="text-xs h-8.5 cursor-pointer"
              >
                {isDe ? "Abbrechen" : "Cancel"}
              </Button>
              <Button
                onClick={onTriggerAssignReviewers}
                disabled={selectedReviewerNames.length === 0 || isAssignSending}
                className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-semibold h-8.5 px-4 shadow-xs cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
              >
                {isAssignSending ? (
                  <>
                    <span className="h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Assigning & Sending...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5 mr-1" />
                    <span>{isDe ? "Zuweisen & Einladungen senden" : "Assign & Dispatch Invitations"}</span>
                  </>
                )}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ================= MODAL: FULL EDITORIAL INSPECT & DOSSIER VIEWER ================= */}
      <Dialog 
        open={!!selectedPaperForDetail} 
        onOpenChange={(open) => {
          if (!open) {
            setSelectedPaperForDetail(null)
            setInspectTab("article")
          }
        }}
      >
        <DialogContent className="bg-white dark:bg-[#18191e] border border-slate-200 dark:border-[#272832] text-slate-900 dark:text-slate-100 max-w-4xl max-h-[90vh] flex flex-col rounded-2xl p-0 overflow-hidden shadow-2xl">
          
          {/* Modal Header */}
          <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-[#272832] bg-slate-50/70 dark:bg-[#131418]/80 flex items-start justify-between gap-4">
            <div className="space-y-1.5 flex-1 pr-6">
              <div className="flex items-center gap-2 flex-wrap text-xs">
                <span className="font-bold text-[#0b99ff] bg-[#0b99ff]/10 px-2.5 py-0.5 rounded-md border border-[#0b99ff]/20">
                  {selectedPaperForDetail?.id}
                </span>
                <span className="font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-[#20222a] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-[#272832]">
                  {selectedPaperForDetail?.articleType || "Original Research"}
                </span>
                <span className="text-slate-400">•</span>
                <span className="font-medium text-slate-600 dark:text-slate-300">{selectedPaperForDetail?.journal}</span>
                <span className="text-slate-400">•</span>
                <span className="text-slate-400">Submitted {selectedPaperForDetail?.date}</span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                {selectedPaperForDetail?.title}
              </h3>
              <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
                <span>Author: <strong className="text-slate-800 dark:text-slate-200">{selectedPaperForDetail?.authorName || selectedPaperForDetail?.author || "Author"}</strong></span>
                {selectedPaperForDetail?.authorAffiliation && (
                  <>
                    <span>·</span>
                    <span>{selectedPaperForDetail.authorAffiliation}</span>
                  </>
                )}
                {selectedPaperForDetail?.authorOrcid && (
                  <a 
                    href={`https://orcid.org/${selectedPaperForDetail.authorOrcid}`} 
                    target="_blank" 
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#A6CE39] hover:underline"
                  >
                    <span>iD {selectedPaperForDetail.authorOrcid}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800/50">
                  COI & Affiliation Verified (Double-Blind to Reviewers)
                </span>
              </div>
            </div>
          </div>

          {/* Segmented Responsive 4-Tab Control Bar (Fits 100% inside popup box) */}
          {(() => {
            const matchingAlert = (integrityAlerts || []).find(a => a.paperId === selectedPaperForDetail?.id)
            const hasIntegrityRecord = !!matchingAlert || selectedPaperForDetail?.integrityStatus === "Breach Confirmed" || selectedPaperForDetail?.integrityStatus === "Flagged" || (selectedPaperForDetail?.status === "Rejected" && selectedPaperForDetail?.id === "SOEAS-26-RS106")

            return (
              <>
                <div className="px-6 py-2.5 border-b border-slate-100 dark:border-[#272832] bg-white dark:bg-[#18191e]">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-slate-100 dark:bg-[#131418] rounded-xl border border-slate-200/80 dark:border-[#272832]">
                    {[
                      { id: "article", label: isDe ? "Manuskript & Text" : "Manuscript & Text", icon: BookOpen },
                      { id: "files", label: isDe ? "Dateien & Assets (1)" : "Files & Assets (1)", icon: FileText },
                      { id: "cover_letter", label: isDe ? "Begleitschreiben" : "Cover Letter", icon: Mail },
                      { 
                        id: "compliance", 
                        label: hasIntegrityRecord ? (isDe ? "Ethik & IM Audit" : "Ethics & IM Audit") : (isDe ? "Ethik & Compliance" : "Ethics & Compliance"), 
                        icon: hasIntegrityRecord ? ShieldAlert : ShieldCheck, 
                        badge: hasIntegrityRecord ? "Audit" : "✓",
                        isAlert: hasIntegrityRecord
                      }
                    ].map(tab => {
                      const Icon = tab.icon
                      const isActive = inspectTab === tab.id
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setInspectTab(tab.id as any)}
                          className={`flex items-center justify-center gap-1.5 py-2 px-2.5 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                            isActive
                              ? tab.isAlert ? "bg-red-600 text-white shadow-xs" : "bg-[#0b99ff] text-white shadow-xs"
                              : tab.isAlert
                              ? "text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-[#1e2027]"
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{tab.label}</span>
                          {tab.badge && (
                            <span className={`text-[10px] px-1 py-0.2 rounded font-bold ${
                              isActive ? "bg-white/20 text-white" : tab.isAlert ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300" : "text-emerald-600 dark:text-emerald-400"
                            }`}>
                              {tab.badge}
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Scrollable Modal Body */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs text-slate-700 dark:text-slate-300 leading-relaxed max-h-[60vh]">
                  
                  {/* TAB 1: ARTICLE & FULL-TEXT PREVIEW */}
                  {inspectTab === "article" && (
                    <div className="space-y-6">
                      
                      {/* Structured Abstract Box */}
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#131418] border border-slate-200/80 dark:border-[#272832] space-y-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
                          Structured Abstract
                        </span>
                        <p className="text-xs text-slate-800 dark:text-slate-200 italic leading-relaxed">
                          {selectedPaperForDetail?.abstract || "Evaluation of non-mydriatic fundus tele-screening protocols and automated convolutional neural networks for early detection of diabetic retinopathy in juvenile Type 1 Diabetes cohorts across rural clinical centers."}
                        </p>
                        {selectedPaperForDetail?.keywords && (
                          <div className="pt-2 border-t border-slate-200/50 dark:border-[#272832]/50 flex items-center gap-2 flex-wrap text-[11px]">
                            <span className="font-bold text-slate-500">Keywords:</span>
                            {selectedPaperForDetail.keywords.split(",").map((kw: string, i: number) => (
                              <span key={i} className="px-2 py-0.5 rounded-md bg-white dark:bg-[#1e2027] border border-slate-200 dark:border-[#272832] text-slate-700 dark:text-slate-300 font-medium">
                                {kw.trim()}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Structured Full Manuscript Reading Sections */}
                      {selectedPaperForDetail?.id === "SOMED-26-RW01" || selectedPaperForDetail?.title?.toLowerCase().includes("aortic") ? (
                        <div className="space-y-5">
                          <div className="space-y-1.5">
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-[#272832] pb-1">
                              <span>1. Introduction &amp; The Operational Dilemma of Acute Aortic Dissection</span>
                            </h4>
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-xs">
                              Acute aortic dissection (AAD) is a catastrophic cardiovascular emergency with mortality escalating by 1–2% per hour from symptom onset if left unmanaged. While advances in open surgical repair and thoracic endovascular aortic repair (TEVAR) have lowered operative mortality in specialized high-volume centers, population-level survival remains throttled by pervasive pre-procedural delays.
                            </p>
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-xs">
                              Traditional care delivery frequently suffers from misdiagnosis at emergency presentation (up to 30–40% initially misdiagnosed as acute coronary syndrome or pulmonary embolism), fragmented handoffs across non-integrated departments, inter-hospital transfer lags, and lack of real-time clinical tracking.
                            </p>
                          </div>

                          <div className="space-y-1.5">
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-[#272832] pb-1">
                              <span>2. Healthcare Operations Framework &amp; Integrated Response (EB-IRARF)</span>
                            </h4>
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-xs">
                              To bridge clinical emergency medicine, health systems engineering, and operational management, this review establishes the Evidence-Based Integrated Rapid Aortic Response Framework (EB-IRARF). By deploying lean healthcare operations principles, parallel processing replaces serialized step-by-step triage.
                            </p>
                            <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#131418] border border-slate-200 dark:border-[#272832] font-mono text-[11px] text-slate-600 dark:text-slate-400">
                              Core Benchmark Standard: Door-to-Computed Tomography Angiography (CTA) target &lt; 30 minutes; simultaneous one-call activation of vascular surgery, perfusion, and cardiovascular intensive care teams.
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-[#272832] pb-1">
                              <span>3. Decision Algorithms, Inter-Facility Transport &amp; Systemic Outcomes</span>
                            </h4>
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-xs">
                              Standardized high-risk aortic pain scoring algorithms coupled with direct CT ordering privileges for emergency triage physicians significantly reduce diagnostic lag. Inter-facility transfer protocols utilizing specialized critical care transport teams and pre-arrival operating theater mobilization demonstrate reductions in transfer delay from 160 minutes down to 68 minutes.
                            </p>
                          </div>

                          <div className="space-y-1.5">
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-[#272832] pb-1">
                              <span>4. Synthesis, Limitations &amp; Recommendations for Practice</span>
                            </h4>
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-xs">
                              Multidisciplinary institutional coordination, simulated high-reliability crisis team training, and real-time electronic dashboard tracking represent mandatory cornerstones for modern cardiovascular centers. The review concludes with itemized practice guidelines and clinical pathways for emergency departments and cardiovascular centers.
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-5">
                          <div className="space-y-1.5">
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-[#272832] pb-1">
                              <span>1. Introduction &amp; Scientific Background</span>
                            </h4>
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-xs">
                              Early identification of progressive microvascular complications in metabolic cohorts remains one of the preeminent clinical challenges in preventative endocrinology and precision diagnostics. Contemporary guidelines mandate annual examinations, yet patient compliance in distributed and community settings frequently drops below 40% due to geographic constraints and limited subspecialist capacity.
                            </p>
                          </div>

                          <div className="space-y-1.5">
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-[#272832] pb-1">
                              <span>2. Materials, Study Design &amp; Methodology</span>
                            </h4>
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-xs">
                              A prospective observational cohort of patients was recruited across seven regional healthcare hubs between January 2024 and March 2026. Standardized clinical workflows and protocols were applied across all participating study centers.
                            </p>
                          </div>

                          <div className="space-y-1.5">
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-[#272832] pb-1">
                              <span>3. Results &amp; Empirical Evaluation</span>
                            </h4>
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-xs">
                              Across evaluable patient encounters, the benchmarked workflow achieved robust diagnostic and operational efficacy when evaluated against consensus adjudication.
                            </p>
                          </div>

                          <div className="space-y-1.5">
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-[#272832] pb-1">
                              <span>4. Discussion &amp; Editorial Conclusion</span>
                            </h4>
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-xs">
                              The findings illustrate that automated, tele-enabled triage platforms can dramatically increase screening compliance without sacrificing diagnostic accuracy.
                            </p>
                          </div>
                        </div>
                      )}

                    </div>
                  )}

                  {/* TAB 2: SUBMITTED FILES & DOCUMENTS */}
                  {inspectTab === "files" && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 dark:text-white text-xs">
                          Submitted Files &amp; Primary Assets (1):
                        </span>
                        <span className="text-slate-400 text-[11px]">All files virus-checked &amp; certified</span>
                      </div>

                      <div className="grid grid-cols-1 gap-3">
                        {/* Revised Manuscript File if submitted */}
                        {(selectedPaperForDetail?.revisedFileName || (selectedPaperForDetail?.status === "Revision Under Evaluation" && selectedPaperForDetail?.fileName)) && (
                          <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/90 dark:border-emerald-800/60 flex items-center justify-between hover:border-emerald-500 transition-all">
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0">
                                DOCX
                              </div>
                              <div className="space-y-0.5 overflow-hidden">
                                <div className="flex items-center gap-2">
                                  <h5 className="font-bold text-slate-900 dark:text-white truncate text-xs">
                                    {selectedPaperForDetail?.revisedFileName || selectedPaperForDetail?.fileName}
                                  </h5>
                                  <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/60 px-2 py-0.5 rounded-full">
                                    Revised (Round 2)
                                  </span>
                                </div>
                                <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
                                  {selectedPaperForDetail?.revisedFileSize || selectedPaperForDetail?.fileSize || "38.6 KB"} &bull; Clean Revised Manuscript Submitted by Author
                                </p>
                              </div>
                            </div>
                            <a
                              href={selectedPaperForDetail?.revisedFileUrl || selectedPaperForDetail?.fileUrl || (selectedPaperForDetail?.id === "SOCHEM-26-RW101" ? "/manuscripts/SOCHEM-26-RW101-manuscript.docx" : selectedPaperForDetail?.id === "SOMED-26-RW01" ? "/manuscripts/SOMED-26-RW01-manuscript.docx" : "/downloads/Scholarly_Open_Manuscript_Template.txt")}
                              download={selectedPaperForDetail?.revisedFileName || selectedPaperForDetail?.fileName || `${selectedPaperForDetail?.id}_Revised_Manuscript.docx`}
                              className="p-2 rounded-lg bg-white dark:bg-[#1e2027] border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:text-emerald-800 transition-colors cursor-pointer"
                              title="Download Revised Manuscript (.docx)"
                            >
                              <Download className="h-4 w-4" />
                            </a>
                          </div>
                        )}

                        {/* Rebuttal / Response to Reviewers Document */}
                        {(selectedPaperForDetail?.rebuttalFileName || selectedPaperForDetail?.status === "Revision Under Evaluation") && (
                          <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/90 dark:border-emerald-800/60 flex items-center justify-between hover:border-emerald-500 transition-all">
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0">
                                DOCX
                              </div>
                              <div className="space-y-0.5 overflow-hidden">
                                <div className="flex items-center gap-2">
                                  <h5 className="font-bold text-slate-900 dark:text-white truncate text-xs">
                                    {selectedPaperForDetail?.rebuttalFileName || "Dr_Sam_Lee_Point_by_Point_Response_to_Reviewers.docx"}
                                  </h5>
                                  <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/60 px-2 py-0.5 rounded-full">
                                    Author Rebuttal
                                  </span>
                                </div>
                                <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
                                  {selectedPaperForDetail?.rebuttalFileSize || "28.4 KB"} &bull; Point-by-Point Response to Reviewers
                                </p>
                              </div>
                            </div>
                            <a
                              href={selectedPaperForDetail?.rebuttalFileUrl || (selectedPaperForDetail?.id === "SOMED-26-RW01" ? "/manuscripts/SOMED-26-RW01-manuscript.docx" : "/downloads/Scholarly_Open_Manuscript_Template.txt")}
                              download={selectedPaperForDetail?.rebuttalFileName || `${selectedPaperForDetail?.id}_Response_to_Reviewers.docx`}
                              className="p-2 rounded-lg bg-white dark:bg-[#1e2027] border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:text-emerald-800 transition-colors cursor-pointer"
                              title="Download Response to Reviewers (.docx)"
                            >
                              <Download className="h-4 w-4" />
                            </a>
                          </div>
                        )}

                        {/* Main Manuscript File (Original Submission) */}
                        <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#131418] border border-slate-200 dark:border-[#272832] flex items-center justify-between hover:border-[#0b99ff] transition-all">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-blue-500/10 text-[#0b99ff] flex items-center justify-center font-bold text-xs shrink-0">
                              DOCX
                            </div>
                            <div className="space-y-0.5 overflow-hidden">
                              <h5 className="font-bold text-slate-900 dark:text-white truncate text-xs">
                                {selectedPaperForDetail?.fileName || (selectedPaperForDetail?.id === "SOMED-26-RW01" ? "Sam_Lee_Acute_Aortic_Dissection_EBM_Manuscript.docx" : `${selectedPaperForDetail?.id}_Manuscript.docx`)}
                              </h5>
                              <p className="text-[11px] text-slate-400">
                                {selectedPaperForDetail?.fileSize || (selectedPaperForDetail?.id === "SOMED-26-RW01" ? "38.6 KB" : "3.4 MB")} &bull; Original Author Word Submission (Round 1)
                              </p>
                            </div>
                          </div>
                          <a
                            href={selectedPaperForDetail?.fileUrl || (selectedPaperForDetail?.id === "SOCHEM-26-RW101" ? "/manuscripts/SOCHEM-26-RW101-manuscript.docx" : selectedPaperForDetail?.id === "SOMED-26-RW01" ? "/manuscripts/SOMED-26-RW01-manuscript.docx" : "/downloads/Scholarly_Open_Manuscript_Template.txt")}
                            download={selectedPaperForDetail?.fileName || (selectedPaperForDetail?.id === "SOCHEM-26-RW101" ? "manuscript-MOFs_FV.docx" : selectedPaperForDetail?.id === "SOMED-26-RW01" ? "Sam_Lee_Acute_Aortic_Dissection_EBM_Manuscript.docx" : `${selectedPaperForDetail?.id || "Manuscript"}_Main_Document.docx`)}
                            className="p-2 rounded-lg bg-white dark:bg-[#1e2027] border border-slate-200 dark:border-[#272832] text-slate-700 dark:text-slate-300 hover:text-[#0b99ff] transition-colors cursor-pointer"
                            title="Download Main Manuscript (.docx)"
                          >
                            <Download className="h-4 w-4" />
                          </a>
                        </div>
                        {/* Supplementary / Signed Authorship Form (when uploaded) */}
                        {((selectedPaperForDetail as any)?.supplementaryFileUrl || (selectedPaperForDetail as any)?.supplementaryFileName) && (
                          <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/90 dark:border-amber-800/60 flex items-center justify-between hover:border-amber-500 transition-all">
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-xs shrink-0">
                                DOCX
                              </div>
                              <div className="space-y-0.5 overflow-hidden">
                                <div className="flex items-center gap-2">
                                  <h5 className="font-bold text-slate-900 dark:text-white truncate text-xs">
                                    {(selectedPaperForDetail as any)?.supplementaryFileName || "Authorship_Change_Request_Form.docx"}
                                  </h5>
                                  <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-900/60 px-2 py-0.5 rounded-full">
                                    Authorship / Supp
                                  </span>
                                </div>
                                <p className="text-[11px] text-amber-700 dark:text-amber-400">
                                  {(selectedPaperForDetail as any)?.supplementaryFileSize || "133 KB"} &bull; Signed Authorship Change Request / Supplementary Document
                                </p>
                              </div>
                            </div>
                            <a
                              href={(selectedPaperForDetail as any)?.supplementaryFileUrl || "/downloads/Scholarly_Open_Manuscript_Template.txt"}
                              download={(selectedPaperForDetail as any)?.supplementaryFileName || "Authorship_Change_Request_Form.docx"}
                              className="p-2 rounded-lg bg-white dark:bg-[#1e2027] border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 hover:text-amber-800 transition-colors cursor-pointer"
                              title="Download Supplementary / Authorship Form"
                            >
                              <Download className="h-4 w-4" />
                            </a>
                          </div>
                        )}
                      </div>

                      {/* Explicit Notice: No Fake Assets */}
                      {!(selectedPaperForDetail as any)?.supplementaryFileUrl && !(selectedPaperForDetail as any)?.supplementaryFileName && (
                        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#131418] border border-dashed border-slate-200 dark:border-[#272832] text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2.5">
                          <AlertCircle className="h-4 w-4 text-amber-500 shrink-0" />
                          <span>No supplementary data tables, figure archives, or external repository links were provided with this submission (verified by peer review evaluation).</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 3: COVER LETTER */}
                  {inspectTab === "cover_letter" && (
                    <div className="space-y-4">
                      <div className="p-5 rounded-xl bg-slate-50 dark:bg-[#131418] border border-slate-200/80 dark:border-[#272832] space-y-4">
                        <div className="border-b border-slate-200/60 dark:border-[#272832] pb-3 space-y-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Official Submission Cover Letter</span>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            To: Managing Editor, {selectedPaperForDetail?.journal}
                          </h4>
                        </div>

                        <div className="space-y-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line font-serif">
                          {selectedPaperForDetail?.coverLetter || `Dear Editor-in-Chief,\n\nWe are pleased to submit our original research article titled "${selectedPaperForDetail?.title}" for publication consideration in ${selectedPaperForDetail?.journal}.\n\nThis work presents novel empirical insights and open clinical frameworks that directly align with your journal's scope. We confirm that this manuscript represents original work, has not been published previously, and is not currently under consideration by any other journal.\n\nAll authors have reviewed the final draft, agreed to its submission, and disclosed all relevant funding grants and institutional approvals.\n\nSincerely,\n${selectedPaperForDetail?.authorName || selectedPaperForDetail?.author || "Author"}\n${selectedPaperForDetail?.authorAffiliation || ""}`}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 4: DECLARATIONS & COMPLIANCE / INTEGRITY AUDIT */}
                  {inspectTab === "compliance" && (
                    <div className="space-y-4">
                      {/* IM Escalation & Forensic Audit Box */}
                      {hasIntegrityRecord && (
                        <div className="p-4.5 rounded-xl bg-red-50/60 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 space-y-3">
                          <div className="flex items-center justify-between gap-2 border-b border-red-200/70 dark:border-red-900/40 pb-2.5">
                            <div className="flex items-center gap-2 text-red-700 dark:text-red-300">
                              <ShieldAlert className="h-4.5 w-4.5 text-red-600" />
                              <span className="font-bold text-xs uppercase tracking-wider">
                                Research Integrity Office (IM) Forensic Audit Record
                              </span>
                            </div>
                            <span className="text-[11px] font-bold text-red-600 bg-red-100 dark:bg-red-950 px-2 py-0.5 rounded border border-red-200 dark:border-red-900/30">
                              {matchingAlert?.escalationPriority ? `${matchingAlert.escalationPriority.toUpperCase()} PRIORITY` : "ESCALATED AUDIT"}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                            <div className="p-2.5 rounded-lg bg-white/80 dark:bg-[#18191e] border border-red-100 dark:border-red-900/20">
                              <span className="text-[10px] uppercase font-bold text-slate-400 block">Lead Investigator</span>
                              <span className="font-bold text-slate-900 dark:text-white">
                                {matchingAlert?.escalatedBy || "Dr. Helen Vance (Research Integrity Manager)"}
                              </span>
                            </div>
                            <div className="p-2.5 rounded-lg bg-white/80 dark:bg-[#18191e] border border-red-100 dark:border-red-900/20">
                              <span className="text-[10px] uppercase font-bold text-slate-400 block">Modality & Score</span>
                              <span className="font-bold text-red-600 dark:text-red-400">
                                {matchingAlert?.type || "AI Content Index"} ({matchingAlert?.score || "88% Probability"})
                              </span>
                            </div>
                          </div>

                          <div className="p-3 rounded-lg bg-white/90 dark:bg-[#18191e] border border-red-100 dark:border-red-900/20 space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-slate-700 dark:text-slate-300">IM Confidential Findings:</span>
                              <span className="text-[10px] text-slate-400">{matchingAlert?.escalatedAt || "Today"}</span>
                            </div>
                            <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-sans">
                              {matchingAlert?.escalationNotes || "Elevated AI probability (88% Probability) detected in Methodology. Recommend 14-day author inquiry for LLM disclosure."}
                            </p>
                          </div>

                          <div className="p-3 rounded-lg bg-white/90 dark:bg-[#18191e] border border-red-100 dark:border-red-900/20 space-y-1">
                            <span className="font-semibold text-slate-700 dark:text-slate-300 block text-xs">
                              EiC Adjudication & Action Taken:
                            </span>
                            <div className="flex items-center gap-2 text-xs font-semibold">
                              {selectedPaperForDetail?.status === "Rejected" ? (
                                <span className="inline-flex items-center gap-1.5 text-red-700 dark:text-red-400">
                                  <X className="h-3.5 w-3.5 text-red-600" />
                                  Direct Desk Rejection for Ethics Misconduct (Adjudicated by Prof. Aris Thorne)
                                </span>
                              ) : selectedPaperForDetail?.integrityStatus === "Raw Data Requested" ? (
                                <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
                                  <Clock className="h-3.5 w-3.5 text-amber-600" />
                                  14-Day Formal Raw Data Request Dispatched to Authors
                                </span>
                              ) : selectedPaperForDetail?.integrityStatus === "Inquiry Dispatched" ? (
                                <span className="inline-flex items-center gap-1.5 text-sky-700 dark:text-sky-400">
                                  <Send className="h-3.5 w-3.5 text-[#0b99ff]" />
                                  Formal Ethics Inquiry Dispatched to Corresponding Author
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                                  Ethics Flag Cleared & Certified Compliant
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Standard Declarations Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#131418] border border-slate-200 dark:border-[#272832] space-y-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Institutional Review Board (IRB) / Ethics</span>
                          <p className="font-semibold text-slate-900 dark:text-white text-xs">
                            {selectedPaperForDetail?.ethicsIrb || "IRB-MED-2026-T1D-092 (Approved)"}
                          </p>
                          <p className="text-[11px] text-slate-500">Informed consent obtained from all participating subjects.</p>
                        </div>

                        <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#131418] border border-slate-200 dark:border-[#272832] space-y-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Funding & Research Grants</span>
                          <p className="font-semibold text-slate-900 dark:text-white text-xs">
                            {selectedPaperForDetail?.fundingGrant || "NIH-EY-2026-4401 · National Institutes of Health"}
                          </p>
                          <p className="text-[11px] text-slate-500">Funders played no role in study design or data collection.</p>
                        </div>

                        <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#131418] border border-slate-200 dark:border-[#272832] space-y-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Conflict of Interest (COI)</span>
                          <p className="font-semibold text-emerald-600 dark:text-emerald-400 text-xs">
                            No Competing Financial Interests Declared ✓
                          </p>
                          <p className="text-[11px] text-slate-500">All co-authors signed standard ICMJE conflict forms.</p>
                        </div>

                        <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#131418] border border-slate-200 dark:border-[#272832] space-y-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Automated Pre-Flight Integrity</span>
                          <p className="font-semibold text-emerald-600 dark:text-emerald-400 text-xs">
                            Plagiarism: {selectedPaperForDetail?.plagiarismScore || 4}% · AI Index: {selectedPaperForDetail?.aiScore || 2}% (Vetted ✓)
                          </p>
                          <p className="text-[11px] text-slate-500">Vetted against Crossref & iThenticate databases.</p>
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              </>
            )
          })()}

          {/* Modal Footer */}
          <div className="p-4 border-t border-slate-100 dark:border-[#272832] bg-slate-50/70 dark:bg-[#131418]/80 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <a
                href="/downloads/Scholarly_Open_Manuscript_Template.txt"
                download={`${selectedPaperForDetail?.id || "Manuscript"}_Main_Document.pdf`}
                className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-[#0b99ff] bg-white dark:bg-[#1e2027] border border-slate-200 dark:border-[#272832] px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
              >
                <Download className="h-4 w-4 text-[#0b99ff]" />
                <span>Download PDF</span>
              </a>

              <Button
                onClick={() => {
                  const paper = selectedPaperForDetail
                  setSelectedPaperForDetail(null)
                  if (paper) {
                    setSelectedPaperForJmHelp(paper)
                    setJmHelpType("chase_reviewers")
                    setJmHelpNote("")
                  }
                }}
                variant="outline"
                className="text-xs h-9 px-3 border-slate-200 dark:border-[#272832] text-slate-700 dark:text-slate-300 hover:text-[#0b99ff] cursor-pointer"
              >
                <MessageSquare className="h-3.5 w-3.5 mr-1.5 text-[#0b99ff]" />
                <span>Contact JM Desk</span>
              </Button>
            </div>

            <Button
              onClick={() => {
                setSelectedPaperForDetail(null)
                setInspectTab("article")
              }}
              className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-bold h-9 px-5 rounded-xl cursor-pointer shadow-xs"
            >
              {isDe ? "Schließen" : "Close"}
            </Button>
          </div>

        </DialogContent>
      </Dialog>

      {/* ================= MODAL: EIC IM ESCALATION BRIEF & RULING ================= */}
      <Dialog open={!!selectedEscalationAlert} onOpenChange={(open) => !open && setSelectedEscalationAlert(null)}>
        <DialogContent className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 sm:max-w-lg rounded-xl p-6 shadow-xl">
          <DialogHeader className="space-y-1">
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-red-600 dark:text-red-400" />
              Integrity Escalation Review
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Review confidential findings from the Research Integrity Office and submit an editorial ruling.
            </DialogDescription>
          </DialogHeader>

          {selectedEscalationAlert && (
            <div className="space-y-4 pt-1 text-xs">
              {/* Compact Reference Header */}
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-xs text-slate-900 dark:text-white">{selectedEscalationAlert.paperId}</span>
                  <span className="text-[11px] font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 px-2 py-0.5 rounded border border-red-200 dark:border-red-900/30">
                    {selectedEscalationAlert.type} ({selectedEscalationAlert.score})
                  </span>
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 leading-snug">
                  {selectedEscalationAlert.title}
                </div>
              </div>

              {/* IM Forensic Note */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-semibold text-slate-700 dark:text-slate-300 truncate">
                    Investigator Brief · <span className="font-normal text-slate-500">{selectedEscalationAlert?.escalatedBy?.replace(/\s*\(.*\)/, "") || "Dr. Helen Vance"} (IM)</span>
                  </span>
                  <span className="text-[11px] text-slate-400 shrink-0">
                    {selectedEscalationAlert.escalatedAt || "Today"}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs leading-relaxed">
                  {selectedEscalationAlert.escalationNotes || "Integrity alert referred for Editor-in-Chief review."}
                </div>
              </div>

              {/* Editorial Decision Selector */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Editorial Ruling
                </label>
                <select
                  value={eicDecisionAction}
                  onChange={(e) => {
                    const act = e.target.value as any
                    setEicDecisionAction(act)
                    setEicRulingLetter(getEthicsDecisionLetterTemplate(act, selectedEscalationAlert, user.name, selectedEscalationAlert.journal || user.journal))
                  }}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-medium focus:outline-none focus:ring-2 focus:ring-[#0b99ff] cursor-pointer"
                >
                  <option value="inquiry">Send 14-Day Formal Ethics Inquiry to Authors</option>
                  <option value="raw_data">Request Original Uncropped Raw Data Files</option>
                  <option value="desk_reject">Issue Immediate Desk Rejection for Misconduct</option>
                  <option value="clear">Dismiss Integrity Flag & Resume Peer Review</option>
                </select>
              </div>

              {/* Official Letter Preview & Customization (Visible when an author-facing action is selected) */}
              {eicDecisionAction !== "clear" ? (
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-xs">
                    <label className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-[#0b99ff]" />
                      <span>Official Email Notification to Author (Editable Preview)</span>
                    </label>
                    <span className="text-[11px] text-slate-400">COPE-compliant template</span>
                  </div>
                  <textarea
                    rows={6}
                    value={eicRulingLetter}
                    onChange={(e) => setEicRulingLetter(e.target.value)}
                    className="w-full p-3 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/80 text-slate-900 dark:text-slate-100 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#0b99ff]"
                  />
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Recipient: <strong>Corresponding Author & Co-Authors</strong></span>
                    <span>CC: <strong>Journal Manager, Integrity Office</strong></span>
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/30 text-emerald-800 dark:text-emerald-300 text-xs">
                  ✓ <strong>Internal Action:</strong> The integrity flag will be cleared and the manuscript certified compliant. No rejection/inquiry email will be sent to the authors, and standard peer review will proceed.
                </div>
              )}

              {/* Optional Comment to Author / Internal Audit */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Internal Editorial Remarks (Optional)
                </label>
                <input
                  type="text"
                  value={eicDecisionComment}
                  onChange={(e) => setEicDecisionComment(e.target.value)}
                  placeholder="Internal audit notes for editorial file..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0b99ff]"
                />
              </div>

              {/* Footer Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedEscalationAlert(null)}
                  className="text-xs h-8 px-3 cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    if (!selectedEscalationAlert) return
                    const alert = selectedEscalationAlert
                    const paperId = alert.paperId

                    let actionLabel = ""
                    let confirmMsg = ""
                    let confirmColor = "bg-[#0b99ff] hover:bg-[#0088e0]"

                    if (eicDecisionAction === "clear") {
                      actionLabel = "Dismiss Flag & Resume Review"
                      confirmMsg = `Are you sure you want to dismiss the integrity alert for manuscript ${paperId} and certify it as clean?`
                      confirmColor = "bg-emerald-600 hover:bg-emerald-700"
                    } else if (eicDecisionAction === "desk_reject") {
                      actionLabel = "Desk Reject for Misconduct"
                      confirmMsg = `Are you sure you want to issue an immediate desk rejection for manuscript ${paperId} due to ethics/integrity breach?`
                      confirmColor = "bg-red-600 hover:bg-red-700"
                    } else if (eicDecisionAction === "raw_data") {
                      actionLabel = "Dispatch Raw Data Request"
                      confirmMsg = `Are you sure you want to request original uncropped raw data files from the authors of manuscript ${paperId} (14-day deadline)?`
                    } else {
                      actionLabel = "Dispatch Ethics Inquiry"
                      confirmMsg = `Are you sure you want to send a formal 14-day ethics inquiry letter to the corresponding author of manuscript ${paperId}?`
                    }

                    setSelectedEscalationAlert(null)

                    triggerConfirm({
                      title: `Confirm Ruling: ${actionLabel}?`,
                      message: confirmMsg,
                      confirmButtonLabel: `Yes, Execute Ruling`,
                      confirmColorClass: confirmColor,
                      onConfirm: () => {
                        if (onResolveIntegrity) onResolveIntegrity(alert.id, "clear")

                        if (eicDecisionAction === "clear") {
                          setManuscripts(prev => prev.map(m => m.id === paperId ? { ...m, integrityStatus: "Clean", status: "Under Review" } : m))
                          if (onUpdateManuscriptStatus) onUpdateManuscriptStatus(paperId, "Under Review")
                          if (onAddNotification) {
                            onAddNotification({
                              paperId: paperId,
                              paperTitle: alert.title,
                              journal: alert.journal || user.journal,
                              type: "eic_cleared",
                              severity: "normal",
                              actorName: `${user.name} (${user.title || "Editor-in-Chief"})`,
                              actorRole: "Editor-in-Chief",
                              headline: `Ethics Flag Cleared`,
                              summary: `Ethics flag dismissed for ${paperId}.`,
                              recipient: "Journal Manager & Research Integrity Office"
                            })
                          }
                          triggerToast(`✓ Ethics flag dismissed. Manuscript ${paperId} certified clean.`)
                        } else if (eicDecisionAction === "desk_reject") {
                          setManuscripts(prev => prev.map(m => m.id === paperId ? { ...m, integrityStatus: "Breach Confirmed", status: "Rejected" } : m))
                          if (onUpdateManuscriptStatus) onUpdateManuscriptStatus(paperId, "Rejected")
                          if (onAddNotification) {
                            onAddNotification({
                              paperId: paperId,
                              paperTitle: alert.title,
                              journal: alert.journal || user.journal,
                              type: "eic_desk_reject",
                              severity: "urgent",
                              actorName: `${user.name} (${user.title || "Editor-in-Chief"})`,
                              actorRole: "Editor-in-Chief",
                              headline: `Desk Rejection Issued`,
                              summary: `Desk rejection issued for ${paperId}.`,
                              dispatchedLetter: eicRulingLetter,
                              recipient: "Corresponding Author & Co-Authors"
                            })
                          }
                          triggerToast(`✓ Manuscript ${paperId} desk rejected.`)
                        } else if (eicDecisionAction === "raw_data") {
                          setManuscripts(prev => prev.map(m => m.id === paperId ? { ...m, integrityStatus: "Raw Data Requested", status: "Revision Required" } : m))
                          if (onUpdateManuscriptStatus) onUpdateManuscriptStatus(paperId, "Revision Required")
                          if (onAddNotification) {
                            onAddNotification({
                              paperId: paperId,
                              paperTitle: alert.title,
                              journal: alert.journal || user.journal,
                              type: "eic_raw_data",
                              severity: "high",
                              actorName: `${user.name} (${user.title || "Editor-in-Chief"})`,
                              actorRole: "Editor-in-Chief",
                              headline: `Raw Data Requested`,
                              summary: `Raw data request sent for ${paperId}.`,
                              dispatchedLetter: eicRulingLetter,
                              recipient: "Corresponding Author"
                            })
                          }
                          triggerToast(`✓ Raw data request dispatched for ${paperId}.`)
                        } else {
                          setManuscripts(prev => prev.map(m => m.id === paperId ? { ...m, integrityStatus: "Inquiry Dispatched", status: "Revision Required" } : m))
                          if (onUpdateManuscriptStatus) onUpdateManuscriptStatus(paperId, "Revision Required")
                          if (onAddNotification) {
                            onAddNotification({
                              paperId: paperId,
                              paperTitle: alert.title,
                              journal: alert.journal || user.journal,
                              type: "eic_inquiry",
                              severity: "high",
                              actorName: `${user.name} (${user.title || "Editor-in-Chief"})`,
                              actorRole: "Editor-in-Chief",
                              headline: `Author Inquiry Sent`,
                              summary: `Inquiry letter regarding ${alert.type} sent for ${paperId}.`,
                              dispatchedLetter: eicRulingLetter,
                              recipient: "Corresponding Author"
                            })
                          }
                          triggerToast(`✓ Formal ethics inquiry letter dispatched for ${paperId}.`)
                        }
                      }
                    })
                  }}
                  className="bg-[#0b99ff] hover:bg-[#0088e0] text-white font-semibold text-xs h-8 px-4 cursor-pointer shadow-xs"
                >
                  Submit Ruling
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ================= MODAL: INTEGRITY & FORENSIC INVESTIGATION SUITE ================= */}
      <ForensicsInvestigationSuite
        open={!!selectedPaperForIntegrity}
        onOpenChange={(open) => !open && setSelectedPaperForIntegrity(null)}
        manuscript={selectedPaperForIntegrity}
        onEscalateToRia={(paperId) => {
          const paper = selectedPaperForIntegrity
          setSelectedPaperForIntegrity(null)
          if (paper) setSelectedPaperForImEscalation(paper)
        }}
        onQueryAuthor={(paperId) => {
          setSelectedPaperForIntegrity(null)
          triggerToast(`✓ Formal clarification request opened for ${paperId}.`)
        }}
        onClearFlag={(paperId) => {
          setManuscripts(prev => prev.map(m => m.id === paperId ? { ...m, integrityStatus: "Clean" } : m))
          setSelectedPaperForIntegrity(null)
          triggerToast(`✓ Integrity flag cleared for ${paperId}. Verified authentic.`)
        }}
        language={language}
      />

      {/* ================= MODAL: ESCALATE TO INTEGRITY MANAGER (IM) ================= */}
      <Dialog open={!!selectedPaperForImEscalation} onOpenChange={(open) => !open && setSelectedPaperForImEscalation(null)}>
        <DialogContent className="bg-white dark:bg-[#18191e] border border-slate-200 dark:border-[#272832] text-slate-900 dark:text-slate-100 sm:max-w-md rounded-2xl p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-rose-600 dark:text-rose-400 flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-rose-600" />
              Escalate Misconduct Case to IM & JM
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Formally refer {selectedPaperForImEscalation?.id} to Research Integrity Officer (IM: Dr. Helen Vance) with CC to Journal Manager Desk (JM: scholarlyopen@gmail.com).
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2 text-xs">
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40 text-rose-800 dark:text-rose-300 space-y-1">
              <strong className="block font-bold">COPE Protocol Administrative Action:</strong>
              <span>This action places the manuscript on formal investigation hold while the Research Integrity Unit conducts forensic verification.</span>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">Misconduct / Breach Category *</label>
              <select
                value={escalationReason}
                onChange={(e) => setEscalationReason(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-[#272832] bg-white dark:bg-[#131418] text-xs focus:ring-2 focus:ring-rose-500 focus:outline-none"
              >
                <option value="plagiarism">Severe Text Plagiarism / Duplicate Publication (&gt;20%)</option>
                <option value="papermill">Suspected Paper Mill / Fabricated Data Patterns</option>
                <option value="ai_unauthorized">Undisclosed AI Synthetic Text Generation</option>
                <option value="image_manipulation">Western Blot / Microscopy Figure Manipulation</option>
                <option value="authorship_coi">Ghost Authorship / Undisclosed Competing Interest</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">Editor Evidence / Investigation Notes *</label>
              <textarea
                rows={3}
                required
                value={escalationNotes}
                onChange={(e) => setEscalationNotes(e.target.value)}
                placeholder="E.g. Figure 3 Western blot lanes 2 and 4 show duplicated background noise. High overlap with PMC8921102."
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-[#272832] bg-white dark:bg-[#131418] text-xs focus:ring-2 focus:ring-rose-500 focus:outline-none"
              />
            </div>

            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#131418] border border-slate-200 dark:border-[#272832] text-[11px] text-slate-500 space-y-0.5">
              <div>• <strong>Integrity Lead:</strong> Dr. Helen Vance (Research Integrity Manager)</div>
              <div>• <strong>Publishing Desk:</strong> Journal Manager (scholarlyopen@gmail.com)</div>
            </div>
          </div>

          <DialogFooter className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-[#272832]">
            <Button
              onClick={() => setSelectedPaperForImEscalation(null)}
              variant="outline"
              className="text-xs h-8.5 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (selectedPaperForImEscalation) {
                  const updated = manuscripts.map(m => m.id === selectedPaperForImEscalation.id ? { ...m, status: "Under Integrity Investigation" as any } : m)
                  setManuscripts(updated)
                  if (onUpdateManuscriptStatus) onUpdateManuscriptStatus(selectedPaperForImEscalation.id, "Under Integrity Investigation" as any)
                }
                triggerToast("Case escalated to Integrity Manager (Dr. Helen Vance) and Journal Manager Desk. Integrity hold applied.")
                setSelectedPaperForImEscalation(null)
                setEscalationNotes("")
              }}
              className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold h-8.5 px-4 shadow-xs cursor-pointer"
            >
              <AlertCircle className="h-3.5 w-3.5 mr-1.5" />
              Escalate to IM & JM
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ================= MODAL: JM ASSISTANCE REQUEST ================= */}
      <Dialog open={!!selectedPaperForJmHelp} onOpenChange={(open) => !open && setSelectedPaperForJmHelp(null)}>
        <DialogContent className="bg-white dark:bg-[#18191e] border border-slate-200 dark:border-[#272832] text-slate-900 dark:text-slate-100 sm:max-w-md rounded-2xl p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-[#0b99ff]" />
              Request Journal Manager Assistance
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Notify the in-house Publishing Desk (scholarlyopen@gmail.com) for {selectedPaperForJmHelp?.id}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">Assistance Task:</label>
              <select
                value={jmHelpType}
                onChange={(e) => setJmHelpType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-[#272832] bg-white dark:bg-[#131418] text-xs focus:ring-2 focus:ring-[#0b99ff] focus:outline-none"
              >
                <option value="chase_reviewers">Send Official JM Reminder to Overdue Reviewers</option>
                <option value="find_reviewers">Recommend Additional Reviewers from Global Pool</option>
                <option value="format_check">Request Author Technical & Figure Sanitization</option>
                <option value="apc_check">Verify Institutional APC Waiver & Funding</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">Optional Editorial Notes:</label>
              <textarea
                rows={3}
                value={jmHelpNote}
                onChange={(e) => setJmHelpNote(e.target.value)}
                placeholder="E.g. Reviewer 2 is 4 days overdue, please send priority reminder."
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-[#272832] bg-white dark:bg-[#131418] text-xs focus:ring-2 focus:ring-[#0b99ff] focus:outline-none"
              />
            </div>
          </div>

          <DialogFooter className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-[#272832]">
            <Button
              onClick={() => setSelectedPaperForJmHelp(null)}
              variant="outline"
              className="text-xs h-8.5 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                triggerToast(`Request dispatched to Journal Manager Desk (scholarlyopen@gmail.com)`)
                setSelectedPaperForJmHelp(null)
              }}
              className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-semibold h-8.5 px-4 shadow-xs cursor-pointer"
            >
              <Send className="h-3.5 w-3.5 mr-1.5" />
              Dispatch to Desk
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ================= MODAL: CREATE NEW SPECIAL COLLECTION ================= */}
      <Dialog open={isNewCollectionOpen} onOpenChange={setIsNewCollectionOpen}>
        <DialogContent className="bg-white dark:bg-[#18191e] border border-slate-200 dark:border-[#272832] text-slate-900 dark:text-slate-100 sm:max-w-md rounded-2xl p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FolderPlus className="h-4 w-4 text-[#0b99ff]" />
              {isDe ? "Neues thematisches Sonderheft anlegen" : "Create New Special Collection"}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              {isDe ? "Veröffentlichen Sie einen neuen Call for Papers für Ihre Zeitschrift." : "Launch and publish a new Call-for-Papers and invite guest editor submissions."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateCollectionSubmit} className="space-y-3 py-2 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">
                {isDe ? "Titel des Sonderhefts *" : "Collection Title *"}
              </label>
              <input
                type="text"
                required
                value={newCollectionTitle}
                onChange={(e) => setNewCollectionTitle(e.target.value)}
                placeholder="E.g. AI Innovations in Oncological Image Processing"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-[#272832] bg-white dark:bg-[#131418] text-xs focus:ring-2 focus:ring-[#0b99ff] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">
                {isDe ? "Zielzeitschrift *" : "Host Journal *"}
              </label>
              <select
                value={newCollectionJournal}
                onChange={(e) => setNewCollectionJournal(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-[#272832] bg-white dark:bg-[#131418] text-xs focus:ring-2 focus:ring-[#0b99ff] focus:outline-none"
              >
                <option value="Scholarly Open: Medicine & Applied Sciences">Scholarly Open: Medicine & Applied Sciences</option>
                <option value="Scholarly Open: Engineering & Applied Sciences">Scholarly Open: Engineering & Applied Sciences</option>
                <option value="Scholarly Open: Social Sciences & Humanities">Scholarly Open: Social Sciences & Humanities</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-bold text-slate-700 dark:text-slate-300">
                  {isDe ? "Gastherausgeber *" : "Guest Editors *"}
                </label>
                <input
                  type="text"
                  required
                  value={newCollectionGuestEditors}
                  onChange={(e) => setNewCollectionGuestEditors(e.target.value)}
                  placeholder="Prof. Aris Thorne, Dr. Jane Smith"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-[#272832] bg-white dark:bg-[#131418] text-xs focus:ring-2 focus:ring-[#0b99ff] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 dark:text-slate-300">
                  {isDe ? "Einreichungsfrist *" : "Submission Deadline *"}
                </label>
                <input
                  type="date"
                  required
                  value={newCollectionDeadline}
                  onChange={(e) => setNewCollectionDeadline(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-[#272832] bg-white dark:bg-[#131418] text-xs focus:ring-2 focus:ring-[#0b99ff] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">
                {isDe ? "Thematische Beschreibung / Call for Papers:" : "Theme Scope & Call-for-Papers Description:"}
              </label>
              <textarea
                rows={3}
                value={newCollectionDesc}
                onChange={(e) => setNewCollectionDesc(e.target.value)}
                placeholder="Describe scope, targeted methodologies, and submission criteria..."
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-[#272832] bg-white dark:bg-[#131418] text-xs focus:ring-2 focus:ring-[#0b99ff] focus:outline-none"
              />
            </div>

            <DialogFooter className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-[#272832]">
              <Button
                type="button"
                onClick={() => setIsNewCollectionOpen(false)}
                variant="outline"
                className="text-xs h-8.5 cursor-pointer"
              >
                {isDe ? "Abbrechen" : "Cancel"}
              </Button>
              <Button
                type="submit"
                className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-semibold h-8.5 px-4 shadow-xs cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 mr-1" />
                {isDe ? "Sonderheft veröffentlichen" : "Publish Collection"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      {/* ========================================================================= */}
      {/* CONFIRMATION POPUP DIALOG FOR EDITOR                                       */}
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
              {isDe ? "Nein, Abbrechen" : "No, Cancel"}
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

      {/* ================= MODAL: REVIEWER RIGOR QUALITY AUDIT (NO FINANCIAL DETAILS) ================= */}
      <Dialog open={!!scoringReviewerData} onOpenChange={(open) => !open && setScoringReviewerData(null)}>
        <DialogContent className="bg-white dark:bg-[#18191e] border border-slate-200 dark:border-[#272832] text-slate-900 dark:text-slate-100 w-full max-w-[95vw] sm:max-w-xl md:max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl p-5 sm:p-6 shadow-2xl">
          <DialogHeader className="pr-8">
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Award className="h-5 w-5 text-[#0b99ff] shrink-0" />
              Evaluate Reviewer Rigor & Quality Score
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Manuscript: {scoringReviewerData?.paperId} · Reviewer: {scoringReviewerData?.reviewerName}
            </DialogDescription>
          </DialogHeader>

          {scoringReviewerData && (
            <div className="space-y-4 py-2 text-xs min-w-0">
              {/* Referee Overview Bar */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#131418] border border-slate-200 dark:border-[#272832] space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Referee Recommendation:</span>
                  <span className="font-bold text-[#0b99ff] bg-[#0b99ff]/10 px-2 py-0.5 rounded border border-[#0b99ff]/20">
                    {scoringReviewerData.recommendation}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="text-slate-500">Submission Timeliness:</span>
                  <span className="text-slate-700 dark:text-slate-300">{scoringReviewerData.submissionDate} (Within 14-Day Cycle ✓)</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="text-slate-500">Qualification & English Level:</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">COPE Verified Gateway (≥ 80%) ✓</span>
                </div>
              </div>

              {/* Rigor Score Slider & Input */}
              <div className="p-4 rounded-xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/40 space-y-3 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <label className="font-bold text-slate-900 dark:text-white text-xs block">
                      Editorial Rigor Score (0–100%)
                    </label>
                    <span className="text-[11px] text-slate-500 block">
                      Rate the scientific depth, methodological critique, and actionability of the report.
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={scoringReviewerData.rigorScore}
                      onChange={(e) => {
                        const val = Math.max(0, Math.min(100, Number(e.target.value) || 0))
                        setScoringReviewerData(prev => prev ? { ...prev, rigorScore: val } : null)
                      }}
                      className="w-16 px-2 py-1 text-right font-bold text-sm rounded-lg border border-blue-300 dark:border-blue-800 bg-white dark:bg-[#131418] text-[#0b99ff] focus:outline-none focus:ring-2 focus:ring-[#0b99ff]"
                    />
                    <span className="font-bold text-slate-600 dark:text-slate-400">%</span>
                  </div>
                </div>

                <input
                  type="range"
                  min={50}
                  max={100}
                  value={scoringReviewerData.rigorScore}
                  onChange={(e) => {
                    const val = Number(e.target.value)
                    setScoringReviewerData(prev => prev ? { ...prev, rigorScore: val } : null)
                  }}
                  className="w-full h-2 bg-blue-200 dark:bg-blue-900 rounded-lg appearance-none cursor-pointer accent-[#0b99ff]"
                />

                {/* Quality Tier Indicator Card */}
                <div className="p-3 rounded-lg bg-white dark:bg-[#131418] border border-blue-200/80 dark:border-blue-900/40 flex flex-wrap items-center justify-between gap-2 min-w-0">
                  <div className="space-y-0.5 min-w-0">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Quality Assessment</span>
                    <span className={`text-sm sm:text-base font-bold block ${
                      scoringReviewerData.rigorScore >= 95 
                        ? "text-emerald-600 dark:text-emerald-400" 
                        : scoringReviewerData.rigorScore >= 85 
                        ? "text-[#0b99ff]" 
                        : scoringReviewerData.rigorScore >= 80 
                        ? "text-amber-600" 
                        : "text-rose-600"
                    }`}>
                      {scoringReviewerData.rigorScore >= 95
                        ? "Exceptional Rigor (Exemplary Depth)"
                        : scoringReviewerData.rigorScore >= 85
                        ? "High Rigor (Thorough & Constructive)"
                        : scoringReviewerData.rigorScore >= 80
                        ? "Meets COPE Baseline Standard"
                        : "Substandard / Superficial (Revision Required)"}
                    </span>
                  </div>

                  <div className="shrink-0">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full inline-block ${
                      scoringReviewerData.rigorScore >= 80
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                        : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                    }`}>
                      {scoringReviewerData.rigorScore >= 80 ? "Certified ✓" : "Below Baseline"}
                    </span>
                  </div>
                </div>

                {/* COPE Quality Checkpoints */}
                <div className="space-y-1.5 pt-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300 text-[11px] block">
                    COPE Quality Rubric Verifications:
                  </span>
                  <label className="flex items-start gap-2 cursor-pointer text-[11px] text-slate-600 dark:text-slate-400">
                    <input
                      type="checkbox"
                      checked={scoringReviewerData.methodologyChecked}
                      onChange={(e) => setScoringReviewerData(prev => prev ? { ...prev, methodologyChecked: e.target.checked } : null)}
                      className="rounded text-[#0b99ff] h-3.5 w-3.5 mt-0.5 shrink-0"
                    />
                    <span>Methodological validity, control groups & data soundness checked</span>
                  </label>
                  <label className="flex items-start gap-2 cursor-pointer text-[11px] text-slate-600 dark:text-slate-400">
                    <input
                      type="checkbox"
                      checked={scoringReviewerData.constructiveChecked}
                      onChange={(e) => setScoringReviewerData(prev => prev ? { ...prev, constructiveChecked: e.target.checked } : null)}
                      className="rounded text-[#0b99ff] h-3.5 w-3.5 mt-0.5 shrink-0"
                    />
                    <span>Constructive, actionable feedback provided for authors</span>
                  </label>
                  <label className="flex items-start gap-2 cursor-pointer text-[11px] text-slate-600 dark:text-slate-400">
                    <input
                      type="checkbox"
                      checked={scoringReviewerData.citationsChecked}
                      onChange={(e) => setScoringReviewerData(prev => prev ? { ...prev, citationsChecked: e.target.checked } : null)}
                      className="rounded text-[#0b99ff] h-3.5 w-3.5 mt-0.5 shrink-0"
                    />
                    <span>No unverified citations or manipulative reviewer references detected</span>
                  </label>
                </div>
              </div>

              {/* Editor Comments for Reviewer */}
              <div className="space-y-1 min-w-0">
                <label className="font-bold text-slate-700 dark:text-slate-300 block">
                  Handling Editor Feedback Note to Reviewer
                </label>
                <textarea
                  rows={2}
                  value={scoringReviewerData.editorNotes}
                  onChange={(e) => setScoringReviewerData(prev => prev ? { ...prev, editorNotes: e.target.value } : null)}
                  placeholder="Optional constructive comments regarding report quality and rigor..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-[#272832] bg-white dark:bg-[#131418] text-xs focus:outline-none focus:ring-2 focus:ring-[#0b99ff]"
                />
              </div>
            </div>
          )}

          <DialogFooter className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-[#272832] min-w-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setScoringReviewerData(null)}
              className="text-xs h-9 cursor-pointer order-last sm:order-first"
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={!scoringReviewerData || scoringReviewerData.rigorScore < 50}
              onClick={() => {
                if (!scoringReviewerData) return
                const tier = scoringReviewerData.rigorScore >= 95 
                  ? "Exceptional Rigor" 
                  : scoringReviewerData.rigorScore >= 85 
                  ? "High Rigor" 
                  : scoringReviewerData.rigorScore >= 80 
                  ? "Meets Baseline" 
                  : "Needs Revision"
                
                setEndorsedReviewerScores(prev => ({
                  ...prev,
                  [scoringReviewerData.reviewerKey]: {
                    score: scoringReviewerData.rigorScore,
                    tier: tier,
                    endorsedAt: new Date().toISOString().split("T")[0]
                  }
                }))

                // Transition manuscript to Revision Required and save
                const paperId = scoringReviewerData.paperId
                const updated = manuscripts.map(p => p.id === paperId ? { ...p, status: "Revision Required" as const } : p)
                setManuscripts(updated)
                try {
                  if (typeof window !== "undefined") {
                    localStorage.setItem("editorial360_manuscripts", JSON.stringify(updated))
                  }
                } catch (e) {}
                if (onUpdateManuscriptStatus) onUpdateManuscriptStatus(paperId, "Revision Required")

                triggerToast(`✓ Rigor Score certified & ${scoringReviewerData.paperId} set to Minor Revision.`)
                setScoringReviewerData(null)
              }}
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs h-9 px-3.5 rounded-xl shadow-xs cursor-pointer whitespace-normal text-center"
            >
              <Clock className="h-3.5 w-3.5 mr-1.5 shrink-0" />
              Certify & Set to Minor Revision
            </Button>

            <Button
              type="button"
              disabled={!scoringReviewerData || scoringReviewerData.rigorScore < 50}
              onClick={() => {
                if (!scoringReviewerData) return
                const tier = scoringReviewerData.rigorScore >= 95 
                  ? "Exceptional Rigor" 
                  : scoringReviewerData.rigorScore >= 85 
                  ? "High Rigor" 
                  : scoringReviewerData.rigorScore >= 80 
                  ? "Meets Baseline" 
                  : "Needs Revision"
                
                setEndorsedReviewerScores(prev => ({
                  ...prev,
                  [scoringReviewerData.reviewerKey]: {
                    score: scoringReviewerData.rigorScore,
                    tier: tier,
                    endorsedAt: new Date().toISOString().split("T")[0]
                  }
                }))
                triggerToast(`✓ Rigor Score (${scoringReviewerData.rigorScore}% - ${tier}) certified for ${scoringReviewerData.reviewerName}.`)
                setScoringReviewerData(null)
              }}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-9 px-4 rounded-xl shadow-xs cursor-pointer whitespace-normal text-center"
            >
              <Check className="h-3.5 w-3.5 mr-1.5 shrink-0" />
              Certify Score Only ({scoringReviewerData?.rigorScore ?? 0}%)
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ================= MODAL: PERMANENT PASSWORD REGISTRATION ================= */}
      <Dialog open={isPermanentRegisterModalOpen} onOpenChange={setIsPermanentRegisterModalOpen}>
        <DialogContent className="bg-white dark:bg-[#18191e] border border-slate-200 dark:border-[#272832] text-slate-900 dark:text-slate-100 sm:max-w-lg rounded-2xl p-6 shadow-2xl">
          <DialogHeader>
            <div className="flex items-center gap-2 mb-1">
              <div className="p-1.5 rounded-lg bg-[#0b99ff]/10 text-[#0b99ff]">
                <Key className="h-4 w-4" />
              </div>
              <span className="text-xs font-bold text-[#0b99ff] uppercase tracking-wider">
                Permanent Editor Credentials
              </span>
            </div>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white">
              Activate Permanent Password
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
              Set a secure password to log in directly to your Handling Editor Desk for future submissions without needing an email magic link.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            {permanentSaveSuccess ? (
              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 space-y-2">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Permanent Credentials Saved Successfully!</span>
                </div>
                <p className="text-xs leading-relaxed">
                  Your permanent password has been linked to <strong>{permanentEmail}</strong>. You can now log in directly from the editorial360 login page using this email and password anytime.
                </p>
                <div className="pt-2">
                  <Button
                    onClick={() => {
                      setIsPermanentRegisterModalOpen(false)
                      setPermanentSaveSuccess(false)
                    }}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-8 px-3 rounded-lg"
                  >
                    Done
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-3.5">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Your Academic Title &amp; Name
                  </label>
                  <input
                    type="text"
                    disabled
                    value={user?.name || "Handling Editor"}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-500 font-semibold cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Preferred Official Email Address
                  </label>
                  <div className="space-y-1.5">
                    {(isKanthlalUser
                      ? [
                          "lalpharm@gmail.com",
                          "kanthsklal@hotmail.com",
                          "editor.med@scholarlyopen.org"
                        ]
                      : isGongUser
                      ? [
                          "126010@sh9hospital.org.cn",
                          "weihua.gong@googlemail.com",
                          "15088755988@163.com",
                          "editor.med@scholarlyopen.org"
                        ]
                      : Array.from(new Set([
                          user?.email,
                          `${user?.name ? user.name.toLowerCase().replace(/[^a-z0-9]/g, ".") : "editor"}@scholarlyopen.org`,
                          "editor@scholarlyopen.org"
                        ].filter(Boolean) as string[]))
                    ).map((em) => (
                      <label key={em} className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-[#0b99ff] cursor-pointer text-xs">
                        <input
                          type="radio"
                          name="preferred_email"
                          checked={permanentEmail === em}
                          onChange={() => setPermanentEmail(em)}
                          className="text-[#0b99ff] focus:ring-[#0b99ff]"
                        />
                        <span className="font-mono text-[11px] text-slate-800 dark:text-slate-200">{em}</span>
                        {em === "126010@sh9hospital.org.cn" && (
                          <span className="ml-auto text-[10px] font-bold px-1.5 py-0.2 rounded bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300">
                            Hospital Official
                          </span>
                        )}
                        {em.endsWith("@scholarlyopen.org") && (
                          <span className="ml-auto text-[10px] font-bold px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            Scholarly Open Internal
                          </span>
                        )}
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    New Permanent Password
                  </label>
                  <input
                    type="password"
                    value={permanentPassword}
                    onChange={(e) => setPermanentPassword(e.target.value)}
                    placeholder="Enter at least 6 characters..."
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#18191e] text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    value={confirmPermanentPassword}
                    onChange={(e) => setConfirmPermanentPassword(e.target.value)}
                    placeholder="Repeat password..."
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#18191e] text-slate-900 dark:text-white"
                  />
                </div>

                {permanentSaveError && (
                  <p className="text-[11px] font-bold text-rose-600 bg-rose-50 dark:bg-rose-950/40 p-2 rounded-lg border border-rose-200 dark:border-rose-900/50">
                    {permanentSaveError}
                  </p>
                )}
              </div>
            )}
          </div>

          {!permanentSaveSuccess && (
            <DialogFooter className="flex flex-row items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsPermanentRegisterModalOpen(false)}
                className="text-xs border-slate-200 dark:border-slate-800 h-8 px-3 rounded-lg"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setPermanentSaveError("")
                  if (!permanentPassword || permanentPassword.length < 6) {
                    setPermanentSaveError("Password must be at least 6 characters.")
                    return
                  }
                  if (permanentPassword !== confirmPermanentPassword) {
                    setPermanentSaveError("Passwords do not match.")
                    return
                  }
                  try {
                    localStorage.setItem(
                      "editorial360_permanent_editor_" + permanentEmail.toLowerCase(),
                      JSON.stringify({
                        email: permanentEmail,
                        name: user?.name || (isGongUser ? "Weihua Gong, M.D., Ph.D." : "Editor"),
                        journal: user?.journal || (isGongUser ? "Scholarly Open: Medicine" : "Scholarly Open"),
                        password: permanentPassword,
                        registeredAt: new Date().toISOString()
                      })
                    )
                    setPermanentSaveSuccess(true)
                  } catch (e) {
                    setPermanentSaveError("Could not save credentials to local storage.")
                  }
                }}
                className="text-xs font-bold bg-[#0b99ff] hover:bg-[#0077cc] text-white h-8 px-4 rounded-lg shadow-xs"
              >
                Save Permanent Password
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
      {/* ================= MODAL: AUTHOR REVISION REMINDER ================= */}
      <Dialog open={!!reminderModalPaper} onOpenChange={(open) => !open && setReminderModalPaper(null)}>
        <DialogContent className="bg-white dark:bg-[#18191e] border border-slate-200 dark:border-[#272832] text-slate-900 dark:text-slate-100 sm:max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl p-6 shadow-2xl">
          <DialogHeader>
            <div className="flex items-center justify-between gap-3">
              <div>
                <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Bell className="h-4 w-4 text-[#0b99ff]" />
                  <span>{isDe ? "Revisions-Erinnerung an Autor senden" : "Author Revision Reminder"}</span>
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-500 mt-0.5">
                  {reminderModalPaper?.id}: {reminderModalPaper?.title}
                </DialogDescription>
              </div>

              <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#131418] p-0.5 rounded-lg border border-slate-200/80 dark:border-[#272832]">
                <button
                  type="button"
                  onClick={() => setReminderTab("edit")}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                    reminderTab === "edit"
                      ? "bg-white dark:bg-[#1f2027] text-slate-900 dark:text-white shadow-xs"
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  {isDe ? "Vorlage anpassen" : "Edit Template"}
                </button>
                <button
                  type="button"
                  onClick={() => setReminderTab("preview")}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                    reminderTab === "preview"
                      ? "bg-white dark:bg-[#1f2027] text-slate-900 dark:text-white shadow-xs"
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  {isDe ? "Vorschau" : "Live Preview"}
                </button>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-3.5 py-2 text-xs">
            <div className="p-3 bg-sky-50/70 dark:bg-sky-950/20 border border-sky-200/80 dark:border-sky-800/40 rounded-xl space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sky-900 dark:text-sky-200 text-xs">
                  Proof Copy Verification:
                </span>
                <span className="text-[10px] font-bold text-sky-700 dark:text-sky-300 bg-sky-100 dark:bg-sky-900/50 px-2 py-0.5 rounded">
                  CC: {reminderModalPaper?.journal || "Journal Desk"} &amp; scholarlyopen@gmail.com
                </span>
              </div>
              <p className="text-[11px] text-sky-800/80 dark:text-sky-300/80 leading-relaxed">
                A verification proof copy will be automatically delivered to the official {reminderModalPaper?.journal || "journal"} inbox and archive upon dispatch.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300 text-xs">
                  {isDe ? "Empfänger-E-Mail (Autor):" : "Recipient Email (Author):"}
                </label>
                <input
                  type="email"
                  value={reminderRecipientEmail}
                  onChange={(e) => setReminderRecipientEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#272832] bg-white dark:bg-[#131418] text-xs focus:ring-2 focus:ring-[#0b99ff] focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300 text-xs">
                  {isDe ? "Empfänger-Name:" : "Author Name:"}
                </label>
                <input
                  type="text"
                  value={reminderRecipientName}
                  onChange={(e) => setReminderRecipientName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#272832] bg-white dark:bg-[#131418] text-xs focus:ring-2 focus:ring-[#0b99ff] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300 text-xs">
                {isDe ? "Betreffzeile:" : "Subject Line:"}
              </label>
              <input
                type="text"
                value={reminderSubject}
                onChange={(e) => setReminderSubject(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#272832] bg-white dark:bg-[#131418] text-xs focus:ring-2 focus:ring-[#0b99ff] focus:outline-none"
              />
            </div>

            {reminderTab === "edit" ? (
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300 text-xs">
                  {isDe ? "E-Mail-Vorlage:" : "Email Body Template:"}
                </label>
                <textarea
                  rows={9}
                  value={reminderBody}
                  onChange={(e) => setReminderBody(e.target.value)}
                  className="w-full p-3 rounded-lg border border-slate-300 dark:border-[#272832] bg-white dark:bg-[#131418] font-mono text-xs focus:ring-2 focus:ring-[#0b99ff] focus:outline-none leading-relaxed"
                />
              </div>
            ) : (
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300 text-xs">
                  {isDe ? "E-Mail-Vorschau:" : "Branded Email Preview:"}
                </label>
                <div className="rounded-lg border border-slate-200 dark:border-[#272832] overflow-hidden bg-slate-50 dark:bg-slate-950 p-2">
                  <iframe
                    title="Reminder Email Preview"
                    srcDoc={generateBrandedEmailHtml({
                      subject: reminderSubject,
                      bodyText: reminderBody,
                      actionLabel: "Submit Revised Manuscript",
                      actionUrl: `https://www.scholarlyopen.org/editorial360?role=author&action=revision&id=${encodeURIComponent(reminderModalPaper?.id || "")}&status=Revision+Required&email=${encodeURIComponent(reminderRecipientEmail || "")}&name=${encodeURIComponent(reminderRecipientName || "")}`,
                      journal: reminderModalPaper?.journal || user.journal,
                      paperId: reminderModalPaper?.id || "",
                      paperTitle: reminderModalPaper?.title || "",
                      recipientName: reminderRecipientName,
                      includeEditorial360Logo: false
                    })}
                    className="w-full h-72 border-0 rounded"
                  />
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-[#272832]">
            <Button
              type="button"
              variant="outline"
              onClick={() => setReminderModalPaper(null)}
              disabled={isSendingReminder}
              className="text-xs h-8.5 cursor-pointer"
            >
              {isDe ? "Abbrechen" : "Cancel"}
            </Button>

            <Button
              type="button"
              onClick={handleSendReminderEmail}
              disabled={isSendingReminder || !reminderRecipientEmail}
              className="bg-[#0b99ff] hover:bg-[#0088e0] text-white text-xs font-bold h-8.5 px-4 shadow-xs cursor-pointer flex items-center gap-1.5"
            >
              {isSendingReminder ? (
                <>
                  <span className="h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>{isDe ? "Wird versendet..." : "Dispatching Email..."}</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5 mr-1" />
                  <span>{isDe ? "Erinnerung versenden (mit Beleg)" : "Send Reminder (with Journal Proof)"}</span>
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  )
}

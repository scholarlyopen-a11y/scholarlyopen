export const runtime = "nodejs"

import { NextResponse } from "next/server"
import nodemailer from "nodemailer"
import { getJournalReplyTo } from "@/lib/data/journal-contacts"

export interface ReviewerHistoryItem {
  id: string
  paperId: string
  paperTitle?: string
  journal?: string
  reviewerName: string
  reviewerEmail: string
  invitedDate: string
  status: "Invited" | "Accepted" | "Declined" | "Completed" | "Rescinded" | "In Progress"
  isRound2?: boolean
  deadline?: string
  declineReason?: string
  declineReferral?: string
  respondedAt?: string
  // Reviewer Recognition & Incentives
  pointsAwarded?: number
  qualityRating?: number
  timeliness?: "on_time" | "early" | "delayed"
  incentiveType?: "apc_waiver_25" | "apc_waiver_50" | "certificate" | "honorarium"
  voucherCode?: string
  editorCommendation?: string
  awardedAt?: string
  awardedBy?: string
}

// In-memory store for reviewer invitations dispatched during active session (seeded with active records)
const DEFAULT_REVIEWER_HISTORY: ReviewerHistoryItem[] = [
  {
    id: "REV-HIST-PN-01",
    paperId: "SOMED-26-RW01",
    paperTitle: "Prevent Earlier, Recognize Sooner, Treat Faster: An Evidence-Based Healthcare Operations Approach to Acute Aortic Dissection",
    journal: "Scholarly Open: Medicine",
    reviewerName: "Dr. Praveen Nagula",
    reviewerEmail: "drpraveennagula@gmail.com",
    invitedDate: "2026-10-21",
    status: "In Progress",
    deadline: "2026-11-15",
    isRound2: true,
    respondedAt: "2026-08-28"
  },
  {
    id: "REV-HIST-RA-02",
    paperId: "SOMED-26-RW01",
    paperTitle: "Prevent Earlier, Recognize Sooner, Treat Faster: An Evidence-Based Healthcare Operations Approach to Acute Aortic Dissection",
    journal: "Scholarly Open: Medicine",
    reviewerName: "Dr. Ragab Aziza",
    reviewerEmail: "ragabaziza61@gmail.com",
    invitedDate: "2026-08-15",
    status: "Accepted",
    deadline: "2026-08-29",
    respondedAt: "2026-08-16"
  },
  {
    id: "REV-HIST-CG-13",
    paperId: "SOMED-26-RW01",
    paperTitle: "Prevent Earlier, Recognize Sooner, Treat Faster: An Evidence-Based Healthcare Operations Approach to Acute Aortic Dissection",
    journal: "Scholarly Open: Medicine",
    reviewerName: "Dr. Chaud GJ",
    reviewerEmail: "germanchaud@gmail.com",
    invitedDate: "2026-10-21",
    status: "In Progress",
    deadline: "2026-11-15",
    isRound2: true,
    respondedAt: "2026-10-09"
  },
  {
    id: "REV-HIST-IN-04",
    paperId: "SOMED-26-RW01",
    paperTitle: "Prevent Earlier, Recognize Sooner, Treat Faster: An Evidence-Based Healthcare Operations Approach to Acute Aortic Dissection",
    journal: "Scholarly Open: Medicine",
    reviewerName: "Ikeda N",
    reviewerEmail: "ikeda.n@hosp.u-tokyo.ac.jp",
    invitedDate: "2026-08-15",
    status: "Accepted",
    deadline: "2026-08-29"
  },
  {
    id: "REV-HIST-GB-03",
    paperId: "SOMED-26-RW01",
    paperTitle: "Prevent Earlier, Recognize Sooner, Treat Faster: An Evidence-Based Healthcare Operations Approach to Acute Aortic Dissection",
    journal: "Scholarly Open: Medicine",
    reviewerName: "Guo B",
    reviewerEmail: "guo.baolei@zs-hospital.sh.cn",
    invitedDate: "2026-10-01",
    status: "Rescinded",
    deadline: "2026-10-15"
  },
  {
    id: "REV-HIST-BS-04",
    paperId: "SOMED-26-RW01",
    paperTitle: "Prevent Earlier, Recognize Sooner, Treat Faster: An Evidence-Based Healthcare Operations Approach to Acute Aortic Dissection",
    journal: "Scholarly Open: Medicine",
    reviewerName: "Bokhari S",
    reviewerEmail: "bokharsa@rwjms.rutgers.edu",
    invitedDate: "2026-10-01",
    status: "Rescinded",
    deadline: "2026-10-15"
  },
  {
    id: "REV-HIST-QL-05",
    paperId: "SOMED-26-RW01",
    paperTitle: "Prevent Earlier, Recognize Sooner, Treat Faster: An Evidence-Based Healthcare Operations Approach to Acute Aortic Dissection",
    journal: "Scholarly Open: Medicine",
    reviewerName: "Quéro L",
    reviewerEmail: "laurent.quero@aphp.fr",
    invitedDate: "2026-10-01",
    status: "Rescinded",
    deadline: "2026-10-15"
  },
  {
    id: "REV-HIST-PL-06",
    paperId: "SOMED-26-RW01",
    paperTitle: "Prevent Earlier, Recognize Sooner, Treat Faster: An Evidence-Based Healthcare Operations Approach to Acute Aortic Dissection",
    journal: "Scholarly Open: Medicine",
    reviewerName: "Pezzi L",
    reviewerEmail: "reviewer@scholarlyopen.org",
    invitedDate: "2026-10-01",
    status: "Rescinded",
    deadline: "2026-10-15"
  },
  {
    id: "REV-HIST-WX-07",
    paperId: "SOMED-26-RW01",
    paperTitle: "Prevent Earlier, Recognize Sooner, Treat Faster: An Evidence-Based Healthcare Operations Approach to Acute Aortic Dissection",
    journal: "Scholarly Open: Medicine",
    reviewerName: "Wang X",
    reviewerEmail: "wxiaozeng@163.com",
    invitedDate: "2026-10-01",
    status: "Rescinded",
    deadline: "2026-10-15"
  },
  {
    id: "REV-HIST-WB-08",
    paperId: "SOMED-26-RW01",
    paperTitle: "Prevent Earlier, Recognize Sooner, Treat Faster: An Evidence-Based Healthcare Operations Approach to Acute Aortic Dissection",
    journal: "Scholarly Open: Medicine",
    reviewerName: "Wang B",
    reviewerEmail: "wangbindl@hotmail.com",
    invitedDate: "2026-10-01",
    status: "Rescinded",
    deadline: "2026-10-15"
  },
  {
    id: "REV-HIST-ZW-09",
    paperId: "SOMED-26-RW01",
    paperTitle: "Prevent Earlier, Recognize Sooner, Treat Faster: An Evidence-Based Healthcare Operations Approach to Acute Aortic Dissection",
    journal: "Scholarly Open: Medicine",
    reviewerName: "Zhong W",
    reviewerEmail: "wuzhong71@scu.edu.cn",
    invitedDate: "2026-10-01",
    status: "Rescinded",
    deadline: "2026-10-15"
  },
  {
    id: "REV-HIST-YS-10",
    paperId: "SOMED-26-RW01",
    paperTitle: "Prevent Earlier, Recognize Sooner, Treat Faster: An Evidence-Based Healthcare Operations Approach to Acute Aortic Dissection",
    journal: "Scholarly Open: Medicine",
    reviewerName: "Yidan Sun",
    reviewerEmail: "yidan.sun@wustl.edu",
    invitedDate: "2026-10-01",
    status: "Rescinded",
    deadline: "2026-10-15"
  },
  {
    id: "REV-HIST-PDL-11",
    paperId: "SOMED-26-RW01",
    paperTitle: "Prevent Earlier, Recognize Sooner, Treat Faster: An Evidence-Based Healthcare Operations Approach to Acute Aortic Dissection",
    journal: "Scholarly Open: Medicine",
    reviewerName: "P. de Leeuw",
    reviewerEmail: "p.deleeuw@mumc.nl",
    invitedDate: "2026-10-01",
    status: "Rescinded",
    deadline: "2026-10-15"
  },
  {
    id: "REV-HIST-CD-12",
    paperId: "SOMED-26-RW01",
    paperTitle: "Prevent Earlier, Recognize Sooner, Treat Faster: An Evidence-Based Healthcare Operations Approach to Acute Aortic Dissection",
    journal: "Scholarly Open: Medicine",
    reviewerName: "Claire Dupond",
    reviewerEmail: "claire.dupond@sorbonne-universite.fr",
    invitedDate: "2026-10-01",
    status: "Rescinded",
    deadline: "2026-10-15"
  },
  // --- SOCHEM-26-RW101 Reviewer Cohort (10 Invited Reviewers for MOF Dye Adsorption) ---
  {
    id: "REV-HIST-SOCHEM-01",
    paperId: "SOCHEM-26-RW101",
    paperTitle: "Recent advances in the application of MOF-based adsorbents for toxic dye removal from wastewater and their mechanism ",
    journal: "Scholarly Open: Chemistry",
    reviewerName: "Soumi Dutta",
    reviewerEmail: "s.dutta@india.edu",
    invitedDate: "2026-11-30",
    status: "Invited",
    deadline: "2026-12-14"
  },
  {
    id: "REV-HIST-SOCHEM-02",
    paperId: "SOCHEM-26-RW101",
    paperTitle: "Recent advances in the application of MOF-based adsorbents for toxic dye removal from wastewater and their mechanism ",
    journal: "Scholarly Open: Chemistry",
    reviewerName: "Prof. Omar M. Yaghi",
    reviewerEmail: "yaghi@berkeley.edu",
    invitedDate: "2026-11-30",
    status: "Invited",
    deadline: "2026-12-14"
  },
  {
    id: "REV-HIST-SOCHEM-03",
    paperId: "SOCHEM-26-RW101",
    paperTitle: "Recent advances in the application of MOF-based adsorbents for toxic dye removal from wastewater and their mechanism ",
    journal: "Scholarly Open: Chemistry",
    reviewerName: "Wenxiong Sun, Ph.D. (孙文雄)",
    reviewerEmail: "102500216@hbut.edu.cn",
    invitedDate: "2026-11-30",
    status: "Invited",
    deadline: "2026-12-14"
  },
  {
    id: "REV-HIST-SOCHEM-04",
    paperId: "SOCHEM-26-RW101",
    paperTitle: "Recent advances in the application of MOF-based adsorbents for toxic dye removal from wastewater and their mechanism ",
    journal: "Scholarly Open: Chemistry",
    reviewerName: "Bolutife Olofinjana, Ph.D.",
    reviewerEmail: "b.olofinjana@oauife.edu.ng",
    invitedDate: "2026-11-30",
    status: "Invited",
    deadline: "2026-12-14"
  },
  {
    id: "REV-HIST-SOCHEM-05",
    paperId: "SOCHEM-26-RW101",
    paperTitle: "Recent advances in the application of MOF-based adsorbents for toxic dye removal from wastewater and their mechanism ",
    journal: "Scholarly Open: Chemistry",
    reviewerName: "Prof. Dr. Benjamin List",
    reviewerEmail: "b.list@kofo.mpg.de",
    invitedDate: "2026-11-30",
    status: "Invited",
    deadline: "2026-12-14"
  },
  {
    id: "REV-HIST-SOCHEM-06",
    paperId: "SOCHEM-26-RW101",
    paperTitle: "Recent advances in the application of MOF-based adsorbents for toxic dye removal from wastewater and their mechanism ",
    journal: "Scholarly Open: Chemistry",
    reviewerName: "Prof. Ben L. Feringa",
    reviewerEmail: "b.l.feringa@rug.nl",
    invitedDate: "2026-11-30",
    status: "Invited",
    deadline: "2026-12-14"
  },
  {
    id: "REV-HIST-SOCHEM-07",
    paperId: "SOCHEM-26-RW101",
    paperTitle: "Recent advances in the application of MOF-based adsorbents for toxic dye removal from wastewater and their mechanism ",
    journal: "Scholarly Open: Chemistry",
    reviewerName: "Prof. Dr. Markus Antonietti",
    reviewerEmail: "markus.antonietti@mpikg.mpg.de",
    invitedDate: "2026-11-30",
    status: "Invited",
    deadline: "2026-12-14"
  },
  {
    id: "REV-HIST-SOCHEM-08",
    paperId: "SOCHEM-26-RW101",
    paperTitle: "Recent advances in the application of MOF-based adsorbents for toxic dye removal from wastewater and their mechanism ",
    journal: "Scholarly Open: Chemistry",
    reviewerName: "Hossein Shahriyari Far",
    reviewerEmail: "h_shahriyari@iust.ac.ir",
    invitedDate: "2026-11-30",
    status: "Invited",
    deadline: "2026-12-14"
  },
  {
    id: "REV-HIST-SOCHEM-09",
    paperId: "SOCHEM-26-RW101",
    paperTitle: "Recent advances in the application of MOF-based adsorbents for toxic dye removal from wastewater and their mechanism ",
    journal: "Scholarly Open: Chemistry",
    reviewerName: "Mahdi Hasanzadeh, Ph.D.",
    reviewerEmail: "hasanzadeh@yazd.ac.ir",
    invitedDate: "2026-11-30",
    status: "Invited",
    deadline: "2026-12-14"
  },
  {
    id: "REV-HIST-SOCHEM-10",
    paperId: "SOCHEM-26-RW101",
    paperTitle: "Recent advances in the application of MOF-based adsorbents for toxic dye removal from wastewater and their mechanism ",
    journal: "Scholarly Open: Chemistry",
    reviewerName: "Prof. A. A. El-Bindary",
    reviewerEmail: "abindary@yahoo.com",
    invitedDate: "2026-11-30",
    status: "Invited",
    deadline: "2026-12-14"
  }
]

const globalReviewerHistory: ReviewerHistoryItem[] = [...DEFAULT_REVIEWER_HISTORY]

import fs from "fs"
import path from "path"
import { readEditorialData, writeEditorialData } from "@/lib/editorial-storage"

const FILE_PATH = "reviewer-records.json"

function cleanReviewerList(list: any[]): any[] {
  return list.filter((r: any) => {
    const name = (r.name || "").trim()
    const email = (r.email || "").toLowerCase().trim()
    if (!name || !email) return false
    // Filter out Editorial Board / Associate Editors (e.g. Prof. Cacciola) who belong under Editorial Board
    if (email === "cacciolaf@unime.it" || email.includes("unime.it") || name.toLowerCase().includes("cacciola") || String(r.id || "").startsWith("EBM")) return false
    // Filter out removed / unverified / disapproved candidates (e.g. Palak Chitkara)
    if (email.includes("palak") || name.toLowerCase().includes("palak") || r.isFlagged || r.jmApproved === false) return false
    if (r.status && r.status !== "Active" && r.status !== "Busy") return false
    return true
  })
}

async function getRegisteredReviewers(): Promise<any[]> {
  try {
    const parsed = await readEditorialData<{ registeredReviewers: any[] }>(FILE_PATH, { registeredReviewers: [] })
    if (parsed && Array.isArray(parsed.registeredReviewers)) {
      return cleanReviewerList(parsed.registeredReviewers)
    }
  } catch (e) {
    console.error("Error reading registeredReviewers:", e)
  }
  return []
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const paperId = searchParams.get("paperId")
    const email = searchParams.get("email")

    let results = [...globalReviewerHistory]

    // Read persistent sent review invitations using unified storage layer
    try {
      let sentList: any[] = []
      const data = await readEditorialData<{ sentInvitations: any[] }>("sent-invitations.json", { sentInvitations: [] })
      if (data && Array.isArray(data.sentInvitations)) {
        sentList = data.sentInvitations
      }

      for (const s of sentList) {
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
            s.subject.toLowerCase().includes("call for papers") ||
            s.subject.toLowerCase().includes("waiver")
          ))

        if (isNonReview) continue

        // Must be an explicit reviewer invitation
        const isReviewInv = 
          s.campaignType === "reviewer_invitation" || 
          s.campaignType === "reviewer" ||
          s.campaignType === "ecr_reviewer" ||
          s.campaignType === "round2_review_dispatch" ||
          (s.subject && s.subject.toLowerCase().includes("review invitation"))

        // Must have an explicit manuscript ID associated with it (NEVER fallback to SOMED-26-RW01)
        const matchPid = (s.paperId && s.paperId !== "SO-POOL-2026" ? s.paperId : null) || 
          (s.subject ? s.subject.match(/([A-Z]{2,10}-\d{2}-[A-Z0-9]+)/)?.[1] : null)

        if (isReviewInv && matchPid && s.recipientName && s.recipientEmail) {
          const sStatus: "Invited" | "Accepted" | "Declined" | "Completed" = 
            (s.status === "Accepted" || s.status === "Declined" || s.status === "Completed") ? s.status : "Invited"
          const existingItem = results.find(r => 
            r.reviewerEmail.toLowerCase() === s.recipientEmail.toLowerCase() &&
            r.paperId.toLowerCase() === matchPid.toLowerCase()
          )
          if (existingItem) {
            if (s.campaignType === "round2_review_dispatch") {
              existingItem.status = "In Progress"
              existingItem.isRound2 = true
              if (s.deadline) existingItem.deadline = s.deadline
            } else if (sStatus !== "Invited" && existingItem.status === "Invited") {
              existingItem.status = sStatus
            }
            if (s.deadline) existingItem.deadline = s.deadline
            if (s.declineReason) existingItem.declineReason = s.declineReason
            if (s.declineReferral) existingItem.declineReferral = s.declineReferral
          } else {
            results.push({
              id: s.id || `SENT-REV-${Date.now()}-${s.recipientEmail}`,
              paperId: matchPid,
              paperTitle: s.paperTitle || s.subject?.split(" - ")?.[1] || "Manuscript",
              journal: s.journal || "Scholarly Open",
              reviewerName: s.recipientName,
              reviewerEmail: s.recipientEmail,
              invitedDate: s.timestamp ? s.timestamp.split("T")[0] : "2026-10-01",
              status: sStatus,
              deadline: s.deadline || "2026-10-15",
              declineReason: s.declineReason,
              declineReferral: s.declineReferral
            })
          }
        }
      }
    } catch (e) {
      console.warn("Could not sync sent invitations in reviewers route:", e)
    }

    if (paperId) {
      const pid = paperId.toLowerCase().trim()
      results = results.filter(r => {
        const rPid = r.paperId.toLowerCase().trim()
        return rPid === pid || 
          (pid.includes("rw01") && rPid.includes("rw01")) ||
          (pid.includes("rw820") && (rPid.includes("rw820") || rPid.includes("rw01")))
      })
    }
    if (email) {
      results = results.filter(r => r.reviewerEmail.toLowerCase() === email.toLowerCase())
    }

    const registeredReviewers = await getRegisteredReviewers()

    return NextResponse.json({ ok: true, history: results, registeredReviewers })
  } catch (error: any) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { paperId, paperTitle, journal, reviewerName, reviewerEmail } = body

    if (!paperId || !reviewerName || !reviewerEmail) {
      return NextResponse.json({ ok: false, error: "Missing required invitation fields." }, { status: 400 })
    }

    // Check if entry already exists
    const existingIndex = globalReviewerHistory.findIndex(
      r => r.paperId.toLowerCase() === paperId.toLowerCase() && r.reviewerEmail.toLowerCase() === reviewerEmail.toLowerCase()
    )

    const deadlineDate = new Date()
    deadlineDate.setDate(deadlineDate.getDate() + 14)
    const deadlineStr = deadlineDate.toISOString().split("T")[0]
    const todayStr = new Date().toISOString().split("T")[0]

    const newRecord: ReviewerHistoryItem = {
      id: `REV-HIST-${Date.now()}`,
      paperId,
      paperTitle: paperTitle || "Manuscript",
      journal: journal || "Scholarly Open",
      reviewerName,
      reviewerEmail,
      invitedDate: todayStr,
      status: "Invited",
      deadline: deadlineStr
    }

    if (existingIndex >= 0) {
      globalReviewerHistory[existingIndex] = {
        ...globalReviewerHistory[existingIndex],
        ...newRecord,
        status: "Invited",
        invitedDate: todayStr
      }
    } else {
      globalReviewerHistory.unshift(newRecord)
    }

    // Persist to Supabase Cloud Storage sent-invitations.json
    try {
      const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndyY2NnbHl5cGd4dHVpa3J1cGtoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4ODg2NjUzNSwiZXhwIjoyMTA0NDQyNTM1fQ.H6xldZUHFnoTUajtmGdoI_E59cDh3xEADVzPiUj0L2Y"
      const sentItem = {
        id: newRecord.id,
        recipientName: reviewerName,
        recipientEmail: reviewerEmail,
        paperId: paperId,
        paperTitle: paperTitle || "Manuscript",
        journal: journal || "Scholarly Open",
        subject: `Review Invitation: ${paperId} - ${paperTitle || "Manuscript"}`,
        campaignType: "reviewer_invitation",
        timestamp: new Date().toISOString(),
        status: "Delivered"
      }
      
      const d = await readEditorialData<{ sentInvitations: any[] }>("sent-invitations.json", { sentInvitations: [] })
      let currentSent: any[] = Array.isArray(d?.sentInvitations) ? [...d.sentInvitations] : []
      if (!currentSent.some(s => s.recipientEmail?.toLowerCase() === reviewerEmail.toLowerCase() && s.paperId === paperId)) {
        currentSent.unshift(sentItem)
        await writeEditorialData("sent-invitations.json", { sentInvitations: currentSent })
      }
    } catch (e) {
      console.warn("Could not persist to Supabase in reviewers POST:", e)
    }

    return NextResponse.json({ ok: true, record: newRecord })
  } catch (error: any) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json()
    const { paperId, reviewerEmail, action, declineReason, declineReferral, deadline, reason } = body

    if (!paperId || !reviewerEmail || !action) {
      return NextResponse.json({ ok: false, error: "Missing paperId, reviewerEmail, or action." }, { status: 400 })
    }

    const todayStr = new Date().toISOString().split("T")[0]
    const itemIndex = globalReviewerHistory.findIndex(
      r => r.paperId.toLowerCase() === paperId.toLowerCase() && r.reviewerEmail.toLowerCase() === reviewerEmail.toLowerCase()
    )

    if (action === "award_incentive") {
      const { pointsAwarded, qualityRating, timeliness, incentiveType, voucherCode, editorCommendation, awardedBy } = body
      if (itemIndex >= 0) {
        const existing = globalReviewerHistory[itemIndex]
        globalReviewerHistory[itemIndex] = {
          ...existing,
          status: "Completed",
          pointsAwarded: pointsAwarded ?? existing.pointsAwarded ?? 15,
          qualityRating: qualityRating ?? existing.qualityRating ?? 5,
          timeliness: timeliness ?? existing.timeliness ?? "on_time",
          incentiveType: incentiveType ?? existing.incentiveType ?? "apc_waiver_25",
          voucherCode: voucherCode ?? existing.voucherCode,
          editorCommendation: editorCommendation ?? existing.editorCommendation,
          awardedAt: todayStr,
          awardedBy: awardedBy || "Handling Editor"
        }
        return NextResponse.json({ ok: true, record: globalReviewerHistory[itemIndex] })
      } else {
        const created: ReviewerHistoryItem = {
          id: `REV-HIST-${Date.now()}`,
          paperId,
          paperTitle: body.paperTitle || "Manuscript",
          journal: body.journal || "Scholarly Open",
          reviewerName: body.reviewerName || reviewerEmail.split("@")[0],
          reviewerEmail,
          invitedDate: todayStr,
          status: "Completed",
          respondedAt: todayStr,
          pointsAwarded: pointsAwarded || 15,
          qualityRating: qualityRating || 5,
          timeliness: timeliness || "on_time",
          incentiveType: incentiveType || "apc_waiver_25",
          voucherCode: voucherCode || `REV-WAV25-${Date.now().toString().slice(-6)}`,
          editorCommendation,
          awardedAt: todayStr,
          awardedBy: awardedBy || "Handling Editor"
        }
        globalReviewerHistory.unshift(created)
        return NextResponse.json({ ok: true, record: created })
      }
    }

    const newStatus = action === "accept" ? "Accepted" : action === "decline" ? "Declined" : "Invited"
    let finalRecord: ReviewerHistoryItem

    if (itemIndex >= 0) {
      const existing = globalReviewerHistory[itemIndex]
      const updatedStatus = action === "update_deadline" ? existing.status : newStatus
      globalReviewerHistory[itemIndex] = {
        ...existing,
        status: updatedStatus,
        declineReason: action === "decline" ? (declineReason || "Unavailable") : existing.declineReason,
        declineReferral: action === "decline" ? (declineReferral || undefined) : existing.declineReferral,
        respondedAt: action === "update_deadline" ? (existing.respondedAt || todayStr) : todayStr,
        deadline: deadline || existing.deadline
      }
      finalRecord = globalReviewerHistory[itemIndex]
    } else {
      // Create new record with this response
      const deadlineDate = new Date()
      deadlineDate.setDate(deadlineDate.getDate() + 14)

      const created: ReviewerHistoryItem = {
        id: `REV-HIST-${Date.now()}`,
        paperId,
        paperTitle: body.paperTitle || "Manuscript",
        journal: body.journal || "Scholarly Open",
        reviewerName: body.reviewerName || reviewerEmail.split("@")[0],
        reviewerEmail,
        invitedDate: todayStr,
        status: action === "update_deadline" ? "Accepted" : newStatus,
        declineReason: action === "decline" ? (declineReason || "Unavailable") : undefined,
        declineReferral: action === "decline" ? (declineReferral || undefined) : undefined,
        respondedAt: todayStr,
        deadline: deadline || deadlineDate.toISOString().split("T")[0]
      }
      globalReviewerHistory.unshift(created)
      finalRecord = created
    }

    // Persist status update to sent-invitations.json
    try {
      const d = await readEditorialData<{ sentInvitations: any[] }>("sent-invitations.json", { sentInvitations: [] })
      if (Array.isArray(d?.sentInvitations)) {
        let hasChange = false
        const updatedList = d.sentInvitations.map((s: any) => {
          const matches = s.recipientEmail?.toLowerCase() === reviewerEmail.toLowerCase() && 
            (s.paperId?.toLowerCase() === paperId.toLowerCase() || s.subject?.toLowerCase().includes(paperId.toLowerCase()))
          if (matches) {
            hasChange = true
            return {
              ...s,
              status: finalRecord.status,
              deadline: finalRecord.deadline || s.deadline,
              declineReason: finalRecord.declineReason || s.declineReason,
              declineReferral: finalRecord.declineReferral || s.declineReferral,
              respondedAt: finalRecord.respondedAt || todayStr
            }
          }
          return s
        })
        if (hasChange) {
          await writeEditorialData("sent-invitations.json", { sentInvitations: updatedList })
        }
      }
    } catch (e) {
      console.warn("Could not sync reviewer response to Supabase sent-invitations:", e)
    }

    // Dispatch instant email alert to the Journal Office (e.g. editor.med@scholarlyopen.org) & Journal Manager Desk
    if (action === "accept" || action === "decline") {
      try {
        const smtpHost = process.env.SMTP_HOST
        const smtpPort = Number(process.env.SMTP_PORT) || 587
        const smtpUser = process.env.SMTP_USER
        const smtpPass = process.env.SMTP_PASS
        const smtpFrom = process.env.SMTP_FROM || smtpUser

        if (smtpHost && smtpUser && smtpPass) {
          const transporter = nodemailer.createTransport({
            host: smtpHost,
            port: smtpPort,
            secure: smtpPort === 465,
            auth: { user: smtpUser, pass: smtpPass }
          })

          const journalName = finalRecord.journal || "Scholarly Open: Medicine"
          const journalEmail = getJournalReplyTo(journalName)
          const isAccepted = action === "accept"
          const subject = `[${journalName}] Peer Review ${isAccepted ? "ACCEPTED" : "DECLINED"}: ${finalRecord.reviewerName} (${finalRecord.paperId})`

          const html = `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;">
              <div style="border-bottom: 3px solid ${isAccepted ? "#0b99ff" : "#ef4444"}; padding-bottom: 14px; margin-bottom: 18px;">
                <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: ${isAccepted ? "#0b99ff" : "#ef4444"};">
                  ${journalName} &bull; Peer Review Alert
                </div>
                <h2 style="color: #0f172a; margin: 6px 0 4px 0; font-size: 19px;">
                  Review Invitation ${isAccepted ? "Accepted ✓" : "Declined ✕"}
                </h2>
                <span style="display: inline-block; background-color: ${isAccepted ? "#ecfdf5" : "#fef2f2"}; color: ${isAccepted ? "#047857" : "#b91c1c"}; font-size: 11px; font-weight: bold; padding: 3px 9px; border-radius: 9999px; border: 1px solid ${isAccepted ? "#a7f3d0" : "#fecaca"};">
                  ${isAccepted ? "Referee Confirmed & In Progress" : "Referee Declined"}
                </span>
              </div>

              <div style="font-size: 13px; color: #334155; line-height: 1.6; margin-bottom: 18px;">
                <p style="margin: 6px 0;"><strong>Manuscript ID:</strong> <span style="font-family: monospace; font-weight: bold; color: #0b99ff;">${finalRecord.paperId}</span></p>
                <p style="margin: 6px 0;"><strong>Manuscript Title:</strong> ${finalRecord.paperTitle || "Submitted Manuscript"}</p>
                <p style="margin: 6px 0;"><strong>Reviewer:</strong> ${finalRecord.reviewerName} (&lt;${finalRecord.reviewerEmail}&gt;)</p>
                <p style="margin: 6px 0;"><strong>Response Action:</strong> ${isAccepted ? '<span style="color: #059669; font-weight: bold;">ACCEPTED</span>' : '<span style="color: #dc2626; font-weight: bold;">DECLINED</span>'}</p>
                ${isAccepted && finalRecord.deadline ? `<p style="margin: 6px 0;"><strong>Target Report Deadline:</strong> <span style="font-weight: bold; color: #0f172a;">${finalRecord.deadline}</span> (14 calendar days)</p>` : ""}
                ${!isAccepted ? `
                  <div style="background: #f8fafc; border-left: 3px solid #ef4444; padding: 10px 14px; margin: 12px 0; border-radius: 0 6px 6px 0;">
                    <p style="margin: 0; font-size: 12px; color: #475569;"><strong>Reason for Declining:</strong> ${finalRecord.declineReason || "Schedule conflict / Unavailable"}</p>
                    ${finalRecord.declineReferral ? `<p style="margin: 4px 0 0 0; font-size: 12px; color: #475569;"><strong>Recommended Alternate:</strong> ${finalRecord.declineReferral}</p>` : ""}
                  </div>
                ` : ""}
                <p style="color: #64748b; font-size: 11px; margin-top: 14px;"><strong>Timestamp:</strong> ${new Date().toUTCString()}</p>
              </div>

              <div style="text-align: center; margin-top: 20px; padding-top: 16px; border-top: 1px solid #f1f5f9;">
                <a href="${process.env.NEXT_PUBLIC_APP_URL || "https://www.scholarlyopen.org"}/editorial360" style="display: inline-block; background: #0b99ff; color: #ffffff; text-decoration: none; font-weight: bold; font-size: 12px; padding: 10px 22px; border-radius: 8px;">
                  Open Review Tracker in editorial360
                </a>
              </div>
            </div>
          `

          await transporter.sendMail({
            from: `"editorial360 Notifications" <${smtpFrom}>`,
            to: journalEmail,
            cc: "scholarlyopen@gmail.com, info@scholarlyopen.org",
            replyTo: finalRecord.reviewerEmail,
            subject,
            html
          })
        }
      } catch (mailErr) {
        console.warn("Could not dispatch reviewer response notification email:", mailErr)
      }
    }

    return NextResponse.json({ ok: true, record: finalRecord })
  } catch (error: any) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
  }
}

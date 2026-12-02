export const runtime = "nodejs"

import { NextResponse } from "next/server"

// Supabase Storage upload endpoint for manuscript files, revision documents, etc.
// Files are uploaded to the 'manuscripts' Supabase Storage bucket via REST API.
// A permanent public URL is returned, stored in the manuscripts table & revisions registry,
// making the file visible to all users regardless of browser/device.

import fs from "fs"
import path from "path"
import { isCloudRestricted, markCloudRestricted } from "@/lib/editorial-storage"
import { getActiveSupabaseUrl, getActiveSupabaseServiceKey } from "@/lib/supabase-config"

const SUPABASE_URL = getActiveSupabaseUrl()
const SUPABASE_SERVICE_KEY = getActiveSupabaseServiceKey()
const BUCKET = "manuscripts"

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const file = formData.get("file") as File | null
    const manuscriptId = (formData.get("manuscriptId") as string) || `upload-${Date.now()}`
    const fileType = (formData.get("fileType") as string) || "manuscript"

    if (!file) {
      return NextResponse.json({ ok: false, error: "No file provided" }, { status: 400 })
    }

    // Validate file type (MIME + extension fallback for scanned images & DOCX)
    const allowedTypes = [
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // .docx
      "application/msword",
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/webp",
    ]
    const ext = file.name.split(".").pop()?.toLowerCase() || ""
    const extToMime: Record<string, string> = {
      docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      doc: "application/msword",
      pdf: "application/pdf",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
      webp: "image/webp",
    }
    const resolvedMime = allowedTypes.includes(file.type) ? file.type : extToMime[ext]
    if (!resolvedMime) {
      return NextResponse.json(
        { ok: false, error: `Unsupported file type (${file.type || ext || "unknown"}). Please upload DOCX, DOC, PDF, JPG, PNG, or WEBP files.` },
        { status: 400 }
      )
    }

    // Max 50MB
    if (file.size > 50 * 1024 * 1024) {
      return NextResponse.json(
        { ok: false, error: "File too large. Maximum file size is 50 MB." },
        { status: 400 }
      )
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_")
    const storagePath = `${manuscriptId}/${fileType}_${Date.now()}_${safeName}`

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    let publicUrl = ""

    // 1. Try Supabase Storage if not restricted
    if (!isCloudRestricted()) {
      try {
        const uploadUrl = `${SUPABASE_URL}/storage/v1/object/${BUCKET}/${storagePath}`
        const uploadRes = await fetch(uploadUrl, {
          method: "POST",
          headers: {
            "Content-Type": resolvedMime,
            "apikey": SUPABASE_SERVICE_KEY,
            "Authorization": `Bearer ${SUPABASE_SERVICE_KEY}`,
            "x-upsert": "true",
          },
          body: buffer,
        })
        if (uploadRes.ok) {
          publicUrl = `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${storagePath}`
        } else if (uploadRes.status === 402 || uploadRes.status === 429) {
          markCloudRestricted()
        }
      } catch (e) {
        console.warn("Supabase upload error, using local fallback:", e)
      }
    }

    // 2. Fallback to local public/manuscripts directory
    if (!publicUrl) {
      try {
        const localDir = path.join(process.cwd(), "public", "manuscripts")
        if (!fs.existsSync(localDir)) {
          fs.mkdirSync(localDir, { recursive: true })
        }
        const localFileName = `${manuscriptId}_${safeName}`
        const localFilePath = path.join(localDir, localFileName)
        fs.writeFileSync(localFilePath, buffer)
        publicUrl = `/manuscripts/${localFileName}`
      } catch (localErr) {
        console.error("Local file save error:", localErr)
      }
    }

    if (!publicUrl) {
      return NextResponse.json({ ok: false, error: "Failed to persist uploaded file" }, { status: 500 })
    }

    return NextResponse.json({
      ok: true,
      fileUrl: publicUrl,
      fileName: file.name,
      fileSize: file.size < 1024 * 1024
        ? `${Math.max(1, Math.round(file.size / 1024))} KB`
        : `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
      storagePath,
    })
  } catch (error: any) {
    console.error("File upload error:", error)
    return NextResponse.json(
      { ok: false, error: error.message || "File upload failed" },
      { status: 500 }
    )
  }
}

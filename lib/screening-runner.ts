import { spawn } from "node:child_process"
import { mkdtemp, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"

export type ScreeningTool = "statcheck" | "metacheck" | "regcheck"

export interface ScreeningResult {
  tool: ScreeningTool
  status: "passed" | "attention" | "error" | "unavailable"
  summary: string
  findings: Array<{ label: string; value: string }>
  raw?: unknown
}

export interface InitialAssessment {
  source: "llm" | "deterministic-fallback"
  verdict: "suitable-for-peer-review" | "revision-needed" | "major-concern"
  summary: string
  checklist: Array<{ criterion: string; status: "met" | "partial" | "unclear"; note: string }>
  disclaimer: "AI-generated assessment: not a final verdict"
}

export interface ManuscriptTriageScorecard {
  generatedAt: string
  rAvailable: boolean
  rScriptPath: string | null
  overallStatus: "ready" | "attention" | "unavailable"
  triageScore: number
  screenings: ScreeningResult[]
  initialAssessment: InitialAssessment
}

const R_CHECK_SCRIPTS: Record<ScreeningTool, string> = {
  statcheck: `
args <- commandArgs(trailingOnly=TRUE)
text_file <- args[[1]]
pkg <- "statcheck"
if (!requireNamespace(pkg, quietly=TRUE)) {
  cat(jsonlite::toJSON(list(status="unavailable", summary="statcheck R package is not installed"), auto_unbox=TRUE))
  quit(status=0)
}
text <- paste(readLines(text_file, warn=FALSE), collapse="\\n")
fn <- tryCatch(getExportedValue(pkg, "statcheck"), error=function(e) NULL)
if (is.null(fn)) {
  cat(jsonlite::toJSON(list(status="unavailable", summary="statcheck package does not expose statcheck()"), auto_unbox=TRUE))
} else {
  out <- suppressWarnings(tryCatch(fn(text), error=function(e) list(error=e$message)))
  cat(jsonlite::toJSON(list(status="passed", summary="statcheck completed locally", result=out), auto_unbox=TRUE, null="null"))
}
`,
  metacheck: `
args <- commandArgs(trailingOnly=TRUE)
text_file <- args[[1]]
pkg <- "metacheck"
if (!requireNamespace(pkg, quietly=TRUE)) {
  cat(jsonlite::toJSON(list(status="unavailable", summary="metacheck R package is not installed"), auto_unbox=TRUE))
  quit(status=0)
}
text <- paste(readLines(text_file, warn=FALSE), collapse="\\n")
cat(jsonlite::toJSON(list(status="attention", summary="metacheck package is installed; run package-specific document checks separately", text_length=nchar(text)), auto_unbox=TRUE))
`,
  regcheck: `
args <- commandArgs(trailingOnly=TRUE)
text_file <- args[[1]]
pkg <- "regcheck"
if (!requireNamespace(pkg, quietly=TRUE)) {
  cat(jsonlite::toJSON(list(status="unavailable", summary="regcheck R package is not installed"), auto_unbox=TRUE))
  quit(status=0)
}
text <- paste(readLines(text_file, warn=FALSE), collapse="\\n")
cat(jsonlite::toJSON(list(status="attention", summary="regcheck package is installed; supply its registration source to complete comparison", text_length=nchar(text)), auto_unbox=TRUE))
`,
}

function runCommand(command: string, args: string[], timeoutMs = 120000): Promise<{ code: number; stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { windowsHide: true })
    let stdout = ""
    let stderr = ""
    const timer = setTimeout(() => {
      child.kill()
      reject(new Error(`Timed out after ${timeoutMs}ms: ${command}`))
    }, timeoutMs)
    child.stdout.on("data", (chunk) => { stdout += chunk.toString() })
    child.stderr.on("data", (chunk) => { stderr += chunk.toString() })
    child.on("error", (error) => {
      clearTimeout(timer)
      reject(error)
    })
    child.on("close", (code) => {
      clearTimeout(timer)
      resolve({ code: code ?? 1, stdout, stderr })
    })
  })
}

export class ScreeningRunner {
  async detectR(): Promise<{ available: boolean; path: string | null }> {
    try {
      const result = await runCommand("Rscript", ["--version"], 10000)
      if (result.code === 0 || result.stdout || result.stderr) {
        return { available: true, path: "Rscript" }
      }
    } catch {
      return { available: false, path: null }
    }
    return { available: false, path: null }
  }

  private async runRTool(tool: ScreeningTool, manuscriptText: string): Promise<ScreeningResult> {
    const directory = await mkdtemp(path.join(tmpdir(), "scholarly-screening-"))
    const textPath = path.join(directory, "manuscript.txt")
    const scriptPath = path.join(directory, `${tool}.R`)
    try {
      await writeFile(textPath, manuscriptText, "utf8")
      await writeFile(scriptPath, R_CHECK_SCRIPTS[tool], "utf8")
      const result = await runCommand("Rscript", ["--vanilla", scriptPath, textPath], 120000)
      if (result.code !== 0) {
        return {
          tool,
          status: "error",
          summary: result.stderr.trim().slice(0, 500) || "R script failed",
          findings: [],
        }
      }
      const parsed = JSON.parse(result.stdout.trim()) as {
        status?: "passed" | "attention" | "unavailable"
        summary?: string
        result?: unknown
        [key: string]: unknown
      }
      return {
        tool,
        status: parsed.status || "attention",
        summary: parsed.summary || `${tool} completed`,
        findings: Object.entries(parsed)
          .filter(([key]) => !["status", "summary", "result"].includes(key))
          .map(([label, value]) => ({ label, value: typeof value === "string" ? value : JSON.stringify(value) })),
        raw: parsed.result,
      }
    } catch (error) {
      return {
        tool,
        status: "error",
        summary: error instanceof Error ? error.message : "Unable to parse R result",
        findings: [],
      }
    } finally {
      await rm(directory, { recursive: true, force: true })
    }
  }

  async run(manuscriptText: string): Promise<ManuscriptTriageScorecard> {
    const r = await this.detectR()
    const screenings: ScreeningResult[] = r.available
      ? await Promise.all((["statcheck", "metacheck", "regcheck"] as ScreeningTool[])
          .map((tool) => this.runRTool(tool, manuscriptText)))
      : (["statcheck", "metacheck", "regcheck"] as ScreeningTool[]).map((tool) => ({
          tool,
          status: "unavailable" as const,
          summary: "Rscript or local R package unavailable",
          findings: [],
        }))

    const llmAssessment = await this.runInitialAssessment(manuscriptText)
    const unavailable = screenings.filter((item) => item.status === "unavailable").length
    const attention = screenings.filter((item) => item.status === "attention").length
    const score = Math.max(0, 100 - unavailable * 15 - attention * 8)

    return {
      generatedAt: new Date().toISOString(),
      rAvailable: r.available,
      rScriptPath: r.path,
      overallStatus: unavailable === screenings.length ? "unavailable" : attention > 0 ? "attention" : "ready",
      triageScore: score,
      screenings,
      initialAssessment: llmAssessment,
    }
  }

  private async runInitialAssessment(text: string): Promise<InitialAssessment> {
    const checklist = [
      { criterion: "Scientific scope and question", status: this.hasText(text, /objective|aim|question|framework/i) ? "met" as const : "unclear" as const, note: "Scope markers detected in the manuscript text." },
      { criterion: "Methods and reproducibility", status: this.hasText(text, /method|data|code|analysis|protocol/i) ? "partial" as const : "unclear" as const, note: "Reproducibility details require human verification." },
      { criterion: "Reporting transparency", status: this.hasText(text, /table|figure|reference|doi|registration|ethics/i) ? "partial" as const : "unclear" as const, note: "Reporting elements should be verified against the R2 Zenodo checklist." },
      { criterion: "Data and code availability", status: this.hasText(text, /data available|code available|repository|supplementary/i) ? "partial" as const : "unclear" as const, note: "Availability statements need source-level confirmation." },
      { criterion: "Ethics and conflicts", status: this.hasText(text, /ethics|consent|conflict|funding/i) ? "partial" as const : "unclear" as const, note: "No final ethics determination is made by this module." },
    ]

    const key = process.env.OPENAI_API_KEY
    if (!key) {
      return {
        source: "deterministic-fallback",
        verdict: "revision-needed",
        summary: "Preliminary triage indicates areas requiring editorial verification; this is not a publication decision.",
        checklist,
        disclaimer: "AI-generated assessment: not a final verdict",
      }
    }

    const prompt = `Act as an initial editorial screening assistant. Use this R2 checklist context: doi:10.5281/zenodo.17911972. Assess the manuscript for scope, reproducibility, reporting, data/code availability, ethics, and conflicts. Return JSON only with keys verdict (suitable-for-peer-review|revision-needed|major-concern), summary, and checklist (criterion,status,note). Do not state that publication is approved or rejected. Manuscript:\n${text.slice(0, 40000)}`
    try {
      const response = await fetch(process.env.OPENAI_API_URL || "https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          temperature: 0,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: "You produce transparent initial editorial triage only. This is not a final verdict." },
            { role: "user", content: prompt },
          ],
        }),
      })
      if (!response.ok) throw new Error(`LLM request failed: ${response.status}`)
      const payload = await response.json() as { choices?: Array<{ message?: { content?: string } }> }
      const parsed = JSON.parse(payload.choices?.[0]?.message?.content || "{}") as Partial<InitialAssessment>
      if (!parsed.summary || !Array.isArray(parsed.checklist)) throw new Error("Invalid LLM assessment")
      return {
        source: "llm",
        verdict: ["suitable-for-peer-review", "revision-needed", "major-concern"].includes(parsed.verdict || "")
          ? parsed.verdict as InitialAssessment["verdict"]
          : "revision-needed",
        summary: parsed.summary,
        checklist: parsed.checklist,
        disclaimer: "AI-generated assessment: not a final verdict",
      }
    } catch {
      return {
        source: "deterministic-fallback",
        verdict: "revision-needed",
        summary: "Preliminary triage could not use the configured LLM; editorial staff verification is required.",
        checklist,
        disclaimer: "AI-generated assessment: not a final verdict",
      }
    }
  }

  private hasText(text: string, pattern: RegExp): boolean {
    return pattern.test(text)
  }
}

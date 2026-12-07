export interface Article {
  id: string
  title: string
  authors: string[]
  abstract: string
  keywords: string[]
  doi: string
  publishedDate: string
  articleType: "research" | "review" | "methodology" | "editorial" | "perspective"
  journalSlug: string
  section?: string
  pdfUrl?: string
  isUnpublishedProof?: boolean
  lifecycleStatus?: "published" | "under_review" | "revision_requested" | "accepted"
  trackId?: string
  submissionDate?: string
  handlingEditor?: string
  handlingEditorSlug?: string
  reviewRound?: number
  reviewStatusText?: string
  peerReviewMode?: "two-stage" | "double-blind" | "single-blind" | "open"
  apcTier?: "fullWaiver" | "launchOrLmicDiscount" | "modestStandardApc"
  openScienceBadges?: {
    openData?: string
    openCode?: string
    preprintDoi?: string
    preregistration?: string
  }
}

export function isSampleArticle(article: { doi?: string; id?: string }): boolean {
  return false
}

// Live articles stream (supports both published Version of Record and open submissions Under Review)
export const articles: Article[] = [
  {
    id: "SOCHEM-26-RW101",
    title: "Recent advances in the application of MOF-based adsorbents for toxic dye removal from wastewater and their mechanism",
    authors: [
      "Francis Verpoort",
      "Maira Aslam",
      "Laiba",
      "Muhammad Zain Ashiq",
      "Ayesha Noreen",
      "Muhammad Imtiaz"
    ],
    abstract: "The increasing influx of pollutants from various sources continues to complicate wastewater treatment processes. Over the past few decades, water contamination has surged, presenting one of the most challenging environmental issues globally. Understanding the underlying chemistry is essential for identifying structural characteristics that can be adjusted to enhance material properties. This review systematically consolidates and critically examines recent breakthroughs (2018-2024) in the use of notable MOF families, such as ZIFs, MILs, and UiO-series, for the removal of cationic (e.g., Methylene Blue) and anionic (e.g., Congo Red) dyes. We focus on understanding the main adsorption mechanisms, including electrostatic interactions, π-π stacking, hydrogen bonding, and coordinative interactions, which frequently work together.\n\nOur study demonstrates that several of these MOFs have extraordinary adsorption capabilities, often exceeding 1000 mg/g, and reach equilibrium in minutes. Furthermore, we assess the important characteristics of MOF stability and regeneration potential, focusing on frameworks that maintain high efficiency across repeated adsorption-desorption cycles. It represents comparison tables for various adsorbents (MOFs) for cationic and anionic dye removal, their adsorption capacity, efficiency, reusability, optimum pH, and temperature. However, it offers insight into current trends in MOF adsorption of dyes and discusses thoroughly factors affecting the dye adsorption on MOFs and mechanisms for removing the dyes from MOFs.\n\nThis critical review lays out a clear path for future research aimed at practical implementation, concluding that although MOFs constitute a paradigm change in adsorption science, their translational potential is still limited by scalability and cost issues.",
    keywords: [
      "Metal-organic frameworks (MOFs)",
      "Dye adsorption",
      "Wastewater treatment",
      "Cationic dyes",
      "Anionic dyes",
      "Adsorption mechanism"
    ],
    doi: "Pending Editorial Decision (Track: SOCHEM-26-RW101)",
    publishedDate: "2026-11-27",
    submissionDate: "2026-11-27",
    articleType: "review",
    journalSlug: "chemistry",
    section: "Materials Chemistry & Environmental Remediation",
    pdfUrl: "/manuscripts/SOCHEM-26-RW101-manuscript.docx",
    lifecycleStatus: "under_review",
    trackId: "SOCHEM-26-RW101",
    handlingEditor: "Francesco Cacciola, Ph.D.",
    handlingEditorSlug: "francesco-cacciola",
    reviewRound: 1,
    reviewStatusText: "Under Peer Review · Round 1",
    peerReviewMode: "single-blind",
    apcTier: "fullWaiver",
    openScienceBadges: {
      preprintDoi: "SO-PREPRINT-2026-SOCHEM01",
      openData: "Available upon reasonable request"
    },
    isUnpublishedProof: false
  }
];

// Preserved for legacy reference
export const pendingEvaluationArticles: Article[] = articles.filter(a => a.lifecycleStatus === "under_review");

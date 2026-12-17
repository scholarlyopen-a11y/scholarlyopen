export interface Article {
  id: string
  title: string
  authors: string[]
  abstract: string
  keywords: string[]
  doi: string
  publishedDate: string
  revisedDate?: string
  articleType: "research" | "review" | "methodology" | "editorial" | "perspective"
  journalSlug: string
  affiliations?: string[]
  authorAffiliationNumbers?: number[][]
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
    id: "SOMED-26-RW01",
    title: "Can We Prevent Earlier, Recognize Sooner, Treat Faster in Acute Aortic Dissection? A Proposed Evidence-Based Medicine–Integrated Rapid Response Framework (EBM-IRRF)",
    authors: [
      "Sam Lee, Ph.D.",
      "Frankie Lee, Ph.D."
    ],
    abstract: "Background: Population-based studies of acute aortic dissection (AAD) reported mortality before hospital treatment of 23.3% in Sweden and 32.8% in rural Japan, while a UK national audit identified diagnostic, transfer-related, or receiving-center delays in 47.3% of patients undergoing surgery for acute type A aortic dissection (ATAAD).¹⁻³ ATAAD generally requires immediate, complex, high-risk cardiovascular surgery involving cardiopulmonary bypass, with treatment delays potentially eliminating the opportunity for life-saving intervention.⁴˒⁵\n\nObjective: To stimulate scientific discussion on opportunities to Prevent Earlier, Recognize Sooner, Treat Faster through an integrated approach to the AAD healthcare ecosystem.\n\nMethods: This Perspective draws upon targeted narrative evidence examination and professional expertise, informed by evidence-based medicine (EBM), Donabedian’s structure–process–outcome model, and the updated Consolidated Framework for Implementation Research (CFIR 2.0).⁶˒⁷\n\nFramework: EBM-IRRF is a patient-centered, systems-oriented conceptual framework linking three established clinical priorities with five proposed cross-cutting components: continuous EBM support, responsible artificial intelligence (AI) applications, organizational leadership and quality improvement, medical innovation adoption, and patient and family engagement. Together, these eight components address interconnected challenges across the AAD healthcare ecosystem.\n\nConclusion: EBM-IRRF provides a conceptual basis for integrating established clinical practices with operational accountability and continuous quality improvement. Future studies should determine whether this integration improves surveillance adherence, diagnostic accuracy, treatment timeliness, and clinical outcomes compared with existing care pathways.",
    keywords: [
      "Acute aortic dissection",
      "Evidence-based medicine",
      "Healthcare operations",
      "Implementation science",
      "Rapid response",
      "Regional aortic networks"
    ],
    doi: "Pending Editorial Decision (Track: SOMED-26-RW01)",
    publishedDate: "2026-12-07",
    revisedDate: "2026-12-07",
    submissionDate: "2026-08-14",
    articleType: "perspective",
    journalSlug: "medicine",
    affiliations: [
      "Applied Clinical EBM Institute (ACEI), Honolulu, Hawaii, USA",
      "College of Doctoral Studies, Grand Canyon University, Phoenix, Arizona, USA"
    ],
    authorAffiliationNumbers: [[1, 2], [2]],
    section: "Cardiovascular Medicine & Emergency Care",
    pdfUrl: "https://lfnwqbzcwticwdjowsmv.supabase.co/storage/v1/object/public/manuscripts/SOMED-26-RW01/revision_1796085935910_SOMED-26-RW01_Round_2_Revised_Manuscript_TRACKED.docx",
    lifecycleStatus: "under_review",
    trackId: "SOMED-26-RW01",
    handlingEditor: "S. K. Kanthlal, M.Pharm., Ph.D.",
    handlingEditorSlug: "s-k-kanthlal",
    reviewRound: 2,
    reviewStatusText: "Under Peer Review · Round 2",
    peerReviewMode: "single-blind",
    apcTier: "launchOrLmicDiscount",
    openScienceBadges: {
      preprintDoi: "SO-PREPRINT-2026-SOMED-26-RW01",
      openData: "Available upon reasonable request"
    },
    isUnpublishedProof: false
  },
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

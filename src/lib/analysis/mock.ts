import type { EvaluationResult, Locale, Suggestion } from "@/types/evaluation";

/**
 * Heuristic, offline resume analyzer used when OPENAI_API_KEY is not set.
 *
 * It produces a believable, deterministic-ish EvaluationResult derived from the
 * actual resume text so the full UX (dashboard, Before/After, sharing) works
 * with zero configuration. Real scoring uses analyzeWithOpenAI instead.
 */

const IT_KEYWORDS = [
  "JavaScript",
  "TypeScript",
  "React",
  "Next.js",
  "Node.js",
  "Python",
  "Java",
  "Go",
  "SQL",
  "PostgreSQL",
  "MongoDB",
  "Redis",
  "AWS",
  "Docker",
  "Kubernetes",
  "Terraform",
  "CI/CD",
  "REST",
  "GraphQL",
  "Microservices",
  "Git",
  "Agile",
  "Scrum",
  "Linux",
];

const ACTION_VERBS = [
  "led",
  "built",
  "designed",
  "implemented",
  "developed",
  "improved",
  "optimized",
  "reduced",
  "increased",
  "launched",
  "architected",
  "automated",
  "migrated",
  "scaled",
];

const COPY = {
  en: {
    summary: (score: number) =>
      `Your resume scores ${score}/100 for ATS readiness. The structure is a solid start, but tightening keywords and quantifying your impact will meaningfully improve how recruiters and ATS software rank you.`,
    categorySummary: {
      formatting:
        "Generally clean, but ensure consistent dates, clear sections, and a single-column layout for ATS parsing.",
      grammar: "Lead bullets with strong action verbs and keep verb tense consistent across roles.",
      atsKeywords: "Add more role-specific hard skills so ATS keyword matching ranks you higher.",
    },
    addMetric: (line: string) =>
      `${line.replace(/^[•\-*\s]+/, "")} — achieving a measurable result (e.g., reduced load time by 40%).`,
    quantifyExplain: "Quantified, action-led bullets signal impact and rank better in ATS.",
    summarySuggestion: {
      suggestion:
        "Add a 2-3 line professional summary at the top highlighting your role, years of experience, and core stack.",
      explanation:
        "A keyword-rich summary boosts ATS matching and orients the recruiter in seconds.",
    },
    keywordSuggestion: (keywords: string[]) => ({
      suggestion: `Weave in relevant skills you have experience with, such as: ${keywords.join(", ")}.`,
      explanation: "Including expected hard skills increases your ATS keyword match rate.",
    }),
  },
  es: {
    summary: (score: number) =>
      `Tu CV obtiene ${score}/100 en compatibilidad ATS. La estructura es un buen punto de partida, pero reforzar las palabras clave y cuantificar tu impacto mejorará notablemente cómo te clasifican los reclutadores y el software ATS.`,
    categorySummary: {
      formatting:
        "En general limpio, pero asegura fechas consistentes, secciones claras y un diseño de una sola columna para el ATS.",
      grammar:
        "Inicia cada viñeta con verbos de acción fuertes y mantén el tiempo verbal consistente.",
      atsKeywords:
        "Agrega más habilidades técnicas específicas del puesto para subir en la clasificación del ATS.",
    },
    addMetric: (line: string) =>
      `${line.replace(/^[•\-*\s]+/, "")} — logrando un resultado medible (p. ej., reduje el tiempo de carga un 40%).`,
    quantifyExplain:
      "Las viñetas cuantificadas y con verbos de acción muestran impacto y posicionan mejor en el ATS.",
    summarySuggestion: {
      suggestion:
        "Agrega un resumen profesional de 2-3 líneas al inicio con tu rol, años de experiencia y stack principal.",
      explanation:
        "Un resumen rico en palabras clave mejora la coincidencia ATS y orienta al reclutador en segundos.",
    },
    keywordSuggestion: (keywords: string[]) => ({
      suggestion: `Incorpora habilidades relevantes con las que tengas experiencia, como: ${keywords.join(", ")}.`,
      explanation:
        "Incluir las habilidades técnicas esperadas aumenta tu tasa de coincidencia de palabras clave en el ATS.",
    }),
  },
} as const;

const hasKeyword = (text: string, keyword: string): boolean =>
  text.toLowerCase().includes(keyword.toLowerCase());

const pickWeakBullets = (text: string): string[] =>
  text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter((line) => line.length > 30 && line.length < 220)
    .filter(
      (line) =>
        !ACTION_VERBS.some((verb) => line.toLowerCase().startsWith(verb)) || !/\d/.test(line),
    )
    .slice(0, 3);

export const mockAnalyzeResume = (resumeText: string, locale: Locale): EvaluationResult => {
  const copy = COPY[locale];

  const detectedKeywords = IT_KEYWORDS.filter((keyword) => hasKeyword(resumeText, keyword));
  const missingKeywords = IT_KEYWORDS.filter((keyword) => !hasKeyword(resumeText, keyword)).slice(
    0,
    8,
  );

  const hasNumbers = /\d+%|\$\s?\d+|\b\d{2,}\b/.test(resumeText);
  const hasActionVerbs = ACTION_VERBS.some((verb) =>
    new RegExp(`\\b${verb}`, "i").test(resumeText),
  );
  const wordCount = resumeText.split(/\s+/).filter(Boolean).length;
  const hasGoodLength = wordCount >= 250 && wordCount <= 900;

  const formattingScore = 60 + (hasGoodLength ? 20 : 0) + (hasActionVerbs ? 8 : 0);
  const grammarScore = 62 + (hasActionVerbs ? 18 : 0) + (hasNumbers ? 8 : 0);
  const keywordRatio = detectedKeywords.length / IT_KEYWORDS.length;
  const atsScore = Math.round(45 + keywordRatio * 50);

  const clamp = (value: number) => Math.max(0, Math.min(100, value));
  const formatting = clamp(formattingScore);
  const grammar = clamp(grammarScore);
  const ats = clamp(atsScore);
  const overallScore = clamp(Math.round(formatting * 0.3 + grammar * 0.3 + ats * 0.4));

  const suggestions: Suggestion[] = pickWeakBullets(resumeText).map((line, index) => ({
    id: `quantify-${index}`,
    category: "grammar",
    severity: index === 0 ? "critical" : "warning",
    original: line,
    suggestion: copy.addMetric(line),
    explanation: copy.quantifyExplain,
  }));

  suggestions.push({
    id: "professional-summary",
    category: "formatting",
    severity: "warning",
    original: "",
    suggestion: copy.summarySuggestion.suggestion,
    explanation: copy.summarySuggestion.explanation,
  });

  if (missingKeywords.length > 0) {
    const keywordCopy = copy.keywordSuggestion(missingKeywords.slice(0, 6));
    suggestions.push({
      id: "missing-keywords",
      category: "atsKeywords",
      severity: "critical",
      original: "",
      suggestion: keywordCopy.suggestion,
      explanation: keywordCopy.explanation,
    });
  }

  return {
    overallScore,
    summary: copy.summary(overallScore),
    categories: [
      {
        id: "formatting",
        score: formatting,
        summary: copy.categorySummary.formatting,
      },
      { id: "grammar", score: grammar, summary: copy.categorySummary.grammar },
      {
        id: "atsKeywords",
        score: ats,
        summary: copy.categorySummary.atsKeywords,
      },
    ],
    suggestions,
    detectedKeywords,
    missingKeywords,
    locale,
  };
};

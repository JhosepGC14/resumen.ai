import type { Locale } from "@/types/evaluation";

/**
 * Lightweight, fully-typed copy dictionary for the marketing + flow UI.
 * Kept as a plain object map (no i18n runtime) since the MVP only needs
 * static EN/ES strings. A `getDictionary(locale)` accessor keeps call sites
 * tidy and type-safe.
 */
export interface Dictionary {
  hero: {
    badge: string;
    titleLead: string;
    titleHighlight: string;
    subtitle: string;
  };
  upload: {
    headline: string;
    drop: string;
    browse: string;
    hint: string;
    button: string;
    changeFile: string;
    analyze: string;
    errors: {
      invalidType: string;
      tooLarge: string;
      empty: string;
    };
  };
  progress: {
    title: string;
    subtitle: string;
    completeTitle: string;
    completeSubtitle: string;
    startOver: string;
    errorTitle: string;
    errorSubtitle: string;
    retry: string;
  };
  dashboard: {
    scoreTitle: string;
    levels: { excellent: string; good: string; fair: string; poor: string };
    summaryTitle: string;
    breakdownTitle: string;
    keywordsTitle: string;
    detected: string;
    missing: string;
    noMissing: string;
    suggestionsTitle: string;
    suggestionsUnit: { one: string; other: string };
    filterAll: string;
    before: string;
    after: string;
    recommendedAddition: string;
    copy: string;
    copied: string;
    severity: { critical: string; warning: string; info: string };
    share: string;
    shareCopied: string;
    shareUnavailable: string;
    download: string;
    downloadStarted: string;
    newEvaluation: string;
    ctaTitle: string;
    ctaButton: string;
  };
  paywall: {
    title: string;
    subtitle: string;
    button: string;
    note: string;
    upgrade: string;
    signInToUpgrade: string;
  };
  auth: {
    signIn: string;
    signUp: string;
    signOut: string;
    account: string;
    email: string;
    password: string;
    signInTitle: string;
    signUpTitle: string;
    subtitle: string;
    toggleToSignUp: string;
    toggleToSignIn: string;
    checkEmail: string;
    historyTitle: string;
    noEvaluations: string;
    viewReport: string;
    backToApp: string;
    planLabel: string;
    planFree: string;
    planPro: string;
    upgradeCta: string;
    manageBilling: string;
    upgradedToast: string;
  };
  trust: string[];
  localeSwitchLabel: string;
}

const dictionaries: Record<Locale, Dictionary> = {
  en: {
    hero: {
      badge: "ATS + Harvard standards",
      titleLead: "Get past the bots and land the",
      titleHighlight: "interview",
      subtitle:
        "Upload your resume and get an instant ATS readiness score with specific, actionable fixes — built for IT professionals. No sign-up required.",
    },
    upload: {
      headline: "Drop your resume to get started",
      drop: "Drag & drop your PDF here",
      browse: "or click to browse",
      hint: "PDF only · up to 5 MB · processed privately in your browser",
      button: "Choose PDF",
      changeFile: "Change file",
      analyze: "Analyze my resume",
      errors: {
        invalidType: "Please upload a PDF file.",
        tooLarge: "That file is larger than 5 MB.",
        empty: "We couldn't read any text from that PDF. Is it a scanned image?",
      },
    },
    progress: {
      title: "Analyzing your resume",
      subtitle: "This usually takes a few seconds. Hang tight.",
      completeTitle: "Analysis complete",
      completeSubtitle: "Your report is ready.",
      startOver: "Evaluate another resume",
      errorTitle: "Something went wrong",
      errorSubtitle: "We couldn't finish the analysis. Please try again.",
      retry: "Try again",
    },
    dashboard: {
      scoreTitle: "ATS readiness",
      levels: {
        excellent: "Excellent",
        good: "Good",
        fair: "Needs work",
        poor: "At risk",
      },
      summaryTitle: "Summary",
      breakdownTitle: "Score breakdown",
      keywordsTitle: "ATS keywords",
      detected: "Detected",
      missing: "Recommended to add",
      noMissing: "Great keyword coverage — nothing critical missing.",
      suggestionsTitle: "Suggested fixes",
      suggestionsUnit: { one: "suggestion", other: "suggestions" },
      filterAll: "All",
      before: "Before",
      after: "After",
      recommendedAddition: "Recommended addition",
      copy: "Copy",
      copied: "Copied",
      severity: {
        critical: "Critical",
        warning: "Warning",
        info: "Tip",
      },
      share: "Share results",
      shareCopied: "Link copied to clipboard",
      shareUnavailable: "Configure Supabase to enable shareable links",
      download: "Download report",
      downloadStarted: "Report downloaded",
      newEvaluation: "Evaluate another resume",
      ctaTitle: "Want a report like this for your resume?",
      ctaButton: "Evaluate my resume",
    },
    paywall: {
      title: "You've used your free evaluation",
      subtitle: "Upgrade to evaluate unlimited resumes and unlock deeper insights.",
      button: "Upgrade (coming soon)",
      note: "Payments aren't live yet — check back shortly.",
      upgrade: "Upgrade to Pro",
      signInToUpgrade: "Sign in to upgrade",
    },
    auth: {
      signIn: "Sign in",
      signUp: "Create account",
      signOut: "Sign out",
      account: "My account",
      email: "Email",
      password: "Password",
      signInTitle: "Welcome back",
      signUpTitle: "Create your account",
      subtitle: "Save your evaluations and track your progress over time.",
      toggleToSignUp: "Don't have an account? Sign up",
      toggleToSignIn: "Already have an account? Sign in",
      checkEmail: "Check your email to confirm your account.",
      historyTitle: "Your evaluations",
      noEvaluations: "No evaluations yet. Upload a resume to get started.",
      viewReport: "View report",
      backToApp: "Back to app",
      planLabel: "Plan",
      planFree: "Free",
      planPro: "Pro",
      upgradeCta: "Upgrade to Pro",
      manageBilling: "Manage billing",
      upgradedToast: "You're on Pro — thanks for upgrading!",
    },
    trust: ["No login required", "Files stay in your browser", "Results in seconds"],
    localeSwitchLabel: "Language",
  },
  es: {
    hero: {
      badge: "Estándares ATS + Harvard",
      titleLead: "Supera los filtros y consigue la",
      titleHighlight: "entrevista",
      subtitle:
        "Sube tu CV y obtén al instante un puntaje de compatibilidad ATS con correcciones específicas y accionables — pensado para profesionales de TI. Sin registro.",
    },
    upload: {
      headline: "Suelta tu CV para comenzar",
      drop: "Arrastra y suelta tu PDF aquí",
      browse: "o haz clic para buscar",
      hint: "Solo PDF · hasta 5 MB · procesado de forma privada en tu navegador",
      button: "Elegir PDF",
      changeFile: "Cambiar archivo",
      analyze: "Analizar mi CV",
      errors: {
        invalidType: "Por favor sube un archivo PDF.",
        tooLarge: "Ese archivo supera los 5 MB.",
        empty: "No pudimos leer texto en ese PDF. ¿Es una imagen escaneada?",
      },
    },
    progress: {
      title: "Analizando tu CV",
      subtitle: "Esto suele tomar unos segundos. Espera un momento.",
      completeTitle: "Análisis completo",
      completeSubtitle: "Tu reporte está listo.",
      startOver: "Evaluar otro CV",
      errorTitle: "Algo salió mal",
      errorSubtitle: "No pudimos terminar el análisis. Inténtalo de nuevo.",
      retry: "Reintentar",
    },
    dashboard: {
      scoreTitle: "Compatibilidad ATS",
      levels: {
        excellent: "Excelente",
        good: "Bueno",
        fair: "Por mejorar",
        poor: "En riesgo",
      },
      summaryTitle: "Resumen",
      breakdownTitle: "Desglose del puntaje",
      keywordsTitle: "Palabras clave ATS",
      detected: "Detectadas",
      missing: "Recomendadas para agregar",
      noMissing: "Excelente cobertura de palabras clave — no falta nada crítico.",
      suggestionsTitle: "Correcciones sugeridas",
      suggestionsUnit: { one: "sugerencia", other: "sugerencias" },
      filterAll: "Todas",
      before: "Antes",
      after: "Después",
      recommendedAddition: "Adición recomendada",
      copy: "Copiar",
      copied: "Copiado",
      severity: {
        critical: "Crítico",
        warning: "Advertencia",
        info: "Consejo",
      },
      share: "Compartir resultados",
      shareCopied: "Enlace copiado al portapapeles",
      shareUnavailable: "Configura Supabase para habilitar enlaces para compartir",
      download: "Descargar reporte",
      downloadStarted: "Reporte descargado",
      newEvaluation: "Evaluar otro CV",
      ctaTitle: "¿Quieres un reporte así para tu CV?",
      ctaButton: "Evaluar mi CV",
    },
    paywall: {
      title: "Ya usaste tu evaluación gratuita",
      subtitle: "Mejora tu plan para evaluar CVs ilimitados y desbloquear más detalles.",
      button: "Mejorar plan (próximamente)",
      note: "Los pagos aún no están activos — vuelve pronto.",
      upgrade: "Mejorar a Pro",
      signInToUpgrade: "Inicia sesión para mejorar",
    },
    auth: {
      signIn: "Iniciar sesión",
      signUp: "Crear cuenta",
      signOut: "Cerrar sesión",
      account: "Mi cuenta",
      email: "Correo",
      password: "Contraseña",
      signInTitle: "Bienvenido de nuevo",
      signUpTitle: "Crea tu cuenta",
      subtitle: "Guarda tus evaluaciones y sigue tu progreso a lo largo del tiempo.",
      toggleToSignUp: "¿No tienes cuenta? Regístrate",
      toggleToSignIn: "¿Ya tienes cuenta? Inicia sesión",
      checkEmail: "Revisa tu correo para confirmar tu cuenta.",
      historyTitle: "Tus evaluaciones",
      noEvaluations: "Aún no tienes evaluaciones. Sube un CV para empezar.",
      viewReport: "Ver reporte",
      backToApp: "Volver a la app",
      planLabel: "Plan",
      planFree: "Gratis",
      planPro: "Pro",
      upgradeCta: "Mejorar a Pro",
      manageBilling: "Gestionar facturación",
      upgradedToast: "Ya tienes Pro — ¡gracias por mejorar!",
    },
    trust: [
      "Sin necesidad de cuenta",
      "Tus archivos no salen del navegador",
      "Resultados en segundos",
    ],
    localeSwitchLabel: "Idioma",
  },
};

export const getDictionary = (locale: Locale): Dictionary => dictionaries[locale];

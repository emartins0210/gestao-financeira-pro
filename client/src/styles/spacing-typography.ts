/**
 * Sistema de Espaçamento Global
 * Baseado em escala de 4px (Tailwind padrão)
 */
export const spacing = {
  // Espaçamento base
  xs: "4px",    // 0.25rem
  sm: "8px",    // 0.5rem
  md: "12px",   // 0.75rem
  lg: "16px",   // 1rem
  xl: "24px",   // 1.5rem
  "2xl": "32px", // 2rem
  "3xl": "48px", // 3rem
  "4xl": "64px", // 4rem

  // Padding recomendado para componentes
  cardPadding: "24px",
  containerPadding: "32px",
  sectionPadding: "48px",

  // Gap entre elementos
  gapXs: "4px",
  gapSm: "8px",
  gapMd: "16px",
  gapLg: "24px",
  gapXl: "32px",

  // Margin entre seções
  sectionMargin: "48px",
  elementMargin: "24px",
};

/**
 * Sistema de Tipografia
 * Baseado em escala harmônica
 */
export const typography = {
  // Fontes
  fontFamily: {
    sans: "'Inter', 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    mono: "'Fira Code', 'Courier New', monospace",
  },

  // Tamanhos de fonte
  fontSize: {
    xs: "12px",
    sm: "14px",
    base: "16px",
    lg: "18px",
    xl: "20px",
    "2xl": "24px",
    "3xl": "32px",
    "4xl": "40px",
    "5xl": "48px",
  },

  // Pesos de fonte
  fontWeight: {
    thin: 100,
    extralight: 200,
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
    black: 900,
  },

  // Line height (altura da linha)
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
    loose: 2,
  },

  // Letter spacing (espaçamento entre letras)
  letterSpacing: {
    tighter: "-0.05em",
    tight: "-0.025em",
    normal: "0em",
    wide: "0.025em",
    wider: "0.05em",
    widest: "0.1em",
  },

  // Estilos predefinidos
  styles: {
    h1: {
      fontSize: "40px",
      fontWeight: 700,
      lineHeight: 1.2,
      letterSpacing: "-0.025em",
      marginBottom: "24px",
    },
    h2: {
      fontSize: "32px",
      fontWeight: 700,
      lineHeight: 1.2,
      letterSpacing: "-0.025em",
      marginBottom: "20px",
    },
    h3: {
      fontSize: "24px",
      fontWeight: 600,
      lineHeight: 1.3,
      marginBottom: "16px",
    },
    h4: {
      fontSize: "20px",
      fontWeight: 600,
      lineHeight: 1.4,
      marginBottom: "12px",
    },
    h5: {
      fontSize: "18px",
      fontWeight: 600,
      lineHeight: 1.4,
      marginBottom: "12px",
    },
    h6: {
      fontSize: "16px",
      fontWeight: 600,
      lineHeight: 1.5,
      marginBottom: "8px",
    },
    body: {
      fontSize: "16px",
      fontWeight: 400,
      lineHeight: 1.5,
    },
    bodySmall: {
      fontSize: "14px",
      fontWeight: 400,
      lineHeight: 1.5,
    },
    caption: {
      fontSize: "12px",
      fontWeight: 400,
      lineHeight: 1.4,
      color: "#6b7280",
    },
    button: {
      fontSize: "14px",
      fontWeight: 600,
      lineHeight: 1.5,
      textTransform: "none",
    },
  },
};

/**
 * Breakpoints para responsividade
 */
export const breakpoints = {
  xs: "320px",
  sm: "640px",
  md: "768px",
  lg: "1024px",
  xl: "1280px",
  "2xl": "1536px",
};

/**
 * Transições suaves
 */
export const transitions = {
  fast: "150ms ease-in-out",
  normal: "200ms ease-in-out",
  slow: "300ms ease-in-out",
  slower: "500ms ease-in-out",

  // Funções de easing
  easing: {
    easeIn: "cubic-bezier(0.4, 0, 1, 1)",
    easeOut: "cubic-bezier(0, 0, 0.2, 1)",
    easeInOut: "cubic-bezier(0.4, 0, 0.2, 1)",
  },
};

/**
 * Raio de borda (border-radius)
 */
export const borderRadius = {
  none: "0",
  xs: "2px",
  sm: "4px",
  md: "8px",
  lg: "12px",
  xl: "16px",
  "2xl": "24px",
  full: "9999px",
};

/**
 * Recomendações de uso
 *
 * ESPAÇAMENTO:
 * - Cards: padding 24px
 * - Containers: padding 32px
 * - Seções: padding 48px
 * - Gap entre elementos: 16px
 * - Margin entre seções: 48px
 *
 * TIPOGRAFIA:
 * - H1: 40px, bold (títulos de página)
 * - H2: 32px, bold (títulos de seção)
 * - H3: 24px, semibold (subtítulos)
 * - Body: 16px, normal (texto padrão)
 * - Small: 14px, normal (texto secundário)
 * - Caption: 12px, normal (texto muito pequeno)
 *
 * TRANSIÇÕES:
 * - Hover: 150ms
 * - Mudanças de cor: 200ms
 * - Animações: 300ms-500ms
 *
 * BORDER RADIUS:
 * - Buttons: 8px
 * - Cards: 12px
 * - Inputs: 8px
 * - Modals: 16px
 */

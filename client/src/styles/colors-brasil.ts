/**
 * Paleta de Cores da Bandeira Brasileira
 * Verde como cor prioritária, seguido de azul, amarelo e branco
 * Criada para criar uma plataforma amigável, intuitiva e visualmente atraente
 */

export const colorsBrasil = {
  // Verde da Bandeira (Cor Primária - Prioritária)
  verde: {
    50: "#f0fdf4",    // Muito claro
    100: "#dcfce7",   // Claro
    200: "#bbf7d0",   // Claro-médio
    300: "#86efac",   // Médio-claro
    400: "#4ade80",   // Médio
    500: "#22c55e",   // Verde principal (Bandeira)
    600: "#16a34a",   // Escuro-médio
    700: "#15803d",   // Escuro
    800: "#166534",   // Muito escuro
    900: "#14532d",   // Extremamente escuro
  },

  // Azul da Bandeira (Cor Secundária)
  azul: {
    50: "#f0f9ff",    // Muito claro
    100: "#e0f2fe",   // Claro
    200: "#bae6fd",   // Claro-médio
    300: "#7dd3fc",   // Médio-claro
    400: "#38bdf8",   // Médio
    500: "#0ea5e9",   // Azul principal (Bandeira)
    600: "#0284c7",   // Escuro-médio
    700: "#0369a1",   // Escuro
    800: "#075985",   // Muito escuro
    900: "#0c2d6b",   // Extremamente escuro
  },

  // Amarelo da Bandeira (Cor de Destaque/Alerta)
  amarelo: {
    50: "#fffbeb",    // Muito claro
    100: "#fef3c7",   // Claro
    200: "#fde68a",   // Claro-médio
    300: "#fcd34d",   // Médio-claro
    400: "#fbbf24",   // Médio
    500: "#f59e0b",   // Amarelo principal (Bandeira)
    600: "#d97706",   // Escuro-médio
    700: "#b45309",   // Escuro
    800: "#92400e",   // Muito escuro
    900: "#78350f",   // Extremamente escuro
  },

  // Branco (Fundo Principal)
  branco: {
    50: "#ffffff",    // Branco puro
    100: "#f9fafb",   // Quase branco (fundo)
    200: "#f3f4f6",   // Cinza muito claro
    300: "#e5e7eb",   // Cinza claro
    400: "#d1d5db",   // Cinza médio-claro
    500: "#9ca3af",   // Cinza médio
    600: "#6b7280",   // Cinza escuro
    700: "#4b5563",   // Cinza muito escuro
    800: "#1f2937",   // Cinza extremamente escuro
    900: "#111827",   // Quase preto
  },

  // Cores Funcionais (Receita, Despesa, Transferência)
  funcional: {
    receita: "#22c55e",      // Verde (receita)
    despesa: "#ef4444",      // Vermelho (despesa)
    transferencia: "#0ea5e9", // Azul (transferência)
    alerta: "#f59e0b",       // Amarelo/Laranja (alerta)
    sucesso: "#22c55e",      // Verde (sucesso)
    erro: "#ef4444",         // Vermelho (erro)
    info: "#0ea5e9",         // Azul (informação)
    aviso: "#f59e0b",        // Amarelo (aviso)
  },

  // Gradientes Brasileiros
  gradientes: {
    // Gradiente verde para azul (cores principais)
    principal: "linear-gradient(135deg, #22c55e 0%, #0ea5e9 100%)",
    
    // Gradiente verde para amarelo (energia)
    energia: "linear-gradient(135deg, #22c55e 0%, #f59e0b 100%)",
    
    // Gradiente azul para amarelo (céu)
    ceu: "linear-gradient(135deg, #0ea5e9 0%, #f59e0b 100%)",
    
    // Gradiente suave para fundos
    fundo: "linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)",
    
    // Gradiente para cards
    card: "linear-gradient(135deg, #ffffff 0%, #f9fafb 100%)",
  },

  // Sombras Brasileiras (suaves e elegantes)
  sombras: {
    xs: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    sm: "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)",
    md: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
    lg: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
    xl: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
    
    // Sombras com verde
    verdeXs: "0 1px 2px 0 rgba(34, 197, 94, 0.1)",
    verdeSm: "0 1px 3px 0 rgba(34, 197, 94, 0.15)",
    verdeMd: "0 4px 6px -1px rgba(34, 197, 94, 0.2)",
    
    // Sombras com azul
    azulXs: "0 1px 2px 0 rgba(14, 165, 233, 0.1)",
    azulSm: "0 1px 3px 0 rgba(14, 165, 233, 0.15)",
    azulMd: "0 4px 6px -1px rgba(14, 165, 233, 0.2)",
  },

  // Opacidades
  opacidade: {
    0: "0",
    5: "0.05",
    10: "0.1",
    20: "0.2",
    25: "0.25",
    30: "0.3",
    40: "0.4",
    50: "0.5",
    60: "0.6",
    70: "0.7",
    75: "0.75",
    80: "0.8",
    90: "0.9",
    95: "0.95",
    100: "1",
  },
};

/**
 * Variáveis CSS para uso em toda a aplicação
 */
export const cssVariables = {
  "--color-primary": colorsBrasil.verde[500],
  "--color-primary-dark": colorsBrasil.verde[700],
  "--color-primary-light": colorsBrasil.verde[100],
  
  "--color-secondary": colorsBrasil.azul[500],
  "--color-secondary-dark": colorsBrasil.azul[700],
  "--color-secondary-light": colorsBrasil.azul[100],
  
  "--color-accent": colorsBrasil.amarelo[500],
  "--color-accent-dark": colorsBrasil.amarelo[700],
  "--color-accent-light": colorsBrasil.amarelo[100],
  
  "--color-background": colorsBrasil.branco[50],
  "--color-background-secondary": colorsBrasil.branco[100],
  "--color-surface": colorsBrasil.branco[500],
  
  "--color-text-primary": colorsBrasil.branco[900],
  "--color-text-secondary": colorsBrasil.branco[600],
  "--color-text-tertiary": colorsBrasil.branco[500],
  
  "--color-success": colorsBrasil.funcional.sucesso,
  "--color-error": colorsBrasil.funcional.erro,
  "--color-warning": colorsBrasil.funcional.alerta,
  "--color-info": colorsBrasil.funcional.info,
  
  "--shadow-sm": colorsBrasil.sombras.sm,
  "--shadow-md": colorsBrasil.sombras.md,
  "--shadow-lg": colorsBrasil.sombras.lg,
};

/**
 * Temas predefinidos
 */
export const temas = {
  claro: {
    fundo: colorsBrasil.branco[50],
    card: colorsBrasil.branco[500],
    texto: colorsBrasil.branco[900],
    textSecundario: colorsBrasil.branco[600],
    borda: colorsBrasil.branco[200],
  },
  escuro: {
    fundo: colorsBrasil.branco[900],
    card: colorsBrasil.branco[800],
    texto: colorsBrasil.branco[50],
    textSecundario: colorsBrasil.branco[300],
    borda: colorsBrasil.branco[700],
  },
};

/**
 * Recomendações de uso de cores
 * 
 * VERDE (Prioritário - 60%):
 * - Botões primários
 * - Links principais
 * - Ícones de sucesso
 * - Receitas
 * - Elementos de destaque
 * 
 * AZUL (Secundário - 25%):
 * - Botões secundários
 * - Links secundários
 * - Informações
 * - Elementos de navegação
 * - Transferências
 * 
 * AMARELO (Destaque - 10%):
 * - Alertas
 * - Avisos
 * - Elementos de atenção
 * - Destaques especiais
 * 
 * BRANCO (Fundo - 5%):
 * - Fundos
 * - Espaços em branco
 * - Separadores
 */

import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { invokeLLM } from "./_core/llm";

/**
 * Suporte a múltiplos idiomas para Dicas do Dia
 * Usa OpenAI para tradução automática
 */

const SUPPORTED_LANGUAGES = ["pt-BR", "en-US", "es-ES", "fr-FR"] as const;
type Language = (typeof SUPPORTED_LANGUAGES)[number];

interface TranslatedTip {
  language: Language;
  title: string;
  message: string;
  verse: string;
  reference: string;
}

interface TranslatedTips {
  [key: string]: TranslatedTip[];
}

// Cache de traduções em memória (em produção, seria no banco de dados)
const translationCache: Map<string, TranslatedTips> = new Map();

/**
 * Traduzir um texto para um idioma específico usando OpenAI
 */
async function translateWithOpenAI(text: string, targetLanguage: Language): Promise<string> {
  const languageNames: Record<Language, string> = {
    "pt-BR": "Portuguese (Brazilian)",
    "en-US": "English (American)",
    "es-ES": "Spanish (Spain)",
    "fr-FR": "French (France)",
  };

  const prompt = `Translate the following text to ${languageNames[targetLanguage]}. 
Keep the same tone and style. 
Return ONLY the translated text, no explanations.

Text to translate:
${text}`;

  try {
    const response = await invokeLLM({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    return response.content[0].type === "text" ? response.content[0].text : text;
  } catch (error) {
    console.error(`Erro ao traduzir para ${targetLanguage}:`, error);
    return text; // Retorna texto original em caso de erro
  }
}

/**
 * Traduzir uma dica completa para todos os idiomas
 */
async function translateTipToAllLanguages(
  title: string,
  message: string,
  verse: string,
  reference: string
): Promise<TranslatedTip[]> {
  const translations: TranslatedTip[] = [];

  // Português (original)
  translations.push({
    language: "pt-BR",
    title,
    message,
    verse,
    reference,
  });

  // Traduzir para outros idiomas
  const otherLanguages: Language[] = ["en-US", "es-ES", "fr-FR"];

  for (const lang of otherLanguages) {
    try {
      const [translatedTitle, translatedMessage, translatedVerse] = await Promise.all([
        translateWithOpenAI(title, lang),
        translateWithOpenAI(message, lang),
        translateWithOpenAI(verse, lang),
      ]);

      translations.push({
        language: lang,
        title: translatedTitle,
        message: translatedMessage,
        verse: translatedVerse,
        reference, // Referência bíblica é a mesma em todos os idiomas
      });

      // Pequeno delay para evitar rate limiting
      await new Promise((resolve) => setTimeout(resolve, 500));
    } catch (error) {
      console.error(`Erro ao traduzir para ${lang}:`, error);
    }
  }

  return translations;
}

export const dailyTipsI18nRouter = router({
  /**
   * Traduzir uma dica para todos os idiomas suportados
   */
  translateTip: protectedProcedure
    .input(
      z.object({
        tipId: z.string(),
        title: z.string(),
        message: z.string(),
        verse: z.string(),
        reference: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const translations = await translateTipToAllLanguages(
          input.title,
          input.message,
          input.verse,
          input.reference
        );

        // Armazenar em cache
        translationCache.set(input.tipId, {
          [input.tipId]: translations,
        });

        return {
          success: true,
          tipId: input.tipId,
          translations,
        };
      } catch (error) {
        console.error("Erro ao traduzir dica:", error);
        throw new Error("Falha ao traduzir dica");
      }
    }),

  /**
   * Obter dica traduzida em um idioma específico
   */
  getTipInLanguage: publicProcedure
    .input(
      z.object({
        tipId: z.string(),
        language: z.enum(SUPPORTED_LANGUAGES),
      })
    )
    .query(async ({ input }) => {
      const cached = translationCache.get(input.tipId);

      if (cached && cached[input.tipId]) {
        const translation = cached[input.tipId].find((t) => t.language === input.language);
        if (translation) {
          return translation;
        }
      }

      // Se não encontrar em cache, retornar erro
      throw new Error(`Dica ${input.tipId} não encontrada para idioma ${input.language}`);
    }),

  /**
   * Obter todas as traduções de uma dica
   */
  getAllTranslations: publicProcedure
    .input(z.object({ tipId: z.string() }))
    .query(async ({ input }) => {
      const cached = translationCache.get(input.tipId);

      if (cached && cached[input.tipId]) {
        return cached[input.tipId];
      }

      throw new Error(`Dica ${input.tipId} não encontrada`);
    }),

  /**
   * Obter lista de idiomas suportados
   */
  getSupportedLanguages: publicProcedure.query(async () => {
    return {
      languages: SUPPORTED_LANGUAGES,
      names: {
        "pt-BR": "Português (Brasil)",
        "en-US": "English (US)",
        "es-ES": "Español (España)",
        "fr-FR": "Français (France)",
      },
    };
  }),

  /**
   * Traduzir um texto genérico para um idioma
   */
  translateText: protectedProcedure
    .input(
      z.object({
        text: z.string(),
        targetLanguage: z.enum(SUPPORTED_LANGUAGES),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const translated = await translateWithOpenAI(input.text, input.targetLanguage);
        return {
          success: true,
          original: input.text,
          translated,
          targetLanguage: input.targetLanguage,
        };
      } catch (error) {
        console.error("Erro ao traduzir texto:", error);
        throw new Error("Falha ao traduzir texto");
      }
    }),

  /**
   * Traduzir múltiplos textos em batch
   */
  translateBatch: protectedProcedure
    .input(
      z.object({
        texts: z.array(z.string()),
        targetLanguage: z.enum(SUPPORTED_LANGUAGES),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const translations = await Promise.all(
          input.texts.map((text) => translateWithOpenAI(text, input.targetLanguage))
        );

        return {
          success: true,
          targetLanguage: input.targetLanguage,
          count: translations.length,
          translations: input.texts.map((original, index) => ({
            original,
            translated: translations[index],
          })),
        };
      } catch (error) {
        console.error("Erro ao traduzir batch:", error);
        throw new Error("Falha ao traduzir batch");
      }
    }),
});

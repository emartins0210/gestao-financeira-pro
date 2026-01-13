import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";

export const tutorialsRouter = router({
  // Listar tutoriais por categoria
  getTutorials: protectedProcedure
    .input(
      z.object({
        category: z.enum(["pf", "pme", "general"]).optional(),
        userType: z.enum(["pf", "pme"]).optional(),
      })
    )
    .query(async ({ input }) => {
      // Tutoriais mockados - em produção viriam do banco
      const tutorials = [
        // Pessoa Física
        {
          id: 1,
          title: "Como Começar - Dashboard Financeiro",
          description: "Aprenda a navegar pelo dashboard e visualizar suas finanças",
          category: "pf",
          duration: "5 min",
          videoUrl: "https://example.com/videos/pf-dashboard.mp4",
          thumbnail: "https://example.com/thumbnails/pf-dashboard.jpg",
          watched: false,
          order: 1,
        },
        {
          id: 2,
          title: "Registrando Transações",
          description: "Passo a passo para adicionar receitas e despesas",
          category: "pf",
          duration: "8 min",
          videoUrl: "https://example.com/videos/pf-transactions.mp4",
          thumbnail: "https://example.com/thumbnails/pf-transactions.jpg",
          watched: false,
          order: 2,
        },
        {
          id: 3,
          title: "Criando Metas de Gasto",
          description: "Configure metas e receba alertas quando se aproximar do limite",
          category: "pf",
          duration: "6 min",
          videoUrl: "https://example.com/videos/pf-goals.mp4",
          thumbnail: "https://example.com/thumbnails/pf-goals.jpg",
          watched: false,
          order: 3,
        },
        {
          id: 4,
          title: "Calculadora de Juros Compostos",
          description: "Simule investimentos e veja quanto você pode ganhar",
          category: "pf",
          duration: "7 min",
          videoUrl: "https://example.com/videos/pf-calculator.mp4",
          thumbnail: "https://example.com/thumbnails/pf-calculator.jpg",
          watched: false,
          order: 4,
        },
        // PME
        {
          id: 5,
          title: "Dashboard PME - Visão Geral",
          description: "Conheça todos os recursos disponíveis para sua empresa",
          category: "pme",
          duration: "10 min",
          videoUrl: "https://example.com/videos/pme-dashboard.mp4",
          thumbnail: "https://example.com/thumbnails/pme-dashboard.jpg",
          watched: false,
          order: 1,
        },
        {
          id: 6,
          title: "Gerenciando Empresas e Clientes",
          description: "Cadastre e organize informações de suas empresas e clientes",
          category: "pme",
          duration: "9 min",
          videoUrl: "https://example.com/videos/pme-companies.mp4",
          thumbnail: "https://example.com/thumbnails/pme-companies.jpg",
          watched: false,
          order: 2,
        },
        {
          id: 7,
          title: "DRE Gerencial - Análise de Resultados",
          description: "Entenda a Demonstração de Resultado do Exercício",
          category: "pme",
          duration: "12 min",
          videoUrl: "https://example.com/videos/pme-dre.mp4",
          thumbnail: "https://example.com/thumbnails/pme-dre.jpg",
          watched: false,
          order: 3,
        },
        {
          id: 8,
          title: "Centro de Custos - Análise de Rentabilidade",
          description: "Aloque despesas e analise a rentabilidade por departamento",
          category: "pme",
          duration: "11 min",
          videoUrl: "https://example.com/videos/pme-costcenters.mp4",
          thumbnail: "https://example.com/thumbnails/pme-costcenters.jpg",
          watched: false,
          order: 4,
        },
        // Geral
        {
          id: 9,
          title: "Usando o WhatsApp para Registrar Transações",
          description: "Envie áudios para registrar suas transações automaticamente",
          category: "general",
          duration: "8 min",
          videoUrl: "https://example.com/videos/whatsapp-integration.mp4",
          thumbnail: "https://example.com/thumbnails/whatsapp.jpg",
          watched: false,
          order: 1,
        },
        {
          id: 10,
          title: "Dicas de Segurança",
          description: "Proteja sua conta e seus dados financeiros",
          category: "general",
          duration: "6 min",
          videoUrl: "https://example.com/videos/security-tips.mp4",
          thumbnail: "https://example.com/thumbnails/security.jpg",
          watched: false,
          order: 2,
        },
      ];

      // Filtrar por categoria se especificada
      if (input.category) {
        return tutorials.filter((t) => t.category === input.category);
      }

      // Filtrar por tipo de usuário
      if (input.userType === "pf") {
        return tutorials.filter((t) => t.category === "pf" || t.category === "general");
      }
      if (input.userType === "pme") {
        return tutorials.filter((t) => t.category === "pme" || t.category === "general");
      }

      return tutorials;
    }),

  // Obter conteúdo completo de um tutorial
  getTutorialContent: protectedProcedure
    .input(z.object({ tutorialId: z.number() }))
    .query(async ({ input }) => {
      // Em produção, buscar do banco de dados
      return {
        id: input.tutorialId,
        title: "Tutorial Exemplo",
        description: "Descrição do tutorial",
        content: "Conteúdo completo do tutorial",
        videoUrl: "https://example.com/videos/tutorial.mp4",
        relatedTutorials: [1, 2, 3],
      };
    }),

  // Marcar tutorial como assistido
  markTutorialAsWatched: protectedProcedure
    .input(z.object({ tutorialId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      // Em produção, salvar no banco de dados
      return { success: true, message: "Tutorial marcado como assistido" };
    }),

  // Obter progresso do usuário
  getTutorialProgress: protectedProcedure.query(async ({ ctx }) => {
    // Em produção, buscar do banco de dados
    return {
      totalTutorials: 10,
      watchedTutorials: 3,
      progressPercentage: 30,
      nextTutorial: {
        id: 4,
        title: "Calculadora de Juros Compostos",
        category: "pf",
      },
    };
  }),
});

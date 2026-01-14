import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";

export const downloadsRouter = router({
  // Listar downloads disponíveis
  getAvailableDownloads: protectedProcedure
    .input(
      z.object({
        type: z.enum(["pdf", "ebook", "guide", "all"]).optional(),
        userType: z.enum(["pf", "pme"]).optional(),
      })
    )
    .query(async ({ input }) => {
      // Downloads mockados - em produção viriam do banco
      const downloads = [
        // Guias
        {
          id: 1,
          title: "Guia Completo - Como Começar (Pessoa Física)",
          description: "Passo a passo para começar a usar a plataforma",
          type: "guide",
          fileSize: "2.5 MB",
          pages: 32,
          downloadCount: 1250,
          userType: "pf",
          order: 1,
        },
        {
          id: 2,
          title: "Guia Completo - Como Começar (PME)",
          description: "Tudo que você precisa saber para gerenciar sua empresa",
          type: "guide",
          fileSize: "3.8 MB",
          pages: 48,
          downloadCount: 890,
          userType: "pme",
          order: 1,
        },
        // E-books
        {
          id: 3,
          title: "E-book: Gestão Financeira Inteligente",
          description: "Aprenda estratégias de gestão financeira pessoal",
          type: "ebook",
          fileSize: "5.2 MB",
          pages: 120,
          downloadCount: 2100,
          userType: "pf",
          order: 1,
        },
        {
          id: 4,
          title: "E-book: Guia Completo para PME",
          description: "Tudo sobre gestão empresarial e finanças de PME",
          type: "ebook",
          fileSize: "7.1 MB",
          pages: 156,
          downloadCount: 1450,
          userType: "pme",
          order: 2,
        },
        {
          id: 5,
          title: "E-book: Investimentos e Juros Compostos",
          description: "Maximize seus investimentos com juros compostos",
          type: "ebook",
          fileSize: "4.8 MB",
          pages: 98,
          downloadCount: 1680,
          userType: "pf",
          order: 2,
        },
        // PDFs
        {
          id: 6,
          title: "Checklist - Organização Financeira",
          description: "Checklist prático para organizar suas finanças",
          type: "pdf",
          fileSize: "1.2 MB",
          pages: 8,
          downloadCount: 3200,
          userType: "pf",
          order: 1,
        },
        {
          id: 7,
          title: "Modelo - Planilha de Orçamento Pessoal",
          description: "Planilha editável para controlar seu orçamento",
          type: "pdf",
          fileSize: "0.8 MB",
          pages: 5,
          downloadCount: 2890,
          userType: "pf",
          order: 2,
        },
        {
          id: 8,
          title: "Modelo - Fluxo de Caixa PME",
          description: "Modelo de fluxo de caixa para sua empresa",
          type: "pdf",
          fileSize: "1.5 MB",
          pages: 10,
          downloadCount: 1560,
          userType: "pme",
          order: 1,
        },
        {
          id: 9,
          title: "Dicas de Segurança - Proteção de Dados",
          description: "Guia de boas práticas para proteger seus dados",
          type: "pdf",
          fileSize: "0.9 MB",
          pages: 6,
          downloadCount: 1200,
          userType: "all",
          order: 3,
        },
      ];

      // Filtrar por tipo se especificado
      let filtered = downloads;
      if (input.type && input.type !== "all") {
        filtered = filtered.filter((d) => d.type === input.type);
      }

      // Filtrar por tipo de usuário
      if (input.userType) {
        filtered = filtered.filter(
          (d) => d.userType === input.userType || d.userType === "all"
        );
      }

      return filtered;
    }),

  // Gerar link de download
  downloadFile: protectedProcedure
    .input(z.object({ downloadId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      // Em produção, gerar URL assinada do S3 com marca d'água
      // Aqui retornamos um link mockado
      return {
        success: true,
        downloadUrl: `https://example.com/downloads/${input.downloadId}`,
        fileName: "documento.pdf",
        expiresIn: 3600, // 1 hora
      };
    }),

  // Rastrear download
  trackDownload: protectedProcedure
    .input(
      z.object({
        downloadId: z.number(),
        fileName: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Em produção, salvar no banco de dados
      return {
        success: true,
        message: "Download registrado com sucesso",
      };
    }),

  // Obter histórico de downloads
  getDownloadHistory: protectedProcedure.query(async ({ ctx }) => {
    // Em produção, buscar do banco de dados
    return [
      {
        id: 1,
        fileName: "Guia-Como-Começar.pdf",
        downloadDate: new Date("2026-01-10"),
        fileSize: "2.5 MB",
      },
      {
        id: 2,
        fileName: "Ebook-Gestao-Financeira.pdf",
        downloadDate: new Date("2026-01-08"),
        fileSize: "5.2 MB",
      },
      {
        id: 3,
        fileName: "Checklist-Organizacao.pdf",
        downloadDate: new Date("2026-01-05"),
        fileSize: "1.2 MB",
      },
    ];
  }),

  // Obter estatísticas de downloads
  getDownloadStats: protectedProcedure.query(async ({ ctx }) => {
    // Em produção, buscar do banco de dados
    return {
      totalDownloads: 8,
      totalDownloadedSize: "22.4 MB",
      mostDownloadedFile: "Checklist-Organizacao.pdf",
      lastDownloadDate: new Date("2026-01-10"),
    };
  }),
});

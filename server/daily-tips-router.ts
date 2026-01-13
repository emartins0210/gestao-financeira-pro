import { router, publicProcedure } from "./_core/trpc";
import { z } from "zod";
import { db } from "./db";
import { transactions } from "../drizzle/schema";

/**
 * Banco de Dicas Financeiras (Segunda a Sexta)
 * Baseado em "Finanças Bíblicas na Prática" de Áleff
 */
const FINANCIAL_TIPS = [
  {
    day: "monday",
    title: "Princípio da Mordomia",
    tip: "Lembre-se: você não é dono do dinheiro, você é um administrador. Tudo que você tem vem de Deus. Essa mudança de mentalidade vai transformar suas decisões financeiras.",
    verse: "Do Senhor é a terra e a sua plenitude, o mundo e os que nele habitam.",
    reference: "Salmos 24:1",
  },
  {
    day: "tuesday",
    title: "Trabalho com Excelência",
    tip: "Trabalhe como se estivesse trabalhando para Jesus. Não é o trabalho que é maldição, é quando o trabalho se torna um ídolo. Trabalhe com diligência e dedique tempo para Deus e família.",
    verse: "Tudo quanto fizerdes, fazei-o de todo o coração, como para o Senhor e não para homens.",
    reference: "Colossenses 3:23",
  },
  {
    day: "wednesday",
    title: "Generosidade Traz Retorno",
    tip: "Quanto mais você dá, mais você recebe! Não dê para receber (isso é manipulação), mas dê com um coração generoso. Deus promete devolver em abundância.",
    verse: "Dai, e dar-se-vos-á; boa medida, recalcada, sacudida, transbordante, generosamente vos darão.",
    reference: "Lucas 6:38",
  },
  {
    day: "thursday",
    title: "Planejamento é Sabedoria",
    tip: "Não é falta de fé planejar. É sabedoria! Calcule seus gastos, faça um orçamento, tenha metas. Deus valoriza o planejamento diligente.",
    verse: "Os planos do diligente tendem à abundância, mas a pressa excessiva, à pobreza.",
    reference: "Provérbios 21:5",
  },
  {
    day: "friday",
    title: "Contentamento é Riqueza",
    tip: "O contentamento é a verdadeira riqueza. Não é quanto você tem que importa, é estar satisfeito com o que Deus te deu. Isso traz paz e liberdade.",
    verse: "Porque nada temos trazido para o mundo, e nada podemos levar dele. Tendo alimento e vestuário, estejamos contentes.",
    reference: "1 Timóteo 6:7-8",
  },
];

/**
 * Banco de Versos Bíblicos para Sábados
 * Mensagens espirituais sobre dinheiro baseadas em "Finanças Bíblicas na Prática"
 */
const SATURDAY_VERSES = [
  {
    title: "Você é Administrador de Deus",
    verse: "Do Senhor é a terra e a sua plenitude, o mundo e os que nele habitam.",
    reference: "Salmos 24:1",
    message:
      "Hoje é dia de refletir: tudo que você tem é um presente de Deus. Você não é dono, você é administrador. Como você está usando os recursos que Deus te confiou?",
  },
  {
    title: "Fidelidade no Pouco",
    verse: "Quem é fiel no pouco também é fiel no muito; e quem é injusto no pouco também é injusto no muito.",
    reference: "Lucas 16:10",
    message:
      "Rockefeller dizimava seu primeiro salário de $1,50 porque sabia que fidelidade no pouco atrai bênção no muito. Como você está sendo fiel com o que Deus te deu?",
  },
  {
    title: "Deus Quer Sua Prosperidade",
    verse: "Amado, desejo que te vá bem em todas as coisas e que tenhas saúde, assim como vai bem a tua alma.",
    reference: "3 João 1:2",
    message:
      "Deus não quer que você seja pobre. Ele quer que você prospere! Mas prosperar significa ter paz, não ser escravo das dívidas e poder abençoar outros.",
  },
  {
    title: "Escolha Seu Senhor",
    verse: "Ninguém pode servir a dois senhores; porque ou há de aborrecer-se de um e amar ao outro, ou se devotará a um e desprezará ao outro. Não podeis servir a Deus e às riquezas.",
    reference: "Mateus 6:24",
    message:
      "Você precisa escolher: Deus é seu Senhor ou o dinheiro é? Quando Deus é seu Senhor, você tem liberdade. Quando o dinheiro é seu senhor, você é escravo.",
  },
  {
    title: "Amor ao Dinheiro é Raiz do Mal",
    verse: "Porque o amor ao dinheiro é raiz de todos os males; e alguns, nessa cobiça, se desviaram da fé e a si mesmos se atormentaram com muitas dores.",
    reference: "1 Timóteo 6:10",
    message:
      "Não é ter dinheiro que é mau. É AMAR dinheiro que é mau. Dinheiro é uma ferramenta. Use-a para glorificar Deus e abençoar pessoas.",
  },
  {
    title: "Trabalho é Bênção",
    verse: "Tudo quanto fizerdes, fazei-o de todo o coração, como para o Senhor e não para homens.",
    reference: "Colossenses 3:23",
    message:
      "Trabalho não é castigo, é bênção. Mas não faça do trabalho um ídolo. Trabalhe com excelência, mas reserve tempo para Deus, família e descanso.",
  },
  {
    title: "Generosidade Traz Retorno",
    verse: "Dai, e dar-se-vos-á; boa medida, recalcada, sacudida, transbordante, generosamente vos darão; porque com a medida com que tiverdes medido vos medirão também.",
    reference: "Lucas 6:38",
    message:
      "Quanto mais você dá com um coração generoso, mais Deus devolve. Não dê para receber, mas dê sabendo que Deus é generoso com quem é generoso.",
  },
  {
    title: "Planejamento é Sabedoria",
    verse: "Os planos do diligente tendem à abundância, mas a pressa excessiva, à pobreza.",
    reference: "Provérbios 21:5",
    message:
      "Planejar não é falta de fé. É sabedoria! Faça orçamento, tenha metas, calcule seus gastos. Deus valoriza quem planeja com diligência.",
  },
];

/**
 * Router para gerenciar Dicas do Dia
 */
export const dailyTipsRouter = router({
  /**
   * Obter dica do dia (segunda a sexta)
   */
  getTodaysTip: publicProcedure.query(async () => {
    const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    const today = new Date();
    const dayOfWeek = days[today.getDay()];

    // Se for sábado, retornar verso bíblico
    if (dayOfWeek === "saturday") {
      const saturdayVerse = SATURDAY_VERSES[Math.floor(Math.random() * SATURDAY_VERSES.length)];
      return {
        type: "biblical_verse",
        ...saturdayVerse,
        dayOfWeek: "saturday",
        date: today.toISOString(),
      };
    }

    // Se for domingo, retornar mensagem especial
    if (dayOfWeek === "sunday") {
      return {
        type: "special_message",
        title: "Dia do Senhor",
        message:
          "Que este domingo seja um dia de descanso, reflexão e comunhão com Deus. Dedique este dia para estar com sua família e na presença do Senhor.",
        verse: "Lembrai-vos do dia de sábado, para o santificar.",
        reference: "Êxodo 20:8",
        dayOfWeek: "sunday",
        date: today.toISOString(),
      };
    }

    // Retornar dica financeira do dia
    const tip = FINANCIAL_TIPS.find((t) => t.day === dayOfWeek);
    return {
      type: "financial_tip",
      ...tip,
      dayOfWeek,
      date: today.toISOString(),
    };
  }),

  /**
   * Obter dica de um dia específico
   */
  getTipByDay: publicProcedure
    .input(z.object({ day: z.string() }))
    .query(async ({ input }) => {
      const tip = FINANCIAL_TIPS.find((t) => t.day === input.day.toLowerCase());
      if (!tip) {
        throw new Error("Dia não encontrado");
      }
      return tip;
    }),

  /**
   * Obter verso bíblico aleatório para sábado
   */
  getRandomSaturdayVerse: publicProcedure.query(async () => {
    return SATURDAY_VERSES[Math.floor(Math.random() * SATURDAY_VERSES.length)];
  }),

  /**
   * Obter todos os versos bíblicos
   */
  getAllSaturdayVerses: publicProcedure.query(async () => {
    return SATURDAY_VERSES;
  }),

  /**
   * Obter todas as dicas financeiras
   */
  getAllFinancialTips: publicProcedure.query(async () => {
    return FINANCIAL_TIPS;
  }),

  /**
   * Agendar envio de dica do dia via WhatsApp
   */
  scheduleDailyTipWhatsApp: publicProcedure
    .input(
      z.object({
        phoneNumber: z.string(),
        time: z.string(), // HH:MM formato
        enabled: z.boolean().default(true),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Aqui você integraria com a API do WhatsApp
        // Por enquanto, apenas registramos a intenção
        console.log(`📱 Agendado envio de dica do dia para ${input.phoneNumber} às ${input.time}`);

        // Criar transação de log
        await db.insert(transactions).values({
          type: "transfer",
          amount: 0,
          description: `Agendamento de Dica do Dia via WhatsApp: ${input.phoneNumber} às ${input.time}`,
          date: new Date(),
          category: "Configurações",
          createdAt: new Date(),
        });

        return {
          success: true,
          message: "Dica do dia agendada com sucesso!",
          phoneNumber: input.phoneNumber,
          time: input.time,
        };
      } catch (error) {
        console.error("Erro ao agendar dica do dia:", error);
        throw new Error("Falha ao agendar dica do dia");
      }
    }),

  /**
   * Enviar dica do dia via WhatsApp (manual)
   */
  sendDailyTipWhatsApp: publicProcedure
    .input(z.object({ phoneNumber: z.string() }))
    .mutation(async ({ input }) => {
      try {
        const tip = await publicProcedure.query(async () => {
          const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
          const today = new Date();
          const dayOfWeek = days[today.getDay()];

          if (dayOfWeek === "saturday") {
            return SATURDAY_VERSES[Math.floor(Math.random() * SATURDAY_VERSES.length)];
          }

          return FINANCIAL_TIPS.find((t) => t.day === dayOfWeek);
        });

        // Aqui você integraria com a API do WhatsApp
        console.log(`📱 Enviando dica do dia para ${input.phoneNumber}`);

        return {
          success: true,
          message: "Dica enviada com sucesso!",
          phoneNumber: input.phoneNumber,
          tip,
        };
      } catch (error) {
        console.error("Erro ao enviar dica do dia:", error);
        throw new Error("Falha ao enviar dica do dia");
      }
    }),
});

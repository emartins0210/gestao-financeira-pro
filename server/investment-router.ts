import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";

// Schemas de validação
const CompoundInterestSchema = z.object({
  initialAmount: z.number().min(0, "Valor inicial deve ser maior que 0"),
  interestRate: z.number().min(0, "Taxa de juros deve ser positiva"),
  months: z.number().int().min(1, "Período deve ser pelo menos 1 mês"),
});

const MonthlyCompoundInterestSchema = z.object({
  monthlyAmount: z.number().min(0, "Valor mensal deve ser maior que 0"),
  interestRate: z.number().min(0, "Taxa de juros deve ser positiva"),
  months: z.number().int().min(1, "Período deve ser pelo menos 1 mês"),
});

// Tipos de retorno
interface CalculationResult {
  month: number;
  balance: number;
  interest: number;
  contribution: number;
}

interface CompoundInterestResponse {
  mode: "single" | "monthly";
  finalBalance: number;
  totalInterest: number;
  totalContribution: number;
  data: CalculationResult[];
}

export const investmentRouter = router({
  // Calcular juros compostos - investimento único
  calculateCompound: protectedProcedure
    .input(CompoundInterestSchema)
    .query(({ input }) => {
      const { initialAmount, interestRate, months } = input;
      const monthlyRate = interestRate / 100;
      const results: CalculationResult[] = [];

      for (let i = 0; i <= months; i++) {
        const balance = initialAmount * Math.pow(1 + monthlyRate, i);
        const interest = balance - initialAmount;
        results.push({
          month: i,
          balance: Math.round(balance * 100) / 100,
          interest: Math.round(interest * 100) / 100,
          contribution: initialAmount,
        });
      }

      const finalResult = results[results.length - 1];

      return {
        mode: "single",
        finalBalance: finalResult.balance,
        totalInterest: finalResult.interest,
        totalContribution: initialAmount,
        data: results,
      } as CompoundInterestResponse;
    }),

  // Calcular juros compostos - investimento mensal
  calculateMonthlyCompound: protectedProcedure
    .input(MonthlyCompoundInterestSchema)
    .query(({ input }) => {
      const { monthlyAmount, interestRate, months } = input;
      const monthlyRate = interestRate / 100;
      const results: CalculationResult[] = [];

      for (let i = 0; i <= months; i++) {
        if (i === 0) {
          results.push({
            month: 0,
            balance: 0,
            interest: 0,
            contribution: 0,
          });
        } else {
          // Fórmula: M = PMT * [((1 + i)^n - 1) / i]
          const balance = monthlyAmount * (Math.pow(1 + monthlyRate, i) - 1) / monthlyRate;
          const totalContribution = monthlyAmount * i;
          const interest = balance - totalContribution;

          results.push({
            month: i,
            balance: Math.round(balance * 100) / 100,
            interest: Math.round(interest * 100) / 100,
            contribution: totalContribution,
          });
        }
      }

      const finalResult = results[results.length - 1];

      return {
        mode: "monthly",
        finalBalance: finalResult.balance,
        totalInterest: finalResult.interest,
        totalContribution: finalResult.contribution,
        data: results,
      } as CompoundInterestResponse;
    }),

  // Procedure para responder a perguntas sobre investimentos via WhatsApp
  getInvestmentAdvice: protectedProcedure
    .input(z.object({
      question: z.string(),
      initialAmount: z.number().optional(),
      monthlyAmount: z.number().optional(),
      interestRate: z.number().optional(),
      months: z.number().optional(),
    }))
    .query(({ input }) => {
      const { question, initialAmount = 1000, monthlyAmount = 100, interestRate = 1, months = 12 } = input;

      // Calcular ambos os cenários para resposta
      const monthlyRate = interestRate / 100;

      // Cenário 1: Investimento único
      const singleBalance = initialAmount * Math.pow(1 + monthlyRate, months);
      const singleInterest = singleBalance - initialAmount;

      // Cenário 2: Investimento mensal
      const monthlyBalance = monthlyAmount * (Math.pow(1 + monthlyRate, months) - 1) / monthlyRate;
      const monthlyTotalContribution = monthlyAmount * months;
      const monthlyInterest = monthlyBalance - monthlyTotalContribution;

      // Gerar resposta em linguagem natural
      const response = `
📊 **Simulação de Investimento**

**Cenário 1: Investimento Único**
- Valor Investido: R$ ${initialAmount.toFixed(2)}
- Juros Ganhos: R$ ${singleInterest.toFixed(2)}
- Saldo Final: R$ ${singleBalance.toFixed(2)}
- Rentabilidade: ${((singleInterest / initialAmount) * 100).toFixed(2)}%

**Cenário 2: Investimento Mensal**
- Valor Mensal: R$ ${monthlyAmount.toFixed(2)}
- Total Investido: R$ ${monthlyTotalContribution.toFixed(2)}
- Juros Ganhos: R$ ${monthlyInterest.toFixed(2)}
- Saldo Final: R$ ${monthlyBalance.toFixed(2)}
- Rentabilidade: ${((monthlyInterest / monthlyTotalContribution) * 100).toFixed(2)}%

**Taxa de Juros:** ${interestRate}% ao mês
**Período:** ${months} meses

💡 Dica: Investir mensalmente é mais consistente e aproveita melhor os juros compostos!
      `.trim();

      return {
        question,
        response,
        calculations: {
          single: {
            initialAmount,
            finalBalance: singleBalance,
            interest: singleInterest,
          },
          monthly: {
            monthlyAmount,
            totalContribution: monthlyTotalContribution,
            finalBalance: monthlyBalance,
            interest: monthlyInterest,
          },
        },
      };
    }),
});

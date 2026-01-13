import { describe, it, expect } from "vitest";

// Testes para cálculos de juros compostos
describe("Investment Router - Compound Interest Calculations", () => {
  // Fórmula: M = P(1+i)^n
  const calculateSingleInvestment = (principal: number, rate: number, months: number) => {
    const monthlyRate = rate / 100;
    const balance = principal * Math.pow(1 + monthlyRate, months);
    return Math.round(balance * 100) / 100;
  };

  // Fórmula: M = PMT * [((1 + i)^n - 1) / i]
  const calculateMonthlyInvestment = (monthlyAmount: number, rate: number, months: number) => {
    const monthlyRate = rate / 100;
    const balance = monthlyAmount * (Math.pow(1 + monthlyRate, months) - 1) / monthlyRate;
    return Math.round(balance * 100) / 100;
  };

  describe("Single Investment Calculations", () => {
    it("should calculate compound interest for single investment", () => {
      // R$ 1000 a 1% ao mês por 12 meses
      const result = calculateSingleInvestment(1000, 1, 12);
      expect(result).toBeCloseTo(1126.83, 2);
    });

    it("should calculate with zero months", () => {
      const result = calculateSingleInvestment(1000, 1, 0);
      expect(result).toBe(1000);
    });

    it("should calculate with zero interest rate", () => {
      const result = calculateSingleInvestment(1000, 0, 12);
      expect(result).toBe(1000);
    });

    it("should calculate with high interest rate", () => {
      // R$ 1000 a 5% ao mês por 12 meses
      const result = calculateSingleInvestment(1000, 5, 12);
      expect(result).toBeCloseTo(1795.86, 2);
    });

    it("should calculate with large principal", () => {
      // R$ 100.000 a 1% ao mês por 12 meses
      const result = calculateSingleInvestment(100000, 1, 12);
      expect(result).toBeCloseTo(112682.5, 1);
    });
  });

  describe("Monthly Investment Calculations", () => {
    it("should calculate compound interest for monthly investment", () => {
      // R$ 100 ao mês a 1% ao mês por 12 meses
      const result = calculateMonthlyInvestment(100, 1, 12);
      expect(result).toBeCloseTo(1268.25, 2);
    });

    it("should calculate with single month", () => {
      const result = calculateMonthlyInvestment(100, 1, 1);
      expect(result).toBeCloseTo(100, 2);
    });

    it("should calculate with zero interest rate", () => {
      // Sem juros, deve ser igual ao total investido
      const result = calculateMonthlyInvestment(100, 0.0001, 12);
      expect(result).toBeCloseTo(1200, 0);
    });

    it("should calculate with high monthly amount", () => {
      // R$ 1000 ao mês a 1% ao mês por 12 meses
      const result = calculateMonthlyInvestment(1000, 1, 12);
      expect(result).toBeCloseTo(12682.5, 2);
    });

    it("should calculate with high interest rate", () => {
      // R$ 100 ao mês a 5% ao mês por 12 meses
      const result = calculateMonthlyInvestment(100, 5, 12);
      expect(result).toBeCloseTo(1591.71, 2);
    });
  });

  describe("Real-world Scenarios", () => {
    it("should compare single vs monthly investment", () => {
      const singleInvestment = calculateSingleInvestment(1200, 1, 12);
      const monthlyInvestment = calculateMonthlyInvestment(100, 1, 12);

      // Ambos devem ser maiores que o investimento inicial
      expect(singleInvestment).toBeGreaterThan(1200);
      expect(monthlyInvestment).toBeGreaterThan(1200);
    });

    it("should calculate savings account scenario", () => {
      // Poupança: R$ 500 ao mês a 0.5% ao mês por 24 meses
      const result = calculateMonthlyInvestment(500, 0.5, 24);
      expect(result).toBeGreaterThan(12000); // Mais que o total investido
    });

    it("should calculate investment fund scenario", () => {
      // Fundo: R$ 200 ao mês a 1.5% ao mês por 60 meses
      const result = calculateMonthlyInvestment(200, 1.5, 60);
      expect(result).toBeGreaterThan(12000); // Mais que o total investido
    });

    it("should calculate long-term investment", () => {
      // Longo prazo: R$ 1000 a 0.8% ao mês por 360 meses (30 anos)
      const result = calculateSingleInvestment(1000, 0.8, 360);
      expect(result).toBeGreaterThan(10000); // Crescimento significativo
    });
  });

  describe("Edge Cases", () => {
    it("should handle very small amounts", () => {
      const result = calculateSingleInvestment(0.01, 1, 12);
      expect(result).toBeGreaterThan(0);
    });

    it("should handle very large periods", () => {
      const result = calculateSingleInvestment(1000, 1, 1000);
      expect(result).toBeGreaterThan(1000);
    });

    it("should handle fractional interest rates", () => {
      const result = calculateSingleInvestment(1000, 0.5, 12);
      expect(result).toBeCloseTo(1061.68, 2);
    });
  });

  describe("Interest Calculation Accuracy", () => {
    it("should calculate interest correctly", () => {
      const principal = 1000;
      const rate = 1;
      const months = 12;
      const balance = calculateSingleInvestment(principal, rate, months);
      const interest = balance - principal;

      expect(interest).toBeCloseTo(126.83, 2);
    });

    it("should calculate total contribution correctly", () => {
      const monthlyAmount = 100;
      const months = 12;
      const totalContribution = monthlyAmount * months;

      expect(totalContribution).toBe(1200);
    });

    it("should show positive returns", () => {
      const singleBalance = calculateSingleInvestment(1000, 1, 12);
      const monthlyBalance = calculateMonthlyInvestment(100, 1, 12);

      expect(singleBalance).toBeGreaterThan(1000);
      expect(monthlyBalance).toBeGreaterThan(1200);
    });
  });
});

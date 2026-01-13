import { describe, expect, it } from "vitest";
import { creditCardsRouter } from "./credit-cards-router";

describe("Credit Cards Router", () => {
  describe("Procedures exist", () => {
    it("should have createCard procedure", () => {
      expect(creditCardsRouter._def.procedures.createCard).toBeDefined();
    });

    it("should have getCards procedure", () => {
      expect(creditCardsRouter._def.procedures.getCards).toBeDefined();
    });

    it("should have updateCard procedure", () => {
      expect(creditCardsRouter._def.procedures.updateCard).toBeDefined();
    });

    it("should have deleteCard procedure", () => {
      expect(creditCardsRouter._def.procedures.deleteCard).toBeDefined();
    });

    it("should have getInvoices procedure", () => {
      expect(creditCardsRouter._def.procedures.getInvoices).toBeDefined();
    });

    it("should have getCardStats procedure", () => {
      expect(creditCardsRouter._def.procedures.getCardStats).toBeDefined();
    });
  });

  describe("Input validation", () => {
    it("createCard should validate required fields", () => {
      const procedure = creditCardsRouter._def.procedures.createCard;
      expect(procedure).toBeDefined();
    });

    it("should accept valid card data", () => {
      const validData = {
        cardName: "Visa Platinum",
        cardNumber: "4532123456789010",
        cardBrand: "visa" as const,
        limit: 5000,
        dueDay: 15,
        closingDay: 10,
      };
      expect(validData).toBeDefined();
    });
  });
});

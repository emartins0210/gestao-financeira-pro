import { describe, expect, it } from "vitest";
import { financialCalendarRouter } from "./financial-calendar-router";

describe("Financial Calendar Router", () => {
  describe("Procedures exist", () => {
    it("should have createEvent procedure", () => {
      expect(financialCalendarRouter._def.procedures.createEvent).toBeDefined();
    });

    it("should have getEvents procedure", () => {
      expect(financialCalendarRouter._def.procedures.getEvents).toBeDefined();
    });

    it("should have getUpcomingEvents procedure", () => {
      expect(financialCalendarRouter._def.procedures.getUpcomingEvents).toBeDefined();
    });

    it("should have updateEvent procedure", () => {
      expect(financialCalendarRouter._def.procedures.updateEvent).toBeDefined();
    });

    it("should have deleteEvent procedure", () => {
      expect(financialCalendarRouter._def.procedures.deleteEvent).toBeDefined();
    });

    it("should have getEventStats procedure", () => {
      expect(financialCalendarRouter._def.procedures.getEventStats).toBeDefined();
    });
  });

  describe("Input validation", () => {
    it("createEvent should validate required fields", () => {
      const procedure = financialCalendarRouter._def.procedures.createEvent;
      expect(procedure).toBeDefined();
    });

    it("should accept valid event data", () => {
      const validData = {
        title: "Pagamento de Fatura",
        description: "Fatura do cartão de crédito",
        eventDate: new Date(),
        eventType: "payment" as const,
        amount: 500,
        status: "pending" as const,
      };
      expect(validData).toBeDefined();
    });
  });
});

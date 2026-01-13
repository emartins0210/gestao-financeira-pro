import { describe, it, expect } from "vitest";
import { spendingGoalsRouter } from "./spending-goals-router";

describe("spendingGoalsRouter", () => {
  it("should have getMonthlyGoals procedure", () => {
    const procedures = spendingGoalsRouter._def.procedures;
    expect(procedures).toHaveProperty("getMonthlyGoals");
  });

  it("should have createGoal procedure", () => {
    const procedures = spendingGoalsRouter._def.procedures;
    expect(procedures).toHaveProperty("createGoal");
  });

  it("should have getStats procedure", () => {
    const procedures = spendingGoalsRouter._def.procedures;
    expect(procedures).toHaveProperty("getStats");
  });

  it("should have updateSpent procedure", () => {
    const procedures = spendingGoalsRouter._def.procedures;
    expect(procedures).toHaveProperty("updateSpent");
  });

  it("should export spendingGoalsRouter as a router", () => {
    expect(spendingGoalsRouter).toBeDefined();
    expect(spendingGoalsRouter._def).toBeDefined();
    expect(spendingGoalsRouter._def.procedures).toBeDefined();
  });

  it("should have all required procedures for Fase 3", () => {
    const procedures = spendingGoalsRouter._def.procedures;
    const requiredProcedures = [
      "getMonthlyGoals",
      "createGoal",
      "getStats",
      "updateSpent",
    ];

    requiredProcedures.forEach((proc) => {
      expect(procedures).toHaveProperty(proc);
    });
  });
});

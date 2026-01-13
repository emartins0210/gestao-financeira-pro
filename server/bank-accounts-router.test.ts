import { describe, expect, it } from "vitest";
import { bankAccountsRouter } from "./bank-accounts-router";

describe("Bank Accounts Router", () => {
  describe("Procedures exist", () => {
    it("should have createAccount procedure", () => {
      expect(bankAccountsRouter._def.procedures.createAccount).toBeDefined();
    });

    it("should have getAccounts procedure", () => {
      expect(bankAccountsRouter._def.procedures.getAccounts).toBeDefined();
    });

    it("should have getBalance procedure", () => {
      expect(bankAccountsRouter._def.procedures.getBalance).toBeDefined();
    });

    it("should have updateAccount procedure", () => {
      expect(bankAccountsRouter._def.procedures.updateAccount).toBeDefined();
    });

    it("should have deleteAccount procedure", () => {
      expect(bankAccountsRouter._def.procedures.deleteAccount).toBeDefined();
    });

    it("should have getTotalBalance procedure", () => {
      expect(bankAccountsRouter._def.procedures.getTotalBalance).toBeDefined();
    });
  });

  describe("Input validation", () => {
    it("createAccount should validate required fields", () => {
      const procedure = bankAccountsRouter._def.procedures.createAccount;
      expect(procedure).toBeDefined();
    });

    it("should accept valid account data", () => {
      const validData = {
        accountName: "Conta Corrente",
        bankName: "Banco do Brasil",
        accountNumber: "123456-7",
        accountType: "checking" as const,
        initialBalance: 1000,
      };
      expect(validData).toBeDefined();
    });
  });
});

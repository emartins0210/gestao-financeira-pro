import { describe, it, expect } from "vitest";
import {
  users,
  transactions,
  debts,
  vehicles,
  vehicleMaintenance,
  affiliates,
  masterAffiliates,
  affiliateClicks,
  affiliateSales,
  coupons,
  financialGoals,
  goalProgress,
  spendingGoals,
  spendingAlerts,
  subscriptionPlans,
  userSubscriptions,
  billingHistory,
  planFeatures,
  creditCards,
  bankAccounts,
  creditCardInvoices,
  financialCalendar,
  companies,
  costCenters,
  accountsPayable,
  accountsReceivable,
  suppliers,
  clients,
  quotes,
  orders,
  salesCommissions,
  costCenterTransactions,
  accountingRegimes,
  currencies,
  exchangeRates,
  multiCurrencyTransactions,
} from "../drizzle/schema";

describe("Schema Validation - Fase 1 Complete", () => {
  it("should have all core tables defined", () => {
    expect(users).toBeDefined();
    expect(transactions).toBeDefined();
    expect(debts).toBeDefined();
    expect(vehicles).toBeDefined();
    expect(affiliates).toBeDefined();
  });

  it("should have all Phase 3 tables defined", () => {
    expect(spendingGoals).toBeDefined();
    expect(spendingAlerts).toBeDefined();
  });

  it("should have all Phase 1 subscription tables defined", () => {
    expect(subscriptionPlans).toBeDefined();
    expect(userSubscriptions).toBeDefined();
    expect(billingHistory).toBeDefined();
    expect(planFeatures).toBeDefined();
  });

  it("should have all Phase 4 tables defined", () => {
    expect(creditCards).toBeDefined();
    expect(bankAccounts).toBeDefined();
    expect(creditCardInvoices).toBeDefined();
    expect(financialCalendar).toBeDefined();
  });

  it("should have all Phase 5 tables defined", () => {
    expect(companies).toBeDefined();
    expect(costCenters).toBeDefined();
    expect(accountsPayable).toBeDefined();
    expect(accountsReceivable).toBeDefined();
    expect(suppliers).toBeDefined();
    expect(clients).toBeDefined();
  });

  it("should have all Phase 6 tables defined", () => {
    expect(quotes).toBeDefined();
    expect(orders).toBeDefined();
    expect(salesCommissions).toBeDefined();
  });

  it("should have all Phase 7 tables defined", () => {
    expect(costCenterTransactions).toBeDefined();
    expect(accountingRegimes).toBeDefined();
  });

  it("should have all Phase 9 tables defined", () => {
    expect(currencies).toBeDefined();
    expect(exchangeRates).toBeDefined();
    expect(multiCurrencyTransactions).toBeDefined();
  });

  it("should have all 36 tables defined", () => {
    const tables = [
      users,
      transactions,
      debts,
      vehicles,
      vehicleMaintenance,
      affiliates,
      masterAffiliates,
      affiliateClicks,
      affiliateSales,
      coupons,
      financialGoals,
      goalProgress,
      spendingGoals,
      spendingAlerts,
      subscriptionPlans,
      userSubscriptions,
      billingHistory,
      planFeatures,
      creditCards,
      bankAccounts,
      creditCardInvoices,
      financialCalendar,
      companies,
      costCenters,
      accountsPayable,
      accountsReceivable,
      suppliers,
      clients,
      quotes,
      orders,
      salesCommissions,
      costCenterTransactions,
      accountingRegimes,
      currencies,
      exchangeRates,
      multiCurrencyTransactions,
    ];

    tables.forEach((table) => {
      expect(table).toBeDefined();
    });

    expect(tables).toHaveLength(36);
  });
});

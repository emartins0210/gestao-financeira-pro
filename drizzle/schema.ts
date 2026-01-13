import { decimal, int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extended with additional fields for financial management system.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "master_affiliate"]).default("user").notNull(),
  cpfCnpj: varchar("cpfCnpj", { length: 20 }), // Encrypted
  phone: varchar("phone", { length: 20 }), // Encrypted
  bankAccount: text("bankAccount"), // Encrypted
  userType: mysqlEnum("userType", ["pf", "pme"]).default("pf").notNull(),
  stripeCustomerId: varchar("stripeCustomerId", { length: 255 }), // Stripe customer ID for payments
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Transações financeiras (receitas e despesas)
 */
export const transactions = mysqlTable("transactions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  type: mysqlEnum("type", ["income", "expense", "transfer"]).notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  description: text("description"),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  date: timestamp("date").notNull(),
  status: mysqlEnum("status", ["pending", "completed", "cancelled"]).default("completed").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = typeof transactions.$inferInsert;

/**
 * Gestão de dívidas
 */
export const debts = mysqlTable("debts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  creditor: varchar("creditor", { length: 255 }).notNull(),
  originalAmount: decimal("originalAmount", { precision: 12, scale: 2 }).notNull(),
  remainingAmount: decimal("remainingAmount", { precision: 12, scale: 2 }).notNull(),
  interestRate: decimal("interestRate", { precision: 5, scale: 2 }).default("0"),
  dueDate: timestamp("dueDate").notNull(),
  status: mysqlEnum("status", ["active", "paid", "overdue", "negotiating"]).default("active").notNull(),
  installments: int("installments").default(1),
  paidInstallments: int("paidInstallments").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Debt = typeof debts.$inferSelect;
export type InsertDebt = typeof debts.$inferInsert;

/**
 * Gestão de veículos
 */
export const vehicles = mysqlTable("vehicles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  brand: varchar("brand", { length: 100 }).notNull(),
  model: varchar("model", { length: 100 }).notNull(),
  year: int("year").notNull(),
  licensePlate: varchar("licensePlate", { length: 20 }).notNull(),
  purchasePrice: decimal("purchasePrice", { precision: 12, scale: 2 }),
  currentValue: decimal("currentValue", { precision: 12, scale: 2 }),
  mileage: int("mileage").default(0),
  lastMaintenanceDate: timestamp("lastMaintenanceDate"),
  nextMaintenanceDate: timestamp("nextMaintenanceDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Vehicle = typeof vehicles.$inferSelect;
export type InsertVehicle = typeof vehicles.$inferInsert;

/**
 * Manutenção de veículos
 */
export const vehicleMaintenance = mysqlTable("vehicleMaintenance", {
  id: int("id").autoincrement().primaryKey(),
  vehicleId: int("vehicleId").notNull(),
  type: varchar("type", { length: 100 }).notNull(),
  description: text("description"),
  cost: decimal("cost", { precision: 12, scale: 2 }).notNull(),
  date: timestamp("date").notNull(),
  mileage: int("mileage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type VehicleMaintenance = typeof vehicleMaintenance.$inferSelect;
export type InsertVehicleMaintenance = typeof vehicleMaintenance.$inferInsert;

/**
 * Afiliados
 */
export const affiliates = mysqlTable("affiliates", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  masterAffiliateId: int("masterAffiliateId"), // Referência ao Master Afiliado
  commissionRate: decimal("commissionRate", { precision: 5, scale: 2 }).notNull(), // 0-100%
  affiliateCode: varchar("affiliateCode", { length: 50 }).notNull().unique(),
  status: mysqlEnum("status", ["active", "inactive", "suspended"]).default("active").notNull(),
  totalClicks: int("totalClicks").default(0),
  totalSales: decimal("totalSales", { precision: 12, scale: 2 }).default("0"),
  totalCommission: decimal("totalCommission", { precision: 12, scale: 2 }).default("0"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Affiliate = typeof affiliates.$inferSelect;
export type InsertAffiliate = typeof affiliates.$inferInsert;

/**
 * Master Afiliados (Gestores Regionais)
 */
export const masterAffiliates = mysqlTable("masterAffiliates", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  region: varchar("region", { length: 100 }).notNull(),
  overridingCommissionRate: decimal("overridingCommissionRate", { precision: 5, scale: 2 }).notNull(), // Comissão de segundo nível
  teamSize: int("teamSize").default(0),
  totalTeamSales: decimal("totalTeamSales", { precision: 12, scale: 2 }).default("0"),
  totalOverridingCommission: decimal("totalOverridingCommission", { precision: 12, scale: 2 }).default("0"),
  status: mysqlEnum("status", ["active", "inactive", "suspended"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type MasterAffiliate = typeof masterAffiliates.$inferSelect;
export type InsertMasterAffiliate = typeof masterAffiliates.$inferInsert;

/**
 * Cliques de afiliados (rastreamento com cookies de 90 dias)
 */
export const affiliateClicks = mysqlTable("affiliateClicks", {
  id: int("id").autoincrement().primaryKey(),
  affiliateId: int("affiliateId").notNull(),
  cookieId: varchar("cookieId", { length: 100 }).notNull(),
  ipAddress: varchar("ipAddress", { length: 45 }), // IPv4 ou IPv6
  userAgent: text("userAgent"),
  referrer: text("referrer"),
  expiresAt: timestamp("expiresAt").notNull(), // 90 dias
  convertedToSale: boolean("convertedToSale").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AffiliateClick = typeof affiliateClicks.$inferSelect;
export type InsertAffiliateClick = typeof affiliateClicks.$inferInsert;

/**
 * Vendas de afiliados com cálculo automático de comissões
 */
export const affiliateSales = mysqlTable("affiliateSales", {
  id: int("id").autoincrement().primaryKey(),
  affiliateId: int("affiliateId").notNull(),
  masterAffiliateId: int("masterAffiliateId"), // Se houver master
  clickId: int("clickId"), // Referência ao clique
  saleAmount: decimal("saleAmount", { precision: 12, scale: 2 }).notNull(),
  affiliateCommission: decimal("affiliateCommission", { precision: 12, scale: 2 }).notNull(),
  masterCommission: decimal("masterCommission", { precision: 12, scale: 2 }).default("0"), // Overriding
  cupomCode: varchar("cupomCode", { length: 50 }),
  status: mysqlEnum("status", ["pending", "approved", "rejected", "paid"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AffiliateSale = typeof affiliateSales.$inferSelect;
export type InsertAffiliateSale = typeof affiliateSales.$inferInsert;

/**
 * Cupons de desconto personalizados
 */
export const coupons = mysqlTable("coupons", {
  id: int("id").autoincrement().primaryKey(),
  affiliateId: int("affiliateId").notNull(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  discountPercentage: decimal("discountPercentage", { precision: 5, scale: 2 }).notNull(),
  maxUses: int("maxUses"),
  currentUses: int("currentUses").default(0),
  expiresAt: timestamp("expiresAt"),
  status: mysqlEnum("status", ["active", "inactive", "expired"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Coupon = typeof coupons.$inferSelect;
export type InsertCoupon = typeof coupons.$inferInsert;


/**
 * Metas financeiras dos usuários
 */
export const financialGoals = mysqlTable("financialGoals", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  type: mysqlEnum("type", ["savings", "debt_reduction", "income_increase", "expense_reduction", "investment"]).notNull(),
  targetAmount: decimal("targetAmount", { precision: 12, scale: 2 }).notNull(),
  currentAmount: decimal("currentAmount", { precision: 12, scale: 2 }).default("0").notNull(),
  category: varchar("category", { length: 100 }), // Categoria relacionada
  startDate: timestamp("startDate").notNull(),
  targetDate: timestamp("targetDate").notNull(),
  priority: mysqlEnum("priority", ["low", "medium", "high"]).default("medium").notNull(),
  status: mysqlEnum("status", ["active", "completed", "abandoned"]).default("active").notNull(),
  notifyOnMilestone: boolean("notifyOnMilestone").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type FinancialGoal = typeof financialGoals.$inferSelect;
export type InsertFinancialGoal = typeof financialGoals.$inferInsert;

/**
 * Progresso das metas (histórico de atualizações)
 */
export const goalProgress = mysqlTable("goalProgress", {
  id: int("id").autoincrement().primaryKey(),
  goalId: int("goalId").notNull(),
  userId: int("userId").notNull(),
  previousAmount: decimal("previousAmount", { precision: 12, scale: 2 }).notNull(),
  newAmount: decimal("newAmount", { precision: 12, scale: 2 }).notNull(),
  changeAmount: decimal("changeAmount", { precision: 12, scale: 2 }).notNull(),
  note: text("note"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type GoalProgress = typeof goalProgress.$inferSelect;
export type InsertGoalProgress = typeof goalProgress.$inferInsert;


/**
 * Metas de gasto por categoria (com limite mensal)
 */
export const spendingGoals = mysqlTable("spendingGoals", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  monthlyLimit: decimal("monthlyLimit", { precision: 12, scale: 2 }).notNull(),
  currentMonth: int("currentMonth").notNull(), // Mês (1-12)
  currentYear: int("currentYear").notNull(), // Ano
  currentSpent: decimal("currentSpent", { precision: 12, scale: 2 }).default("0").notNull(),
  alertThreshold: int("alertThreshold").default(80).notNull(), // Percentual para alerta (80%, 90%)
  lastAlertSent: timestamp("lastAlertSent"),
  status: mysqlEnum("status", ["active", "paused", "inactive"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SpendingGoal = typeof spendingGoals.$inferSelect;
export type InsertSpendingGoal = typeof spendingGoals.$inferInsert;

/**
 * Histórico de alertas de gasto
 */
export const spendingAlerts = mysqlTable("spendingAlerts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  goalId: int("goalId").notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  percentageReached: int("percentageReached").notNull(),
  currentSpent: decimal("currentSpent", { precision: 12, scale: 2 }).notNull(),
  monthlyLimit: decimal("monthlyLimit", { precision: 12, scale: 2 }).notNull(),
  alertType: mysqlEnum("alertType", ["warning", "critical"]).notNull(),
  sentVia: mysqlEnum("sentVia", ["email", "whatsapp", "both"]).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SpendingAlert = typeof spendingAlerts.$inferSelect;
export type InsertSpendingAlert = typeof spendingAlerts.$inferInsert;


// ============ SUBSCRIPTION PLANS ============

export const subscriptionPlans = mysqlTable("subscriptionPlans", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(), // "PF", "PME", "PF+PME"
  description: text("description"),
  monthlyPrice: decimal("monthlyPrice", { precision: 10, scale: 2 }).notNull(),
  yearlyPrice: decimal("yearlyPrice", { precision: 10, scale: 2 }),
  features: text("features"), // JSON string de features
  maxTransactions: int("maxTransactions"), // -1 = unlimited
  maxUsers: int("maxUsers"), // -1 = unlimited
  supportLevel: mysqlEnum("supportLevel", ["basic", "standard", "premium"]).default("basic").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const userSubscriptions = mysqlTable("userSubscriptions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  planId: int("planId").notNull(),
  stripeSubscriptionId: varchar("stripeSubscriptionId", { length: 255 }),
  status: mysqlEnum("status", ["active", "canceled", "past_due", "unpaid"]).default("active").notNull(),
  currentPeriodStart: timestamp("currentPeriodStart"),
  currentPeriodEnd: timestamp("currentPeriodEnd"),
  cancelAtPeriodEnd: boolean("cancelAtPeriodEnd").default(false).notNull(),
  canceledAt: timestamp("canceledAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const billingHistory = mysqlTable("billingHistory", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  subscriptionId: int("subscriptionId"),
  planId: int("planId"),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default("BRL").notNull(),
  status: mysqlEnum("status", ["pending", "paid", "failed", "refunded"]).default("pending").notNull(),
  invoiceId: varchar("invoiceId", { length: 255 }),
  stripeInvoiceId: varchar("stripeInvoiceId", { length: 255 }),
  billingDate: timestamp("billingDate"),
  dueDate: timestamp("dueDate"),
  paidDate: timestamp("paidDate"),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const planFeatures = mysqlTable("planFeatures", {
  id: int("id").autoincrement().primaryKey(),
  planId: int("planId").notNull(),
  featureName: varchar("featureName", { length: 100 }).notNull(),
  featureDescription: text("featureDescription"),
  isIncluded: boolean("isIncluded").default(true).notNull(),
  limit: int("limit"), // -1 = unlimited
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// Types
export type SubscriptionPlan = typeof subscriptionPlans.$inferSelect;
export type InsertSubscriptionPlan = typeof subscriptionPlans.$inferInsert;
export type UserSubscription = typeof userSubscriptions.$inferSelect;
export type InsertUserSubscription = typeof userSubscriptions.$inferInsert;
export type BillingHistory = typeof billingHistory.$inferSelect;
export type InsertBillingHistory = typeof billingHistory.$inferInsert;
export type PlanFeature = typeof planFeatures.$inferSelect;
export type InsertPlanFeature = typeof planFeatures.$inferInsert;

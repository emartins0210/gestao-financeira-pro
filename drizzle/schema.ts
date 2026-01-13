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
  type: mysqlEnum("type", ["income", "expense", "transfer"]).notNull().default("income"),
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


/**
 * ==========================================
 * FASE 4: Cartões de Crédito e Contas
 * ==========================================
 */

export const creditCards = mysqlTable("creditCards", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  cardName: varchar("cardName", { length: 100 }).notNull(),
  cardNumber: varchar("cardNumber", { length: 255 }).notNull(), // Encrypted
  cardBrand: varchar("cardBrand", { length: 50 }).notNull(), // Visa, Mastercard, etc
  expiryMonth: int("expiryMonth").notNull(),
  expiryYear: int("expiryYear").notNull(),
  cvv: varchar("cvv", { length: 255 }), // Encrypted
  limit: decimal("limit", { precision: 12, scale: 2 }).notNull(),
  currentBalance: decimal("currentBalance", { precision: 12, scale: 2 }).default("0").notNull(),
  dueDay: int("dueDay").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const bankAccounts = mysqlTable("bankAccounts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  accountName: varchar("accountName", { length: 100 }).notNull(),
  bankCode: varchar("bankCode", { length: 10 }).notNull(),
  bankName: varchar("bankName", { length: 100 }).notNull(),
  accountNumber: varchar("accountNumber", { length: 255 }).notNull(), // Encrypted
  accountType: mysqlEnum("accountType", ["checking", "savings", "investment"]).notNull(),
  balance: decimal("balance", { precision: 12, scale: 2 }).default("0").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const creditCardInvoices = mysqlTable("creditCardInvoices", {
  id: int("id").autoincrement().primaryKey(),
  creditCardId: int("creditCardId").notNull(),
  month: int("month").notNull(),
  year: int("year").notNull(),
  totalAmount: decimal("totalAmount", { precision: 12, scale: 2 }).notNull(),
  minimumPayment: decimal("minimumPayment", { precision: 12, scale: 2 }).notNull(),
  dueDate: timestamp("dueDate").notNull(),
  status: mysqlEnum("status", ["open", "partial_paid", "paid"]).default("open").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const financialCalendar = mysqlTable("financialCalendar", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  eventType: mysqlEnum("eventType", ["bill_due", "salary", "investment_return", "expense", "custom"]).notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  amount: decimal("amount", { precision: 12, scale: 2 }),
  dueDate: timestamp("dueDate").notNull(),
  category: varchar("category", { length: 100 }),
  isRecurring: boolean("isRecurring").default(false).notNull(),
  recurringPattern: varchar("recurringPattern", { length: 50 }), // daily, weekly, monthly, yearly
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/**
 * ==========================================
 * FASE 5: Módulo PME - Estrutura Base
 * ==========================================
 */

export const companies = mysqlTable("companies", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  companyName: varchar("companyName", { length: 255 }).notNull(),
  cnpj: varchar("cnpj", { length: 20 }).notNull().unique(), // Encrypted
  legalName: varchar("legalName", { length: 255 }),
  industry: varchar("industry", { length: 100 }),
  foundedDate: timestamp("foundedDate"),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 2 }),
  zipCode: varchar("zipCode", { length: 10 }),
  phone: varchar("phone", { length: 20 }), // Encrypted
  email: varchar("email", { length: 320 }),
  website: varchar("website", { length: 255 }),
  taxRegime: mysqlEnum("taxRegime", ["simples", "lucro_real", "lucro_presumido"]).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const costCenters = mysqlTable("costCenters", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  centerName: varchar("centerName", { length: 100 }).notNull(),
  centerCode: varchar("centerCode", { length: 50 }).notNull().unique(),
  description: text("description"),
  budget: decimal("budget", { precision: 12, scale: 2 }),
  manager: varchar("manager", { length: 100 }),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const accountsPayable = mysqlTable("accountsPayable", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  supplierId: int("supplierId"),
  supplierName: varchar("supplierName", { length: 255 }).notNull(),
  invoiceNumber: varchar("invoiceNumber", { length: 50 }).notNull(),
  invoiceDate: timestamp("invoiceDate").notNull(),
  dueDate: timestamp("dueDate").notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  paidAmount: decimal("paidAmount", { precision: 12, scale: 2 }).default("0").notNull(),
  status: mysqlEnum("status", ["pending", "partial_paid", "paid", "overdue", "cancelled"]).default("pending").notNull(),
  costCenterId: int("costCenterId"),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const accountsReceivable = mysqlTable("accountsReceivable", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  clientId: int("clientId"),
  clientName: varchar("clientName", { length: 255 }).notNull(),
  invoiceNumber: varchar("invoiceNumber", { length: 50 }).notNull(),
  invoiceDate: timestamp("invoiceDate").notNull(),
  dueDate: timestamp("dueDate").notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  receivedAmount: decimal("receivedAmount", { precision: 12, scale: 2 }).default("0").notNull(),
  status: mysqlEnum("status", ["pending", "partial_paid", "paid", "overdue", "cancelled"]).default("pending").notNull(),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const suppliers = mysqlTable("suppliers", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  supplierName: varchar("supplierName", { length: 255 }).notNull(),
  cnpjCpf: varchar("cnpjCpf", { length: 20 }), // Encrypted
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }), // Encrypted
  address: text("address"),
  paymentTerms: varchar("paymentTerms", { length: 100 }),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const clients = mysqlTable("clients", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  clientName: varchar("clientName", { length: 255 }).notNull(),
  cnpjCpf: varchar("cnpjCpf", { length: 20 }), // Encrypted
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }), // Encrypted
  address: text("address"),
  creditLimit: decimal("creditLimit", { precision: 12, scale: 2 }),
  paymentTerms: varchar("paymentTerms", { length: 100 }),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/**
 * ==========================================
 * FASE 6: Módulo PME - Gestão Comercial
 * ==========================================
 */

export const quotes = mysqlTable("quotes", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  clientId: int("clientId").notNull(),
  quoteNumber: varchar("quoteNumber", { length: 50 }).notNull().unique(),
  quoteDate: timestamp("quoteDate").notNull(),
  expiryDate: timestamp("expiryDate").notNull(),
  totalAmount: decimal("totalAmount", { precision: 12, scale: 2 }).notNull(),
  status: mysqlEnum("status", ["draft", "sent", "accepted", "rejected", "expired"]).default("draft").notNull(),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const orders = mysqlTable("orders", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  clientId: int("clientId").notNull(),
  orderNumber: varchar("orderNumber", { length: 50 }).notNull().unique(),
  orderDate: timestamp("orderDate").notNull(),
  dueDate: timestamp("dueDate").notNull(),
  totalAmount: decimal("totalAmount", { precision: 12, scale: 2 }).notNull(),
  status: mysqlEnum("status", ["pending", "processing", "shipped", "delivered", "cancelled"]).default("pending").notNull(),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const salesCommissions = mysqlTable("salesCommissions", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  salesmanId: int("salesmanId").notNull(),
  orderId: int("orderId").notNull(),
  commissionPercentage: decimal("commissionPercentage", { precision: 5, scale: 2 }).notNull(),
  commissionAmount: decimal("commissionAmount", { precision: 12, scale: 2 }).notNull(),
  status: mysqlEnum("status", ["pending", "approved", "paid"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/**
 * ==========================================
 * FASE 7: Centro de Custos e Regime Contábil
 * ==========================================
 */

export const costCenterTransactions = mysqlTable("costCenterTransactions", {
  id: int("id").autoincrement().primaryKey(),
  costCenterId: int("costCenterId").notNull(),
  transactionId: int("transactionId").notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const accountingRegimes = mysqlTable("accountingRegimes", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  regimeType: mysqlEnum("regimeType", ["cash", "accrual"]).notNull(),
  effectiveDate: timestamp("effectiveDate").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

/**
 * ==========================================
 * FASE 9: Multimoedas
 * ==========================================
 */

export const currencies = mysqlTable("currencies", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 3 }).notNull().unique(), // BRL, USD, EUR, etc
  name: varchar("name", { length: 100 }).notNull(),
  symbol: varchar("symbol", { length: 10 }).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const exchangeRates = mysqlTable("exchangeRates", {
  id: int("id").autoincrement().primaryKey(),
  fromCurrency: varchar("fromCurrency", { length: 3 }).notNull(),
  toCurrency: varchar("toCurrency", { length: 3 }).notNull(),
  rate: decimal("rate", { precision: 12, scale: 6 }).notNull(),
  date: timestamp("date").notNull(),
  source: varchar("source", { length: 100 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const multiCurrencyTransactions = mysqlTable("multiCurrencyTransactions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  originalAmount: decimal("originalAmount", { precision: 12, scale: 2 }).notNull(),
  originalCurrency: varchar("originalCurrency", { length: 3 }).notNull(),
  convertedAmount: decimal("convertedAmount", { precision: 12, scale: 2 }).notNull(),
  convertedCurrency: varchar("convertedCurrency", { length: 3 }).notNull(),
  exchangeRate: decimal("exchangeRate", { precision: 12, scale: 6 }).notNull(),
  transactionId: int("transactionId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

/**
 * ==========================================
 * Types for new tables
 * ==========================================
 */

export type CreditCard = typeof creditCards.$inferSelect;
export type InsertCreditCard = typeof creditCards.$inferInsert;
export type BankAccount = typeof bankAccounts.$inferSelect;
export type InsertBankAccount = typeof bankAccounts.$inferInsert;
export type CreditCardInvoice = typeof creditCardInvoices.$inferSelect;
export type InsertCreditCardInvoice = typeof creditCardInvoices.$inferInsert;
export type FinancialCalendarEvent = typeof financialCalendar.$inferSelect;
export type InsertFinancialCalendarEvent = typeof financialCalendar.$inferInsert;

export type Company = typeof companies.$inferSelect;
export type InsertCompany = typeof companies.$inferInsert;
export type CostCenter = typeof costCenters.$inferSelect;
export type InsertCostCenter = typeof costCenters.$inferInsert;
export type AccountPayable = typeof accountsPayable.$inferSelect;
export type InsertAccountPayable = typeof accountsPayable.$inferInsert;
export type AccountReceivable = typeof accountsReceivable.$inferSelect;
export type InsertAccountReceivable = typeof accountsReceivable.$inferInsert;
export type Supplier = typeof suppliers.$inferSelect;
export type InsertSupplier = typeof suppliers.$inferInsert;
export type Client = typeof clients.$inferSelect;
export type InsertClient = typeof clients.$inferInsert;

export type Quote = typeof quotes.$inferSelect;
export type InsertQuote = typeof quotes.$inferInsert;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;
export type SalesCommission = typeof salesCommissions.$inferSelect;
export type InsertSalesCommission = typeof salesCommissions.$inferInsert;

export type CostCenterTransaction = typeof costCenterTransactions.$inferSelect;
export type InsertCostCenterTransaction = typeof costCenterTransactions.$inferInsert;
export type AccountingRegime = typeof accountingRegimes.$inferSelect;
export type InsertAccountingRegime = typeof accountingRegimes.$inferInsert;

export type Currency = typeof currencies.$inferSelect;
export type InsertCurrency = typeof currencies.$inferInsert;
export type ExchangeRate = typeof exchangeRates.$inferSelect;
export type InsertExchangeRate = typeof exchangeRates.$inferInsert;
export type MultiCurrencyTransaction = typeof multiCurrencyTransactions.$inferSelect;
export type InsertMultiCurrencyTransaction = typeof multiCurrencyTransactions.$inferInsert;


/**
 * ==========================================
 * FASE 12: Painel Administrativo
 * ==========================================
 */

/**
 * Administradores do sistema (Master e Secundários)
 */
export const administrators = mysqlTable("administrators", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(), // Referência ao usuário
  email: varchar("email", { length: 320 }).notNull().unique(),
  passwordHash: varchar("passwordHash", { length: 255 }).notNull(),
  role: mysqlEnum("role", ["master", "secondary"]).notNull(), // Master ou Secundário
  status: mysqlEnum("status", ["active", "inactive", "suspended"]).default("active").notNull(),
  lastLogin: timestamp("lastLogin"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Administrator = typeof administrators.$inferSelect;
export type InsertAdministrator = typeof administrators.$inferInsert;

/**
 * Permissões de administradores secundários
 */
export const adminPermissions = mysqlTable("adminPermissions", {
  id: int("id").autoincrement().primaryKey(),
  adminId: int("adminId").notNull(), // Referência ao administrador
  permission: varchar("permission", { length: 100 }).notNull(), // Ex: "view_users", "view_transactions", "view_revenue", etc
  canView: boolean("canView").default(false).notNull(),
  canExport: boolean("canExport").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AdminPermission = typeof adminPermissions.$inferSelect;
export type InsertAdminPermission = typeof adminPermissions.$inferInsert;

/**
 * Configurações do painel administrativo
 */
export const adminSettings = mysqlTable("adminSettings", {
  id: int("id").autoincrement().primaryKey(),
  settingKey: varchar("settingKey", { length: 100 }).notNull().unique(), // Ex: "email_morning_time", "email_evening_time"
  settingValue: text("settingValue").notNull(),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AdminSetting = typeof adminSettings.$inferSelect;
export type InsertAdminSetting = typeof adminSettings.$inferInsert;

/**
 * Logs de atividades do painel administrativo
 */
export const adminActivityLogs = mysqlTable("adminActivityLogs", {
  id: int("id").autoincrement().primaryKey(),
  adminId: int("adminId").notNull(), // Qual admin fez a ação
  action: varchar("action", { length: 100 }).notNull(), // Ex: "view_dashboard", "export_pdf", "change_password"
  resource: varchar("resource", { length: 100 }), // Ex: "users", "transactions", "revenue"
  details: text("details"), // Detalhes adicionais em JSON
  ipAddress: varchar("ipAddress", { length: 45 }),
  userAgent: text("userAgent"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AdminActivityLog = typeof adminActivityLogs.$inferSelect;
export type InsertAdminActivityLog = typeof adminActivityLogs.$inferInsert;

/**
 * Métricas de plataforma (cache para performance)
 */
export const platformMetrics = mysqlTable("platformMetrics", {
  id: int("id").autoincrement().primaryKey(),
  metricType: varchar("metricType", { length: 100 }).notNull(), // Ex: "active_users", "total_revenue", "transactions_count"
  metricValue: decimal("metricValue", { precision: 18, scale: 2 }).notNull(),
  period: mysqlEnum("period", ["hourly", "daily", "weekly", "monthly"]).notNull(),
  timestamp: timestamp("timestamp").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PlatformMetric = typeof platformMetrics.$inferSelect;
export type InsertPlatformMetric = typeof platformMetrics.$inferInsert;

/**
 * Relatórios agendados
 */
export const scheduledReports = mysqlTable("scheduledReports", {
  id: int("id").autoincrement().primaryKey(),
  adminId: int("adminId").notNull(), // Admin que criou o relatório
  reportType: varchar("reportType", { length: 100 }).notNull(), // Ex: "daily_summary", "weekly_analytics"
  schedule: varchar("schedule", { length: 100 }).notNull(), // Ex: "08:00", "18:00", "0 8 * * *" (cron)
  recipients: text("recipients").notNull(), // JSON array de emails
  format: mysqlEnum("format", ["pdf", "csv", "email"]).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  lastSentAt: timestamp("lastSentAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ScheduledReport = typeof scheduledReports.$inferSelect;
export type InsertScheduledReport = typeof scheduledReports.$inferInsert;

export type AdminActivityLog = typeof adminActivityLogs.$inferSelect;
export type InsertAdminActivityLog = typeof adminActivityLogs.$inferInsert;

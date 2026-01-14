import { eq, and, gte, lte, desc, sum, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, transactions, debts, vehicles, vehicleMaintenance,
  affiliates, masterAffiliates, affiliateClicks, affiliateSales, coupons,
  subscriptionPlans, userSubscriptions, billingHistory, planFeatures,
  financialGoals, goalProgress, spendingGoals, spendingAlerts
} from "../drizzle/schema";
import { ENV } from './_core/env';
import { encryptData, decryptData } from "./crypto";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ TRANSACTIONS ============

export async function createTransaction(userId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(transactions).values({
    userId,
    type: data.type,
    category: data.category,
    description: data.description,
    amount: data.amount,
    date: new Date(data.date),
    status: data.status || "completed",
  });
  
  return result;
}

export async function getTransactionsByUser(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(transactions)
    .where(eq(transactions.userId, userId))
    .orderBy(desc(transactions.date));
}

export async function getFinancialSummary(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const incomeResult = await db.select({ total: sum(transactions.amount) })
    .from(transactions)
    .where(and(
      eq(transactions.userId, userId),
      eq(transactions.type, "income")
    ));
  
  const expenseResult = await db.select({ total: sum(transactions.amount) })
    .from(transactions)
    .where(and(
      eq(transactions.userId, userId),
      eq(transactions.type, "expense")
    ));
  
  return {
    totalIncome: incomeResult[0]?.total || 0,
    totalExpense: expenseResult[0]?.total || 0,
  };
}

// ============ DEBTS ============

export async function createDebt(userId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(debts).values({
    userId,
    creditor: data.creditor,
    originalAmount: data.originalAmount,
    remainingAmount: data.remainingAmount,
    interestRate: data.interestRate || 0,
    dueDate: new Date(data.dueDate),
    status: data.status || "active",
    installments: data.installments || 1,
  });
}

export async function getDebtsByUser(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(debts)
    .where(eq(debts.userId, userId))
    .orderBy(desc(debts.dueDate));
}

// ============ VEHICLES ============

export async function createVehicle(userId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(vehicles).values({
    userId,
    brand: data.brand,
    model: data.model,
    year: data.year,
    licensePlate: data.licensePlate,
    purchasePrice: data.purchasePrice,
    currentValue: data.currentValue,
    mileage: data.mileage || 0,
  });
}

export async function getVehiclesByUser(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(vehicles)
    .where(eq(vehicles.userId, userId));
}

export async function addVehicleMaintenance(vehicleId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(vehicleMaintenance).values({
    vehicleId,
    type: data.type,
    description: data.description,
    cost: data.cost,
    date: new Date(data.date),
    mileage: data.mileage,
  });
}

// ============ AFFILIATES ============

export async function createAffiliate(userId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const { generateAffiliateCode } = await import("./crypto");
  
  return db.insert(affiliates).values({
    userId,
    masterAffiliateId: data.masterAffiliateId,
    commissionRate: data.commissionRate,
    affiliateCode: generateAffiliateCode(),
    status: "active",
  });
}

export async function getAffiliateByCode(affiliateCode: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(affiliates)
    .where(eq(affiliates.affiliateCode, affiliateCode))
    .limit(1);
  
  return result[0];
}

export async function getAffiliateByUserId(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(affiliates)
    .where(eq(affiliates.userId, userId))
    .limit(1);
  
  return result[0];
}

// ============ MASTER AFFILIATES ============

export async function createMasterAffiliate(userId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(masterAffiliates).values({
    userId,
    region: data.region,
    overridingCommissionRate: data.overridingCommissionRate,
    status: "active",
  });
}

export async function getMasterAffiliateByUserId(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(masterAffiliates)
    .where(eq(masterAffiliates.userId, userId))
    .limit(1);
  
  return result[0];
}

// ============ AFFILIATE CLICKS ============

export async function recordAffiliateClick(affiliateId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const { generateCookieId } = await import("./crypto");
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 90); // 90 days
  
  return db.insert(affiliateClicks).values({
    affiliateId,
    cookieId: generateCookieId(),
    ipAddress: data.ipAddress,
    userAgent: data.userAgent,
    referrer: data.referrer,
    expiresAt,
  });
}

export async function getAffiliateClicksByAffiliateId(affiliateId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(affiliateClicks)
    .where(eq(affiliateClicks.affiliateId, affiliateId))
    .orderBy(desc(affiliateClicks.createdAt));
}

// ============ AFFILIATE SALES ============

export async function recordAffiliateSale(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const { calculateCommission, calculateOverridingCommission } = await import("./crypto");
  
  const affiliate = await db.select().from(affiliates)
    .where(eq(affiliates.id, data.affiliateId as number))
    .limit(1);
  
  if (!affiliate[0]) throw new Error("Affiliate not found");
  
  const affiliateCommission = calculateCommission(
    parseFloat(data.saleAmount), 
    parseFloat(affiliate[0].commissionRate)
  );
  let masterCommission = 0;
  
  if (affiliate[0].masterAffiliateId) {
    const master = await db.select().from(masterAffiliates)
      .where(eq(masterAffiliates.id, affiliate[0].masterAffiliateId))
      .limit(1);
    
    if (master[0]) {
      masterCommission = calculateOverridingCommission(
        parseFloat(data.saleAmount), 
        parseFloat(master[0].overridingCommissionRate)
      );
    }
  }
  
  return db.insert(affiliateSales).values({
    affiliateId: data.affiliateId as number,
    masterAffiliateId: affiliate[0].masterAffiliateId || undefined,
    clickId: data.clickId as number | undefined,
    saleAmount: data.saleAmount,
    affiliateCommission: affiliateCommission.toString(),
    masterCommission: masterCommission.toString(),
    cupomCode: data.cupomCode,
    status: "pending",
  });
}

export async function getAffiliateSalesByAffiliateId(affiliateId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(affiliateSales)
    .where(eq(affiliateSales.affiliateId, affiliateId))
    .orderBy(desc(affiliateSales.createdAt));
}

// ============ COUPONS ============

export async function createCoupon(affiliateId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const { generateCouponCode } = await import("./crypto");
  
  return db.insert(coupons).values({
    affiliateId,
    code: generateCouponCode(),
    discountPercentage: data.discountPercentage,
    maxUses: data.maxUses || undefined,
    expiresAt: data.expiresAt ? new Date(data.expiresAt) : undefined,
    status: "active",
  });
}

export async function getCouponsByAffiliateId(affiliateId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(coupons)
    .where(eq(coupons.affiliateId, affiliateId))
    .orderBy(desc(coupons.createdAt));
}


// Export getDb como db para compatibilidade
export { getDb as db };


// ============ SUBSCRIPTION PLANS ============

export async function getSubscriptionPlans() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(subscriptionPlans)
    .where(eq(subscriptionPlans.isActive, true))
    .orderBy(subscriptionPlans.monthlyPrice);
}

export async function getSubscriptionPlanById(planId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(subscriptionPlans)
    .where(eq(subscriptionPlans.id, planId))
    .limit(1);
}

export async function getPlanFeatures(planId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(planFeatures)
    .where(eq(planFeatures.planId, planId));
}

// ============ USER SUBSCRIPTIONS ============

export async function getUserSubscription(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(userSubscriptions)
    .where(and(
      eq(userSubscriptions.userId, userId),
      eq(userSubscriptions.status, "active")
    ))
    .limit(1);
}

export async function createUserSubscription(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(userSubscriptions).values({
    userId: data.userId,
    planId: data.planId,
    stripeSubscriptionId: data.stripeSubscriptionId,
    status: "active",
    currentPeriodStart: new Date(),
    currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 dias
  });
}

export async function updateUserSubscription(subscriptionId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.update(userSubscriptions)
    .set(data)
    .where(eq(userSubscriptions.id, subscriptionId));
}

// ============ BILLING HISTORY ============

export async function createBillingRecord(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(billingHistory).values({
    userId: data.userId,
    subscriptionId: data.subscriptionId,
    planId: data.planId,
    amount: data.amount,
    currency: data.currency || "BRL",
    status: data.status || "pending",
    invoiceId: data.invoiceId,
    stripeInvoiceId: data.stripeInvoiceId,
    billingDate: new Date(),
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 dias
    description: data.description,
  });
}

export async function getBillingHistory(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(billingHistory)
    .where(eq(billingHistory.userId, userId))
    .orderBy(desc(billingHistory.createdAt));
}


// ============ SPENDING GOALS ============

export async function getSpendingGoals(userId: number, month: number, year: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(spendingGoals)
    .where(and(
      eq(spendingGoals.userId, userId),
      eq(spendingGoals.currentMonth, month),
      eq(spendingGoals.currentYear, year)
    ));
}

export async function createSpendingGoal(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(spendingGoals).values({
    userId: data.userId,
    category: data.category,
    monthlyLimit: data.monthlyLimit,
    currentMonth: data.currentMonth,
    currentYear: data.currentYear,
    alertThreshold: data.alertThreshold || 80,
    status: "active",
  });
  
  return result;
}

export async function updateSpendingGoalSpent(goalId: number, amount: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.update(spendingGoals)
    .set({ currentSpent: sql`${spendingGoals.currentSpent} + ${amount}` })
    .where(eq(spendingGoals.id, goalId));
}

export async function getSpendingAlerts(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(spendingAlerts)
    .where(eq(spendingAlerts.userId, userId))
    .orderBy(desc(spendingAlerts.createdAt));
}

export async function createSpendingAlert(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(spendingAlerts).values({
    userId: data.userId,
    goalId: data.goalId,
    category: data.category,
    percentageReached: data.percentageReached,
    currentSpent: data.currentSpent,
    monthlyLimit: data.monthlyLimit,
    alertType: data.alertType,
    sentVia: data.sentVia || "email",
  });
}

export async function checkSpendingLimits(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const today = new Date();
  const month = today.getMonth() + 1;
  const year = today.getFullYear();

  const goals = await getSpendingGoals(userId, month, year);
  const alerts: any[] = [];

  for (const goal of goals) {
    const percentageUsed = (Number(goal.currentSpent) / Number(goal.monthlyLimit)) * 100;

    if (percentageUsed >= 100) {
      alerts.push({
        type: "critical",
        percentage: 100,
        goal,
      });
    } else if (percentageUsed >= goal.alertThreshold) {
      alerts.push({
        type: "warning",
        percentage: Math.round(percentageUsed),
        goal,
      });
    }
  }

  return alerts;
}

// ============ FINANCIAL GOALS ============

export async function getFinancialGoals(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(financialGoals)
    .where(eq(financialGoals.userId, userId))
    .orderBy(desc(financialGoals.priority));
}

export async function createFinancialGoal(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(financialGoals).values({
    userId: data.userId,
    name: data.name,
    description: data.description,
    type: data.type,
    targetAmount: data.targetAmount,
    category: data.category,
    startDate: new Date(data.startDate),
    targetDate: new Date(data.targetDate),
    priority: data.priority || "medium",
    status: "active",
  });
}

export async function updateFinancialGoal(goalId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.update(financialGoals)
    .set(data)
    .where(eq(financialGoals.id, goalId));
}

export async function getGoalProgress(goalId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(goalProgress)
    .where(eq(goalProgress.goalId, goalId))
    .orderBy(desc(goalProgress.createdAt));
}

export async function recordGoalProgress(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(goalProgress).values({
    goalId: data.goalId,
    userId: data.userId,
    previousAmount: data.previousAmount,
    newAmount: data.newAmount,
    changeAmount: data.changeAmount,
    note: data.note,
  });
}

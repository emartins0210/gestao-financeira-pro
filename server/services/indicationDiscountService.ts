import { db } from "../db";
import { users, affiliateSales } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

interface IndicationDiscount {
  indicatorId: number;
  indicatedUserId: number;
  discountPercent: number;
  isActive: boolean;
}

/**
 * Calcula o desconto acumulativo baseado em indicações ativas
 * Máximo 10 indicações = 100% desconto (mensalidade zerada)
 */
export async function calculateIndicationDiscount(
  userId: number
): Promise<{ totalDiscount: number; indicationCount: number }> {
  // Buscar todas as indicações ativas do usuário
  const indications = await db
    .select()
    .from(affiliateSales)
    .where(eq(affiliateSales.customerId, userId));

  // Contar indicações ativas (clientes que ainda estão na plataforma)
  let activeIndicationCount = 0;

  for (const indication of indications) {
    const customer = await db
      .select()
      .from(users)
      .where(eq(users.id, indication.customerId))
      .limit(1);

    if (customer.length && customer[0].isActive) {
      activeIndicationCount++;
    }
  }

  // Calcular desconto: 10% por indicação, máximo 100%
  const totalDiscount = Math.min(activeIndicationCount * 10, 100);

  return {
    totalDiscount,
    indicationCount: activeIndicationCount,
  };
}

/**
 * Aplicar desconto de indicação no preço final
 */
export function applyIndicationDiscount(
  originalPrice: number,
  discountPercent: number
): number {
  const discountAmount = (originalPrice * discountPercent) / 100;
  return Math.max(originalPrice - discountAmount, 0);
}

/**
 * Registrar indicação quando novo usuário é criado via link
 */
export async function registerIndication(
  indicatorId: number,
  indicatedUserId: number
): Promise<IndicationDiscount> {
  // Verificar se já existe indicação
  const existingIndication = await db
    .select()
    .from(affiliateSales)
    .where(eq(affiliateSales.customerId, indicatedUserId))
    .limit(1);

  if (existingIndication.length) {
    return {
      indicatorId,
      indicatedUserId,
      discountPercent: 10,
      isActive: true,
    };
  }

  // Registrar nova indicação
  await db.insert(affiliateSales).values({
    affiliateId: indicatorId,
    customerId: indicatedUserId,
    amount: 0,
    commission: 0,
    commissionRate: 10, // 10% desconto
    status: "indication",
    createdAt: new Date(),
  });

  return {
    indicatorId,
    indicatedUserId,
    discountPercent: 10,
    isActive: true,
  };
}

/**
 * Cancelar indicação quando usuário indicado é deletado ou inativo
 */
export async function cancelIndication(indicatedUserId: number): Promise<void> {
  // Atualizar status para inativo
  await db
    .update(affiliateSales)
    .set({ status: "cancelled" })
    .where(eq(affiliateSales.customerId, indicatedUserId));
}

/**
 * Obter histórico de indicações do usuário
 */
export async function getIndicationHistory(userId: number) {
  const indications = await db
    .select()
    .from(affiliateSales)
    .where(eq(affiliateSales.affiliateId, userId));

  const indicationDetails = await Promise.all(
    indications.map(async (indication) => {
      const customer = await db
        .select()
        .from(users)
        .where(eq(users.id, indication.customerId))
        .limit(1);

      return {
        indicatedUser: customer[0],
        discountPercent: indication.commissionRate,
        isActive: indication.status === "indication",
        createdAt: indication.createdAt,
      };
    })
  );

  return indicationDetails;
}

/**
 * Calcular economia total do usuário com descontos de indicação
 */
export async function calculateTotalSavings(
  userId: number,
  monthlyPlanPrice: number
): Promise<{ totalSavings: number; discountPercent: number; finalPrice: number }> {
  const { totalDiscount } = await calculateIndicationDiscount(userId);
  const finalPrice = applyIndicationDiscount(monthlyPlanPrice, totalDiscount);
  const totalSavings = monthlyPlanPrice - finalPrice;

  return {
    totalSavings,
    discountPercent: totalDiscount,
    finalPrice,
  };
}

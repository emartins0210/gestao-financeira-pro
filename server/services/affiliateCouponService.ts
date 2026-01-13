import { db } from "../db";
import { stripeCoupons } from "../../drizzle/schema";
import { eq } from "drizzle-orm";
import crypto from "crypto";

interface AffiliateCoupon {
  code: string;
  affiliateId: number;
  discountPercent: number;
  isActive: boolean;
  createdAt: Date;
  usageCount: number;
}

/**
 * Gerar cupom único para afiliado
 */
export async function generateAffiliateCoupon(
  affiliateId: number,
  discountPercent: number = 0
): Promise<AffiliateCoupon> {
  // Gerar código único
  const code = `AFF-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;

  // Verificar se já existe cupom para este afiliado
  const existingCoupon = await db
    .select()
    .from(stripeCoupons)
    .where(eq(stripeCoupons.affiliateId, affiliateId))
    .limit(1);

  if (existingCoupon.length) {
    return {
      code: existingCoupon[0].code,
      affiliateId,
      discountPercent: existingCoupon[0].discountPercent || 0,
      isActive: existingCoupon[0].isActive,
      createdAt: existingCoupon[0].createdAt,
      usageCount: 0,
    };
  }

  // Criar novo cupom
  const result = await db.insert(stripeCoupons).values({
    code,
    discountPercent,
    affiliateId,
    isActive: true,
    createdAt: new Date(),
  });

  return {
    code,
    affiliateId,
    discountPercent,
    isActive: true,
    createdAt: new Date(),
    usageCount: 0,
  };
}

/**
 * Obter cupom do afiliado
 */
export async function getAffiliateCoupon(
  affiliateId: number
): Promise<AffiliateCoupon | null> {
  const coupon = await db
    .select()
    .from(stripeCoupons)
    .where(eq(stripeCoupons.affiliateId, affiliateId))
    .limit(1);

  if (!coupon.length) {
    return null;
  }

  return {
    code: coupon[0].code,
    affiliateId,
    discountPercent: coupon[0].discountPercent || 0,
    isActive: coupon[0].isActive,
    createdAt: coupon[0].createdAt,
    usageCount: 0,
  };
}

/**
 * Validar cupom do afiliado
 */
export async function validateAffiliateCoupon(
  code: string
): Promise<{ valid: boolean; affiliateId?: number; discount?: number }> {
  const coupon = await db
    .select()
    .from(stripeCoupons)
    .where(eq(stripeCoupons.code, code))
    .limit(1);

  if (!coupon.length || !coupon[0].isActive) {
    return { valid: false };
  }

  return {
    valid: true,
    affiliateId: coupon[0].affiliateId,
    discount: coupon[0].discountPercent,
  };
}

/**
 * Ativar/Desativar cupom
 */
export async function toggleCouponStatus(
  code: string,
  isActive: boolean
): Promise<void> {
  await db
    .update(stripeCoupons)
    .set({ isActive })
    .where(eq(stripeCoupons.code, code));
}

/**
 * Obter cupom por código
 */
export async function getCouponByCode(code: string): Promise<AffiliateCoupon | null> {
  const coupon = await db
    .select()
    .from(stripeCoupons)
    .where(eq(stripeCoupons.code, code))
    .limit(1);

  if (!coupon.length) {
    return null;
  }

  return {
    code: coupon[0].code,
    affiliateId: coupon[0].affiliateId,
    discountPercent: coupon[0].discountPercent || 0,
    isActive: coupon[0].isActive,
    createdAt: coupon[0].createdAt,
    usageCount: 0,
  };
}

/**
 * Gerar link de checkout com cupom
 */
export function generateCheckoutLinkWithCoupon(
  couponCode: string,
  planId: string
): string {
  const baseUrl = process.env.VITE_APP_URL || "https://gestorfin.com.br";
  return `${baseUrl}/checkout?plan=${planId}&coupon=${couponCode}`;
}

/**
 * Calcular preço final com desconto do cupom
 */
export function calculateDiscountedPrice(
  originalPrice: number,
  discountPercent: number
): number {
  const discountAmount = (originalPrice * discountPercent) / 100;
  return Math.max(originalPrice - discountAmount, 0);
}

import crypto from "crypto";

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || "your-256-bit-key-here-32-chars-long!";
const ALGORITHM = "aes-256-cbc";

// Ensure key is exactly 32 bytes for AES-256
const key = crypto.scryptSync(ENCRYPTION_KEY, "salt", 32);

/**
 * Encrypts sensitive data using AES-256-CBC
 */
export function encryptData(data: string): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  
  let encrypted = cipher.update(data, "utf-8", "hex");
  encrypted += cipher.final("hex");
  
  // Prepend IV to encrypted data
  return iv.toString("hex") + ":" + encrypted;
}

/**
 * Decrypts data encrypted with encryptData
 */
export function decryptData(encryptedData: string): string {
  const [ivHex, encrypted] = encryptedData.split(":");
  
  if (!ivHex || !encrypted) {
    throw new Error("Invalid encrypted data format");
  }
  
  const iv = Buffer.from(ivHex, "hex");
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  
  let decrypted = decipher.update(encrypted, "hex", "utf-8");
  decrypted += decipher.final("utf-8");
  
  return decrypted;
}

/**
 * Generates a random affiliate code
 */
export function generateAffiliateCode(): string {
  return crypto.randomBytes(6).toString("hex").toUpperCase();
}

/**
 * Generates a random coupon code
 */
export function generateCouponCode(): string {
  return "COUPON-" + crypto.randomBytes(8).toString("hex").toUpperCase();
}

/**
 * Generates a cookie ID for affiliate tracking
 */
export function generateCookieId(): string {
  return crypto.randomUUID();
}

/**
 * Calculates commission based on sale amount and commission rate
 */
export function calculateCommission(saleAmount: number, commissionRate: number): number {
  const rate = Math.min(Math.max(commissionRate, 0), 100) / 100;
  return Math.round(saleAmount * rate * 100) / 100;
}

/**
 * Calculates overriding commission for master affiliates
 */
export function calculateOverridingCommission(
  teamSalesAmount: number,
  overridingRate: number
): number {
  const rate = Math.min(Math.max(overridingRate, 0), 100) / 100;
  return Math.round(teamSalesAmount * rate * 100) / 100;
}

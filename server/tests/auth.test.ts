import { describe, it, expect, beforeEach } from "vitest";
import bcrypt from "bcrypt";

describe("Authentication Tests", () => {
  describe("Password Hashing", () => {
    it("should hash a password correctly", async () => {
      const password = "testPassword123!";
      const hashedPassword = await bcrypt.hash(password, 10);

      expect(hashedPassword).toBeDefined();
      expect(hashedPassword).not.toBe(password);
      expect(hashedPassword.length).toBeGreaterThan(password.length);
    });

    it("should verify a correct password", async () => {
      const password = "testPassword123!";
      const hashedPassword = await bcrypt.hash(password, 10);
      const isMatch = await bcrypt.compare(password, hashedPassword);

      expect(isMatch).toBe(true);
    });

    it("should not verify an incorrect password", async () => {
      const password = "testPassword123!";
      const wrongPassword = "wrongPassword123!";
      const hashedPassword = await bcrypt.hash(password, 10);
      const isMatch = await bcrypt.compare(wrongPassword, hashedPassword);

      expect(isMatch).toBe(false);
    });
  });

  describe("Email Validation", () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    it("should validate a correct email", () => {
      const email = "test@example.com";
      expect(emailRegex.test(email)).toBe(true);
    });

    it("should reject an invalid email", () => {
      const invalidEmails = [
        "test@",
        "@example.com",
        "test.example.com",
        "test @example.com",
      ];

      invalidEmails.forEach((email) => {
        expect(emailRegex.test(email)).toBe(false);
      });
    });
  });

  describe("Session Management", () => {
    it("should create a valid session token", () => {
      const token = Math.random().toString(36).substr(2);
      expect(token).toBeDefined();
      expect(token.length).toBeGreaterThan(0);
    });

    it("should validate token format", () => {
      const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9";
      const jwtRegex = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;

      expect(jwtRegex.test(token)).toBe(true);
    });
  });
});

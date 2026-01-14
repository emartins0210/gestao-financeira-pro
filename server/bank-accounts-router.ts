import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { db } from "./db";
import { bankAccounts } from "../drizzle/schema";
import { eq } from "drizzle-orm";

export const bankAccountsRouter = router({
  createAccount: protectedProcedure
    .input(
      z.object({
        accountName: z.string().min(1, "Nome da conta é obrigatório"),
        bankName: z.string().min(1, "Nome do banco é obrigatório"),
        accountNumber: z.string().min(1, "Número da conta é obrigatório"),
        accountType: z.enum(["checking", "savings", "investment"]),
        initialBalance: z.number().default(0),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const result = await db
        .insert(bankAccounts)
        .values({
          userId: ctx.user.id,
          accountName: input.accountName,
          bankName: input.bankName,
          accountNumber: input.accountNumber,
          accountType: input.accountType,
          balance: input.initialBalance,
          status: "active",
          createdAt: new Date(),
          updatedAt: new Date(),
        });

      return {
        id: result.insertId,
        message: "Conta bancária adicionada com sucesso",
      };
    }),

  getAccounts: protectedProcedure.query(async ({ ctx }) => {
    const accounts = await db
      .select()
      .from(bankAccounts)
      .where(eq(bankAccounts.userId, ctx.user.id));

    return accounts.map((account) => ({
      id: account.id,
      accountName: account.accountName,
      bankName: account.bankName,
      accountNumber: account.accountNumber,
      accountType: account.accountType,
      balance: account.balance,
      status: account.status,
    }));
  }),

  getBalance: protectedProcedure
    .input(z.object({ accountId: z.number() }))
    .query(async ({ ctx, input }) => {
      const account = await db
        .select()
        .from(bankAccounts)
        .where(eq(bankAccounts.id, input.accountId));

      if (!account.length || account[0].userId !== ctx.user.id) {
        throw new Error("Conta não encontrada");
      }

      return {
        accountId: account[0].id,
        balance: account[0].balance,
        accountName: account[0].accountName,
      };
    }),

  updateAccount: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        accountName: z.string().optional(),
        balance: z.number().optional(),
        status: z.enum(["active", "inactive", "closed"]).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...updateData } = input;

      await db
        .update(bankAccounts)
        .set({
          ...updateData,
          updatedAt: new Date(),
        })
        .where(eq(bankAccounts.id, id));

      return { message: "Conta atualizada com sucesso" };
    }),

  deleteAccount: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await db.delete(bankAccounts).where(eq(bankAccounts.id, input.id));

      return { message: "Conta removida com sucesso" };
    }),

  getTotalBalance: protectedProcedure.query(async ({ ctx }) => {
    const accounts = await db
      .select()
      .from(bankAccounts)
      .where(eq(bankAccounts.userId, ctx.user.id));

    const totalBalance = accounts.reduce((sum, account) => sum + account.balance, 0);

    return {
      totalBalance,
      accountCount: accounts.length,
      accounts: accounts.map((a) => ({
        id: a.id,
        accountName: a.accountName,
        balance: a.balance,
      })),
    };
  }),
});

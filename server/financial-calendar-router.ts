import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { db } from "./db";
import { financialCalendar } from "../drizzle/schema";
import { eq, and, gte, lte } from "drizzle-orm";

export const financialCalendarRouter = router({
  createEvent: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1, "Título é obrigatório"),
        description: z.string().optional(),
        eventDate: z.date(),
        eventType: z.enum([
          "payment",
          "invoice",
          "salary",
          "investment",
          "expense",
          "reminder",
        ]),
        amount: z.number().optional(),
        status: z.enum(["pending", "completed", "cancelled"]).default("pending"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const result = await db
        .insert(financialCalendar)
        .values({
          userId: ctx.user.id,
          title: input.title,
          description: input.description,
          eventDate: input.eventDate,
          eventType: input.eventType,
          amount: input.amount,
          status: input.status,
          createdAt: new Date(),
          updatedAt: new Date(),
        });

      return {
        id: result.insertId,
        message: "Evento adicionado ao calendário",
      };
    }),

  getEvents: protectedProcedure
    .input(
      z.object({
        startDate: z.date().optional(),
        endDate: z.date().optional(),
        eventType: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      let query = db
        .select()
        .from(financialCalendar)
        .where(eq(financialCalendar.userId, ctx.user.id));

      if (input.startDate && input.endDate) {
        query = query.where(
          and(
            gte(financialCalendar.eventDate, input.startDate),
            lte(financialCalendar.eventDate, input.endDate)
          )
        );
      }

      const events = await query;

      return events.map((event) => ({
        id: event.id,
        title: event.title,
        description: event.description,
        eventDate: event.eventDate,
        eventType: event.eventType,
        amount: event.amount,
        status: event.status,
      }));
    }),

  getUpcomingEvents: protectedProcedure
    .input(z.object({ days: z.number().default(30) }))
    .query(async ({ ctx, input }) => {
      const today = new Date();
      const futureDate = new Date(today.getTime() + input.days * 24 * 60 * 60 * 1000);

      const events = await db
        .select()
        .from(financialCalendar)
        .where(
          and(
            eq(financialCalendar.userId, ctx.user.id),
            gte(financialCalendar.eventDate, today),
            lte(financialCalendar.eventDate, futureDate),
            eq(financialCalendar.status, "pending")
          )
        );

      return events.map((event) => ({
        id: event.id,
        title: event.title,
        eventDate: event.eventDate,
        eventType: event.eventType,
        amount: event.amount,
      }));
    }),

  updateEvent: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        title: z.string().optional(),
        description: z.string().optional(),
        eventDate: z.date().optional(),
        amount: z.number().optional(),
        status: z.enum(["pending", "completed", "cancelled"]).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...updateData } = input;

      await db
        .update(financialCalendar)
        .set({
          ...updateData,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(financialCalendar.id, id),
            eq(financialCalendar.userId, ctx.user.id)
          )
        );

      return { message: "Evento atualizado com sucesso" };
    }),

  deleteEvent: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await db
        .delete(financialCalendar)
        .where(
          and(
            eq(financialCalendar.id, input.id),
            eq(financialCalendar.userId, ctx.user.id)
          )
        );

      return { message: "Evento removido com sucesso" };
    }),

  getEventStats: protectedProcedure.query(async ({ ctx }) => {
    const events = await db
      .select()
      .from(financialCalendar)
      .where(eq(financialCalendar.userId, ctx.user.id));

    const totalEvents = events.length;
    const pendingEvents = events.filter((e) => e.status === "pending").length;
    const completedEvents = events.filter((e) => e.status === "completed").length;
    const totalAmount = events.reduce((sum, e) => sum + (e.amount || 0), 0);

    return {
      totalEvents,
      pendingEvents,
      completedEvents,
      totalAmount,
    };
  }),
});

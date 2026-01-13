import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { db } from "../db";
import { administrators, adminPermissions, adminSettings, adminActivityLogs } from "../../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";
import bcrypt from "bcrypt";

/**
 * Router para gerenciamento de administradores e permissões
 */
export const adminRouter = router({
  /**
   * Criar novo administrador (Master ou Secundário)
   */
  createAdmin: publicProcedure
    .input(
      z.object({
        userId: z.number(),
        email: z.string().email(),
        password: z.string().min(8),
        role: z.enum(["master", "secondary"]),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const passwordHash = await bcrypt.hash(input.password, 10);

        const result = await db.insert(administrators).values({
          userId: input.userId,
          email: input.email,
          passwordHash,
          role: input.role,
          status: "active",
        });

        // Se for secundário, criar permissões padrão (sem acesso sensível)
        if (input.role === "secondary") {
          const defaultPermissions = [
            { permission: "view_users", canView: true, canExport: false },
            { permission: "view_transactions", canView: true, canExport: false },
            { permission: "view_analytics", canView: true, canExport: false },
            { permission: "view_revenue", canView: false, canExport: false }, // Sensível
          ];

          for (const perm of defaultPermissions) {
            await db.insert(adminPermissions).values({
              adminId: result[0],
              permission: perm.permission,
              canView: perm.canView,
              canExport: perm.canExport,
            });
          }
        }

        return { success: true, adminId: result[0] };
      } catch (error) {
        throw new Error(`Erro ao criar administrador: ${error}`);
      }
    }),

  /**
   * Listar todos os administradores
   */
  listAdmins: publicProcedure.query(async () => {
    try {
      const admins = await db.select().from(administrators);
      return admins;
    } catch (error) {
      throw new Error(`Erro ao listar administradores: ${error}`);
    }
  }),

  /**
   * Obter detalhes de um administrador
   */
  getAdmin: publicProcedure
    .input(z.object({ adminId: z.number() }))
    .query(async ({ input }) => {
      try {
        const admin = await db
          .select()
          .from(administrators)
          .where(eq(administrators.id, input.adminId));

        if (!admin.length) {
          throw new Error("Administrador não encontrado");
        }

        // Se for secundário, obter permissões
        let permissions = [];
        if (admin[0].role === "secondary") {
          permissions = await db
            .select()
            .from(adminPermissions)
            .where(eq(adminPermissions.adminId, input.adminId));
        }

        return { ...admin[0], permissions };
      } catch (error) {
        throw new Error(`Erro ao obter administrador: ${error}`);
      }
    }),

  /**
   * Atualizar email do administrador
   */
  updateAdminEmail: publicProcedure
    .input(
      z.object({
        adminId: z.number(),
        newEmail: z.string().email(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Verificar se email já existe
        const existing = await db
          .select()
          .from(administrators)
          .where(eq(administrators.email, input.newEmail));

        if (existing.length > 0) {
          throw new Error("Este email já está em uso");
        }

        await db
          .update(administrators)
          .set({ email: input.newEmail })
          .where(eq(administrators.id, input.adminId));

        return { success: true };
      } catch (error) {
        throw new Error(`Erro ao atualizar email: ${error}`);
      }
    }),

  /**
   * Atualizar senha do administrador
   */
  updateAdminPassword: publicProcedure
    .input(
      z.object({
        adminId: z.number(),
        currentPassword: z.string(),
        newPassword: z.string().min(8),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const admin = await db
          .select()
          .from(administrators)
          .where(eq(administrators.id, input.adminId));

        if (!admin.length) {
          throw new Error("Administrador não encontrado");
        }

        // Verificar senha atual
        const passwordMatch = await bcrypt.compare(
          input.currentPassword,
          admin[0].passwordHash
        );

        if (!passwordMatch) {
          throw new Error("Senha atual incorreta");
        }

        // Hash da nova senha
        const newPasswordHash = await bcrypt.hash(input.newPassword, 10);

        await db
          .update(administrators)
          .set({ passwordHash: newPasswordHash })
          .where(eq(administrators.id, input.adminId));

        return { success: true };
      } catch (error) {
        throw new Error(`Erro ao atualizar senha: ${error}`);
      }
    }),

  /**
   * Atualizar permissões de administrador secundário
   */
  updateAdminPermissions: publicProcedure
    .input(
      z.object({
        adminId: z.number(),
        permissions: z.array(
          z.object({
            permission: z.string(),
            canView: z.boolean(),
            canExport: z.boolean(),
          })
        ),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Deletar permissões antigas
        await db
          .delete(adminPermissions)
          .where(eq(adminPermissions.adminId, input.adminId));

        // Inserir novas permissões
        for (const perm of input.permissions) {
          await db.insert(adminPermissions).values({
            adminId: input.adminId,
            permission: perm.permission,
            canView: perm.canView,
            canExport: perm.canExport,
          });
        }

        return { success: true };
      } catch (error) {
        throw new Error(`Erro ao atualizar permissões: ${error}`);
      }
    }),

  /**
   * Desativar/Ativar administrador
   */
  toggleAdminStatus: publicProcedure
    .input(
      z.object({
        adminId: z.number(),
        status: z.enum(["active", "inactive", "suspended"]),
      })
    )
    .mutation(async ({ input }) => {
      try {
        await db
          .update(administrators)
          .set({ status: input.status })
          .where(eq(administrators.id, input.adminId));

        return { success: true };
      } catch (error) {
        throw new Error(`Erro ao atualizar status: ${error}`);
      }
    }),

  /**
   * Registrar atividade de admin
   */
  logActivity: publicProcedure
    .input(
      z.object({
        adminId: z.number(),
        action: z.string(),
        resource: z.string().optional(),
        details: z.string().optional(),
        ipAddress: z.string().optional(),
        userAgent: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        await db.insert(adminActivityLogs).values({
          adminId: input.adminId,
          action: input.action,
          resource: input.resource,
          details: input.details,
          ipAddress: input.ipAddress,
          userAgent: input.userAgent,
        });

        return { success: true };
      } catch (error) {
        throw new Error(`Erro ao registrar atividade: ${error}`);
      }
    }),

  /**
   * Obter logs de atividade
   */
  getActivityLogs: publicProcedure
    .input(
      z.object({
        adminId: z.number().optional(),
        limit: z.number().default(100),
      })
    )
    .query(async ({ input }) => {
      try {
        let query = db
          .select()
          .from(adminActivityLogs)
          .orderBy(desc(adminActivityLogs.createdAt))
          .limit(input.limit);

        if (input.adminId) {
          query = query.where(eq(adminActivityLogs.adminId, input.adminId));
        }

        return await query;
      } catch (error) {
        throw new Error(`Erro ao obter logs: ${error}`);
      }
    }),

  /**
   * Obter/Atualizar configurações do painel
   */
  getSettings: publicProcedure.query(async () => {
    try {
      const settings = await db.select().from(adminSettings);
      return settings;
    } catch (error) {
      throw new Error(`Erro ao obter configurações: ${error}`);
    }
  }),

  updateSetting: publicProcedure
    .input(
      z.object({
        settingKey: z.string(),
        settingValue: z.string(),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Verificar se já existe
        const existing = await db
          .select()
          .from(adminSettings)
          .where(eq(adminSettings.settingKey, input.settingKey));

        if (existing.length > 0) {
          await db
            .update(adminSettings)
            .set({
              settingValue: input.settingValue,
              description: input.description,
            })
            .where(eq(adminSettings.settingKey, input.settingKey));
        } else {
          await db.insert(adminSettings).values({
            settingKey: input.settingKey,
            settingValue: input.settingValue,
            description: input.description,
          });
        }

        return { success: true };
      } catch (error) {
        throw new Error(`Erro ao atualizar configuração: ${error}`);
      }
    }),
});

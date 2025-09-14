import { z } from "zod";
import { createTRPCRouter, protectedProcedure, publicProcedure } from "~/server/api/trpc";
import bcrypt from "bcryptjs";

export const userRouter = createTRPCRouter({
  // Get current user profile
  getProfile: protectedProcedure.query(async ({ ctx }) => {
    const user = await ctx.prisma.user.findUnique({
      where: { id: ctx.session.user.id },
      include: {
        subscriptions: {
          include: { plan: true },
          where: { status: "ACTIVE" },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
        organizations: {
          include: { organization: true },
        },
      },
    });
    return user;
  }),

  // Update user profile
  updateProfile: protectedProcedure
    .input(
      z.object({
        firstName: z.string().optional(),
        lastName: z.string().optional(),
        username: z.string().optional(),
        bio: z.string().optional(),
        phone: z.string().optional(),
        language: z.enum(["ar", "en"]).optional(),
        theme: z.enum(["light", "dark"]).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      return ctx.prisma.user.update({
        where: { id: ctx.session.user.id },
        data: input,
      });
    }),

  // Create new user (registration)
  create: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: z.string().min(6),
        firstName: z.string().optional(),
        lastName: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Check if user already exists
      const existingUser = await ctx.prisma.user.findUnique({
        where: { email: input.email },
      });

      if (existingUser) {
        throw new Error("User already exists");
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(input.password, 12);

      // Create user
      const user = await ctx.prisma.user.create({
        data: {
          email: input.email,
          password: hashedPassword,
          firstName: input.firstName,
          lastName: input.lastName,
        },
      });

      return { id: user.id, email: user.email };
    }),

  // Get user usage statistics
  getUsageStats: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.session.user.id;

    const [projectCount, aiGenerationCount, storageUsed] = await Promise.all([
      ctx.prisma.project.count({
        where: { userId },
      }),
      ctx.prisma.aiGeneration.count({
        where: { userId },
      }),
      // Calculate total storage used (simplified)
      ctx.prisma.project.aggregate({
        where: { userId },
        _count: { id: true },
      }),
    ]);

    return {
      projects: projectCount,
      aiGenerations: aiGenerationCount,
      storageUsed: storageUsed._count.id * 2, // Rough estimate in MB
    };
  }),

  // Delete account
  deleteAccount: protectedProcedure.mutation(async ({ ctx }) => {
    const userId = ctx.session.user.id;

    // Delete all user data (cascade will handle relationships)
    await ctx.prisma.user.delete({
      where: { id: userId },
    });

    return { success: true };
  }),
});

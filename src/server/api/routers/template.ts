import { z } from "zod";
import { createTRPCRouter, protectedProcedure, publicProcedure } from "~/server/api/trpc";

export const templateRouter = createTRPCRouter({
  // Get all templates (public)
  getAll: publicProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(50).default(20),
        cursor: z.string().optional(),
        category: z.string().optional(),
        isPremium: z.boolean().optional(),
        search: z.string().optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      const { limit, cursor, category, isPremium, search } = input;

      const templates = await ctx.prisma.template.findMany({
        take: limit + 1,
        cursor: cursor ? { id: cursor } : undefined,
        where: {
          isPublic: true,
          ...(category && { category }),
          ...(isPremium !== undefined && { isPremium }),
          ...(search && {
            OR: [
              { title: { contains: search, mode: "insensitive" } },
              { description: { contains: search, mode: "insensitive" } },
              { tags: { has: search } },
            ],
          }),
        },
        orderBy: { downloads: "desc" },
        include: {
          templateLikes: true,
          _count: {
            select: { templateLikes: true },
          },
        },
      });

      let nextCursor: typeof cursor | undefined = undefined;
      if (templates.length > limit) {
        const nextItem = templates.pop();
        nextCursor = nextItem!.id;
      }

      return { templates, nextCursor };
    }),

  // Get template by ID
  getById: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      return ctx.prisma.template.findUnique({
        where: { id: input.id },
        include: {
          templateLikes: true,
          organization: true,
          _count: {
            select: { templateLikes: true },
          },
        },
      });
    }),

  // Get featured templates
  getFeatured: publicProcedure.query(async ({ ctx }) => {
    return ctx.prisma.template.findMany({
      where: { isPublic: true },
      orderBy: [
        { downloads: "desc" },
        { likes: "desc" },
      ],
      take: 12,
      include: {
        _count: {
          select: { templateLikes: true },
        },
      },
    });
  }),

  // Get templates by category
  getByCategory: publicProcedure
    .input(z.object({ category: z.string() }))
    .query(async ({ input, ctx }) => {
      return ctx.prisma.template.findMany({
        where: {
          category: input.category,
          isPublic: true,
        },
        orderBy: { downloads: "desc" },
        take: 20,
        include: {
          _count: {
            select: { templateLikes: true },
          },
        },
      });
    }),

  // Use template (increment download count)
  useTemplate: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      // Check if user has access to premium templates
      const template = await ctx.prisma.template.findUnique({
        where: { id: input.id },
      });

      if (!template) {
        throw new Error("Template not found");
      }

      if (template.isPremium) {
        // Check user subscription
        const subscription = await ctx.prisma.subscription.findFirst({
          where: {
            userId: ctx.session.user.id,
            status: "ACTIVE",
          },
          include: { plan: true },
        });

        if (!subscription?.plan.templatesAccess) {
          throw new Error("Premium subscription required");
        }
      }

      // Increment download count
      await ctx.prisma.template.update({
        where: { id: input.id },
        data: { downloads: { increment: 1 } },
      });

      return template;
    }),

  // Like/unlike template
  toggleLike: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const existingLike = await ctx.prisma.templateLike.findUnique({
        where: {
          templateId_userId: {
            templateId: input.id,
            userId: ctx.session.user.id,
          },
        },
      });

      if (existingLike) {
        // Remove like
        await ctx.prisma.templateLike.delete({
          where: { id: existingLike.id },
        });

        await ctx.prisma.template.update({
          where: { id: input.id },
          data: { likes: { decrement: 1 } },
        });

        return { liked: false };
      } else {
        // Add like
        await ctx.prisma.templateLike.create({
          data: {
            templateId: input.id,
            userId: ctx.session.user.id,
          },
        });

        await ctx.prisma.template.update({
          where: { id: input.id },
          data: { likes: { increment: 1 } },
        });

        return { liked: true };
      }
    }),

  // Create template (for admins/organizations)
  create: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1),
        description: z.string().optional(),
        thumbnail: z.string(),
        width: z.number(),
        height: z.number(),
        canvasData: z.any(),
        category: z.string(),
        subcategory: z.string().optional(),
        tags: z.array(z.string()),
        isPremium: z.boolean().default(false),
        isPublic: z.boolean().default(true),
        organizationId: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      return ctx.prisma.template.create({
        data: {
          ...input,
          organizationId: input.organizationId,
        },
      });
    }),

  // Get user's liked templates
  getLiked: protectedProcedure.query(async ({ ctx }) => {
    const likedTemplates = await ctx.prisma.templateLike.findMany({
      where: { userId: ctx.session.user.id },
      include: {
        template: {
          include: {
            _count: {
              select: { templateLikes: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return likedTemplates.map(like => like.template);
  }),

  // Search templates
  search: publicProcedure
    .input(
      z.object({
        query: z.string(),
        category: z.string().optional(),
        isPremium: z.boolean().optional(),
        limit: z.number().min(1).max(50).default(20),
      })
    )
    .query(async ({ input, ctx }) => {
      const { query, category, isPremium, limit } = input;

      return ctx.prisma.template.findMany({
        where: {
          isPublic: true,
          ...(category && { category }),
          ...(isPremium !== undefined && { isPremium }),
          OR: [
            { title: { contains: query, mode: "insensitive" } },
            { description: { contains: query, mode: "insensitive" } },
            { tags: { has: query } },
          ],
        },
        take: limit,
        orderBy: [
          { downloads: "desc" },
          { likes: "desc" },
        ],
        include: {
          _count: {
            select: { templateLikes: true },
          },
        },
      });
    }),

  // Get template categories
  getCategories: publicProcedure.query(async ({ ctx }) => {
    const categories = await ctx.prisma.template.groupBy({
      by: ["category"],
      where: { isPublic: true },
      _count: { category: true },
      orderBy: { _count: { category: "desc" } },
    });

    return categories.map(cat => ({
      name: cat.category,
      count: cat._count.category,
    }));
  }),
});

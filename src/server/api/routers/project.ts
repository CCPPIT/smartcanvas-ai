import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";

export const projectRouter = createTRPCRouter({
  // Get all user projects
  getAll: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(10),
        cursor: z.string().optional(),
        organizationId: z.string().optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      const { limit, cursor, organizationId } = input;

      const projects = await ctx.prisma.project.findMany({
        take: limit + 1,
        cursor: cursor ? { id: cursor } : undefined,
        where: {
          userId: ctx.session.user.id,
          organizationId,
        },
        orderBy: { updatedAt: "desc" },
        include: {
          likes: true,
          comments: { take: 3 },
          collaborations: {
            include: { user: true },
          },
        },
      });

      let nextCursor: typeof cursor | undefined = undefined;
      if (projects.length > limit) {
        const nextItem = projects.pop();
        nextCursor = nextItem!.id;
      }

      return { projects, nextCursor };
    }),

  // Get single project
  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const project = await ctx.prisma.project.findFirst({
        where: {
          id: input.id,
          OR: [
            { userId: ctx.session.user.id },
            {
              collaborations: {
                some: { userId: ctx.session.user.id },
              },
            },
          ],
        },
        include: {
          layers: { orderBy: { zIndex: "asc" } },
          comments: {
            include: { user: true },
            orderBy: { createdAt: "desc" },
          },
          likes: true,
          collaborations: {
            include: { user: true },
          },
          versions: { orderBy: { version: "desc" }, take: 5 },
        },
      });

      if (!project) {
        throw new Error("Project not found");
      }

      return project;
    }),

  // Create new project
  create: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1),
        description: z.string().optional(),
        width: z.number().default(1080),
        height: z.number().default(1080),
        category: z.string().optional(),
        organizationId: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      return ctx.prisma.project.create({
        data: {
          ...input,
          userId: ctx.session.user.id,
        },
      });
    }),

  // Update project
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        title: z.string().optional(),
        description: z.string().optional(),
        canvasData: z.any().optional(),
        thumbnail: z.string().optional(),
        status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
        visibility: z.enum(["PRIVATE", "PUBLIC", "ORGANIZATION"]).optional(),
        tags: z.array(z.string()).optional(),
        category: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const { id, ...updateData } = input;

      // Verify ownership
      const project = await ctx.prisma.project.findFirst({
        where: {
          id,
          userId: ctx.session.user.id,
        },
      });

      if (!project) {
        throw new Error("Project not found or access denied");
      }

      return ctx.prisma.project.update({
        where: { id },
        data: updateData,
      });
    }),

  // Delete project
  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      // Verify ownership
      const project = await ctx.prisma.project.findFirst({
        where: {
          id: input.id,
          userId: ctx.session.user.id,
        },
      });

      if (!project) {
        throw new Error("Project not found or access denied");
      }

      return ctx.prisma.project.delete({
        where: { id: input.id },
      });
    }),

  // Duplicate project
  duplicate: protectedProcedure
    .input(z.object({ id: z.string(), title: z.string() }))
    .mutation(async ({ input, ctx }) => {
      // Get original project
      const originalProject = await ctx.prisma.project.findFirst({
        where: {
          id: input.id,
          OR: [
            { userId: ctx.session.user.id },
            {
              collaborations: {
                some: { userId: ctx.session.user.id },
              },
            },
          ],
        },
        include: { layers: true },
      });

      if (!originalProject) {
        throw new Error("Project not found");
      }

      // Create duplicate
      const duplicatedProject = await ctx.prisma.project.create({
        data: {
          title: input.title,
          description: originalProject.description,
          width: originalProject.width,
          height: originalProject.height,
          canvasData: originalProject.canvasData,
          category: originalProject.category,
          tags: originalProject.tags,
          userId: ctx.session.user.id,
          layers: {
            create: originalProject.layers.map((layer) => ({
              type: layer.type,
              name: layer.name,
              data: layer.data,
              x: layer.x,
              y: layer.y,
              width: layer.width,
              height: layer.height,
              rotation: layer.rotation,
              opacity: layer.opacity,
              zIndex: layer.zIndex,
              filters: layer.filters,
              animation: layer.animation,
              isLocked: layer.isLocked,
              isVisible: layer.isVisible,
            })),
          },
        },
      });

      return duplicatedProject;
    }),

  // Add collaboration
  addCollaborator: protectedProcedure
    .input(
      z.object({
        projectId: z.string(),
        email: z.string().email(),
        role: z.enum(["VIEWER", "EDITOR", "ADMIN"]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Verify project ownership
      const project = await ctx.prisma.project.findFirst({
        where: {
          id: input.projectId,
          userId: ctx.session.user.id,
        },
      });

      if (!project) {
        throw new Error("Project not found or access denied");
      }

      // Find user by email
      const user = await ctx.prisma.user.findUnique({
        where: { email: input.email },
      });

      if (!user) {
        throw new Error("User not found");
      }

      // Add collaboration
      return ctx.prisma.collaboration.create({
        data: {
          projectId: input.projectId,
          userId: user.id,
          role: input.role,
          invitedBy: ctx.session.user.id,
        },
      });
    }),

  // Save project version
  saveVersion: protectedProcedure
    .input(
      z.object({
        projectId: z.string(),
        title: z.string().optional(),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Get current project
      const project = await ctx.prisma.project.findFirst({
        where: {
          id: input.projectId,
          userId: ctx.session.user.id,
        },
      });

      if (!project) {
        throw new Error("Project not found");
      }

      // Get next version number
      const lastVersion = await ctx.prisma.projectVersion.findFirst({
        where: { projectId: input.projectId },
        orderBy: { version: "desc" },
      });

      const nextVersion = (lastVersion?.version || 0) + 1;

      return ctx.prisma.projectVersion.create({
        data: {
          projectId: input.projectId,
          version: nextVersion,
          title: input.title || `Version ${nextVersion}`,
          description: input.description,
          canvasData: project.canvasData,
          thumbnail: project.thumbnail,
        },
      });
    }),
});

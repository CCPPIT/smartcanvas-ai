import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";

export const organizationRouter = createTRPCRouter({
  // Get user's organizations
  getMyOrganizations: protectedProcedure.query(async ({ ctx }) => {
    return ctx.prisma.organizationMember.findMany({
      where: { userId: ctx.session.user.id },
      include: {
        organization: {
          include: {
            _count: {
              select: {
                members: true,
                projects: true,
              },
            },
          },
        },
      },
      orderBy: { joinedAt: "desc" },
    });
  }),

  // Get organization by ID
  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const membership = await ctx.prisma.organizationMember.findFirst({
        where: {
          organizationId: input.id,
          userId: ctx.session.user.id,
        },
        include: {
          organization: {
            include: {
              owner: true,
              members: {
                include: { user: true },
                orderBy: { joinedAt: "desc" },
              },
              projects: {
                take: 10,
                orderBy: { updatedAt: "desc" },
              },
              templates: {
                take: 10,
                orderBy: { downloads: "desc" },
              },
              _count: {
                select: {
                  members: true,
                  projects: true,
                  templates: true,
                },
              },
            },
          },
        },
      });

      if (!membership) {
        throw new Error("Organization not found or access denied");
      }

      return membership.organization;
    }),

  // Create organization
  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1),
        slug: z.string().min(1).regex(/^[a-zA-Z0-9-]+$/),
        description: z.string().optional(),
        logo: z.string().optional(),
        website: z.string().optional(),
        industry: z.string().optional(),
        size: z.enum(["STARTUP", "SMALL", "MEDIUM", "LARGE", "ENTERPRISE"]).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Check if slug is available
      const existingOrg = await ctx.prisma.organization.findUnique({
        where: { slug: input.slug },
      });

      if (existingOrg) {
        throw new Error("Organization slug already exists");
      }

      // Create organization
      const organization = await ctx.prisma.organization.create({
        data: {
          ...input,
          ownerId: ctx.session.user.id,
        },
      });

      // Add creator as admin member
      await ctx.prisma.organizationMember.create({
        data: {
          organizationId: organization.id,
          userId: ctx.session.user.id,
          role: "OWNER",
        },
      });

      return organization;
    }),

  // Update organization
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().optional(),
        description: z.string().optional(),
        logo: z.string().optional(),
        website: z.string().optional(),
        industry: z.string().optional(),
        size: z.enum(["STARTUP", "SMALL", "MEDIUM", "LARGE", "ENTERPRISE"]).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const { id, ...updateData } = input;

      // Check if user is owner or admin
      const membership = await ctx.prisma.organizationMember.findFirst({
        where: {
          organizationId: id,
          userId: ctx.session.user.id,
          role: { in: ["OWNER", "ADMIN"] },
        },
      });

      if (!membership) {
        throw new Error("Access denied");
      }

      return ctx.prisma.organization.update({
        where: { id },
        data: updateData,
      });
    }),

  // Invite member
  inviteMember: protectedProcedure
    .input(
      z.object({
        organizationId: z.string(),
        email: z.string().email(),
        role: z.enum(["ADMIN", "DESIGNER", "VIEWER"]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Check if user is owner or admin
      const membership = await ctx.prisma.organizationMember.findFirst({
        where: {
          organizationId: input.organizationId,
          userId: ctx.session.user.id,
          role: { in: ["OWNER", "ADMIN"] },
        },
      });

      if (!membership) {
        throw new Error("Access denied");
      }

      // Find user by email
      const user = await ctx.prisma.user.findUnique({
        where: { email: input.email },
      });

      if (!user) {
        throw new Error("User not found");
      }

      // Check if already a member
      const existingMembership = await ctx.prisma.organizationMember.findFirst({
        where: {
          organizationId: input.organizationId,
          userId: user.id,
        },
      });

      if (existingMembership) {
        throw new Error("User is already a member");
      }

      // Create membership
      return ctx.prisma.organizationMember.create({
        data: {
          organizationId: input.organizationId,
          userId: user.id,
          role: input.role,
        },
      });
    }),

  // Update member role
  updateMemberRole: protectedProcedure
    .input(
      z.object({
        organizationId: z.string(),
        userId: z.string(),
        role: z.enum(["ADMIN", "DESIGNER", "VIEWER"]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Check if user is owner or admin
      const membership = await ctx.prisma.organizationMember.findFirst({
        where: {
          organizationId: input.organizationId,
          userId: ctx.session.user.id,
          role: { in: ["OWNER", "ADMIN"] },
        },
      });

      if (!membership) {
        throw new Error("Access denied");
      }

      return ctx.prisma.organizationMember.update({
        where: {
          userId_organizationId: {
            userId: input.userId,
            organizationId: input.organizationId,
          },
        },
        data: { role: input.role },
      });
    }),

  // Remove member
  removeMember: protectedProcedure
    .input(
      z.object({
        organizationId: z.string(),
        userId: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Check if user is owner or admin
      const membership = await ctx.prisma.organizationMember.findFirst({
        where: {
          organizationId: input.organizationId,
          userId: ctx.session.user.id,
          role: { in: ["OWNER", "ADMIN"] },
        },
      });

      if (!membership) {
        throw new Error("Access denied");
      }

      // Cannot remove owner
      const targetMembership = await ctx.prisma.organizationMember.findFirst({
        where: {
          organizationId: input.organizationId,
          userId: input.userId,
        },
      });

      if (targetMembership?.role === "OWNER") {
        throw new Error("Cannot remove organization owner");
      }

      return ctx.prisma.organizationMember.delete({
        where: {
          userId_organizationId: {
            userId: input.userId,
            organizationId: input.organizationId,
          },
        },
      });
    }),

  // Leave organization
  leave: protectedProcedure
    .input(z.object({ organizationId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const membership = await ctx.prisma.organizationMember.findFirst({
        where: {
          organizationId: input.organizationId,
          userId: ctx.session.user.id,
        },
      });

      if (!membership) {
        throw new Error("Not a member of this organization");
      }

      if (membership.role === "OWNER") {
        throw new Error("Owner cannot leave organization");
      }

      return ctx.prisma.organizationMember.delete({
        where: {
          userId_organizationId: {
            userId: ctx.session.user.id,
            organizationId: input.organizationId,
          },
        },
      });
    }),

  // Delete organization (owner only)
  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      // Check if user is owner
      const organization = await ctx.prisma.organization.findFirst({
        where: {
          id: input.id,
          ownerId: ctx.session.user.id,
        },
      });

      if (!organization) {
        throw new Error("Organization not found or access denied");
      }

      return ctx.prisma.organization.delete({
        where: { id: input.id },
      });
    }),
});

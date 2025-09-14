import { z } from "zod";
import { createTRPCRouter, protectedProcedure, publicProcedure } from "~/server/api/trpc";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-11-20.acacia",
});

export const subscriptionRouter = createTRPCRouter({
  // Get all available plans
  getPlans: publicProcedure.query(async ({ ctx }) => {
    return ctx.prisma.plan.findMany({
      where: { isActive: true },
      orderBy: { price: "asc" },
    });
  }),

  // Get current user subscription
  getCurrent: protectedProcedure.query(async ({ ctx }) => {
    return ctx.prisma.subscription.findFirst({
      where: {
        userId: ctx.session.user.id,
        status: "ACTIVE",
      },
      include: { plan: true },
      orderBy: { createdAt: "desc" },
    });
  }),

  // Get subscription history
  getHistory: protectedProcedure.query(async ({ ctx }) => {
    return ctx.prisma.subscription.findMany({
      where: { userId: ctx.session.user.id },
      include: { plan: true },
      orderBy: { createdAt: "desc" },
    });
  }),

  // Create checkout session
  createCheckoutSession: protectedProcedure
    .input(
      z.object({
        planId: z.string(),
        successUrl: z.string(),
        cancelUrl: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const plan = await ctx.prisma.plan.findUnique({
        where: { id: input.planId },
      });

      if (!plan || !plan.isActive) {
        throw new Error("Plan not found or inactive");
      }

      const user = await ctx.prisma.user.findUnique({
        where: { id: ctx.session.user.id },
      });

      if (!user) {
        throw new Error("User not found");
      }

      // Create or retrieve Stripe customer
      let customerId = user.stripeCustomerId;
      if (!customerId) {
        const customer = await stripe.customers.create({
          email: user.email,
          name: user.firstName ? `${user.firstName} ${user.lastName}` : undefined,
        });
        customerId = customer.id;

        // Update user with Stripe customer ID
        await ctx.prisma.user.update({
          where: { id: user.id },
          data: { stripeCustomerId: customerId },
        });
      }

      // Create checkout session
      const session = await stripe.checkout.sessions.create({
        customer: customerId,
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: plan.currency.toLowerCase(),
              product_data: {
                name: plan.name,
                description: plan.description || undefined,
              },
              unit_amount: Math.round(plan.price.toNumber() * 100),
              recurring: plan.interval !== "LIFETIME" ? {
                interval: plan.interval.toLowerCase() as "month" | "year",
              } : undefined,
            },
            quantity: 1,
          },
        ],
        mode: plan.interval === "LIFETIME" ? "payment" : "subscription",
        success_url: input.successUrl,
        cancel_url: input.cancelUrl,
        metadata: {
          userId: ctx.session.user.id,
          planId: input.planId,
        },
      });

      return { sessionId: session.id, url: session.url };
    }),

  // Cancel subscription
  cancel: protectedProcedure.mutation(async ({ ctx }) => {
    const subscription = await ctx.prisma.subscription.findFirst({
      where: {
        userId: ctx.session.user.id,
        status: "ACTIVE",
      },
    });

    if (!subscription || !subscription.stripeSubscriptionId) {
      throw new Error("No active subscription found");
    }

    // Cancel in Stripe
    await stripe.subscriptions.update(subscription.stripeSubscriptionId, {
      cancel_at_period_end: true,
    });

    // Update in database
    return ctx.prisma.subscription.update({
      where: { id: subscription.id },
      data: { status: "CANCELLED" },
    });
  }),

  // Reactivate subscription
  reactivate: protectedProcedure.mutation(async ({ ctx }) => {
    const subscription = await ctx.prisma.subscription.findFirst({
      where: {
        userId: ctx.session.user.id,
        status: "CANCELLED",
      },
    });

    if (!subscription || !subscription.stripeSubscriptionId) {
      throw new Error("No cancelled subscription found");
    }

    // Reactivate in Stripe
    await stripe.subscriptions.update(subscription.stripeSubscriptionId, {
      cancel_at_period_end: false,
    });

    // Update in database
    return ctx.prisma.subscription.update({
      where: { id: subscription.id },
      data: { status: "ACTIVE" },
    });
  }),

  // Change subscription plan
  changePlan: protectedProcedure
    .input(z.object({ planId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const currentSubscription = await ctx.prisma.subscription.findFirst({
        where: {
          userId: ctx.session.user.id,
          status: "ACTIVE",
        },
        include: { plan: true },
      });

      if (!currentSubscription || !currentSubscription.stripeSubscriptionId) {
        throw new Error("No active subscription found");
      }

      const newPlan = await ctx.prisma.plan.findUnique({
        where: { id: input.planId },
      });

      if (!newPlan || !newPlan.isActive) {
        throw new Error("Plan not found or inactive");
      }

      // Update subscription in Stripe
      const stripeSubscription = await stripe.subscriptions.retrieve(
        currentSubscription.stripeSubscriptionId
      );

      const updatedSubscription = await stripe.subscriptions.update(
        currentSubscription.stripeSubscriptionId,
        {
          items: [
            {
              id: stripeSubscription.items.data[0]!.id,
              price_data: {
                currency: newPlan.currency.toLowerCase(),
                product_data: {
                  name: newPlan.name,
                  description: newPlan.description || undefined,
                },
                unit_amount: Math.round(newPlan.price.toNumber() * 100),
                recurring: {
                  interval: newPlan.interval.toLowerCase() as "month" | "year",
                },
              },
            },
          ],
          proration_behavior: "create_prorations",
        }
      );

      // Update in database
      return ctx.prisma.subscription.update({
        where: { id: currentSubscription.id },
        data: {
          planId: input.planId,
          stripePriceId: updatedSubscription.items.data[0]?.price.id,
        },
      });
    }),

  // Get billing portal URL
  getBillingPortalUrl: protectedProcedure
    .input(z.object({ returnUrl: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const user = await ctx.prisma.user.findUnique({
        where: { id: ctx.session.user.id },
      });

      if (!user?.stripeCustomerId) {
        throw new Error("No Stripe customer found");
      }

      const portalSession = await stripe.billingPortal.sessions.create({
        customer: user.stripeCustomerId,
        return_url: input.returnUrl,
      });

      return { url: portalSession.url };
    }),

  // Check subscription limits
  checkLimits: protectedProcedure.query(async ({ ctx }) => {
    const subscription = await ctx.prisma.subscription.findFirst({
      where: {
        userId: ctx.session.user.id,
        status: "ACTIVE",
      },
      include: { plan: true },
    });

    const [projectCount, aiGenerationCount, storageUsed] = await Promise.all([
      ctx.prisma.project.count({
        where: { userId: ctx.session.user.id },
      }),
      ctx.prisma.aiGeneration.count({
        where: {
          userId: ctx.session.user.id,
          createdAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          },
        },
      }),
      // Simplified storage calculation
      ctx.prisma.project.count({
        where: { userId: ctx.session.user.id },
      }),
    ]);

    if (!subscription) {
      // Free plan limits
      return {
        projects: { used: projectCount, limit: 3 },
        aiCredits: { used: aiGenerationCount, limit: 10 },
        storage: { used: storageUsed * 2, limit: 100 }, // MB
        templatesAccess: false,
        collaborators: { used: 0, limit: 0 },
        printingAccess: false,
      };
    }

    const plan = subscription.plan;
    return {
      projects: { used: projectCount, limit: plan.maxProjects },
      aiCredits: { used: aiGenerationCount, limit: plan.aiCredits },
      storage: { used: storageUsed * 2, limit: plan.maxStorage },
      templatesAccess: plan.templatesAccess,
      collaborators: { used: 0, limit: plan.collaborators },
      printingAccess: plan.printingAccess,
    };
  }),
});

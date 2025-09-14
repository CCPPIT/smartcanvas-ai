import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-11-20.acacia",
});

export const orderRouter = createTRPCRouter({
  // Get user orders
  getAll: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(50).default(20),
        cursor: z.string().optional(),
        status: z.enum(["PENDING", "PROCESSING", "PRINTING", "SHIPPED", "DELIVERED", "CANCELLED"]).optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      const { limit, cursor, status } = input;

      const orders = await ctx.prisma.order.findMany({
        take: limit + 1,
        cursor: cursor ? { id: cursor } : undefined,
        where: {
          userId: ctx.session.user.id,
          ...(status && { status }),
        },
        orderBy: { createdAt: "desc" },
        include: {
          project: {
            select: { id: true, title: true, thumbnail: true },
          },
        },
      });

      let nextCursor: typeof cursor | undefined = undefined;
      if (orders.length > limit) {
        const nextItem = orders.pop();
        nextCursor = nextItem!.id;
      }

      return { orders, nextCursor };
    }),

  // Get order by ID
  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const order = await ctx.prisma.order.findFirst({
        where: {
          id: input.id,
          userId: ctx.session.user.id,
        },
        include: {
          project: true,
          organization: true,
        },
      });

      if (!order) {
        throw new Error("Order not found");
      }

      return order;
    }),

  // Create new order
  create: protectedProcedure
    .input(
      z.object({
        projectId: z.string(),
        items: z.array(
          z.object({
            type: z.enum(["POSTER", "CARD", "FLYER", "BANNER", "STICKER", "CANVAS"]),
            size: z.string(),
            material: z.string(),
            finish: z.string().optional(),
            quantity: z.number().min(1),
            price: z.number(),
          })
        ),
        shippingAddress: z.object({
          fullName: z.string(),
          company: z.string().optional(),
          address1: z.string(),
          address2: z.string().optional(),
          city: z.string(),
          state: z.string(),
          zipCode: z.string(),
          country: z.string(),
          phone: z.string().optional(),
        }),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const { projectId, items, shippingAddress, notes } = input;

      // Verify project exists and user has access
      const project = await ctx.prisma.project.findFirst({
        where: {
          id: projectId,
          OR: [
            { userId: ctx.session.user.id },
            {
              collaborations: {
                some: { userId: ctx.session.user.id },
              },
            },
          ],
        },
      });

      if (!project) {
        throw new Error("Project not found or access denied");
      }

      // Calculate totals
      const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const tax = subtotal * 0.08; // 8% tax rate
      const shipping = 15.00; // Fixed shipping rate
      const total = subtotal + tax + shipping;

      // Generate order number
      const orderNumber = `SC${Date.now()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

      // Create order
      const order = await ctx.prisma.order.create({
        data: {
          orderNumber,
          userId: ctx.session.user.id,
          projectId,
          items,
          subtotal,
          tax,
          shipping,
          total,
          shippingAddress,
          notes,
        },
      });

      return order;
    }),

  // Create payment for order
  createPayment: protectedProcedure
    .input(
      z.object({
        orderId: z.string(),
        successUrl: z.string(),
        cancelUrl: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const order = await ctx.prisma.order.findFirst({
        where: {
          id: input.orderId,
          userId: ctx.session.user.id,
          paymentStatus: "PENDING",
        },
        include: { project: true },
      });

      if (!order) {
        throw new Error("Order not found or already paid");
      }

      const user = await ctx.prisma.user.findUnique({
        where: { id: ctx.session.user.id },
      });

      if (!user) {
        throw new Error("User not found");
      }

      // Create Stripe checkout session
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: order.currency.toLowerCase(),
              product_data: {
                name: `Print Order - ${order.orderNumber}`,
                description: `Printing services for project: ${order.project?.title}`,
              },
              unit_amount: Math.round(order.total.toNumber() * 100),
            },
            quantity: 1,
          },
        ],
        mode: "payment",
        success_url: input.successUrl,
        cancel_url: input.cancelUrl,
        metadata: {
          orderId: order.id,
          userId: ctx.session.user.id,
        },
        shipping_address_collection: {
          allowed_countries: ["US", "CA", "SA", "AE", "EG"],
        },
      });

      // Update order with payment session
      await ctx.prisma.order.update({
        where: { id: order.id },
        data: { stripePaymentId: session.id },
      });

      return { sessionId: session.id, url: session.url };
    }),

  // Cancel order
  cancel: protectedProcedure
    .input(z.object({ orderId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const order = await ctx.prisma.order.findFirst({
        where: {
          id: input.orderId,
          userId: ctx.session.user.id,
          status: { in: ["PENDING", "PROCESSING"] },
        },
      });

      if (!order) {
        throw new Error("Order not found or cannot be cancelled");
      }

      // Refund if payment was made
      if (order.paymentStatus === "PAID" && order.stripePaymentId) {
        const paymentIntent = await stripe.paymentIntents.retrieve(order.stripePaymentId);
        if (paymentIntent.status === "succeeded") {
          await stripe.refunds.create({
            payment_intent: paymentIntent.id,
          });
        }
      }

      return ctx.prisma.order.update({
        where: { id: input.orderId },
        data: {
          status: "CANCELLED",
          paymentStatus: order.paymentStatus === "PAID" ? "REFUNDED" : "PENDING",
        },
      });
    }),

  // Get order statistics
  getStats: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.session.user.id;

    const [totalOrders, totalSpent, pendingOrders, completedOrders] = await Promise.all([
      ctx.prisma.order.count({
        where: { userId },
      }),
      ctx.prisma.order.aggregate({
        where: {
          userId,
          paymentStatus: "PAID",
        },
        _sum: { total: true },
      }),
      ctx.prisma.order.count({
        where: {
          userId,
          status: { in: ["PENDING", "PROCESSING", "PRINTING"] },
        },
      }),
      ctx.prisma.order.count({
        where: {
          userId,
          status: "DELIVERED",
        },
      }),
    ]);

    return {
      totalOrders,
      totalSpent: totalSpent._sum.total || 0,
      pendingOrders,
      completedOrders,
    };
  }),

  // Get printing options
  getPrintingOptions: protectedProcedure.query(async () => {
    return {
      types: [
        {
          id: "POSTER",
          name: "Poster",
          sizes: ["12x18", "18x24", "24x36"],
          materials: ["Photo Paper", "Canvas", "Vinyl"],
          basePrice: 25,
        },
        {
          id: "CARD",
          name: "Business Card",
          sizes: ["3.5x2", "3.5x2.5"],
          materials: ["Matte", "Glossy", "Recycled"],
          basePrice: 0.5,
        },
        {
          id: "FLYER",
          name: "Flyer",
          sizes: ["8.5x11", "5.5x8.5"],
          materials: ["Standard", "Premium"],
          basePrice: 0.25,
        },
        {
          id: "BANNER",
          name: "Banner",
          sizes: ["2x4", "3x6", "4x8"],
          materials: ["Vinyl", "Fabric"],
          basePrice: 45,
        },
        {
          id: "STICKER",
          name: "Sticker",
          sizes: ["2x2", "3x3", "4x4"],
          materials: ["Vinyl", "Paper"],
          basePrice: 1,
        },
      ],
      finishes: ["Matte", "Glossy", "Satin"],
      shippingOptions: [
        { name: "Standard", days: "5-7", price: 15 },
        { name: "Express", days: "2-3", price: 35 },
        { name: "Overnight", days: "1", price: 65 },
      ],
    };
  }),
});

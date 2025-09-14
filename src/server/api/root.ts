import { createTRPCRouter } from "~/server/api/trpc";
import { userRouter } from "~/server/api/routers/user";
import { projectRouter } from "~/server/api/routers/project";
import { templateRouter } from "~/server/api/routers/template";
import { aiRouter } from "~/server/api/routers/ai";
import { organizationRouter } from "~/server/api/routers/organization";
import { subscriptionRouter } from "~/server/api/routers/subscription";
import { orderRouter } from "~/server/api/routers/order";

export const appRouter = createTRPCRouter({
  user: userRouter,
  project: projectRouter,
  template: templateRouter,
  ai: aiRouter,
  organization: organizationRouter,
  subscription: subscriptionRouter,
  order: orderRouter,
});

export type AppRouter = typeof appRouter;

import { COOKIE_NAME } from "@shared/const";
import { TRPCError } from "@trpc/server";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import {
  AuditEventInputSchema,
  CreateOrderInputSchema,
  TransitionInputSchema,
  assertValidTransition,
  validateCreateOrderInput,
} from "./orderValidation";

function validationError(error: unknown): TRPCError {
  return new TRPCError({ code: "BAD_REQUEST", message: error instanceof Error ? error.message : "Invalid order request" });
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // Production boundary: these procedures validate every request, but the demo UI does not call them.
  // The persistence adapter must load menu prices inside a transaction before enabling writes.
  orders: router({
    create: publicProcedure.input(CreateOrderInputSchema).mutation(({ input }) => {
      try {
        validateCreateOrderInput(input);
      } catch (error) {
        throw validationError(error);
      }
      throw new TRPCError({
        code: "PRECONDITION_FAILED",
        message: "Order persistence is intentionally not enabled in the demo. Wire a transaction that re-prices items, enforces idempotencyKey uniqueness, writes immutable snapshots, creates a payment row, and records ORDER_CREATED in order_events.",
      });
    }),
    transition: protectedProcedure.input(TransitionInputSchema).mutation(({ input }) => {
      try {
        assertValidTransition(input.from, input.to, input.reason);
      } catch (error) {
        throw validationError(error);
      }
      throw new TRPCError({
        code: "PRECONDITION_FAILED",
        message: "Order transitions require a database transaction that locks the order row, checks the current state, writes the transition, and appends an audit event.",
      });
    }),
    audit: protectedProcedure.input(AuditEventInputSchema).mutation(() => {
      throw new TRPCError({
        code: "PRECONDITION_FAILED",
        message: "Audit persistence is not enabled in the demo. Production must insert this event in the same transaction as the mutation it describes.",
      });
    }),
  }),
});

export type AppRouter = typeof appRouter;

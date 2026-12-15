import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { sessionMiddleware, type AuthVariables } from "../middlewares/auth";

const MetricSchema = z.object({
  name: z.enum(["LCP", "INP", "CLS", "TTFB", "FCP"]),
  value: z.number().nonnegative(),
  rating: z.enum(["good", "needs-improvement", "poor"]),
  path: z.string().max(200),
});

const MetricsBatchSchema = z.object({
  metrics: z.array(MetricSchema).max(20),
});

export const metricsRoutes = new Hono<{ Variables: AuthVariables }>()
  .use("*", sessionMiddleware)
  .post(
    "/vitals",
    zValidator("json", MetricsBatchSchema),
    async (c) => {
      const { metrics } = c.req.valid("json");
      const userId = c.get("session")?.user.id ?? "anonymous";
      for (const metric of metrics) {
        const label =
          metric.rating === "good"
            ? "OK"
            : metric.rating === "needs-improvement"
              ? "WARN"
              : "POOR";
        console.log(
          `[rum] ${label} ${metric.name}=${Math.round(metric.value)}ms (${metric.rating}) path=${metric.path} user=${userId}`,
        );
      }
      return c.json({ received: metrics.length });
    },
  );
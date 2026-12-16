import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { sessionMiddleware, type AuthVariables } from "../middlewares/auth";

const MetricSchema = z.object({
  name: z.enum(["LCP", "INP", "CLS", "TTFB", "FCP"]),
  value: z.number().nonnegative(),
  rating: z.enum(["good", "needs-improvement", "poor"]),
  // Unauthenticated input reaches the server log: reject control characters,
  // quotes and newlines so a caller cannot forge additional log lines (CWE-117).
  path: z
    .string()
    .max(200)
    .regex(/^\/[A-Za-z0-9\/_.-]*$/, "Path tidak valid"),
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
        // Structured JSON: even an unexpected value cannot terminate a line.
        console.log(
          JSON.stringify({
            tag: "rum",
            level: label,
            metric: metric.name,
            valueMs: Math.round(metric.value),
            rating: metric.rating,
            path: metric.path,
            user: userId,
          }),
        );
      }
      return c.json({ received: metrics.length });
    },
  );
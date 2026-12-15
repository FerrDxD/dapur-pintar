import { createMiddleware } from "hono/factory";

const SLOW_REQUEST_MS = Number(process.env.SLOW_REQUEST_MS ?? 500);

/**
 * Records request duration and flags anything slower than the threshold so
 * regressions surface in the server log instead of in user complaints.
 */
export const timingMiddleware = createMiddleware(async (c, next) => {
  const start = performance.now();
  await next();
  const duration = performance.now() - start;
  c.header("X-Response-Time", `${duration.toFixed(0)}ms`);
  if (duration > SLOW_REQUEST_MS) {
    console.warn(
      `[slow] ${c.req.method} ${c.req.path} ${duration.toFixed(0)}ms > ${SLOW_REQUEST_MS}ms`,
    );
  }
});
import { onCLS, onINP, onLCP, onFCP, onTTFB, type Metric } from "web-vitals";

/**
 * Real User Monitoring: field vitals are batched and posted once the app is
 * idle, so we see what real devices experience instead of a lab-only score.
 */
const queue: Metric[] = [];
let flushScheduled = false;

function flush(): void {
  flushScheduled = false;
  if (queue.length === 0) {
    return;
  }
  const metrics = queue.splice(0, queue.length);
  const body = JSON.stringify({
    metrics: metrics.map((metric) => ({
      name: metric.name,
      value: metric.value,
      rating: metric.rating,
      path: window.location.pathname,
    })),
  });
  if (navigator.sendBeacon) {
    navigator.sendBeacon("/api/vitals", new Blob([body], { type: "application/json" }));
    return;
  }
  void fetch("/api/vitals", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
    keepalive: true,
  });
}

function scheduleFlush(): void {
  if (flushScheduled) {
    return;
  }
  flushScheduled = true;
  const run = () => setTimeout(flush, 2_000);
  if ("requestIdleCallback" in window) {
    (window as unknown as { requestIdleCallback: (cb: () => void) => void })
      .requestIdleCallback(() => setTimeout(flush, 100));
  } else {
    run();
  }
}

export function startRum(): void {
  for (const report of [onLCP, onINP, onCLS, onFCP, onTTFB]) {
    report((metric) => {
      queue.push(metric);
      scheduleFlush();
    });
  }
}
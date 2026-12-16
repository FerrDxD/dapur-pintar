import { useEffect, useState } from "react";

type PresencePhase = "enter" | "exit";

/**
 * Delays unmounting so an element can play its exit animation.
 * Returns `mounted` (whether to keep it in the DOM) and the current phase.
 */
export function usePresence(
  open: boolean,
  exitDurationMs = 120,
): { mounted: boolean; phase: PresencePhase } {
  const [mounted, setMounted] = useState(open);
  const [phase, setPhase] = useState<PresencePhase>(open ? "enter" : "exit");

  useEffect(() => {
    if (open) {
      setMounted(true);
      setPhase("enter");
      return;
    }
    if (!mounted) {
      return; // already gone, nothing to animate
    }
    setPhase("exit");
    const timer = setTimeout(() => setMounted(false), exitDurationMs);
    return () => clearTimeout(timer);
  }, [open, exitDurationMs, mounted]);

  return { mounted, phase };
}
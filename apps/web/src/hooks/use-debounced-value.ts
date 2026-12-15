import { useEffect, useState } from "react";

/**
 * Delays propagating a value until it stops changing for `delay` ms.
 * Used for the search box so typing never blocks the render path.
 */
export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
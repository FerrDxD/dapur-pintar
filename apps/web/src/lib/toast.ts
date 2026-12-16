import { create } from "zustand";

export type ToastAction = { label: string; onClick: () => void };

export type Toast = {
  id: number;
  message: string;
  action?: ToastAction;
  /** True while the exit animation plays; removed when it finishes. */
  leaving?: boolean;
};

type ToastState = {
  toasts: Toast[];
  push: (toast: Omit<Toast, "id" | "leaving">) => void;
  dismiss: (id: number) => void;
  startExit: (id: number) => void;
};

const VISIBLE_MS = 4000;
const EXIT_MS = 120;

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  push: (toast) => {
    const id = Date.now() + Math.random();
    set((state) => ({ toasts: [...state.toasts, { ...toast, id, leaving: false }] }));
    // Play the exit animation before the note is removed.
    setTimeout(() => get().startExit(id), VISIBLE_MS);
  },
  dismiss: (id) =>
    set((state) => ({ toasts: state.toasts.filter((item) => item.id !== id) })),
  startExit: (id) => {
    if (!get().toasts.some((item) => item.id === id && !item.leaving)) {
      return;
    }
    set((state) => ({
      toasts: state.toasts.map((item) =>
        item.id === id ? { ...item, leaving: true } : item,
      ),
    }));
    setTimeout(() => get().dismiss(id), EXIT_MS);
  },
}));

export function toast(message: string, action?: ToastAction): void {
  useToastStore.getState().push({ message, action });
}
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  EXPIRING_SOON_DAYS,
  PANTRY_CATEGORY_LABELS,
  STORAGE_LOCATION_LABELS,
  type PantryCategory,
  type StorageLocation,
} from "@dapur-pintar/shared";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export const categoryLabel = (category: PantryCategory): string =>
  PANTRY_CATEGORY_LABELS[category];

export const storageLabel = (location: StorageLocation): string =>
  STORAGE_LOCATION_LABELS[location];

export function daysUntil(dateString: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dateString}T00:00:00`);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

export type ExpiryStatus = "none" | "soon" | "expired";

export function expiryStatus(expiryDate: string | null): ExpiryStatus {
  if (!expiryDate) {
    return "none";
  }
  const days = daysUntil(expiryDate);
  if (days < 0) {
    return "expired";
  }
  return days <= EXPIRING_SOON_DAYS ? "soon" : "none";
}

export function expiryLabel(expiryDate: string | null): string | null {
  if (!expiryDate) {
    return null;
  }
  const days = daysUntil(expiryDate);
  if (days < 0) {
    return `Kedaluwarsa ${Math.abs(days)} hari lalu`;
  }
  if (days === 0) {
    return "Kedaluwarsa hari ini";
  }
  if (days <= EXPIRING_SOON_DAYS) {
    return `${days} hari lagi`;
  }
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
  }).format(new Date(`${expiryDate}T00:00:00`));
}

export const formatQuantity = (value: number): string =>
  new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(value);

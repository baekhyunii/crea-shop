import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const CURRENCY_SYMBOL = 'DA';
export const CURRENCY_CODE = 'DZD';

export function formatPrice(amount: number): string {
  return `${amount.toLocaleString()} ${CURRENCY_SYMBOL}`;
}

export function formatPriceShort(amount: number): string {
  if (amount >= 1000000) return `${(amount / 1000000).toFixed(1)}M ${CURRENCY_SYMBOL}`;
  if (amount >= 1000) return `${(amount / 1000).toFixed(1)}k ${CURRENCY_SYMBOL}`;
  return `${amount.toLocaleString()} ${CURRENCY_SYMBOL}`;
}

export function productHref(p: { id: string }): string {
  return `/product/${p.id}`;
}

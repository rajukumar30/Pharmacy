"use client";
import { useSyncExternalStore } from "react";

// The basket lives in this browser only. The server checks price and stock again when the order is placed.
export type Cart = Record<string, number>;
const KEY = "dnm-cart", EMPTY: Cart = {};
let cart: Cart | null = null;
const subs = new Set<() => void>();

function read(): Cart {
  if (cart) return cart;
  try { cart = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Cart; } catch { cart = {}; }
  return cart;
}
function write(next: Cart) {
  cart = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode: keep it in memory */ }
  subs.forEach((f) => f());
}
export function setQty(id: number, qty: number) {
  const { [id]: _old, ...rest } = read();
  write(qty > 0 ? { ...rest, [id]: Math.min(qty, 50) } : rest);
}
export const clearCart = () => write({});

function subscribe(f: () => void) {
  const other = (e: StorageEvent) => { if (e.key === KEY) { cart = null; f(); } };
  subs.add(f);
  addEventListener("storage", other);
  return () => { subs.delete(f); removeEventListener("storage", other); };
}
export const useCart = () => useSyncExternalStore(subscribe, read, () => EMPTY);

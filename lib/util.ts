import type { Lang, Shop } from "./types";

/** Picks the English or Hindi text. Use: const t = pick(lang); t("Add", "जोड़ें") */
export const pick = (lang: Lang) => (en: string, hi: string) => (lang === "hi" ? hi || en : en);

/** Paise to rupees: 18050 -> ₹180.50 */
export const rs = (paise: number) => "₹" + (paise / 100).toLocaleString("en-IN", { minimumFractionDigits: paise % 100 ? 2 : 0, maximumFractionDigits: 2 });

export const wa = (shop: Shop, text = "") => `https://wa.me/${shop.whatsapp}${text ? "?text=" + encodeURIComponent(text) : ""}`;
export const phone = (p: string) => (p.length === 10 ? `${p.slice(0, 5)} ${p.slice(5)}` : p);
export const tel = (p: string) => (p.length === 10 ? `tel:+91${p}` : `tel:${p}`);
export const day = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const TINT: Record<string, string> = { bp: "#d9ecff", sugar: "#ffe3dc", strips: "#fff0c2", thermo: "#dcf5e6", band: "#ffe0ea", protein: "#e8e2ff", tea: "#e2f4c9", cream: "#d5f3f4", pills: "#dbe8ff", leaf: "#e6f3cf" };
export const tint = (icon: string) => TINT[icon] ?? "#e6f4ec";

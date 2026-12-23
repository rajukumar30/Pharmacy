"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { setQty, useCart } from "@/lib/cart";
import type { Lang, Product, Shop } from "@/lib/types";
import { pick, rs, tel, tint, wa } from "@/lib/util";
import { Icon } from "./ui";

/** Headline with the present time in Noida. The plain sentence shows first, so the page never waits for this. */
export function Now({ lang }: { lang: Lang }) {
  const [now, setNow] = useState<[number, string] | null>(null);
  useEffect(() => {
    const tick = () => {
      const [h = "0", m = "00"] = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date()).split(":");
      setNow([+h, `${+h % 12 || 12}:${m}`]);
    };
    tick();
    const i = setInterval(tick, 15_000);
    return () => clearInterval(i);
  }, []);
  if (!now) return pick(lang)("We’re open, day and night", "दिन हो या रात, दुकान खुली है");
  const [h, s] = now;
  return lang === "hi" ? `${h < 4 || h >= 20 ? "रात" : h < 12 ? "सुबह" : h < 16 ? "दोपहर" : "शाम"} के ${s} बजे हैं, दुकान खुली है` : `It’s ${s} ${h < 12 ? "am" : "pm"} and we’re open`;
}

export function Stepper({ id, name, max, lang }: { id: number; name: string; max: number; lang: Lang }) {
  const n = useCart()[id] ?? 0, t = pick(lang);
  return (
    <div className="step">
      <button type="button" aria-label={t(`One less ${name}`, `एक कम करें ${name}`)} onClick={() => setQty(id, n - 1)}>−</button>
      <span aria-live="polite">{n}</span>
      <button type="button" aria-label={t(`One more ${name}`, `एक और ${name}`)} disabled={n >= max} onClick={() => setQty(id, n + 1)}>+</button>
    </div>
  );
}

export function ProductCard({ p, lang }: { p: Product; lang: Lang }) {
  const n = useCart()[p.id] ?? 0, t = pick(lang), name = t(p.name, p.name_hi);
  return (
    <div className="tile" style={{ background: tint(p.icon) }}>
      <Icon id={p.icon} />
      {p.needs_rx && <span className="tagrx">{t("Prescription needed", "पर्चा ज़रूरी")}</span>}
      <h3>{name}</h3>
      <p className="pk">{p.pack}</p>
      <p className="price">{rs(p.price)}{p.price < p.mrp && <s aria-label={"MRP " + rs(p.mrp)}>{rs(p.mrp)}</s>}</p>
      {p.stock < 1 ? <button className="act" disabled>{t("Out of stock", "अभी नहीं है")}</button>
        : n ? <Stepper id={p.id} name={name} max={p.stock} lang={lang} />
        : <button className="act" aria-label={t(`Add ${name}`, `जोड़ें ${name}`)} onClick={() => setQty(p.id, 1)}>{t("Add", "जोड़ें")}</button>}
    </div>
  );
}

export function Bar({ lang, shop }: { lang: Lang; shop: Shop }) {
  const n = Object.keys(useCart()).length, t = pick(lang), path = usePathname();
  if (/\/(cart|order)$/.test(path)) return null;
  if (n) return <div className="bar"><span aria-live="polite">{t(`${n} item${n > 1 ? "s" : ""}`, `${n} चीज़ें`)}</span><Link className="hot" href={`/${lang}/cart`}>{t("View basket", "बास्केट देखें")}</Link></div>;
  return <div className="bar">{shop.phones[0] && <a href={tel(shop.phones[0])}>{t("Call", "कॉल करें")}</a>}{shop.whatsapp && <a className="hot" href={wa(shop)}>WhatsApp</a>}</div>;
}

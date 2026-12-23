"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { call } from "@/lib/call";
import type { Category, Lang, Product, Shop } from "@/lib/types";
import { pick, wa } from "@/lib/util";
import { ProductCard } from "./live";

type Page = { items: Product[]; more: boolean };
type Props = { lang: Lang; shop: Shop; cats: Category[]; first: Page };
/** Reads the search from the address. List (below) is also used on its own, so products are already in the page's HTML. */
export function Catalogue(p: Props) {
  const sp = useSearchParams();
  return <List {...p} q0={sp.get("q") ?? ""} cat0={sp.get("category") ?? ""} />;
}
export function List({ lang, shop, cats, first, q0 = "", cat0 = "" }: Props & { q0?: string; cat0?: string }) {
  const t = pick(lang);
  const [q, setQ] = useState(q0), [cat, setCat] = useState(cat0);
  const [page, setPage] = useState(1), [data, setData] = useState<Page | null>(q || cat ? null : first), [err, setErr] = useState("");
  const fresh = useRef(true);

  useEffect(() => {
    const p = new URLSearchParams();
    if (q.trim()) p.set("q", q.trim());
    if (cat) p.set("category", cat);
    const start = fresh.current; fresh.current = false;
    if (!start) history.replaceState(null, "", p.size ? "?" + p : location.pathname);
    if (page === 1 && !p.size && first.items.length) { setData(first); setErr(""); return; }
    p.set("page", String(page));
    const stop = new AbortController();
    // Wait for a short pause in typing before asking the server.
    const timer = setTimeout(() => {
      call<Page>("/products?" + p, "GET", undefined, stop.signal)
        .then((r) => { setErr(""); setData((old) => (page > 1 && old ? { items: [...old.items, ...r.items.filter((n) => !old.items.some((o) => o.id === n.id))], more: r.more } : r)); })
        .catch((e) => { if (!stop.signal.aborted) setErr(e.message); });
    }, start || page > 1 ? 0 : 220);
    return () => { clearTimeout(timer); stop.abort(); };
  }, [q, cat, page, first]);

  return (
    <>
      <form className="find" role="search" onSubmit={(e) => { e.preventDefault(); (document.activeElement as HTMLElement)?.blur(); }}>
        <input value={q} maxLength={60} onChange={(e) => { setQ(e.target.value); setPage(1); }} aria-label={t("Search medicines", "दवा खोजें")} placeholder={t("Medicine name", "दवा का नाम")} autoComplete="off" enterKeyHint="search" />
      </form>
      <div className="chips">{[{ slug: "", name: "All", name_hi: "सब" }, ...cats].map((c) => <button key={c.slug} type="button" aria-pressed={cat === c.slug} onClick={() => { setCat(c.slug); setPage(1); }}>{t(c.name, c.name_hi)}</button>)}</div>
      {err && <p className="err" role="alert">{err}</p>}
      {!data && !err && <p className="empty">{t("Searching", "खोज रहे हैं")}</p>}
      {data && data.items.length > 0 && <div className="tiles">{data.items.map((p) => <ProductCard key={p.id} p={p} lang={lang} />)}</div>}
      {data?.more && <button className="more" onClick={() => setPage(page + 1)}>{t("Show more", "और दिखाएँ")}</button>}
      {data && !data.items.length && <div className="empty"><h2>{t("Not on the website", "वेबसाइट पर नहीं है")}</h2><p>{t("The shop may still have it. Send your prescription or ask on WhatsApp.", "दुकान में हो सकती है। पर्चा भेजें या WhatsApp पर पूछें।")}</p>
        <div className="btns"><Link className="cta" href={`/${lang}/cart#rx`}>{t("Upload prescription", "पर्चा अपलोड करें")}</Link>{shop.whatsapp && <a className="cta alt" href={wa(shop, t(`Do you have ${q}?`, `क्या आपके पास ${q} है?`))}>{t("Ask on WhatsApp", "WhatsApp पर पूछें")}</a>}</div></div>}
    </>
  );
}

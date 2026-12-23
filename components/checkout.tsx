"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ApiError, call } from "@/lib/call";
import { clearCart, setQty, useCart } from "@/lib/cart";
import type { Lang, Product, Shop } from "@/lib/types";
import { pick, rs } from "@/lib/util";
import { Stepper } from "./live";

type Shot = { data: string; url: string | null };
const toBase64 = (b: Blob) => new Promise<string>((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1] ?? ""); r.onerror = () => no(r.error); r.readAsDataURL(b); });

/** Shrinks phone photos in the browser (often 4 MB to about 300 KB) so uploads are quick on mobile data. */
async function prepare(f: File): Promise<Shot> {
  if (f.type === "application/pdf") {
    if (f.size > 3_000_000) throw new Error("big");
    return { data: await toBase64(f), url: null };
  }
  const img = await createImageBitmap(f);
  const k = Math.min(1, 1800 / Math.max(img.width, img.height)), c = document.createElement("canvas");
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  img.close();
  const b = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/jpeg", 0.82));
  if (!b) throw new Error("bad");
  return { data: await toBase64(b), url: URL.createObjectURL(b) };
}

export function Checkout({ lang, shop }: { lang: Lang; shop: Shop }) {
  const t = pick(lang), cart = useCart(), router = useRouter(), ids = Object.keys(cart).sort().join(",");
  const [products, setProducts] = useState<Product[] | null>(null), [shots, setShots] = useState<Shot[]>([]);
  const [how, setHow] = useState<"delivery" | "pickup">(shop.delivery_on ? "delivery" : "pickup");
  const [err, setErr] = useState(""), [photoErr, setPhotoErr] = useState(""), [busy, setBusy] = useState(false), [gone, setGone] = useState(false);

  const load = useCallback(async () => {
    if (!ids) return setProducts([]);
    const r = await call<{ items: Product[] }>("/products?ids=" + ids);
    // Drop what is no longer sold and lower quantities above the stock.
    const live = new Map(r.items.map((p) => [String(p.id), p]));
    for (const id of ids.split(",")) { const p = live.get(id); if (!p || p.stock < 1) { setQty(+id, 0); setGone(true); } }
    setProducts(r.items);
  }, [ids]);
  useEffect(() => { load().catch((e) => setErr(e.message)); }, [load]);

  const rows = (products ?? []).filter((p) => cart[p.id]);
  const sub = rows.reduce((s, p) => s + p.price * cart[p.id]!, 0);
  const fee = how === "pickup" || !sub || (shop.free_delivery_above != null && sub >= shop.free_delivery_above) ? 0 : shop.delivery_fee;
  const rx = rows.find((p) => p.needs_rx), over = rows.find((p) => cart[p.id]! > p.stock);

  async function pickFiles(files: FileList | null) {
    setPhotoErr(""); setErr("");
    for (const f of [...(files ?? [])].slice(0, 3 - shots.length)) {
      try { const s = await prepare(f); setShots((o) => [...o, s].slice(0, 3)); }
      catch { setPhotoErr(t("This file could not be used. Try a photo, or a PDF under 3 MB.", "यह फ़ाइल नहीं चली। फ़ोटो या 3 MB से छोटी PDF दें।")); }
    }
  }
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const f = new FormData(e.currentTarget), g = (k: string) => String(f.get(k) ?? "");
    setErr("");
    if (!rows.length && !shots.length) return setErr(t("Add an item or a prescription photo first.", "पहले कोई सामान या पर्चे की फ़ोटो जोड़ें।"));
    if (rx && !shots.length) return setErr(t(`Add a prescription photo for ${rx.name}.`, `${rx.name_hi || rx.name} के लिए पर्चे की फ़ोटो जोड़ें।`));
    if (g("phone").replace(/\D/g, "").length < 10) return setErr(t("Enter a 10-digit mobile number.", "10 अंकों का मोबाइल नंबर लिखें।"));
    setBusy(true);
    try {
      const o = await call<{ id: number; token: string }>("/orders", "POST", { items: rows.map((p) => ({ id: p.id, qty: cart[p.id] })), photos: shots.map((s) => s.data), fulfilment: how, name: g("name"), phone: g("phone"), address: g("address"), pincode: g("pincode"), note: g("note") });
      try { localStorage.setItem("dnm-last-order", o.token); } catch { /* private mode */ }
      clearCart();
      router.push(`/${lang}/order#${o.token}`);
    } catch (x) {
      setErr(x instanceof Error ? x.message : String(x));
      if (x instanceof ApiError && x.body.error === "stock") load().catch(() => {});
      setBusy(false);
    }
  }

  return (
    <form className="pay" onSubmit={submit}>
      <div className="pay" style={{ padding: 0, gridTemplateColumns: "minmax(0,1fr)" }}>
        <div className="card"><h2>{t("Your basket", "आपकी बास्केट")}</h2>
          {gone && <p className="warn">{t("Some items ran out and were removed.", "कुछ सामान खत्म हो गया, इसलिए हटा दिया।")}</p>}
          {!products && !err && <p>{t("Checking prices", "दाम देख रहे हैं")}</p>}
          {products && !rows.length && <p className="sub">{t("No items yet. You can order with just a prescription photo.", "अभी कुछ नहीं है। सिर्फ़ पर्चे की फ़ोटो से भी ऑर्डर कर सकते हैं।")}</p>}
          {rows.map((p) => <div className="ln" key={p.id}><span>{t(p.name, p.name_hi)}<small>{p.pack}{p.pack && ", "}{rs(p.price)}</small>{cart[p.id]! > p.stock && <small style={{ color: "#8c0f18" }}>{t(`Only ${p.stock} left`, `सिर्फ़ ${p.stock} बचे हैं`)}</small>}</span><Stepper id={p.id} name={t(p.name, p.name_hi)} max={p.stock} lang={lang} /></div>)}
          <div className="btns"><Link className="cta alt" href={`/${lang}/shop`}>{t("Add more items", "और सामान जोड़ें")}</Link></div>
        </div>
        <div className="card" id="rx"><h2>{t("Prescription", "डॉक्टर का पर्चा")}</h2>
          <p className="sub">{rx ? t(`Needed for ${rx.name}.`, `${rx.name_hi || rx.name} के लिए ज़रूरी है।`) : t("Upload it and we’ll add the medicines for you.", "अपलोड करें, दवाइयाँ हम जोड़ देंगे।")}</p>
          {shots.length > 0 && <div className="shots">{shots.map((s, i) => <div key={i}>{s.url ? <img src={s.url} alt={t(`Prescription ${i + 1}`, `पर्चा ${i + 1}`)} /> : "PDF"}<button type="button" aria-label={t(`Remove prescription ${i + 1}`, `पर्चा ${i + 1} हटाएँ`)} onClick={() => { if (s.url) URL.revokeObjectURL(s.url); setShots(shots.filter((x) => x !== s)); }}>×</button></div>)}</div>}
          {shots.length < 3 && <label className="up">{t("Take a photo or choose a file", "फ़ोटो खींचें या फ़ाइल चुनें")}<input type="file" accept="image/*,application/pdf" multiple onChange={(e) => { pickFiles(e.target.files); e.target.value = ""; }} /></label>}
          {photoErr && <p className="err" role="alert">{photoErr}</p>}
          <p className="n">{t("Only the pharmacy’s staff can see it.", "इसे सिर्फ़ फार्मेसी का स्टाफ़ देख सकता है।")}</p>
        </div>
      </div>
      <div className="card"><h2>{t("Your details", "आपकी जानकारी")}</h2>
        <label htmlFor="name">{t("Name", "नाम")}</label><input id="name" name="name" required minLength={2} maxLength={80} autoComplete="name" />
        <label htmlFor="phone">{t("Mobile number", "मोबाइल नंबर")}</label><input id="phone" name="phone" required type="tel" maxLength={16} autoComplete="tel" />
        <div className="pick" role="radiogroup" aria-label={t("How do you want it?", "कैसे चाहिए?")}>
          <label><input type="radio" name="how" checked={how === "delivery"} disabled={!shop.delivery_on} onChange={() => setHow("delivery")} />{t("Home delivery", "होम डिलीवरी")}</label>
          <label><input type="radio" name="how" checked={how === "pickup"} onChange={() => setHow("pickup")} />{t("Pick up", "दुकान से लेंगे")}</label>
        </div>
        {how === "delivery" && <><label htmlFor="address">{t("Full address", "पूरा पता")}</label><textarea id="address" name="address" rows={2} required minLength={8} maxLength={400} autoComplete="street-address" />
          <label htmlFor="pincode">{t("Pincode", "पिनकोड")}</label><input id="pincode" name="pincode" required inputMode="numeric" pattern="\d{6}" maxLength={6} autoComplete="postal-code" /><p className="n">{t("Delivery pincodes: ", "डिलीवरी वाले पिनकोड: ") + shop.delivery_pincodes.join(", ")}</p></>}
        <label htmlFor="note">{t("Message for the shop (optional)", "दुकान के लिए संदेश (ज़रूरी नहीं)")}</label><textarea id="note" name="note" rows={2} maxLength={500} />
        {rows.length > 0 && <div style={{ marginTop: 18 }}><div className="sum"><span>{t("Items", "सामान")}</span><span>{rs(sub)}</span></div><div className="sum"><span>{t("Delivery", "डिलीवरी")}</span><span>{fee ? rs(fee) : t("Free", "मुफ़्त")}</span></div><div className="sum t"><span>{t("Total", "कुल")}</span><span>{rs(sub + fee)}</span></div></div>}
        {shots.length > 0 && !rx && <p className="warn">{t("We’ll tell you the final price before packing.", "पैक करने से पहले हम आखिरी दाम बताएँगे।")}</p>}
        {err && <p className="err" role="alert">{err}</p>}
        <button className="send" disabled={busy || !!over}>{busy ? t("Placing order", "ऑर्डर हो रहा है") : t("Place order", "ऑर्डर करें")}</button>
        <p className="n">{t("Pay by cash or UPI when you get it.", "सामान मिलने पर कैश या UPI से दें।")} <Link href={`/${lang}/privacy`}>{t("How we use your details", "आपकी जानकारी का इस्तेमाल")}</Link></p>
      </div>
    </form>
  );
}

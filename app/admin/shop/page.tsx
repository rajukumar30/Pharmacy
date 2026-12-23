"use client";
import { useEffect, useState } from "react";
import { call } from "@/lib/call";
import type { Shop } from "@/lib/types";

type K = keyof Shop;
const GROUPS: [string, [K, string][]][] = [
  ["Licence and legal details", [["licence_20", "Drug licence number, Form 20"], ["licence_21", "Drug licence number, Form 21"], ["licence_valid_until", "Licence valid until"], ["pharmacist_name", "Registered pharmacist’s name"], ["pharmacist_reg_no", "Pharmacist registration number"], ["owner_name", "Owner’s name"], ["gstin", "GSTIN"], ["fssai", "FSSAI licence, if you sell food supplements"], ["complaint_name", "Person for complaints"], ["complaint_contact", "Their phone or email"]]],
  ["Shop", [["name", "Shop name"], ["phones", "Phone numbers, separated by commas"], ["whatsapp", "WhatsApp number with 91 in front"], ["email", "Email"], ["address", "Address"], ["address_hi", "Address in Hindi"], ["hours_text", "Timings, if not open 24 hours"], ["hours_text_hi", "Timings in Hindi"], ["return_policy", "Return rules"], ["return_policy_hi", "Return rules in Hindi"]]],
  ["Delivery", [["delivery_pincodes", "Pincodes you deliver to, separated by commas"], ["delivery_fee", "Delivery charge (₹)"], ["free_delivery_above", "Free delivery above (₹), empty for never"]]],
];
const MUST: [K, string][] = [["licence_20", "drug licence number"], ["pharmacist_name", "pharmacist’s name"], ["pharmacist_reg_no", "pharmacist registration number"], ["complaint_contact", "complaint contact"], ["return_policy", "return rules"]];
const LONG: K[] = ["address", "address_hi", "return_policy", "return_policy_hi"], MONEY: K[] = ["delivery_fee", "free_delivery_above"];
const show = (s: Shop, k: K) => { const v = s[k]; return v == null ? "" : Array.isArray(v) ? v.join(", ") : MONEY.includes(k) ? String(+v / 100) : String(v); };

export default function ShopDetails() {
  const [s, setS] = useState<Shop | null>(null), [err, setErr] = useState(""), [ok, setOk] = useState(false), [busy, setBusy] = useState(false);
  useEffect(() => { fetch("/api/shop", { cache: "no-store" }).then((r) => r.json()).then(setS).catch(() => setErr("Could not load the details. Refresh the page.")); }, []);
  if (!s) return <>{err && <p className="err">{err}</p>}</>;
  const missing = MUST.filter(([k]) => !s[k]).map(([, l]) => l);
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = new FormData(e.currentTarget), out: Record<string, unknown> = { open_24h: f.has("open_24h"), delivery_on: f.has("delivery_on") };
    for (const [, fields] of GROUPS) for (const [k] of fields) {
      const v = String(f.get(k) ?? "").trim();
      out[k] = k === "phones" || k === "delivery_pincodes" ? v.split(/[,\n]/).map((x) => x.replace(/\s/g, "")).filter(Boolean) : k === "licence_valid_until" ? v || null : k === "free_delivery_above" ? (v ? Math.round(+v * 100) : null) : k === "delivery_fee" ? Math.round(+v * 100) : k === "whatsapp" ? v.replace(/\D/g, "") : v;
    }
    setBusy(true); setErr(""); setOk(false);
    try { await call("/admin/shop", "PUT", out); setS(out as Shop); setOk(true); } catch (x) { setErr((x as Error).message); }
    setBusy(false);
  }
  return (
    <form onSubmit={save}><h1>Shop details</h1><p className="mute">Customers see these on the website. Empty lines stay hidden. Changes show within about a minute or two.</p>
      {missing.length > 0 && <p className="warn">Fill these before the site goes live: {missing.join(", ")}.</p>}
      {GROUPS.map(([title, fields]) => <section className="panel" key={title}><h2>{title}</h2>
        {title === "Delivery" && <label className="ck"><input type="checkbox" name="delivery_on" defaultChecked={s.delivery_on} />Home delivery is on</label>}
        {title === "Shop" && <label className="ck"><input type="checkbox" name="open_24h" defaultChecked={s.open_24h} />Open 24 hours, all days</label>}
        <div className="form">{fields.map(([k, l]) => <div key={k}><label htmlFor={k}>{l}</label>{LONG.includes(k) ? <textarea id={k} name={k} rows={3} defaultValue={show(s, k)} /> : <input id={k} name={k} defaultValue={show(s, k)} {...(k === "licence_valid_until" ? { type: "date" } : MONEY.includes(k) ? { type: "number", min: 0, step: 1 } : {})} />}</div>)}</div></section>)}
      {err && <p className="err" role="alert">{err}</p>}{ok && <p className="ok" role="status">Saved.</p>}
      <button className="btn go" disabled={busy}>Save shop details</button></form>
  );
}

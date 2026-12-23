"use client";
import { useCallback, useEffect, useState } from "react";
import { call } from "@/lib/call";
import { parseCsv } from "@/lib/csv";
import type { Category } from "@/lib/types";
import { rs } from "@/lib/util";

type P = { id: number; name: string; name_hi: string; brand: string; composition: string; pack: string; category: string; icon: string; mrp: number; price: number; stock: number; expiry: string | null; schedule: string; active: boolean };
const NEW: P = { id: 0, name: "", name_hi: "", brand: "", composition: "", pack: "", category: "medicines", icon: "", mrp: 0, price: 0, stock: 0, expiry: null, schedule: "", active: true };
const SCHEDULES = [["none", "No prescription needed"], ["H", "Schedule H: prescription needed"], ["H1", "Schedule H1: shop counter only"], ["X", "Schedule X: shop counter only"], ["NDPS", "Narcotic or psychotropic: shop counter only"]];
const HEAD = "name,name_hi,brand,composition,pack,category,mrp,price,stock,expiry,schedule";

export default function Products() {
  const [rows, setRows] = useState<P[] | null>(null), [q, setQ] = useState(""), [only, setOnly] = useState("all"), [cats, setCats] = useState<Category[]>([]), [edit, setEdit] = useState<P | null>(null), [err, setErr] = useState(""), [ok, setOk] = useState("");
  const load = useCallback(() => call<P[]>(`/admin/products?only=${only}&q=${encodeURIComponent(q)}`).then(setRows).catch((e) => setErr(e.message)), [q, only]);
  useEffect(() => { const i = setTimeout(load, 200); return () => clearTimeout(i); }, [load]);
  useEffect(() => { call<Category[]>("/categories").then(setCats).catch(() => {}); }, []);

  async function upload(f?: File) {
    if (!f) return;
    setErr(""); setOk("");
    try { const r = await call<{ added: number; updated: number }>("/admin/products/import", "POST", { rows: parseCsv(await f.text()) }); setOk(`${r.added} products added, ${r.updated} updated.`); load(); }
    catch (e) { setErr((e as Error).message + " Nothing was saved."); }
  }
  if (edit) return <Form p={edit} cats={cats} back={(saved) => { setEdit(null); if (saved) { setOk("Saved."); load(); } }} />;
  return (
    <>
      <div className="head"><h1>Products</h1><div className="set"><button className="btn go" onClick={() => setEdit(NEW)}>Add product</button><label className="btn" style={{ margin: 0, cursor: "pointer" }}>Upload CSV<input type="file" accept=".csv,text/csv" hidden onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} /></label><a className="btn" download="dnm-products.csv" href={"data:text/csv;charset=utf-8," + encodeURIComponent("\ufeff" + HEAD + "\r\n")}>Blank CSV</a></div></div>
      <p className="mute">Fill the blank CSV in Excel and save it as CSV UTF-8. Categories: {cats.map((c) => c.slug).join(", ")}. Schedule: none, H, H1, X or NDPS. Expiry: 2027-03-31.</p>
      {err && <p className="err" role="alert">{err}</p>}{ok && <p className="ok" role="status">{ok}</p>}
      <div className="form" style={{ marginBottom: 12 }}><div><label htmlFor="q">Search</label><input id="q" value={q} onChange={(e) => setQ(e.target.value)} /></div><div><label htmlFor="only">Show</label><select id="only" value={only} onChange={(e) => setOnly(e.target.value)}><option value="all">All products</option><option value="low">Low stock (5 or less)</option><option value="expiring">Expired or expiring in 90 days</option></select></div></div>
      {rows && !rows.length ? <p className="panel">No products here. Add one, or upload a CSV.</p> : <div className="tw"><table><thead><tr><th>Name</th><th>Pack</th><th className="num">MRP</th><th className="num">Price</th><th className="num">Stock</th><th>Expiry</th><th>On website</th></tr></thead>
        <tbody>{rows?.map((p) => <tr key={p.id}><td><button onClick={() => setEdit(p)}>{p.name}</button></td><td>{p.pack}</td><td className="num">{rs(p.mrp)}</td><td className="num">{rs(p.price)}</td><td className="num">{p.stock <= 5 ? <span className="tag rx">{p.stock}</span> : p.stock}</td><td>{p.expiry ?? ""}</td><td>{!p.active ? "Hidden" : ["none", "H"].includes(p.schedule) ? "Yes" : `No, ${p.schedule}`}</td></tr>)}</tbody></table></div>}
      {rows?.length === 300 && <p className="mute">Showing the first 300. Search to find others.</p>}
    </>
  );
}

function Form({ p, cats, back }: { p: P; cats: Category[]; back: (saved: boolean) => void }) {
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = new FormData(e.currentTarget), s = (k: string) => String(f.get(k) ?? ""), paise = (k: string) => Math.round(+s(k) * 100);
    const stock = Math.floor(+s("stock"));
    setBusy(true); setErr("");
    try {
      await call("/admin/products" + (p.id ? "/" + p.id : ""), p.id ? "PUT" : "POST", { name: s("name"), name_hi: s("name_hi"), brand: s("brand"), composition: s("composition"), pack: s("pack"), category: s("category"), icon: p.icon, mrp: paise("mrp"), price: paise("price"), stock, stock_change: stock - p.stock, expiry: s("expiry") || null, schedule: s("schedule"), active: f.has("active") });
      back(true);
    } catch (x) { setErr((x as Error).message); setBusy(false); }
  }
  const F = ({ k, label, req, type = "text", v }: { k: string; label: string; req?: boolean; type?: string; v: string | number }) => <div><label htmlFor={k}>{label}</label><input id={k} name={k} type={type} required={req} defaultValue={v} {...(type === "number" ? { min: 0, step: k === "stock" ? 1 : 0.01 } : {})} /></div>;
  return (
    <form onSubmit={save} className="panel"><h1>{p.id ? "Change product" : "Add product"}</h1><div className="form">
      {F({ k: "name", label: "Name", req: true, v: p.name })}{F({ k: "name_hi", label: "Name in Hindi", v: p.name_hi })}{F({ k: "brand", label: "Company", v: p.brand })}{F({ k: "composition", label: "Salt or composition", v: p.composition })}{F({ k: "pack", label: "Pack, such as 10 tablets", v: p.pack })}
      <div><label htmlFor="category">Category</label><select id="category" name="category" defaultValue={p.category}>{cats.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></div>
      {F({ k: "mrp", label: "MRP (₹)", type: "number", req: true, v: p.id ? p.mrp / 100 : "" })}{F({ k: "price", label: "Your price (₹)", type: "number", req: true, v: p.id ? p.price / 100 : "" })}{F({ k: "stock", label: "Stock", type: "number", req: true, v: p.id ? p.stock : "" })}{F({ k: "expiry", label: "Expiry date", type: "date", v: p.expiry ?? "" })}
      <div className="full"><label htmlFor="schedule">Medicine type</label><select id="schedule" name="schedule" required defaultValue={p.schedule}><option value="" disabled>Choose, and check with the pharmacist</option>{SCHEDULES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
      <label className="ck full"><input type="checkbox" name="active" defaultChecked={p.active} />Show on the website</label></div>
      {err && <p className="err" role="alert">{err}</p>}<div className="set"><button className="btn go" disabled={busy}>Save product</button><button type="button" className="btn" onClick={() => back(false)}>Go back without saving</button></div></form>
  );
}

"use client";
import { useCallback, useEffect, useState } from "react";
import { call } from "@/lib/call";
import { phone, rs, tel } from "@/lib/util";
import { type Row, useAdmin } from "./shell";

const NAME: Record<string, string> = { new: "New", confirmed: "Confirmed", packed: "Packed", out: "On the way", done: "Done", rejected: "Not accepted", cancelled: "Cancelled" };
const when = (d: string) => new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

export default function Orders() {
  const { open, reload } = useAdmin(), [id, setId] = useState<number | null>(null), [closed, setClosed] = useState<Row[] | null>(null), [err, setErr] = useState("");
  if (id) return <One id={id} back={() => { setId(null); reload(); }} />;
  const rows = closed ?? open;
  return (
    <>
      <div className="head"><h1>{closed ? "Past orders" : "Open orders"}</h1><button className="btn" onClick={() => closed ? setClosed(null) : call<Row[]>("/admin/orders?view=closed").then(setClosed).catch((e) => setErr(e.message))}>{closed ? "Show open orders" : "Show past orders"}</button></div>
      {err && <p className="err">{err}</p>}
      {rows && !rows.length && <p className="panel">{closed ? "No past orders yet." : "No open orders. A sound plays here when one comes in, so keep this page open."}</p>}
      <ul className="list">{rows?.map((o) => <li key={o.id}><button className="it" onClick={() => setId(o.id)}>
        <strong>{o.id}, {o.name}</strong><span className="end"><span className={"tag " + (o.status === "new" ? "new" : "")}>{NAME[o.status]}</span></span>
        <small>{when(o.created_at)}, {o.fulfilment}{o.rx_status === "pending" && <> <span className="tag rx">Check prescription</span></>}</small><span className="end">{o.pieces ? rs(o.total) : "Photo only"}</span></button></li>)}</ul>
    </>
  );
}

type Item = { id: number; name: string; pack: string; price: number; qty: number; needs_rx: boolean };
type Full = Row & { address: string; pincode: string; note: string; shop_note: string; subtotal: number; delivery_fee: number; rx_by_name: string | null; paid_with: string | null; items: Item[]; prescriptions: { id: number; mime: string }[]; events: { what: string; at: string; by: string | null }[] };

function One({ id, back }: { id: number; back: () => void }) {
  const { me } = useAdmin(), [o, setO] = useState<Full | null>(null), [edit, setEdit] = useState<Item[] | null>(null), [err, setErr] = useState(""), [busy, setBusy] = useState(false), [msg, setMsg] = useState("");
  const load = useCallback(() => call<Full>("/admin/orders/" + id).then((r) => { setO(r); setMsg(r.shop_note); }), [id]);
  useEffect(() => { load().catch((e) => setErr(e.message)); }, [load]);
  const send = async (path: string, body: object, method = "POST") => {
    setBusy(true); setErr("");
    try { await call(`/admin/orders/${id}/${path}`, method, body); setEdit(null); } catch (e) { setErr((e as Error).message); setBusy(false); return; }
    await load().catch((e) => setErr(e.message)); setBusy(false);
  };
  const to = (status: string, extra = {}) => send("status", { status, shop_note: msg, ...extra });
  if (!o) return <>{err ? <p className="err">{err}</p> : "Opening"}<p><button className="btn" onClick={back}>Back to orders</button></p></>;
  const needRx = o.rx_status === "pending" || (o.rx_status !== "approved" && o.items.some((i) => i.needs_rx));
  return (
    <>
      <div className="head"><h1>Order {o.id} <span className={"tag " + (o.status === "new" ? "new" : "")}>{NAME[o.status]}</span></h1><button className="btn" onClick={back}>Back to orders</button></div>
      {err && <p className="err" role="alert">{err}</p>}
      <div className="cols"><div>
        <section className="panel"><div className="head"><h2>Items</h2>{o.status === "new" && !edit && <button className="btn" onClick={() => setEdit(o.items)}>{o.items.length ? "Change items" : "Add items"}</button>}</div>
          {edit ? <Edit items={edit} set={setEdit} busy={busy} save={() => send("items", { items: edit.map((i) => ({ id: i.id, qty: i.qty })) }, "PUT")} cancel={() => setEdit(null)} />
            : <>{o.items.map((i) => <div className="ln" key={i.id}><span>{i.name} <span className="mute">{i.pack}</span>{i.needs_rx && <> <span className="tag rx">Rx</span></>}</span><span>x {i.qty}</span><span>{rs(i.price * i.qty)}</span></div>)}
              {!o.items.length && <p>Read the prescription, then add the medicines here.</p>}
              {o.items.length > 0 && <><div className="ln"><span>Delivery</span><span /><span>{rs(o.delivery_fee)}</span></div><div className="ln"><strong>Total</strong><span /><span><strong>{rs(o.total)}</strong></span></div></>}</>}
        </section>
        {o.status in { new: 1, confirmed: 1, packed: 1, out: 1 } && !edit && <section className="panel"><h2>Next step</h2>
          <label htmlFor="msg">Message the customer will see (optional)</label><input id="msg" value={msg} maxLength={300} onChange={(e) => setMsg(e.target.value)} />
          {o.status === "new" && needRx && <p className="warn">{o.rx_status === "rejected" ? "The prescription was not accepted. Remove prescription medicines or reject the order." : "The pharmacist must approve the prescription before this order can be confirmed."}</p>}
          {o.status === "new" && <p className="mute">Call the customer about any change in items or price before confirming.</p>}
          <div className="set" style={{ marginTop: 12 }}>
            {o.status === "new" && <><button className="btn go" disabled={busy || needRx || !o.items.length} onClick={() => to("confirmed")}>Confirm order</button><button className="btn no" disabled={busy} onClick={() => confirm("Reject this order? Its items go back into stock.") && to("rejected")}>Reject order</button></>}
            {o.status === "confirmed" && <button className="btn go" disabled={busy} onClick={() => to("packed")}>Mark packed</button>}
            {o.status === "packed" && o.fulfilment === "delivery" && <button className="btn go" disabled={busy} onClick={() => to("out")}>Send for delivery</button>}
            {(o.status === "out" || (o.status === "packed" && o.fulfilment === "pickup")) && <><button className="btn go" disabled={busy} onClick={() => to("done", { paid_with: "cash" })}>Given, paid cash</button><button className="btn go" disabled={busy} onClick={() => to("done", { paid_with: "upi" })}>Given, paid UPI</button></>}
            {o.status !== "new" && <button className="btn no" disabled={busy} onClick={() => confirm("Cancel this order? Its items go back into stock.") && to("cancelled")}>Cancel order</button>}
          </div></section>}
        <section className="panel"><h2>History</h2>{o.events.map((e, i) => <p key={i} className="mute">{when(e.at)}: {e.what}{e.by && `, by ${e.by}`}</p>)}</section>
      </div><div>
        <section className="panel"><h2>{o.name}</h2><p><a href={tel(o.phone)}>{phone(o.phone)}</a></p><p>{o.fulfilment === "delivery" ? `${o.address}, ${o.pincode}` : "Will pick up from the shop"}</p>{o.note && <p className="warn">{o.note}</p>}{o.paid_with && <p>Paid by {o.paid_with === "upi" ? "UPI" : "cash"}</p>}</section>
        {o.prescriptions.length > 0 && <section className="panel"><h2>Prescription</h2>
          <div className="rxs">{o.prescriptions.map((p, i) => p.mime === "application/pdf" ? <a key={p.id} className="btn" href={`/api/admin/prescriptions/${p.id}`} target="_blank">Open PDF {i + 1}</a> : <a key={p.id} href={`/api/admin/prescriptions/${p.id}`} target="_blank"><img src={`/api/admin/prescriptions/${p.id}`} alt={`Prescription ${i + 1}, opens full size`} /></a>)}</div>
          {o.rx_status === "pending" ? (o.status !== "new" ? null : me.is_pharmacist ? <><p className="mute">Check the doctor’s name and registration number, patient name, date, medicine, strength and quantity.</p><div className="set" style={{ marginTop: 10 }}><button className="btn go" disabled={busy} onClick={() => send("prescription", { ok: true })}>Approve prescription</button><button className="btn no" disabled={busy} onClick={() => send("prescription", { ok: false, shop_note: msg })}>Do not accept</button></div></> : <p className="warn">Waiting for the pharmacist.</p>)
            : <p className={o.rx_status === "approved" ? "ok" : "err"}>{o.rx_status === "approved" ? "Approved" : "Not accepted"} by {o.rx_by_name}</p>}
        </section>}
      </div></div>
    </>
  );
}

type Found = { id: number; name: string; pack: string; price: number; stock: number; needs_rx: boolean };
function Edit({ items, set, save, cancel, busy }: { items: Item[]; set: (i: Item[]) => void; save: () => void; cancel: () => void; busy: boolean }) {
  const [q, setQ] = useState(""), [found, setFound] = useState<Found[]>([]);
  useEffect(() => {
    if (q.trim().length < 2) return setFound([]);
    const stop = new AbortController(), timer = setTimeout(() => call<{ items: Found[] }>("/products?q=" + encodeURIComponent(q.trim()), "GET", undefined, stop.signal).then((r) => setFound(r.items.slice(0, 8))).catch(() => {}), 200);
    return () => { clearTimeout(timer); stop.abort(); };
  }, [q]);
  return (
    <>
      {items.map((i) => <div className="ln" key={i.id}><span>{i.name} <span className="mute">{i.pack}, {rs(i.price)}</span></span><input type="number" min={1} max={50} aria-label={`Quantity of ${i.name}`} value={i.qty || ""} onChange={(e) => set(items.map((x) => (x.id === i.id ? { ...x, qty: Math.min(50, Math.max(0, Math.floor(+e.target.value))) } : x)))} /><button className="btn no" style={{ padding: "0 8px" }} onClick={() => set(items.filter((x) => x.id !== i.id))}>Remove</button></div>)}
      <label htmlFor="find">Add a medicine</label><input id="find" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" />
      <ul className="list" style={{ marginTop: 8 }}>{found.map((f) => <li key={f.id}><button className="it" disabled={f.stock < 1 || items.some((i) => i.id === f.id)} onClick={() => { set([...items, { ...f, qty: 1 }]); setQ(""); }}><strong>{f.name}</strong><span>{rs(f.price)}</span><small>{f.pack}</small><small>{f.stock} in stock</small></button></li>)}</ul>
      <div className="set"><button className="btn go" disabled={busy || items.some((i) => !i.qty)} onClick={save}>Save items</button><button className="btn" onClick={cancel}>Go back without saving</button></div>
    </>
  );
}

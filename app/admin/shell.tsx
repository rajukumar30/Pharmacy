"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { ApiError, call } from "@/lib/call";

export type Me = { id: number; name: string; role: "owner" | "pharmacist" | "staff"; is_pharmacist: boolean };
export type Row = { id: number; status: string; fulfilment: string; name: string; phone: string; total: number; rx_status: string; created_at: string; pieces: number };
const Ctx = createContext<{ me: Me; open: Row[] | null; reload: () => Promise<void> }>(null!);
export const useAdmin = () => useContext(Ctx);

let audio: AudioContext | null = null;
function ring() {
  if (!audio) return;
  [0, 0.25, 0.5].forEach((d, i) => {
    const o = audio!.createOscillator(), g = audio!.createGain(), at = audio!.currentTime + d;
    o.frequency.value = [660, 880, 990][i]!; g.gain.setValueAtTime(0.25, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.24);
    o.connect(g).connect(audio!.destination); o.start(at); o.stop(at + 0.25);
  });
}

export function Shell({ children }: { children: React.ReactNode }) {
  const [me, setMe] = useState<Me | null | undefined>(), [open, setOpen] = useState<Row[] | null>(null), [lost, setLost] = useState("");
  const top = useRef<number | null>(null), path = usePathname();

  useEffect(() => { call<Me>("/admin/me").then(setMe).catch((e) => { setMe(null); if (e.status !== 401) setLost(e.message); }); }, []);
  // Browsers allow sound only after a tap, so prepare it on the first one.
  useEffect(() => { const f = () => { audio ??= new AudioContext(); audio.resume(); }; addEventListener("pointerdown", f); return () => removeEventListener("pointerdown", f); }, []);

  const reload = useCallback(async () => {
    try {
      const r = await call<Row[]>("/admin/orders"), newest = r[0]?.id ?? 0;
      if (top.current !== null && newest > top.current && r.some((o) => o.status === "new" && o.id > top.current!)) ring();
      top.current = Math.max(top.current ?? 0, newest);
      setOpen(r); setLost("");
    } catch (e) { if (e instanceof ApiError && e.status === 401) setMe(null); else setLost("New orders are not loading. Check the internet."); }
  }, []);
  useEffect(() => { if (!me) return; reload(); const i = setInterval(reload, 12_000); return () => clearInterval(i); }, [me, reload]);
  const n = open?.filter((o) => o.status === "new").length ?? 0;
  useEffect(() => { document.title = (n ? `(${n}) ` : "") + "DNM Pharmacy admin"; }, [n, path]);

  if (me === undefined) return <main>Opening</main>;
  if (!me) return <Login done={(m) => { setLost(""); setMe(m); }} lost={lost} />;
  const links = [["/admin", "Orders"], ["/admin/products", "Products"], ...(me.role === "owner" ? [["/admin/shop", "Shop details"], ["/admin/staff", "Staff"]] : [])] as [string, string][];
  return (
    <Ctx.Provider value={{ me, open, reload }}>
      <nav className="bar"><div>{links.map(([h, l]) => <Link key={h} href={h} aria-current={path === h ? "page" : undefined}>{l}{h === "/admin" && n > 0 && <b>{n}</b>}</Link>)}
        <button className="r" onClick={() => call("/admin/logout", "POST").finally(() => { top.current = null; setMe(null); })}>Sign out</button></div></nav>
      <main>{lost && <p className="err" role="alert">{lost}</p>}{children}</main>
    </Ctx.Provider>
  );
}

function Login({ done, lost }: { done: (m: Me) => void; lost: string }) {
  const [err, setErr] = useState(lost), [busy, setBusy] = useState(false);
  return (
    <main><form className="panel login" onSubmit={async (e) => {
      e.preventDefault(); const f = new FormData(e.currentTarget); setBusy(true); setErr("");
      try { done(await call<Me>("/admin/login", "POST", { email: f.get("email"), password: f.get("password") })); } catch (x) { setErr((x as Error).message); setBusy(false); }
    }}><h1>Staff sign in</h1>
      <label htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="username" />
      <label htmlFor="password">Password</label><input id="password" name="password" type="password" required autoComplete="current-password" />
      {err && <p className="err" role="alert">{err}</p>}<button className="btn go" style={{ marginTop: 16 }} disabled={busy}>Sign in</button></form></main>
  );
}

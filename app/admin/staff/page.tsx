"use client";
import { useCallback, useEffect, useState } from "react";
import { call } from "@/lib/call";
import { type Me, useAdmin } from "../shell";

type S = Me & { email: string; active: boolean };
export default function Staff() {
  const { me } = useAdmin(), [rows, setRows] = useState<S[]>([]), [err, setErr] = useState("");
  const load = useCallback(() => call<S[]>("/admin/staff").then(setRows).catch((e) => setErr(e.message)), []);
  useEffect(() => { load(); }, [load]);
  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget, f = new FormData(form); setErr("");
    try { await call("/admin/staff", "POST", { name: f.get("name"), email: f.get("email"), password: f.get("password"), role: f.get("role"), is_pharmacist: f.has("is_pharmacist") }); form.reset(); load(); } catch (x) { setErr((x as Error).message); }
  }
  return (
    <><h1>Staff</h1>{err && <p className="err" role="alert">{err}</p>}
      <div className="tw" style={{ margin: "14px 0" }}><table><thead><tr><th>Name</th><th>Email</th><th>Work</th><th>Checks prescriptions</th><th>Login</th></tr></thead><tbody>{rows.map((s) => <tr key={s.id}><td>{s.name}</td><td>{s.email}</td><td>{s.role}</td><td>{s.is_pharmacist ? "Yes" : "No"}</td><td>{s.id === me.id ? "You" : <button onClick={() => call(`/admin/staff/${s.id}/active`, "POST", { active: !s.active }).then(load).catch((e) => setErr(e.message))}>{s.active ? "Switch off" : "Switch on"}</button>}</td></tr>)}</tbody></table></div>
      <form className="panel" onSubmit={add}><h2>Add a person</h2><div className="form">
        <div><label htmlFor="name">Name</label><input id="name" name="name" required minLength={2} /></div><div><label htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="off" /></div>
        <div><label htmlFor="password">Password, 10 characters or more</label><input id="password" name="password" type="password" required minLength={10} autoComplete="new-password" /></div>
        <div><label htmlFor="role">Work</label><select id="role" name="role"><option value="staff">Staff: orders and products</option><option value="pharmacist">Pharmacist: also checks prescriptions</option><option value="owner">Owner: everything</option></select></div>
        <label className="ck full"><input type="checkbox" name="is_pharmacist" />This person is a registered pharmacist</label></div><button className="btn go">Add person</button></form></>
  );
}

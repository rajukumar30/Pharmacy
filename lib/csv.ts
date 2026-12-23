/** Reads a CSV saved from Excel into product rows. Handles quotes, commas inside quotes and blank lines. */
export function parseCsv(text: string) {
  const lines: string[][] = [[]];
  let cell = "", quoted = false;
  const s = text.replace(/^\ufeff/, "");
  for (let i = 0; i < s.length; i++) {
    const c = s[i]!;
    if (quoted) { if (c === '"' && s[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c; }
    else if (c === '"') quoted = true;
    else if (c === ",") { lines.at(-1)!.push(cell); cell = ""; }
    else if (c === "\n") { lines.at(-1)!.push(cell); cell = ""; lines.push([]); }
    else if (c !== "\r") cell += c;
  }
  lines.at(-1)!.push(cell);
  const [head = [], ...rows] = lines;
  const keys = head.map((h) => h.trim().toLowerCase());
  for (const k of ["name", "category", "mrp", "price", "stock", "schedule"]) if (!keys.includes(k)) throw new Error(`The column "${k}" is missing.`);
  const num = (v: string, row: number, k: string) => { const n = Number(v.replace(/[₹,\s]/g, "")); if (!v.trim() || !Number.isFinite(n)) throw new Error(`Row ${row}: ${k} must be a number.`); return n; };
  const out = rows.map((r, i) => [i + 2, Object.fromEntries(keys.map((k, j) => [k, (r[j] ?? "").trim()]))] as const)
    .filter(([, r]) => Object.values(r).some(Boolean))
    .map(([n, r]) => ({
      name: r.name, name_hi: r.name_hi ?? "", brand: r.brand ?? "", composition: r.composition ?? "", pack: r.pack ?? "", category: r.category!.toLowerCase(),
      mrp: Math.round(num(r.mrp!, n, "mrp") * 100), price: Math.round(num(r.price!, n, "price") * 100), stock: num(r.stock!, n, "stock"),
      expiry: date(r.expiry ?? "", n), schedule: r.schedule!.toLowerCase() === "none" ? "none" : r.schedule!.toUpperCase(),
    }));
  if (!out.length) throw new Error("The file has no products.");
  return out;
}
/** Excel often rewrites 2027-03-31 as 31-03-2027 or 31/03/2027, so both ways are read (day first). */
function date(v: string, row: number) {
  if (!v) return null;
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(v);
  if (m) return `${m[1]}-${m[2]!.padStart(2, "0")}-${m[3]!.padStart(2, "0")}`;
  m = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(v);
  if (m) return `${m[3]}-${m[2]!.padStart(2, "0")}-${m[1]!.padStart(2, "0")}`;
  throw new Error(`Row ${row}: write the expiry like 2027-03-31.`);
}

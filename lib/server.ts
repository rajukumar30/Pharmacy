import "server-only";
import type { Category, Product, Shop } from "./types";

/** Used only when the site is built while the backend is off. */
const FALLBACK: Shop = {
  name: "D.N.M Pharmacy", address: "Shop 3, Plot 7, Golf City, Gardenia Gateway, Sector 75, Noida, Uttar Pradesh 201316",
  address_hi: "शॉप नं. 3, प्लॉट नं. 7, गोल्फ सिटी, गार्डेनिया गेटवे, सेक्टर 75, नोएडा, उत्तर प्रदेश 201316",
  phones: ["9599149269", "9315310907"], whatsapp: "919599149269", email: "pharmacydnm@gmail.com", open_24h: true, hours_text: "", hours_text_hi: "",
  owner_name: "", licence_20: "", licence_21: "", licence_valid_until: null, pharmacist_name: "", pharmacist_reg_no: "", gstin: "", fssai: "",
  complaint_name: "", complaint_contact: "", return_policy: "", return_policy_hi: "", delivery_on: false, delivery_pincodes: [], delivery_fee: 0, free_delivery_above: null,
};

/** Pages are built once and refreshed at most every minute, so visitors never wait for the database. */
async function get<T>(path: string, fallback: T): Promise<T> {
  try {
    const r = await fetch(`${process.env.API_URL ?? "http://localhost:4000"}/api${path}`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(`status ${r.status}`);
    return await r.json();
  } catch (e) {
    // On the live site, throwing keeps the last good page showing. Only a first build uses the fallback.
    if (process.env.NEXT_PHASE !== "phase-production-build") throw e;
    console.error("backend not reachable:", path, e instanceof Error ? e.message : e);
    return fallback;
  }
}
export const getShop = () => get<Shop>("/shop", FALLBACK);
export const getCategories = () => get<Category[]>("/categories", []);
export const getProducts = () => get<{ items: Product[]; more: boolean }>("/products", { items: [], more: false });

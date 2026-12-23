import Link from "next/link";
import type { Lang, Shop } from "@/lib/types";
import { day, phone, pick, tel } from "@/lib/util";

export const Icon = ({ id }: { id: string }) => <svg aria-hidden="true"><use href={`/icons.svg#${id}`} /></svg>;

/** otherPath: the same page in the other language, without the /en or /hi part. */
export function Top({ lang, path, shop }: { lang: Lang; path: string; shop: Shop }) {
  const other = lang === "hi" ? "en" : "hi";
  return (
    <div className="w top">
      <Link className="logo" href={`/${lang}`}><Icon id="cross" />{shop.name}</Link>
      <a className="lang" href={`/${other}${path}`} lang={other} hrefLang={other}>{other === "hi" ? "हिन्दी" : "English"}</a>
    </div>
  );
}

/** Licence and shop facts. A line appears only after the owner has filled it in. */
export function Facts({ shop, lang }: { shop: Shop; lang: Lang }) {
  const t = pick(lang);
  const hours = shop.open_24h ? t("Open 24 hours, all days", "24 घंटे, सातों दिन") : t(shop.hours_text, shop.hours_text_hi);
  const rows: [string, React.ReactNode][] = [
    [t("Drug licence (Form 20)", "ड्रग लाइसेंस (फॉर्म 20)"), shop.licence_20],
    [t("Drug licence (Form 21)", "ड्रग लाइसेंस (फॉर्म 21)"), shop.licence_21],
    [t("Licence valid until", "लाइसेंस की वैधता"), shop.licence_valid_until && day(shop.licence_valid_until)],
    [t("Registered pharmacist", "रजिस्टर्ड फार्मासिस्ट"), shop.pharmacist_name],
    [t("Pharmacist registration no.", "फार्मासिस्ट रजिस्ट्रेशन नं."), shop.pharmacist_reg_no],
    [t("Owner", "मालिक"), shop.owner_name],
    ["GSTIN", shop.gstin],
    [t("FSSAI licence", "FSSAI लाइसेंस"), shop.fssai],
    [t("Address", "पता"), t(shop.address, shop.address_hi)],
    [t("Timings", "समय"), hours],
    [t("Phone", "फ़ोन"), shop.phones.length > 0 && shop.phones.map((p, i) => <span key={p}>{i > 0 && ", "}<a href={tel(p)}>{phone(p)}</a></span>)],
    [t("Email", "ईमेल"), shop.email && <a href={`mailto:${shop.email}`}>{shop.email}</a>],
    [t("Home delivery", "होम डिलीवरी"), shop.delivery_on ? t("Pincodes ", "पिनकोड ") + shop.delivery_pincodes.join(", ") : t("Pickup from the shop only", "अभी सिर्फ़ दुकान से पिकअप")],
    [t("Complaints", "शिकायत"), [shop.complaint_name, shop.complaint_contact].filter(Boolean).join(", ")],
  ];
  return <dl className="facts">{rows.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
}

export function Foot({ lang, shop }: { lang: Lang; shop: Shop }) {
  const t = pick(lang);
  return (
    <footer><div className="w">
      <p>{shop.name}{shop.licence_20 && `, ${t("drug licence", "ड्रग लाइसेंस")} ${[shop.licence_20, shop.licence_21].filter(Boolean).join(", ")}`}</p>
      <p>{t("Take medicines only as advised by your doctor or pharmacist. In an emergency, call 112.", "दवा डॉक्टर या फार्मासिस्ट की सलाह से ही लें। आपात स्थिति में 112 पर कॉल करें।")}</p>
      <nav><Link href={`/${lang}/about`}>{t("About the pharmacy", "फार्मेसी के बारे में")}</Link><Link href={`/${lang}/privacy`}>{t("Privacy", "प्राइवेसी")}</Link></nav>
    </div></footer>
  );
}

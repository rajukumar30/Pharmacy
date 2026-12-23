"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiError, call } from "@/lib/call";
import type { Lang, Order, Shop } from "@/lib/types";
import { pick, rs, tel, wa } from "@/lib/util";

const OPEN = ["new", "confirmed", "packed", "out"];
/** The order key sits after # in the address, so it is never sent to servers or saved in logs. */
export function Track({ lang, shop }: { lang: Lang; shop: Shop }) {
  const t = pick(lang), [o, setO] = useState<Order | null>(null), [err, setErr] = useState("");
  useEffect(() => {
    let token = location.hash.slice(1), timer: ReturnType<typeof setTimeout>, off = false;
    try { token ||= localStorage.getItem("dnm-last-order") ?? ""; } catch { /* private mode */ }
    if (!token) { setErr(t("No order found on this phone.", "इस फ़ोन पर कोई ऑर्डर नहीं मिला।")); return; }
    if (!location.hash) history.replaceState(null, "", "#" + token);
    const load = async () => {
      let again = true;
      try { const r = await call<Order>("/orders/" + encodeURIComponent(token)); if (off) return; setO(r); setErr(""); again = OPEN.includes(r.status); }
      catch (e) { if (off) return; setErr((e as Error).message); again = !(e instanceof ApiError && e.status === 404); }
      if (again) timer = setTimeout(load, 20_000);
    };
    load();
    return () => { off = true; clearTimeout(timer); };
  }, [lang]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!o) return <div className="empty">{err ? <><p role="alert">{err}</p><div className="btns"><Link className="cta" href={`/${lang}`}>{t("Go to home page", "होम पेज पर जाएँ")}</Link></div></> : t("Opening your order", "आपका ऑर्डर खोल रहे हैं")}</div>;
  const steps: [string, string][] = [["new", t("Order received", "ऑर्डर मिल गया")], ["confirmed", t("Confirmed by the shop", "दुकान ने पक्का किया")], ["packed", o.fulfilment === "pickup" ? t("Ready to pick up", "ले जाने के लिए तैयार") : t("Packed", "पैक हो गया")],
    ...(o.fulfilment === "delivery" ? [["out", t("On the way", "रास्ते में है")] as [string, string]] : []), ["done", o.fulfilment === "pickup" ? t("Picked up", "ले लिया") : t("Delivered", "पहुँच गया")]];
  const at = steps.findIndex(([s]) => s === o.status), off = at < 0;
  return (
    <div className="pay">
      <div className="card"><h2>{t("Order", "ऑर्डर")} {o.id}</h2>
        {off ? <p className="err">{o.status === "rejected" ? t("The shop could not accept this order.", "दुकान यह ऑर्डर नहीं ले सकी।") : t("This order was cancelled.", "यह ऑर्डर रद्द हो गया।")}</p>
          : <ol className="track">{steps.map(([s, label], i) => <li key={s} className={i <= at ? "on" : ""} aria-current={i === at ? "step" : undefined}>{label}</li>)}</ol>}
        {o.status === "new" && o.rx_status === "pending" && <p className="warn">{t("The pharmacist is checking your prescription.", "फार्मासिस्ट आपका पर्चा देख रहे हैं।")}</p>}
        {o.rx_status === "rejected" && <p className="err">{t("The pharmacist could not accept this prescription.", "फार्मासिस्ट यह पर्चा नहीं मान सके।")}</p>}
        {o.shop_note && <p className="warn">{t("From the shop: ", "दुकान की ओर से: ")}{o.shop_note}</p>}
        <div className="btns">{shop.phones[0] && <a className="cta" href={tel(shop.phones[0])}>{t("Call the shop", "दुकान को कॉल करें")}</a>}{shop.whatsapp && <a className="cta alt" href={wa(shop, t(`About my order ${o.id}`, `मेरे ऑर्डर ${o.id} के बारे में`))}>WhatsApp</a>}</div>
        <p className="n">{t("Keep this page’s link. It opens your order again.", "इस पेज का लिंक रखें। इससे ऑर्डर फिर खुलेगा।")}</p>
      </div>
      <div className="card"><h2>{t("Items", "सामान")}</h2>
        {!o.items.length && <p className="sub">{t("The shop will add medicines from your prescription.", "दुकान आपके पर्चे से दवाइयाँ जोड़ेगी।")}</p>}
        {o.items.map((i) => <div className="sum" key={i.name + i.pack}><span>{i.name} x {i.qty}</span><span>{rs(i.price * i.qty)}</span></div>)}
        {o.items.length > 0 && <><div className="sum"><span>{t("Delivery", "डिलीवरी")}</span><span>{o.delivery_fee ? rs(o.delivery_fee) : t("Free", "मुफ़्त")}</span></div><div className="sum t"><span>{t("Total", "कुल")}</span><span>{rs(o.total)}</span></div></>}
        {o.address && <p className="n">{o.address}, {o.pincode}</p>}
      </div>
    </div>
  );
}

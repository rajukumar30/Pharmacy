import type { Metadata } from "next";
import { Foot, Top } from "@/components/ui";
import { getShop } from "@/lib/server";
import type { Lang } from "@/lib/types";
import { pick } from "@/lib/util";

export const metadata: Metadata = { title: "Privacy" };
export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang, t = pick(lang), shop = await getShop();
  return (
    <><header className="plain"><Top lang={lang} path="/privacy" shop={shop} /></header>
      <main className="w prose"><h1>{t("Your details", "आपकी जानकारी")}</h1>
        <h2>{t("What we keep", "हम क्या रखते हैं")}</h2><p>{t("When you order, we save your name, mobile number, address, items and prescription photo.", "ऑर्डर करने पर हम आपका नाम, मोबाइल नंबर, पता, सामान और पर्चे की फ़ोटो सेव करते हैं।")}</p>
        <h2>{t("Why", "क्यों")}</h2><p>{t("To check your prescription, prepare your order and contact you about it.", "पर्चा जाँचने, ऑर्डर तैयार करने और आपसे संपर्क करने के लिए।")}</p>
        <h2>{t("Who can see it", "कौन देख सकता है")}</h2><p>{t("The pharmacy’s staff, after signing in. Anyone who has your order link can see that order, but not your mobile number or prescription.", "साइन इन किया हुआ फार्मेसी स्टाफ़। जिसके पास आपके ऑर्डर का लिंक है वह ऑर्डर देख सकता है, पर मोबाइल नंबर या पर्चा नहीं।")}</p>
        <h2>{t("On your phone", "आपके फ़ोन पर")}</h2><p>{t("Your basket and last order link are saved in your browser. This website has no ads or tracking.", "बास्केट और पिछले ऑर्डर का लिंक आपके ब्राउज़र में रहता है। इस वेबसाइट पर विज्ञापन या ट्रैकिंग नहीं है।")}</p>
        <h2>{t("Ask us", "हमसे पूछें")}</h2><p>{t("To see, correct or delete your details, write to ", "जानकारी देखने, सुधारने या हटाने के लिए लिखें: ")}<a href={`mailto:${shop.email}`}>{shop.email}</a></p>
      </main><Foot lang={lang} shop={shop} /></>
  );
}

import type { Metadata } from "next";
import { Facts, Foot, Top } from "@/components/ui";
import { getShop } from "@/lib/server";
import type { Lang } from "@/lib/types";
import { pick } from "@/lib/util";

type P = { params: Promise<{ lang: string }> };
export const generateMetadata = async ({ params }: P): Promise<Metadata> => ({ title: pick((await params).lang as Lang)("About the pharmacy", "फार्मेसी के बारे में") });
export default async function Page({ params }: P) {
  const lang = (await params).lang as Lang, t = pick(lang), shop = await getShop(), back = t(shop.return_policy, shop.return_policy_hi);
  return (
    <><header className="plain"><Top lang={lang} path="/about" shop={shop} /></header>
      <main className="w" style={{ paddingBlock: 28 }}>
        <h1 style={{ marginTop: 0, fontSize: "clamp(36px,6vw,56px)" }}>{t("About the pharmacy", "फार्मेसी के बारे में")}</h1>
        <Facts shop={shop} lang={lang} />
        <div className="prose" style={{ paddingBottom: 0 }}>
          <h2 style={{ marginTop: 0 }}>{t("Prescription medicines", "पर्चे वाली दवाइयाँ")}</h2>
          <p>{t("These need a photo of your doctor’s prescription. A pharmacist checks it before the order is confirmed.", "इनके लिए डॉक्टर के पर्चे की फ़ोटो चाहिए। ऑर्डर पक्का होने से पहले फार्मासिस्ट उसे देखते हैं।")}</p>
          <p>{t("Some medicines, such as Schedule H1, Schedule X and narcotic medicines, are not sold on this website. Please visit the shop with your prescription.", "कुछ दवाइयाँ, जैसे शेड्यूल H1, शेड्यूल X और नारकोटिक दवाइयाँ, इस वेबसाइट पर नहीं मिलतीं। पर्चा लेकर दुकान पर आएँ।")}</p>
          {back && <><h2>{t("Returns", "वापसी")}</h2><p style={{ whiteSpace: "pre-line" }}>{back}</p></>}
        </div>
      </main><Foot lang={lang} shop={shop} /></>
  );
}

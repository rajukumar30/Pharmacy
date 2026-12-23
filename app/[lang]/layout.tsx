import type { Metadata, Viewport } from "next";
import "../site.css";
import { Bar } from "@/components/live";
import { getShop } from "@/lib/server";
import type { Lang } from "@/lib/types";

export const dynamicParams = false;
export const revalidate = 60;
export const generateStaticParams = () => [{ lang: "en" }, { lang: "hi" }];
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#077a4b" };
type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params, shop = await getShop();
  return {
    metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
    title: { default: lang === "hi" ? `${shop.name}, सेक्टर 75 नोएडा` : `${shop.name}, Sector 75 Noida`, template: `%s | ${shop.name}` },
    description: lang === "hi" ? "दवाइयाँ, हेल्थ मशीन और पर्सनल केयर ऑर्डर करें। पर्चे की फ़ोटो भेजें।" : "Order medicines, health devices and personal care. Send your prescription photo and pay on delivery or pickup.",
    icons: { icon: "/favicon.svg" },
  };
}
// Sets the sky before the first paint, so the colours never flicker.
const SKY = `(function(){try{var h=+new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kolkata",hour:"2-digit",hourCycle:"h23"}).format(new Date());document.documentElement.dataset.sky=h<5||h>=20?"night":h<8?"dawn":h<17?"day":"dusk"}catch(e){}})()`;

export default async function Layout({ children, params }: P & { children: React.ReactNode }) {
  const lang = (await params).lang as Lang, shop = await getShop();
  return (
    <html lang={lang} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: SKY }} /></head>
      <body>{children}<Bar lang={lang} shop={shop} /></body>
    </html>
  );
}

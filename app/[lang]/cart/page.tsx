import type { Metadata } from "next";
import { Checkout } from "@/components/checkout";
import { Foot, Top } from "@/components/ui";
import { getShop } from "@/lib/server";
import type { Lang } from "@/lib/types";
import { pick } from "@/lib/util";

type P = { params: Promise<{ lang: string }> };
export const generateMetadata = async ({ params }: P): Promise<Metadata> => ({ title: pick((await params).lang as Lang)("Your order", "आपका ऑर्डर"), robots: { index: false } });
export default async function Page({ params }: P) {
  const lang = (await params).lang as Lang, shop = await getShop();
  return <><header className="plain"><Top lang={lang} path="/cart" shop={shop} /></header><main className="w"><Checkout lang={lang} shop={shop} /></main><Foot lang={lang} shop={shop} /></>;
}

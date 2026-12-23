import type { Metadata } from "next";
import { Foot, Top } from "@/components/ui";
import { Track } from "@/components/track";
import { getShop } from "@/lib/server";
import type { Lang } from "@/lib/types";

export const metadata: Metadata = { title: "Order", robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang, shop = await getShop();
  return <><header className="plain"><Top lang={lang} path="/order" shop={shop} /></header><main className="w"><Track lang={lang} shop={shop} /></main><Foot lang={lang} shop={shop} /></>;
}

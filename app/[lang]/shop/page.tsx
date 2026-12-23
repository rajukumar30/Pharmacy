import type { Metadata } from "next";
import { Suspense } from "react";
import { Catalogue, List } from "@/components/catalogue";
import { Foot, Top } from "@/components/ui";
import { getCategories, getProducts, getShop } from "@/lib/server";
import type { Lang } from "@/lib/types";
import { pick } from "@/lib/util";

type P = { params: Promise<{ lang: string }> };
export const generateMetadata = async ({ params }: P): Promise<Metadata> => ({ title: pick((await params).lang as Lang)("Medicines and products", "दवाइयाँ और सामान") });

export default async function Page({ params }: P) {
  const lang = (await params).lang as Lang;
  const [shop, cats, first] = await Promise.all([getShop(), getCategories(), getProducts()]);
  return <><header className="plain"><Top lang={lang} path="/shop" shop={shop} /></header><main className="w"><Suspense fallback={<List lang={lang} shop={shop} cats={cats} first={first} />}><Catalogue lang={lang} shop={shop} cats={cats} first={first} /></Suspense></main><Foot lang={lang} shop={shop} /></>;
}

import Link from "next/link";
import { Now, ProductCard } from "@/components/live";
import { SCENE } from "@/components/scene";
import { Facts, Foot, Icon, Top } from "@/components/ui";
import { getCategories, getProducts, getShop } from "@/lib/server";
import type { Lang } from "@/lib/types";
import { phone, pick, tel, tint } from "@/lib/util";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang, t = pick(lang);
  const [shop, cats, products] = await Promise.all([getShop(), getCategories(), getProducts()]);
  const map = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("DNM Pharmacy Sector 75 Noida");
  const ld = { "@context": "https://schema.org", "@type": "Pharmacy", name: shop.name, address: shop.address, telephone: shop.phones[0] && "+91" + shop.phones[0], email: shop.email || undefined, ...(shop.open_24h && { openingHours: "Mo-Su 00:00-23:59" }) };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <header className="hero">
        <Top lang={lang} path="" shop={shop} />
        <div className="w">
          <h1>{shop.open_24h ? <Now lang={lang} /> : t("Your neighbourhood pharmacy, online", "आपकी अपनी फार्मेसी, अब ऑनलाइन")}</h1>
          <p>{t("Order medicines from Sector 75’s own pharmacy. Pay when you get them.", "सेक्टर 75 की अपनी फार्मेसी से दवा मँगाएँ। पैसे सामान मिलने पर दें।")}</p>
          <form className="type" action={`/${lang}/shop`} role="search">
            <input name="q" aria-label={t("Search medicines", "दवा खोजें")} placeholder={t("Medicine name", "दवा का नाम")} autoComplete="off" />
            <button>{t("Search", "खोजें")}</button>
          </form>
        </div>
        <svg className="scene" viewBox="0 0 1200 380" preserveAspectRatio="xMidYMax slice" role="img" aria-label={t("Drawing of the shop with a scooter outside", "दुकान और बाहर खड़े स्कूटर का चित्र")} dangerouslySetInnerHTML={{ __html: SCENE }} />
      </header>
      <main>
        <section className="w" style={{ paddingTop: 0 }}>
          <Link className="rx" href={`/${lang}/cart#rx`}>
            <div><h2>{t("Have a prescription?", "डॉक्टर का पर्चा है?")}</h2><p>{t("Upload a photo. We’ll read it and tell you the price.", "फ़ोटो अपलोड करें। हम पढ़कर दाम बताएँगे।")}</p><span className="btn">{t("Upload prescription", "पर्चा अपलोड करें")}</span></div>
            <Icon id="rx" />
          </Link>
        </section>
        {cats.length > 0 && <section className="w"><h2>{t("What do you need?", "क्या चाहिए?")}</h2>
          <div className="cats">{cats.map((c) => <Link key={c.slug} href={`/${lang}/shop?category=${c.slug}`} prefetch={false} style={{ background: tint(c.icon) }}><Icon id={c.icon} />{t(c.name, c.name_hi)}</Link>)}</div></section>}
        {products.items.length > 0 && <section className="w"><div className="row"><h2>{t("Ready to order", "अभी मँगाएँ")}</h2><Link href={`/${lang}/shop`}>{t("See all", "सब देखें")}</Link></div>
          <div className="tiles">{products.items.slice(0, 8).map((p) => <ProductCard key={p.id} p={p} lang={lang} />)}</div></section>}
        <section className="w"><h2>{t("How ordering works", "ऑर्डर कैसे होता है")}</h2>
          <ol className="how">
            <li><div><h3>{t("Add medicines or a prescription photo", "दवा चुनें या पर्चे की फ़ोटो दें")}</h3><p>{t("No account needed.", "अकाउंट बनाने की ज़रूरत नहीं।")}</p></div></li>
            <li><div><h3>{t("We check and confirm", "हम जाँचकर पक्का करते हैं")}</h3><p>{t("A pharmacist checks every prescription.", "हर पर्चा फार्मासिस्ट देखते हैं।")}</p></div></li>
            <li><div><h3>{shop.delivery_on ? t("Get it home or pick it up", "घर मँगाएँ या दुकान से लें") : t("Pick it up from the shop", "दुकान से ले जाएँ")}</h3><p>{t("Pay by cash or UPI when you get it.", "सामान मिलने पर कैश या UPI से दें।")}</p></div></li>
          </ol></section>
        <section className="details" id="pharmacy"><div className="w">
          <h2>{shop.licence_20 ? t("A licensed pharmacy", "लाइसेंस वाली फार्मेसी") : t("About the pharmacy", "फार्मेसी के बारे में")}</h2>
          <Facts shop={shop} lang={lang} />
        </div></section>
        <section className="w shop">
          <img src="/shopfront.webp" width={900} height={783} loading="lazy" decoding="async" alt={t("The shopfront with its green signboard", "हरे बोर्ड वाली दुकान")} />
          <div><h2>{t("Come to the shop", "दुकान पर आएँ")}</h2><address>{t(shop.address, shop.address_hi)}</address>
            <div className="links"><a className="f" href={map} target="_blank" rel="noopener">{t("Get directions", "रास्ता देखें")}</a>{shop.phones.map((p) => <a key={p} href={tel(p)}>{phone(p)}</a>)}</div></div>
        </section>
      </main>
      <Foot lang={lang} shop={shop} />
    </>
  );
}

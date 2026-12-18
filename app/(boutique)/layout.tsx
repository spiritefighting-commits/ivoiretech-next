import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartProvider } from "@/components/CartProvider";
import { SettingsProvider } from "@/components/SettingsProvider";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { getSettings } from "@/lib/store";
import { SITE, telIntl } from "@/lib/site";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  const org = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: SITE.name,
    telephone: telIntl(settings.whatsapp),
    address: { "@type": "PostalAddress", streetAddress: settings.address, addressCountry: "CI" },
    url: SITE.url,
  };
  return (
    <SettingsProvider value={settings}>
      <CartProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
        <Header />
        <main>{children}</main>
        <Footer settings={settings} />
        <WhatsAppFloat />
      </CartProvider>
    </SettingsProvider>
  );
}

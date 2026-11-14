import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { whatsappChatUrl } from "@/lib/whatsapp/message";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const whatsappHref = whatsappChatUrl();
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-ivory focus:px-4 focus:py-2 focus:text-forest-900"
      >
        Skip to content
      </a>
      <Header whatsappHref={whatsappHref} />
      <main id="main" className="flex-1">{children}</main>
      <Footer whatsappHref={whatsappHref} />
    </>
  );
}

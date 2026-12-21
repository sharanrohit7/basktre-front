import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PromoBar from "@/components/layout/PromoBar";

/**
 * Layout for public (marketing) pages — includes top Navbar and Footer.
 * Dashboard pages use their own layout with sidebar instead.
 */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[200] rounded-md bg-[var(--ink)] px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <PromoBar />
      <Navbar />
      <main id="main" tabIndex={-1} className="focus:outline-none">{children}</main>
      <Footer />
    </>
  );
}

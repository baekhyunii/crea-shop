"use client";

import Link from "next/link";
import { Mail, Phone, MapPin, ArrowRight } from "lucide-react";
import { useState, useEffect } from "react";
import { subscribeNewsletter, getSiteSettings } from "@/lib/firestore";
import { useLocale } from "@/i18n";
import { BrandMark } from "@/components/layout/brand-mark";

export function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [settings, setSettings] = useState<{
    description?: string;
    phone?: string;
    email?: string;
    address?: string;
    socials?: { facebook?: string; instagram?: string; tiktok?: string };
  } | null>(null);
  const { t } = useLocale();

  useEffect(() => {
    getSiteSettings()
      .then(setSettings)
      .catch(() => {});
  }, []);

  const description = settings?.description || t.footer.description;
  const phone = settings?.phone || t.footer.phone;
  const contactEmail = settings?.email || t.footer.email;
  const address = settings?.address || t.footer.address;

  const socials = [
    {
      href: settings?.socials?.facebook,
      label: "Facebook",
      path: "M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z",
    },
    {
      href: settings?.socials?.instagram,
      label: "Instagram",
      path: "M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16zm0 1.62c-3.15 0-3.52.01-4.76.07-.96.04-1.48.2-1.83.34-.46.18-.79.4-1.13.74-.34.34-.56.67-.74 1.13-.14.35-.3.87-.34 1.83-.06 1.24-.07 1.61-.07 4.76s.01 3.52.07 4.76c.04.96.2 1.48.34 1.83.18.46.4.79.74 1.13.34.34.67.56 1.13.74.35.14.87.3 1.83.34 1.24.06 1.61.07 4.76.07s3.52-.01 4.76-.07c.96-.04 1.48-.2 1.83-.34.46-.18.79-.4 1.13-.74.34-.34.56-.67.74-1.13.14-.35.3-.87.34-1.83.06-1.24.07-1.61.07-4.76s-.01-3.52-.07-4.76c-.04-.96-.2-1.48-.34-1.83a3.05 3.05 0 0 0-.74-1.13 3.05 3.05 0 0 0-1.13-.74c-.35-.14-.87-.3-1.83-.34-1.24-.06-1.61-.07-4.76-.07zm0 2.76a5.3 5.3 0 1 1 0 10.6 5.3 5.3 0 0 1 0-10.6zm0 1.62a3.68 3.68 0 1 0 0 7.36 3.68 3.68 0 0 0 0-7.36zm5.48-2.9a1.24 1.24 0 1 1 0 2.48 1.24 1.24 0 0 1 0-2.48z",
    },
    {
      href: settings?.socials?.tiktok,
      label: "TikTok",
      path: "M16.6 5.82a4.28 4.28 0 0 1-1.06-2.82h-3.2v12.4a2.6 2.6 0 0 1-2.59 2.6 2.6 2.6 0 0 1-2.6-2.6 2.6 2.6 0 0 1 2.6-2.6c.16 0 .32.02.47.05v-3.23a5.8 5.8 0 0 0-.47-.02 5.81 5.81 0 1 0 5.81 5.81V9.06a7.4 7.4 0 0 0 4.34 1.4V7.26a4.29 4.29 0 0 1-3.3-1.44z",
    },
  ].filter((s) => s.href);

  const footerLinks = {
    shop: {
      title: t.footer.shop,
      links: [
        { label: t.nav.all_products, href: "/products" },
        { label: t.nav.promotions, href: "/promotions" },
        { label: t.nav.brands, href: "/brands" },
        { label: t.nav.wishlist, href: "/account/wishlist" },
        { label: t.nav.cart, href: "/cart" },
      ],
    },
    support: {
      title: t.footer.support,
      links: [
        { label: t.footer.order_tracking, href: "/account/orders" },
        { label: t.footer.faq_label, href: "/faq" },
        { label: t.footer.contact_us, href: "/contact" },
        { label: t.account.addresses, href: "/account/addresses" },
      ],
    },
    company: {
      title: t.footer.company,
      links: [
        { label: t.footer.about_us, href: "/about" },
        { label: t.footer.privacy, href: "/privacy" },
        { label: t.footer.terms, href: "/terms" },
        { label: t.footer.careers, href: "/careers" },
      ],
    },
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setStatus("loading");
    try {
      await subscribeNewsletter(email);
      setStatus("success");
      setEmail("");
    } catch {
      setStatus("error");
    }
  };

  return (
    <footer className="bg-secondary/50 border-t border-border mt-auto">
      {/* Newsletter Banner */}
      <div className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-10">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h3 className="text-xl font-bold tracking-tight">{t.footer.newsletter}</h3>
              <p className="text-muted-foreground text-sm mt-1">{t.footer.newsletter_desc}</p>
            </div>
            <form onSubmit={handleSubscribe} className="flex gap-2.5 w-full md:w-auto">
              <input
                type="email"
                placeholder={t.footer.newsletter_placeholder}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 md:w-72 px-4 py-2.5 rounded-full bg-secondary border border-border text-sm outline-none focus:ring-2 focus:ring-foreground/20"
                disabled={status === "loading" || status === "success"}
              />
              <button
                type="submit"
                disabled={status === "loading" || status === "success"}
                className="px-6 py-2.5 bg-primary text-primary-foreground rounded-full text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center gap-2 cursor-pointer"
              >
                {status === "success" ? (
                  t.footer.subscribed
                ) : status === "loading" ? (
                  "..."
                ) : (
                  <>
                    <span>{t.footer.subscribe}</span>{" "}
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="container mx-auto px-4 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2.5" dir="ltr">
              <BrandMark className="h-14 md:h-16" />
              <span className="font-extrabold text-xl tracking-tight">
                CREA<span className="text-accent">SHOP</span>
              </span>
            </Link>
            <p className="text-muted-foreground text-sm mt-3 max-w-xs leading-relaxed">
              {description}
            </p>
            <div className="mt-4 space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-accent" />
                <span>{phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-accent" />
                <span>{contactEmail}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-accent" />
                <span>{address}</span>
              </div>
            </div>
            {socials.length > 0 && (
              <div className="flex gap-3 mt-6">
                {socials.map(({ href, label, path }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="w-9 h-9 rounded-full bg-card border border-border flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                      <path d={path} />
                    </svg>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Link Columns */}
          {Object.values(footerLinks).map((col) => (
            <div key={col.title}>
              <h4 className="font-bold text-sm mb-4">{col.title}</h4>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} CREA SHOP. {t.footer.rights}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            {[
              `🔒 ${t.footer.ssl_secure}`,
              `✨ ${t.footer.premium_service}`,
            ].map((badge) => (
              <span
                key={badge}
                className="text-xs text-muted-foreground bg-card border border-border px-3 py-1 rounded-full"
              >
                {badge}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/contexts/auth-context";
import { CartProvider } from "@/contexts/cart-context";
import { WishlistProvider } from "@/contexts/wishlist-context";
import { ToastProvider } from "@/components/ui/toast";
import { CategoriesProvider } from "@/contexts/categories-context";
import { LocaleProvider } from "@/i18n";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export const metadata: Metadata = {
  title: {
    default: "CREA SHOP | Décoration d'intérieur & Objets déco",
    template: "%s | CREA SHOP",
  },
  description:
    "Votre boutique de décoration d'intérieur : objets décoratifs, miroirs, décoration murale, coussins, luminaires et rangements design.",
  keywords: [
    "décoration",
    "décoration d'intérieur",
    "objet déco",
    "miroir",
    "coussin",
    "luminaire",
    "décoration murale",
    "home decor",
  ],
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "CREA SHOP",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" dir="ltr" suppressHydrationWarning>
      <body
        className="font-sans antialiased bg-background text-foreground min-h-screen flex flex-col"
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <LocaleProvider>
            <AuthProvider>
              <ToastProvider>
                <WishlistProvider>
                  <CartProvider>
                    <CategoriesProvider>
                      <div className="flex-1 flex flex-col">
                        <Navbar />
                        <main className="flex-1">{children}</main>
                        <Footer />
                      </div>
                    </CategoriesProvider>
                  </CartProvider>
                </WishlistProvider>
              </ToastProvider>
            </AuthProvider>
          </LocaleProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

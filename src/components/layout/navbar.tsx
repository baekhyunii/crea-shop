"use client";

import Link from "next/link";
import {
  ShoppingBag,
  User,
  Search,
  Menu,
  X,
  Heart,
  ChevronRight,
  LogOut,
  Package,
  Settings,
  Globe,
  Sofa,
  Sparkles,
  ArrowLeft,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { BrandMark } from "@/components/layout/brand-mark";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef, useMemo } from "react";
import { useCart } from "@/contexts/cart-context";
import { useAuth } from "@/contexts/auth-context";
import { useRouter } from "next/navigation";
import { searchProducts } from "@/lib/firestore";
import { formatPrice, productHref } from "@/lib/utils";
import { useLocale } from "@/i18n";
import type { Product } from "@/types";
import type { Locale } from "@/i18n";
import { useCategories } from "@/contexts/categories-context";

const languages: { code: Locale; label: string; short: string }[] = [
  { code: "fr", label: "Français", short: "FR" },
  { code: "en", label: "English", short: "EN" },
  { code: "ar", label: "العربية", short: "AR" },
];

const decoFallbackIcons: Record<string, string> = {
  "objet-de-decoration": "🏺",
  "objets-deco": "🏺",
  "decoration-murale": "🖼️",
  "miroir": "🪞",
  "miroirs": "🪞",
  "rangement-deco": "🧺",
  "rangement": "🧺",
  "coussin": "🛋️",
  "coussins": "🛋️",
  "luminaire": "💡",
  "luminaires": "💡",
  "tapis": "🧶",
  "bougies": "🕯️",
};

export function Navbar() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<"deco" | "explore">("deco");
  const [selectedParentId, setSelectedParentId] = useState<string | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const { itemCount } = useCart();
  const { user, userProfile, isAdmin, signOut } = useAuth();
  const { locale, setLocale, t, dir } = useLocale();
  const router = useRouter();
  const searchRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const { categories: allCategories, loading: navLoading } = useCategories();

  const navSections = useMemo(() => {
    const parents = allCategories.filter((c) => !c.isSubcategory);
    return parents.map((p) => {
      const slugKey = p.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-");
      return {
        id: p.id,
        title: p.name,
        href: `/products/${p.id}`,
        image: p.image,
        icon: decoFallbackIcons[slugKey] || "🏺",
        links: allCategories
          .filter((s) => s.parentId === p.id && s.isSubcategory)
          .map((s) => ({
            id: s.id,
            label: s.name,
            href: `/products/${p.id}/${s.id}`,
            image: s.image,
          })),
      };
    });
  }, [allCategories]);

  const activeParentSection = useMemo(
    () => navSections.find((s) => s.id === selectedParentId) || null,
    [navSections, selectedParentId]
  );

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isDrawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isDrawerOpen]);

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedParentId(null);
  };

  useEffect(() => {
    const doSearch = async () => {
      if (searchQuery.length < 2) {
        setSearchResults([]);
        return;
      }
      setSearchLoading(true);
      try {
        const results = await searchProducts(searchQuery, 6);
        setSearchResults(results);
      } finally {
        setSearchLoading(false);
      }
    };
    const timeout = setTimeout(doSearch, 300);
    return () => clearTimeout(timeout);
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearchOpen(false);
    setIsMobileSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const handleSignOut = async () => {
    await signOut();
    setIsUserMenuOpen(false);
    closeDrawer();
    router.push("/");
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full bg-card transition-shadow duration-200 border-b border-border ${
          scrolled ? "shadow-sm" : ""
        }`}
      >
        {/* Top utility strip */}
        <div className="bg-secondary/60 border-b border-border/70">
          <div className="container mx-auto px-4 h-8 flex items-center justify-between text-[11px] text-muted-foreground">
            <span className="truncate font-medium">{t.nav.free_shipping}</span>
            <div className="flex items-center gap-3 shrink-0">
              <Link href="/about" className="hidden sm:inline hover:text-foreground transition-colors">
                {t.footer.about_us}
              </Link>
              <Link href="/contact" className="hidden sm:inline hover:text-foreground transition-colors">
                {t.footer.contact_us}
              </Link>
              <div className="flex items-center gap-1 sm:border-s sm:border-border sm:ps-3">
                <Globe className="h-3 w-3" />
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => setLocale(lang.code)}
                    className={`px-1.5 py-0.5 rounded text-[11px] transition-colors ${
                      locale === lang.code
                        ? "bg-foreground text-background font-bold"
                        : "hover:text-foreground"
                    }`}
                    title={lang.label}
                  >
                    {lang.short}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Main Header Row */}
        <div className="container mx-auto px-4">
          <div className="h-16 md:h-[70px] flex items-center justify-between gap-3 md:gap-6">
            {/* Brand Logo Mark (La Redoute-inspired coral square mark + wordmark) */}
            <Link href="/" className="flex items-center shrink-0 group" dir="ltr" aria-label="CREA SHOP">
              <BrandMark priority className="h-14 md:h-[68px] group-hover:scale-105 transition-transform" />
            </Link>

            {/* Pill Search Bar (Desktop) */}
            <div ref={searchRef} className="flex-1 max-w-2xl hidden md:block relative">
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center gap-2.5 bg-secondary hover:bg-secondary/80 focus-within:bg-background focus-within:ring-2 focus-within:ring-foreground/15 border border-transparent focus-within:border-border rounded-full px-4 h-11 transition-all"
                onClick={() => setIsSearchOpen(true)}
              >
                <Search className="h-4 w-4 text-muted-foreground shrink-0" />
                <input
                  type="text"
                  placeholder={t.nav.search}
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setIsSearchOpen(true);
                  }}
                  onFocus={() => setIsSearchOpen(true)}
                  className="bg-transparent text-sm outline-none w-full placeholder:text-muted-foreground text-foreground"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </form>

              <AnimatePresence>
                {isSearchOpen && searchQuery.length >= 2 && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    className="absolute top-full mt-2 left-0 right-0 bg-card border border-border rounded-2xl shadow-2xl overflow-hidden z-50"
                  >
                    {searchLoading ? (
                      <div className="p-4 text-sm text-muted-foreground text-center">{t.nav.searching}</div>
                    ) : searchResults.length === 0 ? (
                      <div className="p-4 text-sm text-muted-foreground text-center">{t.nav.no_results}</div>
                    ) : (
                      <div>
                        {searchResults.map((p) => (
                          <Link
                            key={p.id}
                            href={productHref(p)}
                            onClick={() => {
                              setIsSearchOpen(false);
                              setSearchQuery("");
                            }}
                            className="flex items-center gap-3 p-3 hover:bg-secondary transition-colors border-b border-border last:border-0"
                          >
                            {p.images?.[0] && (
                              <div className="w-11 h-11 rounded-lg bg-secondary shrink-0 overflow-hidden">
                                <img src={p.images[0].url} alt={p.name} className="w-full h-full object-cover" />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold truncate">{p.name}</p>
                              <p className="text-xs text-muted-foreground">{p.brand}</p>
                            </div>
                            <span className="text-sm font-bold text-foreground shrink-0">{formatPrice(p.price)}</span>
                          </Link>
                        ))}
                        <div className="p-3 bg-secondary/40 border-t border-border">
                          <Link
                            href={`/search?q=${encodeURIComponent(searchQuery)}`}
                            onClick={() => setIsSearchOpen(false)}
                            className="text-xs text-accent font-semibold hover:underline"
                          >
                            {t.nav.see_all} &ldquo;{searchQuery}&rdquo; →
                          </Link>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-1 sm:gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden rounded-full"
                onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
                aria-label={t.common.search}
              >
                <Search className="h-5 w-5" />
              </Button>

              <ThemeToggle />

              {/* User Menu */}
              <div ref={userMenuRef} className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-2 px-2.5 py-2 rounded-full hover:bg-secondary transition-colors text-sm font-medium"
                >
                  {userProfile?.photoURL ? (
                    <img src={userProfile.photoURL} alt="avatar" className="w-6 h-6 rounded-full object-cover" />
                  ) : (
                    <User className="h-5 w-5" />
                  )}
                  <span className="hidden lg:inline max-w-[140px] truncate">
                    {user ? userProfile?.displayName || t.nav.account : `${t.nav.login} / ${t.nav.register}`}
                  </span>
                </button>

                <AnimatePresence>
                  {isUserMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="absolute top-full end-0 mt-2 w-56 bg-card border border-border rounded-2xl shadow-2xl py-2 z-50"
                    >
                      {user ? (
                        <>
                          <div className="px-4 py-3 border-b border-border">
                            <p className="text-sm font-semibold truncate">{userProfile?.displayName || user.email}</p>
                            <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                          </div>
                          {isAdmin && (
                            <Link
                              href="/secure-admin-panel"
                              onClick={() => setIsUserMenuOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-amber-600 hover:bg-amber-500/5 transition-colors font-medium"
                            >
                              <Settings className="h-4 w-4" /> {t.nav.admin}
                            </Link>
                          )}
                          <Link
                            href="/account/profile"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-secondary transition-colors"
                          >
                            <User className="h-4 w-4 text-muted-foreground" /> {t.nav.account}
                          </Link>
                          <Link
                            href="/account/orders"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-secondary transition-colors"
                          >
                            <Package className="h-4 w-4 text-muted-foreground" /> {t.nav.my_orders}
                          </Link>
                          <Link
                            href="/account/wishlist"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-secondary transition-colors"
                          >
                            <Heart className="h-4 w-4 text-muted-foreground" /> {t.nav.wishlist}
                          </Link>
                          <div className="border-t border-border mt-1 pt-1">
                            <button
                              onClick={handleSignOut}
                              className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-red-500 hover:bg-red-500/5 transition-colors"
                            >
                              <LogOut className="h-4 w-4" /> {t.nav.logout}
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <Link
                            href="/account/login"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-secondary transition-colors font-medium"
                          >
                            {t.nav.login}
                          </Link>
                          <Link
                            href="/account/register"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-secondary transition-colors text-accent font-medium"
                          >
                            {t.nav.register}
                          </Link>
                        </>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Wishlist */}
              <Button variant="ghost" size="icon" className="rounded-full" asChild>
                <Link href="/account/wishlist">
                  <Heart className="h-5 w-5" />
                  <span className="sr-only">{t.nav.wishlist}</span>
                </Link>
              </Button>

              {/* Cart */}
              <Button variant="ghost" size="icon" className="relative rounded-full" asChild>
                <Link href="/cart">
                  <ShoppingBag className="h-5 w-5" />
                  {itemCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 bg-accent text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                      {itemCount > 99 ? "99+" : itemCount}
                    </span>
                  )}
                  <span className="sr-only">{t.nav.cart}</span>
                </Link>
              </Button>
            </div>
          </div>

          {/* Secondary Navigation Row (La Redoute MENU pill + horizontal links) */}
          <div className="h-11 flex items-center justify-between gap-4 border-t border-border/60">
            <div className="flex items-center gap-3 md:gap-5 overflow-x-auto scrollbar-hide">
              <button
                onClick={() => setIsDrawerOpen(true)}
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase shrink-0 hover:opacity-90 transition-opacity cursor-pointer"
              >
                <Menu className="h-3.5 w-3.5" />
                <span>{t.nav.menu}</span>
              </button>

              <Link
                href="/products"
                className="text-[13px] font-semibold text-foreground hover:text-accent transition-colors whitespace-nowrap"
              >
                {t.nav.all_products}
              </Link>
              <Link
                href="/promotions"
                className="text-[13px] font-semibold text-accent hover:opacity-80 transition-opacity whitespace-nowrap"
              >
                {t.nav.promotions}
              </Link>
              <Link
                href="/brands"
                className="text-[13px] font-medium text-foreground/80 hover:text-foreground transition-colors whitespace-nowrap"
              >
                {t.nav.brands}
              </Link>

              {!navLoading &&
                navSections.slice(0, 4).map((sec) => (
                  <Link
                    key={sec.id}
                    href={sec.href}
                    className="hidden lg:inline text-[13px] font-medium text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap"
                  >
                    {sec.title}
                  </Link>
                ))}
            </div>

            <Link
              href="/faq"
              className="hidden md:inline text-xs text-muted-foreground hover:text-foreground transition-colors shrink-0"
            >
              {t.footer.faq_label}
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Search Overlay */}
      <AnimatePresence>
        {isMobileSearchOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="md:hidden fixed top-[100px] left-0 right-0 z-40 bg-card border-b border-border p-4 shadow-lg"
          >
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 bg-secondary rounded-full px-4 py-2.5">
              <Search className="h-4 w-4 text-muted-foreground shrink-0" />
              <input
                autoFocus
                type="text"
                placeholder={t.nav.search}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent text-sm outline-none flex-1"
              />
              <button type="button" onClick={() => setIsMobileSearchOpen(false)}>
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            </form>
            {searchQuery.length >= 2 && (
              <div className="mt-3 max-h-72 overflow-y-auto divide-y divide-border">
                {searchLoading ? (
                  <p className="py-3 text-xs text-center text-muted-foreground">{t.nav.searching}</p>
                ) : searchResults.length === 0 ? (
                  <p className="py-3 text-xs text-center text-muted-foreground">{t.nav.no_results}</p>
                ) : (
                  searchResults.map((p) => (
                    <Link
                      key={p.id}
                      href={productHref(p)}
                      onClick={() => {
                        setIsMobileSearchOpen(false);
                        setSearchQuery("");
                      }}
                      className="flex items-center gap-3 py-2.5"
                    >
                      {p.images?.[0] && (
                        <img src={p.images[0].url} alt={p.name} className="w-10 h-10 rounded-lg object-cover bg-secondary" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{p.name}</p>
                        <p className="text-xs text-muted-foreground">{formatPrice(p.price)}</p>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* La Redoute-style Slide-Out Left Menu Drawer */}
      <AnimatePresence>
        {isDrawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeDrawer}
              className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px]"
            />

            <motion.aside
              initial={{ x: dir === "rtl" ? "100%" : "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: dir === "rtl" ? "100%" : "-100%" }}
              transition={{ type: "spring", damping: 32, stiffness: 320 }}
              className="fixed inset-y-0 start-0 z-50 w-[330px] sm:w-[375px] bg-card shadow-2xl flex flex-col"
            >
              {/* Drawer Top Close Button */}
              <div className="flex items-center justify-between px-5 pt-4 pb-2">
                {activeParentSection ? (
                  <button
                    onClick={() => setSelectedParentId(null)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground hover:text-accent transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
                    <span>{t.common.back}</span>
                  </button>
                ) : (
                  <div className="flex items-center" dir="ltr">
                    <BrandMark className="h-11" />
                  </div>
                )}

                <button
                  onClick={closeDrawer}
                  aria-label={t.common.close}
                  className="w-9 h-9 rounded-full bg-secondary hover:bg-muted flex items-center justify-center transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Drawer Universe Tabs (Maison / Explorer) */}
              {!activeParentSection && (
                <div className="grid grid-cols-2 border-b border-border px-5">
                  <button
                    onClick={() => setDrawerTab("deco")}
                    className={`flex items-center justify-center gap-2 py-3 text-sm font-bold border-b-2 transition-colors ${
                      drawerTab === "deco"
                        ? "border-foreground text-foreground"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Sofa className="h-4 w-4" />
                    <span>{t.nav.drawer_home_tab}</span>
                  </button>
                  <button
                    onClick={() => setDrawerTab("explore")}
                    className={`flex items-center justify-center gap-2 py-3 text-sm font-bold border-b-2 transition-colors ${
                      drawerTab === "explore"
                        ? "border-foreground text-foreground"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>{t.nav.drawer_explore_tab}</span>
                  </button>
                </div>
              )}

              {/* Drawer Scrollable Content */}
              <div className="flex-1 overflow-y-auto p-5 space-y-6">
                {activeParentSection ? (
                  <div>
                    <Link
                      href={activeParentSection.href}
                      onClick={() => setIsDrawerOpen(false)}
                      className="flex items-center justify-between p-3.5 rounded-xl bg-secondary font-bold text-sm mb-4 hover:bg-muted transition-colors"
                    >
                      <span>{activeParentSection.title} — {t.home.view_all}</span>
                      <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                    </Link>
                    <div className="space-y-2">
                      {activeParentSection.links.map((sub) => (
                        <Link
                          key={sub.id}
                          href={sub.href}
                          onClick={() => setIsDrawerOpen(false)}
                          className="flex items-center justify-between p-3 rounded-xl bg-secondary/70 hover:bg-secondary transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {sub.image ? (
                              <img src={sub.image} alt={sub.label} className="w-9 h-9 rounded-lg object-cover bg-card shrink-0" />
                            ) : (
                              <div className="w-9 h-9 rounded-lg bg-card flex items-center justify-center text-base shrink-0">
                                {activeParentSection.icon}
                              </div>
                            )}
                            <span className="text-sm font-medium truncate">{sub.label}</span>
                          </div>
                          <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 rtl:rotate-180" />
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : drawerTab === "deco" ? (
                  <>
                    {/* "En ce moment" featured banners */}
                    <div>
                      <h3 className="text-sm font-bold text-foreground mb-3">{t.nav.featured_now}</h3>
                      <div className="space-y-2.5">
                        <Link
                          href="/promotions"
                          onClick={() => setIsDrawerOpen(false)}
                          className="flex items-center justify-between px-4 py-3.5 rounded-xl bg-zinc-900 text-amber-300 font-bold text-sm hover:opacity-95 transition-opacity"
                        >
                          <span>{t.nav.promotions}</span>
                          <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                        </Link>
                        <Link
                          href="/products"
                          onClick={() => setIsDrawerOpen(false)}
                          className="flex items-center justify-between px-4 py-3.5 rounded-xl bg-accent text-white font-bold text-sm hover:opacity-95 transition-opacity"
                        >
                          <span>{t.nav.new_collection}</span>
                          <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                        </Link>
                      </div>
                    </div>

                    {/* "Nos univers déco" */}
                    <div>
                      <h3 className="text-sm font-bold text-foreground mb-3">{t.nav.our_universes}</h3>
                      <div className="space-y-2">
                        {navSections.length > 0 ? (
                          navSections.map((section) =>
                            section.links.length > 0 ? (
                              <button
                                key={section.id}
                                onClick={() => setSelectedParentId(section.id)}
                                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-secondary/80 hover:bg-secondary transition-colors text-start"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  {section.image ? (
                                    <img
                                      src={section.image}
                                      alt={section.title}
                                      className="w-10 h-10 rounded-lg object-cover bg-card shrink-0"
                                    />
                                  ) : (
                                    <div className="w-10 h-10 rounded-lg bg-card flex items-center justify-center text-lg shrink-0">
                                      {section.icon}
                                    </div>
                                  )}
                                  <span className="text-sm font-semibold truncate">{section.title}</span>
                                </div>
                                <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 rtl:rotate-180" />
                              </button>
                            ) : (
                              <Link
                                key={section.id}
                                href={section.href}
                                onClick={() => setIsDrawerOpen(false)}
                                className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-secondary/80 hover:bg-secondary transition-colors"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  {section.image ? (
                                    <img
                                      src={section.image}
                                      alt={section.title}
                                      className="w-10 h-10 rounded-lg object-cover bg-card shrink-0"
                                    />
                                  ) : (
                                    <div className="w-10 h-10 rounded-lg bg-card flex items-center justify-center text-lg shrink-0">
                                      {section.icon}
                                    </div>
                                  )}
                                  <span className="text-sm font-semibold truncate">{section.title}</span>
                                </div>
                                <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 rtl:rotate-180" />
                              </Link>
                            )
                          )
                        ) : (
                          <Link
                            href="/products"
                            onClick={() => setIsDrawerOpen(false)}
                            className="flex items-center justify-between px-3.5 py-3 rounded-xl bg-secondary/80 hover:bg-secondary transition-colors"
                          >
                            <span className="text-sm font-semibold">{t.nav.all_products}</span>
                            <ChevronRight className="h-4 w-4 text-muted-foreground rtl:rotate-180" />
                          </Link>
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="space-y-2">
                    <Link
                      href="/products"
                      onClick={() => setIsDrawerOpen(false)}
                      className="flex items-center justify-between px-4 py-3 rounded-xl bg-secondary/80 hover:bg-secondary text-sm font-semibold transition-colors"
                    >
                      <span>{t.nav.all_products}</span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground rtl:rotate-180" />
                    </Link>
                    <Link
                      href="/brands"
                      onClick={() => setIsDrawerOpen(false)}
                      className="flex items-center justify-between px-4 py-3 rounded-xl bg-secondary/80 hover:bg-secondary text-sm font-semibold transition-colors"
                    >
                      <span>{t.nav.brands}</span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground rtl:rotate-180" />
                    </Link>
                    <Link
                      href="/promotions"
                      onClick={() => setIsDrawerOpen(false)}
                      className="flex items-center justify-between px-4 py-3 rounded-xl bg-secondary/80 hover:bg-secondary text-sm font-semibold text-accent transition-colors"
                    >
                      <span>{t.nav.promotions}</span>
                      <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                    </Link>
                    <Link
                      href="/about"
                      onClick={() => setIsDrawerOpen(false)}
                      className="flex items-center justify-between px-4 py-3 rounded-xl bg-secondary/80 hover:bg-secondary text-sm font-semibold transition-colors"
                    >
                      <span>{t.footer.about_us}</span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground rtl:rotate-180" />
                    </Link>
                    <Link
                      href="/faq"
                      onClick={() => setIsDrawerOpen(false)}
                      className="flex items-center justify-between px-4 py-3 rounded-xl bg-secondary/80 hover:bg-secondary text-sm font-semibold transition-colors"
                    >
                      <span>{t.footer.faq_label}</span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground rtl:rotate-180" />
                    </Link>
                    <Link
                      href="/contact"
                      onClick={() => setIsDrawerOpen(false)}
                      className="flex items-center justify-between px-4 py-3 rounded-xl bg-secondary/80 hover:bg-secondary text-sm font-semibold transition-colors"
                    >
                      <span>{t.footer.contact_us}</span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground rtl:rotate-180" />
                    </Link>

                    <div className="pt-4 border-t border-border space-y-2">
                      {user ? (
                        <>
                          <Link
                            href="/account/profile"
                            onClick={() => setIsDrawerOpen(false)}
                            className="flex items-center justify-between px-4 py-3 rounded-xl bg-secondary/60 hover:bg-secondary text-sm font-semibold"
                          >
                            <span>{t.nav.account}</span>
                            <ChevronRight className="h-4 w-4 text-muted-foreground rtl:rotate-180" />
                          </Link>
                          <button
                            onClick={handleSignOut}
                            className="w-full text-start px-4 py-3 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-500/5"
                          >
                            {t.nav.logout}
                          </button>
                        </>
                      ) : (
                        <div className="grid grid-cols-2 gap-2 pt-2">
                          <Button asChild className="rounded-full" onClick={() => setIsDrawerOpen(false)}>
                            <Link href="/account/login">{t.nav.login}</Link>
                          </Button>
                          <Button variant="outline" asChild className="rounded-full" onClick={() => setIsDrawerOpen(false)}>
                            <Link href="/account/register">{t.nav.register}</Link>
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

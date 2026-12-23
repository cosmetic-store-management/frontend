import { useState, useEffect, useRef, useMemo } from "react";
import { Link, useNavigate } from "react-router";

import {
  Search,
  ShoppingBag,
  User,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { useAuthStore } from "@/auth/store/auth.store";
import { useCartStore } from "@/public/store/cart.store";
import { useCategories, useBrands } from "@/public/hooks/useProducts";
import { useLogout } from "@/auth/hooks/useAuth";
import LanguageSwitcher from "@/components/ui/LanguageSwitcher";
import SearchSuggest from "./SearchSuggest";

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollDirection, setScrollDirection] = useState<"up" | "down" | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeMegaCategory, setActiveMegaCategory] = useState<any>(null);
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);


  const { user, isAuthenticated, clearAuth } = useAuthStore();

  const cartCount = useCartStore((state) => 
    state.items.reduce((total, item) => total + item.quantity, 0)
  );

  const { data: categories = [] } = useCategories();
  const { data: brands = [] } = useBrands();
  const logoutMutation = useLogout();
  const navigate = useNavigate();

  const megaMenuTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openMegaMenu = () => {
    if (megaMenuTimer.current) clearTimeout(megaMenuTimer.current);
    setIsMegaMenuOpen(true);
  };

  const closeMegaMenu = () => {
    megaMenuTimer.current = setTimeout(() => setIsMegaMenuOpen(false), 200);
  };

  const memoizedMegaCategories = useMemo(() => {
    return [...categories]
      .filter((cat: any) => cat.children && cat.children.length > 0)
      .sort((a: any, b: any) => {
        if (a.name === "Make up" && b.name === "Facial care") return -1;
        if (a.name === "Facial care" && b.name === "Make up") return 1;
        return (b.children?.length || 0) - (a.children?.length || 0);
      });
  }, [categories]);

  const memoizedTopCategories = useMemo(() => {
    return [...categories]
      .sort((a: any, b: any) => (b.children?.length || 0) - (a.children?.length || 0))
      .slice(0, 3);
  }, [categories]);

  useEffect(() => {
    let lastScrollY = window.scrollY;
    
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsScrolled(currentScrollY > 0);
      
      if (currentScrollY > 60) {
        setScrollDirection(currentScrollY > lastScrollY ? "down" : "up");
      } else {
        setScrollDirection(null);
      }
      lastScrollY = currentScrollY > 0 ? currentScrollY : 0;
    };
    
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (megaMenuTimer.current) clearTimeout(megaMenuTimer.current);
    };
  }, []);

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    clearAuth();
    navigate("/");
  };

  return (
    <>
      {/* =========================================
          TIER 2: MAIN HEADER
          ========================================= */}
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrollDirection === "down" ? "-translate-y-full" : "translate-y-0"
        } ${
          isScrolled
            ? "bg-surface/95 backdrop-blur-md shadow-sm border-b border-border/50"
            : "bg-surface border-b border-border"
        }`}
      >
        <div className="max-w-300 w-full mx-auto px-4 py-2.5 flex items-center gap-4">
          {/* Mobile Menu Toggle */}
          <button
            aria-label="Toggle Menu"
            className="lg:hidden text-ink p-1"
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu className="w-6 h-6" />
          </button>

          {/* Logo */}
          <Link
            to="/"
            prefetch="intent"
            aria-label="Home"
            className="flex items-center justify-center shrink-0 w-18 h-18 overflow-hidden rounded-full hover:opacity-90 transition-opacity"
          >
            <img
              src="/logo.png"
              alt="GlowUp Logo"
              className="w-full h-full object-cover scale-[1.45]"
            />
          </Link>

          <div className="hidden lg:block flex-1 max-w-150 mx-auto px-4 z-50">
            <SearchSuggest />
          </div>

          <div className="flex items-center gap-3 lg:gap-5 shrink-0 ml-auto lg:ml-0 text-ink">
            <span className="hidden lg:block text-[14px] text-ink whitespace-nowrap">
              Hotline: 1900 1234
            </span>
            <span className="hidden lg:block text-border text-lg font-light">
              |
            </span>

            {/* Language Switcher */}
            <LanguageSwitcher />

            <span className="hidden lg:block text-border text-lg font-light">
              |
            </span>

            <button
              aria-label="Mobile Search"
              className="lg:hidden text-ink p-1 hover:text-brand"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Search className="w-6 h-6" strokeWidth={1.5} />
            </button>

            {/* Auth Link */}
            <Link
              aria-label="User Account"
              to={isAuthenticated ? "/account" : `/login?returnUrl=/account`}
              className="hidden sm:block p-1 hover:text-brand transition-colors relative"
            >
              <User className="w-7 h-7" strokeWidth={1.5} />
            </Link>

            {/* Cart Button → /cart route */}
            <Link
              aria-label="Shopping Cart"
              to="/cart"
              className="relative p-1.5 rounded-full hover:bg-brand/8 transition-colors group"
            >
              <ShoppingBag
                className="w-6 h-6 text-foreground group-hover:text-brand transition-colors"
                strokeWidth={1.5}
              />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-brand text-white text-[10px] font-bold leading-none rounded-full flex items-center justify-center px-1 shadow-sm">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* =========================================
            TIER 3: CATEGORY NAVIGATION BAR
            ========================================= */}
        <nav aria-label="Main Navigation" className="hidden lg:flex bg-background/80 backdrop-blur-sm relative z-40 border-t border-border/60">
          <div className="max-w-300 w-full mx-auto px-4 flex items-stretch gap-6 text-[13px] font-semibold text-foreground">
            {/* Mega Menu Trigger */}
            <div
              className="relative group flex items-center"
              onMouseEnter={openMegaMenu}
              onMouseLeave={closeMegaMenu}
            >
              <button
                className={`flex items-center h-full py-3 gap-2 font-semibold transition-colors relative after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-brand after:scale-x-0 after:transition-transform after:origin-center ${
                  isMegaMenuOpen
                    ? "after:scale-x-100 text-brand"
                    : "text-foreground hover:text-brand group-hover:after:scale-x-100"
                }`}
              >
                <Menu className="w-4 h-4" />
                All Categories
              </button>

              {/* Mega Menu Dropdown */}
              <div
                className={`absolute top-full left-0 w-[min(1000px,calc(100vw-2rem))] min-h-100 flex bg-surface transition-all duration-300 ease-out z-50 border border-border/60 shadow-ui-soft rounded-sm overflow-hidden origin-top mt-1 ${
                  isMegaMenuOpen
                    ? "opacity-100 visible translate-y-0"
                    : "opacity-0 invisible -translate-y-2"
                }`}
              >
                {(() => {
                  const megaCategories = memoizedMegaCategories;
                  return (
                    <>
                      {/* Left Column: Level 1 Categories */}
                      <div className="w-65 shrink-0 border-r border-border py-2 bg-surface flex flex-col">
                        {megaCategories.map((cat: any, index: number) => {
                          const isHovered = activeMegaCategory
                            ? activeMegaCategory.slug === cat.slug
                            : index === 0;
                          return (
                            <div
                              key={cat.id || cat._id}
                              className={`px-4 py-3 cursor-pointer flex items-center justify-between transition-colors ${isHovered ? "bg-surface-soft" : "hover:bg-surface-soft"}`}
                              onMouseEnter={() => setActiveMegaCategory(cat)}
                            >
                              <Link
                                onClick={() => setIsMegaMenuOpen(false)}
                                to={`/products?category=${cat.slug}`}
                                prefetch="intent"
                                className="flex items-center gap-3 text-ink w-full"
                              >
                                {cat.iconUrl && (
                                  <img
                                    src={cat.iconUrl}
                                    alt={cat.name}
                                    className="w-6 h-6 object-contain shrink-0"
                                  />
                                )}
                                <span
                                  className={`text-[14px] transition-colors ${isHovered ? "font-bold text-brand" : "font-medium text-ink"}`}
                                >
                                  {cat.name}
                                </span>
                              </Link>
                              {cat.children && cat.children.length > 0 && (
                                <ChevronRight
                                  className={`w-4 h-4 transition-colors ${isHovered ? "text-brand" : "text-ink-muted"}`}
                                />
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Right Column: Active Category Content */}
                      <div className="flex-1 p-6 bg-surface">
                        {(() => {
                          const activeCat =
                            activeMegaCategory || megaCategories[0];
                          if (
                            !activeCat ||
                            !activeCat.children ||
                            activeCat.children.length === 0
                          )
                            return null;
                          return (
                            <div
                              key={activeCat.slug}
                              className="flex gap-8 h-full animate-in fade-in slide-in-from-left-2 duration-300 ease-out"
                            >
                              {/* Subcategories */}
                              <div className="flex-1 columns-2 lg:columns-3 gap-x-8 self-start">
                                {activeCat.children.map((child: any) => (
                                  <div
                                    key={child.id || child._id}
                                    className="flex flex-col gap-1.5 break-inside-avoid mb-4"
                                  >
                                    <Link
                                      onClick={() => setIsMegaMenuOpen(false)}
                                      to={`/products?category=${child.slug}`}
                                      prefetch="intent"
                                      className="text-[13px] font-bold text-foreground hover:text-primary transition-colors uppercase tracking-wide"
                                    >
                                      {child.name}
                                    </Link>
                                    {child.children &&
                                      child.children.length > 0 && (
                                        <ul className="flex flex-col gap-1.5 mt-1">
                                          {child.children.map((sub: any) => (
                                            <li key={sub.id || sub._id}>
                                              <Link
                                                onClick={() =>
                                                  setIsMegaMenuOpen(false)
                                                }
                                                to={`/products?category=${sub.slug}`}
                                                className="text-[13px] font-normal text-ink hover:text-primary transition-colors flex items-start gap-1.5 capitalize"
                                              >
                                                <span className="text-ink-muted/50 font-bold leading-tight">
                                                  -
                                                </span>
                                                <span className="leading-tight">
                                                  {sub.name}
                                                </span>
                                              </Link>
                                            </li>
                                          ))}
                                        </ul>
                                      )}
                                  </div>
                                ))}
                              </div>
                              {/* Banner */}
                              {activeCat.bannerUrl && (
                                <div className="w-55 shrink-0">
                                  <Link
                                    onClick={() => setIsMegaMenuOpen(false)}
                                    to={`/products?category=${activeCat.slug}`}
                                  >
                                    <img
                                      src={activeCat.bannerUrl}
                                      alt={activeCat.name}
                                      className="w-full h-auto object-cover rounded-sm shadow-sm hover:opacity-90 transition-opacity"
                                      onError={(e) => {
                                        const target = e.target as HTMLImageElement;
                                        target.onerror = null; // Prevent infinite loop
                                        
                                        // Use beautiful real photos of cosmetics/skincare from Unsplash as fallbacks
                                        const fallbacks = [
                                          "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=400&h=600",
                                          "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&q=80&w=400&h=600",
                                          "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&q=80&w=400&h=600",
                                          "https://images.unsplash.com/photo-1522337660859-02fbefca4702?auto=format&fit=crop&q=80&w=400&h=600",
                                          "https://images.unsplash.com/photo-1617897903246-719242758050?auto=format&fit=crop&q=80&w=400&h=600"
                                        ];
                                        // Pick one based on the category name length so it's consistent for the same category
                                        const idx = activeCat.name.length % fallbacks.length;
                                        target.src = fallbacks[idx];
                                      }}
                                    />
                                  </Link>
                                </div>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>

            {/* Nav Items */}
            <div className="flex items-stretch gap-6 flex-1">
              {memoizedTopCategories.map((cat: any) => (
                <div
                  key={cat.id || cat._id}
                  className="relative group flex items-center"
                >
                  <Link
                    to={`/products?category=${cat.slug}`}
                    prefetch="intent"
                    className="flex items-center h-full py-3 font-semibold text-foreground hover:text-brand transition-colors relative after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-brand after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:origin-center"
                  >
                    {cat.name}
                    {cat.children && cat.children.length > 0 && (
                      <ChevronDown className="w-3.5 h-3.5 ml-1 opacity-60" />
                    )}
                  </Link>

                  {/* Subcategory Dropdown - Horizontal Layout */}
                  {cat.children && cat.children.length > 0 && (
                    <div className="absolute top-full -left-4 w-[min(600px,calc(100vw-2rem))] bg-surface opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 p-6 border border-border/60 shadow-ui-soft rounded-sm mt-1 cursor-default">
                      <div className="columns-2 lg:columns-3 gap-x-8">
                        {cat.children.map((child: any) => (
                          <div
                            key={child.id || child._id}
                            className="flex flex-col gap-1.5 break-inside-avoid mb-6"
                          >
                            <Link
                              to={`/products?category=${child.slug}`}
                              className="text-[14px] font-bold text-ink hover:text-brand transition-colors uppercase tracking-wide mb-2 block"
                            >
                              {child.name}
                            </Link>

                            {/* Level 3 Subcategory List */}
                            {child.children && child.children.length > 0 && (
                              <ul className="flex flex-col gap-2.5 mt-1">
                                {child.children.map((sub: any) => (
                                  <li key={sub.id || sub._id}>
                                    <Link
                                      to={`/products?category=${sub.slug}`}
                                      className="text-[13.5px] font-medium text-ink-muted hover:text-brand transition-colors block"
                                    >
                                      {sub.name}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}

              <div className="relative group flex items-center">
                <Link
                  to="/products?sort=newest"
                  prefetch="intent"
                  className="flex items-center h-full py-3 font-semibold text-foreground hover:text-brand transition-colors relative after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-brand after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:origin-center"
                >
                  New Arrivals
                </Link>
              </div>

              <div className="relative group flex items-center">
                <Link
                  to="/brands"
                  prefetch="intent"
                  className="flex items-center h-full py-3 font-semibold text-foreground hover:text-brand transition-colors relative after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-brand after:scale-x-0 group-hover:after:scale-x-100 after:transition-transform after:origin-center"
                >
                  Brands <ChevronDown className="w-3.5 h-3.5 ml-1 opacity-60" />
                </Link>

                {/* Brand Dropdown */}
                <div className="absolute top-full -left-5 w-[min(600px,calc(100vw-2rem))] bg-surface opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 p-6 border border-border/60 shadow-ui-soft rounded-sm mt-1 cursor-default">
                  <p className="text-[12px] font-bold uppercase tracking-wider text-ink-muted mb-4">
                    Featured Brands
                  </p>
                  <div className="grid grid-cols-4 gap-x-4 gap-y-4">
                    {brands.length > 0
                      ? brands.slice(0, 24).map((brand: any) => (
                          <Link
                            key={brand.id || brand._id}
                            to={`/products?brandId=${brand.id || brand._id}`}
                            className="text-[13.5px] text-ink hover:text-brand font-medium transition-colors truncate pr-2 notranslate"
                          >
                            {brand.name}
                          </Link>
                        ))
                      : null}
                  </div>
                  <div className="mt-5 border-t border-border/60" />
                  <div className="pt-4">
                    <Link
                      to="/brands"
                      className="text-[13.5px] font-bold text-brand hover:underline flex items-center gap-1 group/link w-fit"
                    >
                      View all brands
                      <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover/link:translate-x-1" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </nav>
      </header>

      {/* =========================================
          MOBILE MENU OVERLAY
          ========================================= */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-100 flex lg:hidden">
          { }
          { }
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-[85%] max-w-sm bg-surface h-full shadow-ui-soft flex flex-col animate-slide-in-right">
            <div className="p-4 bg-surface-soft flex justify-between items-center border-b border-border">
              <div className="flex items-center gap-3">
                {isAuthenticated ? (
                  <>
                    <div className="btn-hover w-10 h-10 rounded-full bg-brand text-white flex items-center justify-center font-bold text-lg">
                      {user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-ink text-sm">{user?.name}</p>
                      <p className="text-[11px] text-ink-muted">
                        {user?.email}
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-10 h-10 rounded-full bg-border flex items-center justify-center text-ink-muted">
                      <User className="w-6 h-6" />
                    </div>
                    <div>
                      <Link
                        to="/login"
                        onClick={() => setMobileMenuOpen(false)}
                        className="font-bold text-brand text-sm hover:underline"
                      >
                        Sign in
                      </Link>
                      <p className="text-[11px] text-ink-muted">
                        Get exclusive deals
                      </p>
                    </div>
                  </>
                )}
              </div>
              <button onClick={() => setMobileMenuOpen(false)} className="p-2">
                <X className="w-6 h-6 text-ink" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="p-4 space-y-1">
                <Link
                  to="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-3 font-bold text-ink border-b border-border"
                >
                  Home
                </Link>
                <Link
                  to="/products"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-3 font-bold text-ink border-b border-border"
                >
                  All Products
                </Link>
              </div>

              <div className="p-4">
                <h4 className="font-bold text-ink-muted text-xs uppercase mb-3">
                  Categories
                </h4>
                <div className="space-y-1">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/products?category=${cat.slug}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block py-2.5 text-sm font-medium text-ink"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {isAuthenticated && (
              <div className="p-4 border-t border-border">
                <Link
                  to="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full text-center py-2.5 mb-2 font-bold text-ink bg-surface-soft rounded-sm"
                >
                  My Account
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="block w-full text-center py-2.5 font-bold text-danger bg-danger/10 rounded-sm"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

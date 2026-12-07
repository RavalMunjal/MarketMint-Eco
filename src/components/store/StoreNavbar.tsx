"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  ChevronDown,
  Heart,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { clearLocalSessionStores } from "@/lib/stores/cart-actions";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function StoreNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();

  const cartItems = useCartStore((s) => s.items);
  const cartHydrated = useCartStore((s) => s.hasHydrated);
  const wishlistIds = useWishlistStore((s) => s.productIds);
  const wishlistHydrated = useWishlistStore((s) => s.hasHydrated);

  const [searchTerm, setSearchTerm] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const totalCartCount = cartHydrated
    ? cartItems.reduce((sum, item) => sum + item.quantity, 0)
    : 0;
  const totalWishlistCount = wishlistHydrated ? wishlistIds.length : 0;

  function isActiveRoute(href: string): boolean {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = searchTerm.trim();
    setMobileMenuOpen(false);
    if (!trimmed) {
      router.push("/products");
      return;
    }
    router.push(`/products?search=${encodeURIComponent(trimmed)}`);
  }

  async function handleLogout() {
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
    clearLocalSessionStores();
    await signOut({ callbackUrl: "/login" });
  }

  const isAuthenticated = status === "authenticated" && Boolean(session?.user);
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#E2E5DF] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          href="/"
          className="flex shrink-0 items-center focus-visible:rounded-md"
          aria-label="MarketMint Home"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo.svg"
            alt="MarketMint"
            className="h-9 w-auto"
          />
        </Link>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => {
            const active = isActiveRoute(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#DCE5DB]/70 text-[#183C32]"
                    : "text-[#202824] hover:bg-[#F6F4EE] hover:text-[#183C32]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Search */}
        <form
          onSubmit={handleSearchSubmit}
          className="hidden max-w-xs flex-1 items-center md:flex"
          role="search"
        >
          <div className="relative w-full">
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
              className="w-full rounded-lg border border-[#E2E5DF] bg-[#F6F4EE] py-2 pl-3.5 pr-9 text-sm text-[#202824] placeholder:text-[#6b7570] focus:border-[#183C32] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Submit search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#183C32] hover:text-[#C17C48]"
            >
              <Search className="h-4 w-4" />
            </button>
          </div>
        </form>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className={`relative rounded-lg border p-2 transition-colors ${
              isActiveRoute("/wishlist")
                ? "border-[#183C32] bg-[#DCE5DB]/60 text-[#183C32]"
                : "border-[#E2E5DF] bg-white text-[#202824] hover:border-[#183C32]"
            }`}
          >
            <Heart className="h-5 w-5" />
            {wishlistHydrated && totalWishlistCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C17C48] px-1 text-[11px] font-semibold text-white">
                {totalWishlistCount}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            aria-label="Shopping Cart"
            className={`relative rounded-lg border p-2 transition-colors ${
              isActiveRoute("/cart")
                ? "border-[#183C32] bg-[#DCE5DB]/60 text-[#183C32]"
                : "border-[#E2E5DF] bg-white text-[#202824] hover:border-[#183C32]"
            }`}
          >
            <ShoppingBag className="h-5 w-5" />
            {cartHydrated && totalCartCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#183C32] px-1 text-[11px] font-semibold text-white">
                {totalCartCount}
              </span>
            )}
          </Link>

          {/* Desktop User Menu */}
          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setUserMenuOpen((prev) => !prev)}
              aria-expanded={userMenuOpen}
              aria-haspopup="menu"
              className="flex items-center gap-2 rounded-lg border border-[#E2E5DF] bg-white px-3 py-2 text-sm font-medium text-[#202824] hover:border-[#183C32]"
            >
              <User className="h-4 w-4 text-[#183C32]" />
              <span className="max-w-[110px] truncate">
                {isAuthenticated ? session.user.name.split(" ")[0] : "Account"}
              </span>
              <ChevronDown className="h-4 w-4 text-[#6b7570]" />
            </button>

            {userMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-52 rounded-lg border border-[#E2E5DF] bg-white py-1.5 shadow-sm"
              >
                {isAuthenticated ? (
                  <>
                    <div className="border-b border-[#E2E5DF] px-3.5 py-2">
                      <p className="truncate text-sm font-semibold text-[#202824]">
                        {session.user.name}
                      </p>
                      <p className="truncate text-xs text-[#6b7570]">
                        {session.user.email}
                      </p>
                    </div>
                    <Link
                      href="/account"
                      onClick={() => setUserMenuOpen(false)}
                      className="block px-3.5 py-2 text-sm text-[#202824] hover:bg-[#F6F4EE]"
                    >
                      My Profile
                    </Link>
                    <Link
                      href="/orders"
                      onClick={() => setUserMenuOpen(false)}
                      className="block px-3.5 py-2 text-sm text-[#202824] hover:bg-[#F6F4EE]"
                    >
                      My Orders
                    </Link>
                    <Link
                      href="/wishlist"
                      onClick={() => setUserMenuOpen(false)}
                      className="block px-3.5 py-2 text-sm text-[#202824] hover:bg-[#F6F4EE]"
                    >
                      Wishlist
                    </Link>
                    {isAdmin && (
                      <Link
                        href="/admin"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 border-t border-[#E2E5DF] px-3.5 py-2 text-sm font-medium text-[#183C32] hover:bg-[#DCE5DB]/50"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        Admin Panel
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 border-t border-[#E2E5DF] px-3.5 py-2 text-left text-sm font-medium text-[#B42318] hover:bg-[#fdeceb]"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setUserMenuOpen(false)}
                      className="block px-3.5 py-2 text-sm font-medium text-[#183C32] hover:bg-[#F6F4EE]"
                    >
                      Login
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setUserMenuOpen(false)}
                      className="block px-3.5 py-2 text-sm text-[#202824] hover:bg-[#F6F4EE]"
                    >
                      Register
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            className="rounded-lg border border-[#E2E5DF] bg-white p-2 text-[#202824] lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#E2E5DF] bg-white px-4 py-4 lg:hidden">
          <form onSubmit={handleSearchSubmit} className="mb-4" role="search">
            <div className="relative">
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                className="w-full rounded-lg border border-[#E2E5DF] bg-[#F6F4EE] py-2.5 pl-3.5 pr-10 text-sm"
              />
              <button
                type="submit"
                aria-label="Submit search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#183C32]"
              >
                <Search className="h-4 w-4" />
              </button>
            </div>
          </form>

          <nav className="space-y-1" aria-label="Mobile Navigation">
            {NAV_LINKS.map((link) => {
              const active = isActiveRoute(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block rounded-md px-3 py-2 text-sm font-medium ${
                    active
                      ? "bg-[#DCE5DB]/70 text-[#183C32]"
                      : "text-[#202824] hover:bg-[#F6F4EE]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 border-t border-[#E2E5DF] pt-3 space-y-1">
            {isAuthenticated ? (
              <>
                <Link
                  href="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-md px-3 py-2 text-sm text-[#202824] hover:bg-[#F6F4EE]"
                >
                  My Profile
                </Link>
                <Link
                  href="/orders"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-md px-3 py-2 text-sm text-[#202824] hover:bg-[#F6F4EE]"
                >
                  My Orders
                </Link>
                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-md px-3 py-2 text-sm font-medium text-[#183C32] hover:bg-[#DCE5DB]/50"
                  >
                    Admin Panel
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full rounded-md px-3 py-2 text-left text-sm font-medium text-[#B42318] hover:bg-[#fdeceb]"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-1">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 rounded-lg bg-[#183C32] px-4 py-2 text-center text-sm font-medium text-white"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 rounded-lg border border-[#E2E5DF] bg-white px-4 py-2 text-center text-sm font-medium text-[#202824]"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

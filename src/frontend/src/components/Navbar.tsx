import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { Heart, Menu, ShoppingBag, Tag, User, X } from "lucide-react";
import { useState } from "react";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetCart } from "../hooks/useQueries";

const ANNOUNCEMENT =
  "Free shipping on orders over ₹1500\u2002\u00b7\u2002New Spring Collection 2026\u2002\u00b7\u2002Sustainably crafted\u2002\u00b7\u2002Free returns within 30 days\u2002\u00b7\u2002MEGA SALE — Up to 40% OFF\u2002\u00b7\u2002Free shipping on orders over ₹1500\u2002\u00b7\u2002New Spring Collection 2026\u2002\u00b7\u2002Sustainably crafted\u2002\u00b7\u2002Free returns within 30 days";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { openCart } = useCart();
  const { data: cartItems } = useGetCart();
  const { identity, login, clear } = useInternetIdentity();
  const { wishlist } = useWishlist();
  const cartCount =
    cartItems?.reduce((sum, item) => sum + Number(item.quantity), 0) ?? 0;

  const navLinks = [
    { label: "Women", href: "/products?category=womens" },
    { label: "Men", href: "/products?category=mens" },
    { label: "Kids", href: "/products?category=kids" },
    { label: "Accessories", href: "/products?category=accessories" },
    { label: "New In", href: "/products" },
  ];

  return (
    <>
      {/* Announcement bar */}
      <div className="bg-primary text-primary-foreground overflow-hidden h-8 flex items-center">
        <div className="marquee-track whitespace-nowrap text-[11px] tracking-[0.12em] uppercase font-medium">
          <span className="px-8">{ANNOUNCEMENT}</span>
          <span className="px-8" aria-hidden="true">
            {ANNOUNCEMENT}
          </span>
        </div>
      </div>

      <header className="sticky top-0 z-50 bg-background/97 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-6 flex items-center justify-between h-16 md:h-[72px]">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 group flex-shrink-0"
            data-ocid="nav.link"
          >
            <img
              src="/assets/generated/vintage-garden-logo-transparent.dim_400x120.png"
              alt="Vintage Garden"
              className="h-10 w-auto"
            />
          </Link>

          {/* Desktop Nav — centered */}
          <nav className="hidden md:flex items-center gap-7 absolute left-1/2 -translate-x-1/2">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="nav-link font-medium tracking-wide pb-0.5"
                data-ocid="nav.link"
              >
                {link.label}
              </a>
            ))}
            <Link
              to="/sale"
              className="flex items-center gap-1.5 font-bold tracking-wide pb-0.5 transition-opacity hover:opacity-80"
              style={{ color: "oklch(0.52 0.22 25)" }}
              data-ocid="nav.link"
            >
              <Tag className="w-3.5 h-3.5" />
              SALE
            </Link>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1">
            {/* Wishlist */}
            <Link to="/wishlist">
              <Button
                variant="ghost"
                size="icon"
                className="relative w-9 h-9 rounded-none hover:bg-muted/60"
                aria-label="Wishlist"
                data-ocid="nav.link"
              >
                <Heart className="w-[18px] h-[18px]" />
                {wishlist.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 h-[18px] min-w-[18px] flex items-center justify-center rounded-full bg-accent text-accent-foreground text-[10px] font-bold px-1">
                    {wishlist.length}
                  </span>
                )}
              </Button>
            </Link>

            {/* Cart */}
            <Button
              variant="ghost"
              size="icon"
              className="relative w-9 h-9 rounded-none hover:bg-muted/60"
              onClick={openCart}
              data-ocid="nav.button"
              aria-label="Open cart"
            >
              <ShoppingBag className="w-[18px] h-[18px]" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-[18px] min-w-[18px] flex items-center justify-center rounded-full bg-accent text-accent-foreground text-[10px] font-bold px-1">
                  {cartCount}
                </span>
              )}
            </Button>

            {/* Account / Auth */}
            {identity ? (
              <div className="hidden md:flex items-center gap-1">
                <Link to="/account">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="w-9 h-9 rounded-none hover:bg-muted/60"
                    data-ocid="nav.link"
                    aria-label="Account"
                  >
                    <User className="w-[18px] h-[18px]" />
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => clear()}
                  className="text-xs text-muted-foreground hover:text-foreground rounded-none px-3"
                  data-ocid="nav.button"
                >
                  Sign Out
                </Button>
              </div>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => login()}
                className="hidden md:flex text-xs font-medium tracking-wide rounded-none px-4 hover:bg-muted/60"
                data-ocid="nav.primary_button"
              >
                Sign In
              </Button>
            )}

            {/* Mobile menu toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden w-9 h-9 rounded-none"
              onClick={() => setMobileOpen((p) => !p)}
              data-ocid="nav.toggle"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
            >
              {mobileOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile nav */}
        {mobileOpen && (
          <div className="md:hidden border-t border-border bg-background px-6 py-5 flex flex-col gap-4">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-foreground tracking-wide py-1 border-b border-border/40 last:border-0"
                onClick={() => setMobileOpen(false)}
                data-ocid="nav.link"
              >
                {link.label}
              </a>
            ))}
            <Link
              to="/sale"
              className="flex items-center gap-1.5 text-sm font-bold tracking-wide py-1 border-b border-border/40"
              style={{ color: "oklch(0.52 0.22 25)" }}
              onClick={() => setMobileOpen(false)}
              data-ocid="nav.link"
            >
              <Tag className="w-3.5 h-3.5" /> SALE — Up to 40% OFF
            </Link>
            <Link
              to="/wishlist"
              className="text-sm font-medium text-foreground tracking-wide py-1"
              onClick={() => setMobileOpen(false)}
              data-ocid="nav.link"
            >
              Wishlist {wishlist.length > 0 && `(${wishlist.length})`}
            </Link>
            <div className="pt-1 flex gap-2">
              {identity ? (
                <>
                  <Link to="/account" onClick={() => setMobileOpen(false)}>
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-none"
                      data-ocid="nav.link"
                    >
                      Account
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground rounded-none"
                    onClick={() => {
                      clear();
                      setMobileOpen(false);
                    }}
                    data-ocid="nav.button"
                  >
                    Sign Out
                  </Button>
                </>
              ) : (
                <Button
                  size="sm"
                  className="rounded-none bg-primary text-primary-foreground"
                  onClick={() => {
                    login();
                    setMobileOpen(false);
                  }}
                  data-ocid="nav.primary_button"
                >
                  Sign In
                </Button>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}

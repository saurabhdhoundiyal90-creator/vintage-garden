import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowRight,
  Heart,
  Instagram,
  ShoppingBag,
  Sparkles,
  Star,
  Tag,
  Timer,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Product } from "../backend.d";
import { useCart } from "../context/CartContext";
import { useRecentlyViewed } from "../context/RecentlyViewedContext";
import { useWishlist } from "../context/WishlistContext";
import { sampleProducts } from "../data/sampleProducts";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useAddToCart, useListProducts } from "../hooks/useQueries";

const categories = [
  {
    label: "Women",
    href: "/products?category=womens",
    image: "/assets/generated/category-womens.dim_600x700.jpg",
    desc: "Floral & feminine",
  },
  {
    label: "Men",
    href: "/products?category=mens",
    image: "/assets/generated/category-mens.dim_600x700.jpg",
    desc: "Tailored classics",
  },
  {
    label: "Kids",
    href: "/products?category=kids",
    image: "/assets/generated/category-kids.dim_600x700.jpg",
    desc: "Playful botanicals",
  },
  {
    label: "Accessories",
    href: "/products?category=accessories",
    image: "/assets/generated/category-accessories.dim_600x700.jpg",
    desc: "Finishing touches",
  },
];

const testimonials = [
  {
    name: "Priya S.",
    location: "Mumbai",
    rating: 5,
    text: "Amazing quality vintage pieces! Every stitch tells a story. I've received so many compliments wearing my Sage Floral Midi Dress from Vintage Garden.",
  },
  {
    name: "Ananya R.",
    location: "Delhi",
    rating: 5,
    text: "Fast shipping and beautiful packaging — the dress arrived wrapped in tissue paper with a handwritten note. This is truly a boutique experience.",
  },
  {
    name: "Meera K.",
    location: "Bangalore",
    rating: 5,
    text: "My new favourite shop for timeless fashion. The Victorian Lace Blouse is exquisite. I love how each piece feels like it has a unique character.",
  },
];

const instagramImages = [
  {
    src: "/assets/generated/instagram-1.dim_400x400.jpg",
    alt: "Vintage floral flat lay",
  },
  {
    src: "/assets/generated/instagram-2.dim_400x400.jpg",
    alt: "Garden style shoot",
  },
  {
    src: "/assets/generated/instagram-3.dim_400x400.jpg",
    alt: "Men's vintage collection",
  },
  {
    src: "/assets/generated/instagram-4.dim_400x400.jpg",
    alt: "Kids vintage clothing",
  },
  {
    src: "/assets/generated/instagram-5.dim_400x400.jpg",
    alt: "Vintage accessories",
  },
  {
    src: "/assets/generated/instagram-6.dim_400x400.jpg",
    alt: "Vintage Garden mood",
  },
];

const COLOR_MAP: Record<string, string> = {
  ivory: "#f5f0e8",
  cream: "#f2e8d5",
  white: "#ffffff",
  black: "#1a1a1a",
  navy: "#1e2a4a",
  sage: "#8aac8a",
  forest: "#2e5e3e",
  green: "#4a7c59",
  olive: "#7a8c4a",
  terracotta: "#c5694a",
  rust: "#b85c3a",
  blush: "#e8b4a8",
  rose: "#d4798a",
  dusty: "#b89a9a",
  pink: "#e8a0b0",
  burgundy: "#7a2038",
  caramel: "#c4884a",
  tan: "#c8a87a",
  brown: "#7a5540",
  grey: "#8a8a8a",
  gray: "#8a8a8a",
  blue: "#4a7ab8",
  lavender: "#8a78c8",
  mustard: "#c8a830",
  yellow: "#dbc050",
  coral: "#d87a6a",
  teal: "#4a9a8a",
  mint: "#7ac8b0",
  indigo: "#5a4a9a",
  charcoal: "#4a4a4a",
  linen: "#e8dcc8",
  floral: "#d4a8c0",
  chambray: "#7898c0",
};

function resolveColor(name: string): string {
  const lower = name.toLowerCase().trim();
  if (
    lower.startsWith("#") ||
    lower.startsWith("rgb") ||
    lower.startsWith("hsl")
  ) {
    return lower;
  }
  for (const [key, val] of Object.entries(COLOR_MAP)) {
    if (lower.includes(key)) return val;
  }
  return lower;
}

type DisplayProduct = {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  imageUrl: string | null;
  colors: string[];
  badge?: "New" | "Bestseller" | "Sale";
};

function toDisplay(p: Product): DisplayProduct {
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    price: Number(p.price) / 100,
    imageUrl: p.image ? p.image.getDirectURL() : null,
    colors: p.colors,
  };
}

const BADGE_STYLES: Record<string, { bg: string; text: string }> = {
  New: { bg: "oklch(0.48 0.14 152)", text: "oklch(0.98 0.01 152)" },
  Bestseller: { bg: "oklch(0.70 0.16 78)", text: "oklch(0.22 0.04 55)" },
  Sale: { bg: "oklch(0.52 0.20 25)", text: "oklch(0.98 0.01 25)" },
};

function ProductCard({
  product,
  index,
}: { product: DisplayProduct; index: number }) {
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { openCart } = useCart();
  const { identity, login } = useInternetIdentity();
  const addToCartMutation = useAddToCart();
  const wishlisted = isWishlisted(product.id);

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!identity) {
      login();
      return;
    }
    const sample = sampleProducts.find((p) => p.id === product.id);
    await addToCartMutation.mutateAsync({
      productId: product.id,
      size: sample?.sizes[0] ?? "M",
      color: sample?.colors[0] ?? "",
      quantity: BigInt(1),
    });
    openCart();
    toast.success("Added to cart!");
  };

  const badgeStyle = product.badge ? BADGE_STYLES[product.badge] : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.07 }}
      className="group relative"
    >
      <Link
        to="/products/$productId"
        params={{ productId: product.id }}
        data-ocid={`featured.item.${index + 1}`}
        className="block"
      >
        <div
          className="aspect-[3/4] mb-3.5 relative overflow-hidden rounded-xl"
          style={{
            background:
              "linear-gradient(160deg, oklch(0.88 0.04 152), oklch(0.82 0.05 85))",
            boxShadow:
              "0 4px 20px oklch(0.22 0.04 55 / 0.08), 0 1px 4px oklch(0.22 0.04 55 / 0.06)",
          }}
        >
          {product.imageUrl && (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.05] rounded-xl"
              loading="lazy"
            />
          )}

          {/* Hover vignette */}
          <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/8 transition-colors duration-400" />

          {/* Badge */}
          {badgeStyle && (
            <div
              className="absolute top-3 left-3 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] rounded-full z-10"
              style={{ background: badgeStyle.bg, color: badgeStyle.text }}
            >
              {product.badge}
            </div>
          )}

          {/* Quick add — glassmorphic strip */}
          <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out">
            <button
              type="button"
              onClick={handleQuickAdd}
              className="w-full flex items-center justify-center gap-2 py-3.5 text-[11px] uppercase tracking-[0.18em] font-semibold transition-colors rounded-b-xl"
              style={{
                background: "oklch(0.14 0.04 55 / 0.88)",
                backdropFilter: "blur(8px)",
                color: "oklch(0.97 0.008 82)",
              }}
              data-ocid={`featured.secondary_button.${index + 1}`}
            >
              <ShoppingBag className="w-3.5 h-3.5" /> Quick Add
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-[10px] uppercase tracking-[0.20em] text-primary font-semibold">
            {product.category}
          </p>
          <h3 className="font-serif text-[15px] leading-snug font-semibold group-hover:text-primary transition-colors duration-200">
            {product.name}
          </h3>
          <div className="flex items-center justify-between pt-0.5">
            <div className="flex items-center gap-2">
              <p className="text-sm font-bold text-foreground">
                ₹{product.price.toFixed(2)}
              </p>
              {product.originalPrice &&
                product.originalPrice > product.price && (
                  <p className="text-xs text-muted-foreground line-through">
                    ₹{product.originalPrice.toFixed(2)}
                  </p>
                )}
            </div>
            {product.colors.length > 0 && (
              <div className="flex gap-1.5">
                {product.colors.slice(0, 4).map((c) => (
                  <span
                    key={c}
                    className="inline-block w-3.5 h-3.5 rounded-full border border-border/70 ring-1 ring-offset-1 ring-transparent hover:ring-muted-foreground transition-all"
                    style={{ backgroundColor: resolveColor(c) }}
                    title={c}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </Link>

      {/* Wishlist toggle */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          toggleWishlist(product.id);
        }}
        className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-sm"
        style={{ background: "oklch(0.97 0.008 82 / 0.85)" }}
        aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        data-ocid={`featured.toggle.${index + 1}`}
      >
        <Heart
          className={`w-4 h-4 transition-all ${
            wishlisted ? "fill-accent text-accent" : "text-foreground"
          }`}
        />
      </button>
    </motion.div>
  );
}

const FLASH_SALE_END_MS = new Date("2026-03-23T23:59:59").getTime();

function FlashSaleSection() {
  // Countdown - FLASH_SALE_END_MS is module-level constant
  const [time, setTime] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  useEffect(() => {
    const endMs = FLASH_SALE_END_MS;
    const update = () => {
      const diff = endMs - Date.now();
      if (diff <= 0) {
        setTime({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      setTime({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      });
    };
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, []);

  const saleProducts = sampleProducts
    .filter((p) => p.salePrice !== undefined && p.salePrice < p.price)
    .slice(0, 8);

  if (saleProducts.length === 0) return null;

  return (
    <section
      className="py-16"
      style={{
        background:
          "linear-gradient(135deg, oklch(0.14 0.05 25) 0%, oklch(0.20 0.08 30) 50%, oklch(0.16 0.06 20) 100%)",
      }}
      data-ocid="sale.section"
    >
      <div className="container mx-auto px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Tag
                className="w-4 h-4"
                style={{ color: "oklch(0.85 0.14 45)" }}
              />
              <p
                className="text-[11px] uppercase tracking-[0.22em] font-bold"
                style={{ color: "oklch(0.85 0.14 45)" }}
              >
                Limited Time
              </p>
            </div>
            <h2
              className="font-serif leading-tight"
              style={{
                fontSize: "clamp(2rem, 4vw, 2.8rem)",
                fontWeight: 300,
                color: "white",
              }}
            >
              Flash{" "}
              <em
                className="italic font-black"
                style={{ color: "oklch(0.82 0.18 45)" }}
              >
                Sale
              </em>
            </h2>
          </div>

          {/* Countdown */}
          <div className="flex items-center gap-3">
            <Timer
              className="w-4 h-4 shrink-0"
              style={{ color: "oklch(0.70 0.10 25)" }}
            />
            <div className="flex items-center gap-1.5">
              {[
                { v: time.days, l: "d" },
                { v: time.hours, l: "h" },
                { v: time.minutes, l: "m" },
                { v: time.seconds, l: "s" },
              ].map(({ v, l }, i) => (
                <span key={l} className="flex items-center gap-1.5">
                  <span
                    className="font-black text-lg tabular-nums w-10 h-10 flex items-center justify-center rounded-lg"
                    style={{
                      background: "oklch(0.22 0.06 25 / 0.9)",
                      color: "white",
                    }}
                  >
                    {String(v).padStart(2, "0")}
                  </span>
                  <span
                    className="text-[10px] uppercase font-semibold -ml-1"
                    style={{ color: "oklch(0.65 0.08 25)" }}
                  >
                    {l}
                  </span>
                  {i < 3 && (
                    <span
                      className="font-black text-lg"
                      style={{ color: "oklch(0.55 0.14 25)" }}
                    >
                      :
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Products horizontal scroll */}
        <div className="flex gap-5 overflow-x-auto pb-4 -mx-1 px-1 scrollbar-none">
          {saleProducts.map((p, i) => {
            const discountPct = Math.round(
              (1 - (p.salePrice as number) / p.price) * 100,
            );
            return (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.06 }}
                className="flex-shrink-0 w-44 md:w-52 group"
                data-ocid={`sale.item.${i + 1}`}
              >
                <Link
                  to="/products/$productId"
                  params={{ productId: p.id }}
                  className="block"
                >
                  <div
                    className="relative aspect-[3/4] mb-3 overflow-hidden rounded-xl"
                    style={{
                      background:
                        "linear-gradient(135deg, oklch(0.88 0.04 152), oklch(0.82 0.05 85))",
                    }}
                  >
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                      loading="lazy"
                    />
                    <div
                      className="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider rounded-full"
                      style={{
                        background: "oklch(0.52 0.22 25)",
                        color: "white",
                      }}
                    >
                      -{discountPct}%
                    </div>
                  </div>
                  <h3
                    className="font-serif text-sm leading-snug font-semibold line-clamp-1 group-hover:opacity-80 transition-opacity"
                    style={{ color: "white" }}
                  >
                    {p.name}
                  </h3>
                  <div className="flex items-baseline gap-2 mt-1">
                    <p
                      className="text-sm font-bold"
                      style={{ color: "oklch(0.82 0.18 45)" }}
                    >
                      ₹{(p.salePrice as number).toLocaleString("en-IN")}
                    </p>
                    <p
                      className="text-xs line-through"
                      style={{ color: "oklch(0.58 0.04 25)" }}
                    >
                      ₹{p.price.toLocaleString("en-IN")}
                    </p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* View All */}
        <div className="text-center mt-8">
          <Link to="/sale" data-ocid="sale.primary_button">
            <Button
              size="lg"
              className="rounded-full px-10 gap-2.5 font-semibold"
              style={{ background: "oklch(0.52 0.22 25)", color: "white" }}
            >
              View All Deals
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

function NewArrivalsSection() {
  const newProducts = sampleProducts
    .filter((p) => p.badge === "New")
    .slice(0, 8);

  if (newProducts.length === 0) return null;

  const displayProducts: DisplayProduct[] = newProducts.map((p) => ({
    id: p.id,
    name: p.name,
    category: p.category,
    price: p.price,
    originalPrice: p.originalPrice,
    imageUrl: p.image,
    colors: p.colors,
    badge: p.badge,
  }));

  return (
    <section className="py-24">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex items-end justify-between mb-12"
        >
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <Sparkles className="w-4 h-4 text-primary" />
              <p className="text-[11px] uppercase tracking-[0.22em] text-primary font-semibold">
                Just Arrived
              </p>
            </div>
            <h2
              className="font-serif text-4xl md:text-5xl"
              style={{ fontWeight: 300 }}
            >
              New{" "}
              <em className="italic" style={{ fontWeight: 600 }}>
                Arrivals
              </em>
            </h2>
            <p className="text-muted-foreground text-sm mt-2 max-w-sm">
              Fresh drops from the garden — the latest additions to our
              collection, crafted for the season.
            </p>
          </div>
          <Link
            to="/products"
            className="hidden md:flex items-center gap-2 text-xs uppercase tracking-[0.15em] font-semibold text-muted-foreground hover:text-foreground transition-colors group"
            data-ocid="new-arrivals.link"
          >
            View All New
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-9">
          {displayProducts.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>

        <div className="text-center mt-10 md:hidden">
          <Link to="/products" data-ocid="new-arrivals.primary_button">
            <Button
              variant="outline"
              className="rounded-full border-border/70 text-sm tracking-wide px-8"
            >
              View All New Arrivals <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

function RecentlyViewedSection() {
  const { viewedIds } = useRecentlyViewed();
  const products = sampleProducts.filter((p) => viewedIds.includes(p.id));
  if (products.length === 0) return null;

  return (
    <section className="container mx-auto px-6 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-8"
      >
        <p className="text-[11px] uppercase tracking-[0.22em] text-primary font-semibold mb-2">
          Your History
        </p>
        <h2 className="font-serif text-3xl" style={{ fontWeight: 300 }}>
          Recently{" "}
          <em className="italic" style={{ fontWeight: 600 }}>
            Viewed
          </em>
        </h2>
      </motion.div>
      <div className="flex gap-5 overflow-x-auto pb-4 -mx-1 px-1 scrollbar-none">
        {products.map((p) => (
          <Link
            key={p.id}
            to="/products/$productId"
            params={{ productId: p.id }}
            className="flex-shrink-0 group w-44"
            data-ocid="recent.item.1"
          >
            <div
              className="aspect-[3/4] mb-2 overflow-hidden rounded-xl"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.88 0.04 152), oklch(0.82 0.05 85))",
              }}
            >
              <img
                src={p.image}
                alt={p.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                loading="lazy"
              />
            </div>
            <p className="text-[11px] font-serif leading-tight line-clamp-2 group-hover:text-primary transition-colors">
              {p.name}
            </p>
            <p className="text-xs font-semibold text-muted-foreground mt-0.5">
              ₹{p.price.toFixed(2)}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function HomePage() {
  const { data: products, isLoading } = useListProducts();
  const [newsletterEmail, setNewsletterEmail] = useState("");

  const displayProducts: DisplayProduct[] =
    products && products.length > 0
      ? products.slice(0, 8).map(toDisplay)
      : sampleProducts.slice(0, 8).map((p) => ({
          id: p.id,
          name: p.name,
          category: p.category,
          price: p.price,
          originalPrice: p.originalPrice,
          imageUrl: p.image,
          colors: p.colors,
          badge: p.badge,
        }));

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    toast.success("Welcome to the Vintage Garden family! 🌸");
    setNewsletterEmail("");
  };

  return (
    <div>
      {/* HERO */}
      <section
        className="relative overflow-hidden hero-grain"
        style={{ height: "calc(92vh - 96px)", minHeight: 560 }}
      >
        <img
          src="/assets/generated/hero-vintage-garden.dim_1600x700.jpg"
          alt="Vintage Garden — Spring 2026 Collection"
          className="absolute inset-0 w-full h-full object-cover scale-[1.02]"
          style={{ transformOrigin: "center 40%" }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(110deg, oklch(0.968 0.012 82 / 0.80) 0%, oklch(0.968 0.012 82 / 0.58) 35%, oklch(0.968 0.012 82 / 0.18) 62%, transparent 100%)",
          }}
        />
        <div
          className="absolute bottom-0 left-0 right-0 h-40"
          style={{
            background:
              "linear-gradient(to top, oklch(0.968 0.012 82) 0%, oklch(0.968 0.012 82 / 0.6) 40%, transparent 100%)",
          }}
        />
        <div
          className="absolute top-0 left-0 right-0 h-24"
          style={{
            background:
              "linear-gradient(to bottom, oklch(0.22 0.04 55 / 0.12) 0%, transparent 100%)",
          }}
        />
        <div className="relative h-full flex items-center">
          <div className="container mx-auto px-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1 }}
              className="max-w-2xl"
            >
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="flex items-center gap-3 mb-7"
              >
                <div className="w-10 h-px bg-primary" />
                <span className="text-[11px] uppercase tracking-[0.28em] text-primary font-semibold">
                  Spring / Summer 2026
                </span>
              </motion.div>
              <div className="overflow-hidden mb-2">
                <motion.h1
                  initial={{ y: 64, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    duration: 0.85,
                    delay: 0.2,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="font-serif leading-[1.02]"
                  style={{
                    fontSize: "clamp(3.2rem, 7.5vw, 6rem)",
                    fontWeight: 300,
                    letterSpacing: "-0.02em",
                    textShadow: "0 2px 24px oklch(0.968 0.012 82 / 0.40)",
                  }}
                >
                  Where Nature
                </motion.h1>
              </div>
              <div className="overflow-hidden mb-10">
                <motion.h1
                  initial={{ y: 64, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    duration: 0.85,
                    delay: 0.35,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="font-serif leading-[1.02] italic text-primary"
                  style={{
                    fontSize: "clamp(3.2rem, 7.5vw, 6rem)",
                    fontWeight: 700,
                    letterSpacing: "-0.02em",
                    textShadow: "0 2px 24px oklch(0.968 0.012 82 / 0.30)",
                  }}
                >
                  Meets Style
                </motion.h1>
              </div>
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.55 }}
                className="flex flex-col sm:flex-row items-start sm:items-center gap-5"
              >
                <Link to="/products">
                  <Button
                    size="lg"
                    className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 gap-2.5 px-9 h-[52px] text-sm tracking-widest font-semibold uppercase shadow-botanical"
                    data-ocid="hero.primary_button"
                  >
                    Shop the Collection
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <p className="text-sm text-foreground/60 leading-relaxed max-w-xs">
                  Botanically inspired fashion for those who dress with
                  intention.
                </p>
              </motion.div>
            </motion.div>
          </div>
        </div>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="text-[10px] uppercase tracking-[0.2em] text-foreground/40">
            Discover
          </span>
          <motion.div
            animate={{ y: [0, 5, 0] }}
            transition={{
              repeat: Number.POSITIVE_INFINITY,
              duration: 1.8,
              ease: "easeInOut",
            }}
          >
            <ArrowDown className="w-4 h-4 text-foreground/40" />
          </motion.div>
        </motion.div>
      </section>

      {/* SEASONAL BANNER */}
      <section
        className="py-14 px-6"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.40 0.10 152), oklch(0.34 0.08 155))",
        }}
        data-ocid="seasonal.section"
      >
        <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-primary-foreground/60 mb-2">
              Summer 2026
            </p>
            <h2
              className="font-serif text-3xl md:text-4xl text-primary-foreground"
              style={{ fontWeight: 300 }}
            >
              The{" "}
              <em className="italic" style={{ fontWeight: 700 }}>
                Garden
              </em>{" "}
              is in Bloom
            </h2>
            <p className="text-primary-foreground/70 mt-2 text-sm max-w-md">
              Fresh florals, lightweight linens, and botanically-inspired
              silhouettes — our summer edit has arrived.
            </p>
          </div>
          <Link to="/products">
            <Button
              variant="outline"
              size="lg"
              className="rounded-full border-primary-foreground/40 text-primary-foreground bg-transparent hover:bg-primary-foreground hover:text-primary gap-2.5 px-8"
              data-ocid="seasonal.primary_button"
            >
              Explore Summer Edit <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* FLASH SALE */}
      <FlashSaleSection />

      {/* NEW ARRIVALS */}
      <NewArrivalsSection />

      {/* CATEGORIES */}
      <section className="container mx-auto px-6 py-16" style={{}}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex items-end justify-between mb-10"
        >
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-primary font-semibold mb-3">
              Browse by Category
            </p>
            <h2
              className="font-serif text-4xl md:text-5xl"
              style={{ fontWeight: 300 }}
            >
              The Garden{" "}
              <em className="italic" style={{ fontWeight: 600 }}>
                Collection
              </em>
            </h2>
          </div>
          <Link
            to="/products"
            className="hidden md:flex items-center gap-2 text-xs uppercase tracking-[0.15em] font-semibold text-muted-foreground hover:text-foreground transition-colors group"
            data-ocid="category.link"
          >
            All Categories
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </motion.div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {categories.map((cat, i) => (
            <motion.div
              key={cat.label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.09 }}
            >
              <a
                href={cat.href}
                className="group block h-full"
                data-ocid={`category.item.${i + 1}`}
              >
                <div className="relative overflow-hidden bg-muted aspect-[3/4] rounded-xl">
                  <img
                    src={cat.image}
                    alt={cat.label}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-foreground/65 via-foreground/10 to-transparent rounded-xl" />
                  <div className="absolute bottom-0 left-0 right-0 p-4 md:p-5">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-primary-foreground/70 mb-1">
                      {cat.desc}
                    </p>
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-lg md:text-xl font-semibold text-primary-foreground">
                        {cat.label}
                      </h3>
                      <ArrowRight className="w-4 h-4 text-primary-foreground/60 group-hover:translate-x-1 transition-transform duration-300" />
                    </div>
                  </div>
                </div>
              </a>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section
        className="py-24"
        style={{ background: "oklch(0.945 0.012 82)" }}
      >
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-end justify-between mb-12"
          >
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-primary font-semibold mb-3">
                Curated Selection
              </p>
              <h2
                className="font-serif text-4xl md:text-5xl"
                style={{ fontWeight: 300 }}
              >
                Featured{" "}
                <em className="italic" style={{ fontWeight: 600 }}>
                  Pieces
                </em>
              </h2>
            </div>
            <Link
              to="/products"
              className="flex items-center gap-2 text-xs uppercase tracking-[0.15em] font-semibold text-muted-foreground hover:text-foreground transition-colors group"
              data-ocid="featured.link"
            >
              View All
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </motion.div>

          {isLoading ? (
            <div
              className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-9"
              data-ocid="featured.loading_state"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-[3/4] rounded-xl" />
                  <Skeleton className="h-3 w-14" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-16" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-9">
              {displayProducts.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section
        className="py-28 overflow-hidden"
        style={{ background: "oklch(0.960 0.018 82)" }}
      >
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="text-[11px] uppercase tracking-[0.28em] text-primary font-semibold mb-4">
              Happy Customers
            </p>
            <h2
              className="font-serif text-5xl md:text-6xl"
              style={{ fontWeight: 300, letterSpacing: "-0.02em" }}
            >
              Loved by{" "}
              <em className="italic" style={{ fontWeight: 600 }}>
                Many
              </em>
            </h2>
          </motion.div>
          <div
            className="grid md:grid-cols-3 gap-6 md:gap-8"
            data-ocid="testimonials.list"
          >
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.12 }}
                className="relative p-8 md:p-10 rounded-xl"
                style={{
                  background: "oklch(0.978 0.008 82)",
                  boxShadow:
                    "0 8px 40px oklch(0.22 0.04 55 / 0.07), 0 2px 8px oklch(0.22 0.04 55 / 0.05)",
                  borderBottom: "2px solid oklch(0.40 0.10 152 / 0.18)",
                }}
                data-ocid={`testimonials.item.${i + 1}`}
              >
                <span
                  className="absolute top-4 left-6 font-serif text-[80px] leading-none select-none pointer-events-none"
                  style={{
                    color: "oklch(0.40 0.10 152 / 0.12)",
                    fontWeight: 700,
                    lineHeight: 1,
                  }}
                >
                  &ldquo;
                </span>
                <div className="flex gap-0.5 mb-5 relative">
                  {Array.from({ length: t.rating }, (_, j) => (
                    <Star
                      key={`star-${t.name}-${j}`}
                      className="w-3.5 h-3.5 fill-accent text-accent"
                    />
                  ))}
                </div>
                <p
                  className="text-[15px] leading-[1.8] text-foreground/75 mb-8 relative font-serif italic"
                  style={{ fontWeight: 400 }}
                >
                  {t.text}
                </p>
                <div
                  className="flex items-center gap-3 pt-4"
                  style={{ borderTop: "1px solid oklch(0.88 0.020 78)" }}
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-[13px] font-bold text-primary-foreground flex-shrink-0"
                    style={{
                      background:
                        "linear-gradient(135deg, oklch(0.40 0.10 152), oklch(0.34 0.08 155))",
                    }}
                  >
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {t.name}
                    </p>
                    <p className="text-xs text-muted-foreground tracking-wide">
                      {t.location}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* BRAND STORY */}
      <section className="py-28">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-16 items-center max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            >
              <p className="text-[11px] uppercase tracking-[0.22em] text-primary font-semibold mb-5">
                Our Philosophy
              </p>
              <h2
                className="font-serif text-4xl md:text-5xl mb-7 leading-tight"
                style={{ fontWeight: 300 }}
              >
                Dressed by
                <br />
                <em className="italic" style={{ fontWeight: 600 }}>
                  the Garden
                </em>
              </h2>
              <p className="text-muted-foreground leading-[1.85] mb-8 text-[15px]">
                Vintage Garden is more than clothing — it&apos;s a philosophy.
                We curate pieces that honor the slow beauty of nature: linen
                that breathes like morning air, florals that bloom year-round,
                and textures as rich as garden soil.
              </p>
              <Link to="/products">
                <button
                  type="button"
                  className="inline-flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.15em] text-foreground group"
                  data-ocid="story.primary_button"
                >
                  <span>Explore the Collection</span>
                  <span className="w-10 h-px bg-foreground group-hover:w-16 transition-all duration-300" />
                </button>
              </Link>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.15 }}
            >
              <div className="bg-primary p-10 md:p-12 rounded-xl">
                <p
                  className="font-serif text-2xl md:text-3xl text-primary-foreground leading-relaxed italic mb-8"
                  style={{ fontWeight: 300 }}
                >
                  &ldquo;Clothing that tells the story of where it came from —
                  and where you&rsquo;re going.&rdquo;
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-6 h-px bg-primary-foreground/50" />
                  <span className="text-[11px] uppercase tracking-[0.2em] text-primary-foreground/70 font-medium">
                    Vintage Garden Atelier
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section
        className="py-20 px-6"
        style={{ background: "oklch(0.945 0.012 82)" }}
        data-ocid="newsletter.section"
      >
        <div className="container mx-auto max-w-2xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <p className="text-[11px] uppercase tracking-[0.22em] text-primary font-semibold mb-3">
              Stay Connected
            </p>
            <h2
              className="font-serif text-4xl mb-3"
              style={{ fontWeight: 300 }}
            >
              Join the{" "}
              <em className="italic" style={{ fontWeight: 600 }}>
                Garden
              </em>
            </h2>
            <p className="text-muted-foreground mb-8 text-sm">
              Be the first to discover new arrivals, exclusive sales, and
              styling inspiration.
            </p>
            <form
              onSubmit={handleNewsletter}
              className="flex gap-2 max-w-md mx-auto"
            >
              <Input
                type="email"
                placeholder="Enter your email address"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                className="rounded-full border-border/70 flex-1 h-12 px-5"
                data-ocid="newsletter.input"
              />
              <Button
                type="submit"
                className="rounded-full bg-primary text-primary-foreground h-12 px-8 text-sm tracking-wide"
                data-ocid="newsletter.submit_button"
              >
                Subscribe
              </Button>
            </form>
          </motion.div>
        </div>
      </section>

      {/* INSTAGRAM */}
      <section
        className="container mx-auto px-6 py-24"
        data-ocid="instagram.section"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <div className="flex items-center justify-center gap-2 mb-3">
            <Instagram className="w-5 h-5 text-primary" />
            <span className="text-sm font-semibold tracking-wide">
              @vintagegarden
            </span>
          </div>
          <h2 className="font-serif text-3xl mb-2" style={{ fontWeight: 300 }}>
            Follow our{" "}
            <em className="italic" style={{ fontWeight: 600 }}>
              Story
            </em>
          </h2>
          <p className="text-muted-foreground text-sm">
            Style inspiration from the garden to your wardrobe
          </p>
        </motion.div>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
          {instagramImages.map((img, i) => (
            <motion.a
              key={img.src}
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.07 }}
              className="group aspect-square overflow-hidden block relative rounded-xl"
              data-ocid={`instagram.item.${i + 1}`}
            >
              <img
                src={img.src}
                alt={img.alt}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/20 transition-colors duration-300" />
            </motion.a>
          ))}
        </div>
        <div className="text-center mt-8">
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-semibold text-muted-foreground hover:text-foreground transition-colors group"
            data-ocid="instagram.link"
          >
            Follow @vintagegarden
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </a>
        </div>
      </section>

      {/* RECENTLY VIEWED */}
      <RecentlyViewedSection />
    </div>
  );
}

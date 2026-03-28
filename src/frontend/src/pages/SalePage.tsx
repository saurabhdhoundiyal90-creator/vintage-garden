import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ShoppingBag, Tag, Timer } from "lucide-react";
import { Heart } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { sampleProducts } from "../data/sampleProducts";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useAddToCart } from "../hooks/useQueries";

// Sale ends 7 days from now (hardcoded offset from a fixed date)
const SALE_END = new Date("2026-03-23T23:59:59");

function useCountdown(end: Date) {
  const endMs = end.getTime();
  const tick = () => {
    const diff = endMs - Date.now();
    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    return {
      days: Math.floor(diff / 86400000),
      hours: Math.floor((diff % 86400000) / 3600000),
      minutes: Math.floor((diff % 3600000) / 60000),
      seconds: Math.floor((diff % 60000) / 1000),
    };
  };
  const [time, setTime] = useState(tick);
  useEffect(() => {
    const id = setInterval(() => {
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
    }, 1000);
    return () => clearInterval(id);
  }, [endMs]);
  return time;
}

type SaleProduct = {
  id: string;
  name: string;
  category: string;
  price: number;
  salePrice: number;
  discountPct: number;
  imageUrl: string;
  colors: string[];
  sizes: string[];
};

const allSaleProducts: SaleProduct[] = sampleProducts
  .filter((p) => p.salePrice !== undefined && p.salePrice < p.price)
  .map((p) => ({
    id: p.id,
    name: p.name,
    category: p.category,
    price: p.price,
    salePrice: p.salePrice as number,
    discountPct: Math.round((1 - (p.salePrice as number) / p.price) * 100),
    imageUrl: p.image,
    colors: p.colors,
    sizes: p.sizes,
  }));

function SaleProductCard({
  product,
  index,
}: { product: SaleProduct; index: number }) {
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
    await addToCartMutation.mutateAsync({
      productId: product.id,
      size: product.sizes[0] ?? "M",
      color: product.colors[0] ?? "",
      quantity: BigInt(1),
    });
    openCart();
    toast.success("Added to cart!");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.35, delay: index * 0.04 }}
      className="group relative"
      data-ocid={`sale.item.${index + 1}`}
    >
      <Link
        to="/products/$productId"
        params={{ productId: product.id }}
        className="block"
      >
        {/* Image */}
        <div
          className="relative aspect-[3/4] mb-3.5 overflow-hidden rounded-xl"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.88 0.04 152), oklch(0.82 0.05 85))",
          }}
        >
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/8 transition-colors duration-400 rounded-xl" />

          {/* SALE badge */}
          <div
            className="absolute top-3 left-3 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.14em] rounded-full z-10"
            style={{ background: "oklch(0.52 0.22 25)", color: "white" }}
          >
            SALE
          </div>

          {/* Discount chip */}
          <div
            className="absolute top-3 right-12 px-2 py-0.5 text-[10px] font-black rounded-full z-10"
            style={{
              background: "oklch(0.97 0.04 25)",
              color: "oklch(0.40 0.22 25)",
            }}
          >
            -{product.discountPct}%
          </div>

          {/* Quick add */}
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
              data-ocid={`sale.secondary_button.${index + 1}`}
            >
              <ShoppingBag className="w-3.5 h-3.5" /> Quick Add
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="space-y-1">
          <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground font-medium">
            {product.category}
          </p>
          <h3 className="font-serif text-[15px] leading-snug font-semibold group-hover:text-primary transition-colors line-clamp-1">
            {product.name}
          </h3>
          <div className="flex items-center gap-2 pt-0.5">
            <p
              className="text-sm font-bold"
              style={{ color: "oklch(0.52 0.22 25)" }}
            >
              ₹{product.salePrice.toLocaleString("en-IN")}
            </p>
            <p className="text-xs text-muted-foreground line-through">
              ₹{product.price.toLocaleString("en-IN")}
            </p>
            <p
              className="text-[10px] font-bold"
              style={{ color: "oklch(0.45 0.18 25)" }}
            >
              Save ₹
              {(product.price - product.salePrice).toLocaleString("en-IN")}
            </p>
          </div>
        </div>
      </Link>

      {/* Wishlist */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          toggleWishlist(product.id);
        }}
        className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full bg-background/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-background shadow-sm z-10"
        aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        data-ocid={`sale.toggle.${index + 1}`}
      >
        <Heart
          className={`w-4 h-4 ${
            wishlisted ? "fill-accent text-accent" : "text-foreground"
          }`}
        />
      </button>
    </motion.div>
  );
}

function CountdownBlock({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col items-center">
      <div
        className="w-16 h-16 md:w-20 md:h-20 flex items-center justify-center rounded-xl font-black text-2xl md:text-3xl tabular-nums"
        style={{ background: "oklch(0.18 0.05 25 / 0.9)", color: "white" }}
      >
        {String(value).padStart(2, "0")}
      </div>
      <p className="text-[10px] uppercase tracking-widest mt-1.5 font-semibold opacity-70">
        {label}
      </p>
    </div>
  );
}

const CATEGORY_TABS = [
  { value: "all", label: "All Deals" },
  { value: "womens", label: "Women" },
  { value: "mens", label: "Men" },
  { value: "kids", label: "Kids" },
  { value: "accessories", label: "Accessories" },
];

export default function SalePage() {
  const countdown = useCountdown(SALE_END);
  const [activeTab, setActiveTab] = useState("all");

  const filtered =
    activeTab === "all"
      ? allSaleProducts
      : allSaleProducts.filter((p) => p.category === activeTab);

  const maxDiscount = Math.max(...allSaleProducts.map((p) => p.discountPct));

  return (
    <div>
      {/* Hero Banner */}
      <section
        className="relative overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.22 0.10 25) 0%, oklch(0.32 0.14 30) 40%, oklch(0.28 0.12 20) 100%)",
          minHeight: 380,
        }}
        data-ocid="sale.section"
      >
        {/* Decorative circles */}
        <div
          className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full opacity-10"
          style={{
            background:
              "radial-gradient(circle, oklch(0.72 0.18 55), transparent)",
            transform: "translate(30%, -40%)",
          }}
        />
        <div
          className="absolute bottom-0 left-0 w-64 h-64 rounded-full opacity-10"
          style={{
            background:
              "radial-gradient(circle, oklch(0.65 0.20 25), transparent)",
            transform: "translate(-30%, 40%)",
          }}
        />

        <div className="relative container mx-auto px-6 py-16 md:py-20 flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-2 mb-5"
          >
            <Tag className="w-5 h-5" style={{ color: "oklch(0.85 0.12 55)" }} />
            <span
              className="text-[11px] uppercase tracking-[0.28em] font-bold"
              style={{ color: "oklch(0.85 0.12 55)" }}
            >
              Limited Time Offer
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-serif leading-tight mb-2"
            style={{
              fontSize: "clamp(2.8rem, 7vw, 5.5rem)",
              fontWeight: 300,
              color: "white",
              letterSpacing: "-0.02em",
            }}
          >
            Mega{" "}
            <em
              className="italic font-black"
              style={{ color: "oklch(0.85 0.15 45)" }}
            >
              Sale
            </em>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-xl md:text-2xl font-bold mb-3"
            style={{ color: "oklch(0.85 0.15 45)" }}
          >
            Up to {maxDiscount}% OFF
          </motion.p>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-sm mb-10 max-w-md"
            style={{ color: "oklch(0.85 0.04 25)" }}
          >
            {allSaleProducts.length} exclusive pieces across all categories —
            shop before the sale ends!
          </motion.p>

          {/* Countdown */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-col items-center gap-4"
          >
            <div className="flex items-center gap-2 mb-2">
              <Timer
                className="w-4 h-4"
                style={{ color: "oklch(0.80 0.10 25)" }}
              />
              <p
                className="text-xs uppercase tracking-[0.2em] font-semibold"
                style={{ color: "oklch(0.80 0.10 25)" }}
              >
                Sale Ends In
              </p>
            </div>
            <div className="flex items-end gap-3 md:gap-5">
              <CountdownBlock label="Days" value={countdown.days} />
              <span
                className="text-3xl font-black mb-4"
                style={{ color: "oklch(0.65 0.18 25)" }}
              >
                :
              </span>
              <CountdownBlock label="Hours" value={countdown.hours} />
              <span
                className="text-3xl font-black mb-4"
                style={{ color: "oklch(0.65 0.18 25)" }}
              >
                :
              </span>
              <CountdownBlock label="Minutes" value={countdown.minutes} />
              <span
                className="text-3xl font-black mb-4"
                style={{ color: "oklch(0.65 0.18 25)" }}
              >
                :
              </span>
              <CountdownBlock label="Seconds" value={countdown.seconds} />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Products section */}
      <section className="container mx-auto px-6 py-12">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList
            className="mb-8 flex flex-wrap gap-1 h-auto bg-transparent p-0 border-b border-border rounded-none"
            data-ocid="sale.tab"
          >
            {CATEGORY_TABS.map((tab) => {
              const count =
                tab.value === "all"
                  ? allSaleProducts.length
                  : allSaleProducts.filter((p) => p.category === tab.value)
                      .length;
              return (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-current data-[state=active]:bg-transparent px-4 py-2.5 text-sm font-semibold gap-2"
                  style={{
                    color:
                      activeTab === tab.value
                        ? "oklch(0.52 0.22 25)"
                        : undefined,
                    borderBottomColor:
                      activeTab === tab.value
                        ? "oklch(0.52 0.22 25)"
                        : "transparent",
                  }}
                  data-ocid="sale.tab"
                >
                  {tab.label}
                  {count > 0 && (
                    <Badge
                      className="text-[10px] h-5 px-1.5 rounded-full"
                      style={{
                        background:
                          activeTab === tab.value
                            ? "oklch(0.52 0.22 25)"
                            : "oklch(0.92 0.02 55)",
                        color:
                          activeTab === tab.value
                            ? "white"
                            : "oklch(0.40 0.04 55)",
                      }}
                    >
                      {count}
                    </Badge>
                  )}
                </TabsTrigger>
              );
            })}
          </TabsList>

          {CATEGORY_TABS.map((tab) => (
            <TabsContent key={tab.value} value={tab.value}>
              <AnimatePresence mode="wait">
                {filtered.length === 0 ? (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="py-20 text-center"
                    data-ocid="sale.empty_state"
                  >
                    <p className="text-muted-foreground">
                      No sale items in this category.
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key={tab.value}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                    className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-10"
                  >
                    {filtered.map((product, i) => (
                      <SaleProductCard
                        key={product.id}
                        product={product}
                        index={i}
                      />
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </TabsContent>
          ))}
        </Tabs>

        {/* Bottom CTA */}
        <div className="text-center mt-16 py-12 border-t border-border">
          <p className="text-muted-foreground text-sm mb-4">
            Looking for something else? Browse our full collection.
          </p>
          <Link to="/products">
            <Button
              size="lg"
              className="rounded-full gap-2.5 px-9 bg-primary text-primary-foreground"
              data-ocid="sale.primary_button"
            >
              Shop Full Collection <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}

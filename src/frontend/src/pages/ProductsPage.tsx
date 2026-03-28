import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { Link } from "@tanstack/react-router";
import { Heart, Search, ShoppingBag, SlidersHorizontal, X } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Product } from "../backend.d";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import type { SampleProduct } from "../data/sampleProducts";
import { sampleProducts } from "../data/sampleProducts";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  ProductCategory,
  useAddToCart,
  useFilterByCategory,
  useListProducts,
  useSearchProducts,
} from "../hooks/useQueries";

type NormalizedProduct = {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  salePrice?: number;
  imageUrl: string | null;
  colors: string[];
  sizes: string[];
  badge?: "New" | "Bestseller" | "Sale";
};

function normalizeBackend(p: Product): NormalizedProduct {
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    price: Number(p.price) / 100,
    imageUrl: p.image ? p.image.getDirectURL() : null,
    colors: p.colors,
    sizes: p.sizes,
  };
}

function normalizeSample(p: SampleProduct): NormalizedProduct {
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    price: p.price,
    originalPrice: p.originalPrice,
    salePrice: p.salePrice,
    imageUrl: p.image,
    colors: p.colors,
    sizes: p.sizes,
    badge: p.badge,
  };
}

const CATEGORY_OPTIONS = [
  { label: "Women", value: ProductCategory.womens },
  { label: "Men", value: ProductCategory.mens },
  { label: "Kids", value: ProductCategory.kids },
  { label: "Accessories", value: ProductCategory.accessories },
];

const SIZE_OPTIONS = ["XS", "S", "M", "L", "XL", "XXL"];

const SKELETON_KEYS = [
  "sk-1",
  "sk-2",
  "sk-3",
  "sk-4",
  "sk-5",
  "sk-6",
  "sk-7",
  "sk-8",
];

const BADGE_STYLES: Record<
  string,
  { bg: string; text: string; label: string }
> = {
  New: {
    bg: "oklch(0.48 0.14 152)",
    text: "oklch(0.98 0.01 152)",
    label: "New",
  },
  Bestseller: {
    bg: "oklch(0.70 0.16 78)",
    text: "oklch(0.22 0.04 55)",
    label: "Bestseller",
  },
  Sale: {
    bg: "oklch(0.52 0.20 25)",
    text: "oklch(0.98 0.01 25)",
    label: "Sale",
  },
};

function ProductCard({
  product,
  index,
}: { product: NormalizedProduct; index: number }) {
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

  const isOnSale = !!product.salePrice && product.salePrice < product.price;
  const displayPrice = isOnSale ? (product.salePrice as number) : product.price;
  const saleDiscount = isOnSale
    ? Math.round((1 - (product.salePrice as number) / product.price) * 100)
    : null;
  const saleBadgeStyle = isOnSale
    ? { bg: "oklch(0.52 0.22 25)", text: "white" }
    : null;
  const badgeStyle = isOnSale
    ? saleBadgeStyle
    : product.badge
      ? BADGE_STYLES[product.badge]
      : null;
  const discount = saleDiscount;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.04 }}
      className="group relative"
    >
      <Link
        to="/products/$productId"
        params={{ productId: product.id }}
        data-ocid={`products.item.${index + 1}`}
        className="block"
      >
        {/* Image container */}
        <div
          className="relative aspect-[3/4] mb-3.5 overflow-hidden rounded-xl"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.88 0.04 152), oklch(0.82 0.05 85))",
            boxShadow:
              "0 2px 12px oklch(0.22 0.04 55 / 0.07), 0 1px 4px oklch(0.22 0.04 55 / 0.05)",
            transition: "box-shadow 0.3s ease",
          }}
        >
          {product.imageUrl && (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
              loading="lazy"
            />
          )}

          {/* Hover overlay */}
          <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/10 transition-colors duration-400 rounded-xl" />

          {/* Badge */}
          {badgeStyle && (
            <div
              className="absolute top-3 left-3 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] rounded-full z-10"
              style={{ background: badgeStyle.bg, color: badgeStyle.text }}
            >
              {isOnSale ? "SALE" : (product.badge ?? "")}
              {discount && product.badge === "Sale" ? ` −${discount}%` : ""}
            </div>
          )}

          {/* Quick add strip */}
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
              data-ocid={`products.secondary_button.${index + 1}`}
            >
              <ShoppingBag className="w-3.5 h-3.5" /> Quick Add
            </button>
          </div>
        </div>

        {/* Product info */}
        <div className="space-y-1">
          <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground font-medium">
            {product.category}
          </p>
          <h3 className="font-serif text-[15px] leading-snug font-semibold group-hover:text-primary transition-colors duration-200 line-clamp-1">
            {product.name}
          </h3>
          <div className="flex items-center justify-between pt-0.5">
            <div className="flex items-center gap-2">
              <p
                className="text-sm font-bold"
                style={{ color: isOnSale ? "oklch(0.52 0.22 25)" : undefined }}
              >
                ₹{displayPrice.toLocaleString("en-IN")}
              </p>
              {isOnSale && (
                <p className="text-xs text-muted-foreground line-through">
                  ₹{product.price.toLocaleString("en-IN")}
                </p>
              )}
            </div>
            {product.colors.length > 0 && (
              <div className="flex gap-1.5">
                {product.colors.slice(0, 4).map((c) => (
                  <span
                    key={c}
                    className="inline-block w-3.5 h-3.5 rounded-full border border-border/60"
                    style={{ backgroundColor: c.toLowerCase() }}
                    title={c}
                  />
                ))}
              </div>
            )}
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
        className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full bg-background/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-background shadow-sm"
        aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        data-ocid={`products.toggle.${index + 1}`}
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

export default function ProductsPage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [priceMax, setPriceMax] = useState(25000);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const urlSearch =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("category")
      : null;

  useEffect(() => {
    if (urlSearch && CATEGORY_OPTIONS.some((c) => c.value === urlSearch)) {
      setSelectedCategories([urlSearch]);
    }
  }, [urlSearch]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  const singleCategory =
    selectedCategories.length === 1
      ? (selectedCategories[0] as ProductCategory)
      : null;

  const { data: allProducts, isLoading: allLoading } = useListProducts();
  const { data: categoryProducts, isLoading: catLoading } =
    useFilterByCategory(singleCategory);
  const { data: searchResults, isLoading: searchLoading } =
    useSearchProducts(debouncedSearch);

  let backendProducts: Product[] = [];
  let isLoading = false;

  if (debouncedSearch.trim()) {
    backendProducts = searchResults ?? [];
    isLoading = searchLoading;
  } else if (singleCategory) {
    backendProducts = categoryProducts ?? [];
    isLoading = catLoading;
  } else {
    backendProducts = allProducts ?? [];
    isLoading = allLoading;
  }

  let normalized: NormalizedProduct[];
  if (backendProducts.length > 0) {
    normalized = backendProducts.map(normalizeBackend);
  } else if (!isLoading) {
    let fallback = sampleProducts;
    if (selectedCategories.length > 0) {
      fallback = fallback.filter((p) =>
        selectedCategories.includes(p.category),
      );
    }
    if (debouncedSearch.trim()) {
      const q = debouncedSearch.toLowerCase();
      fallback = fallback.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q),
      );
    }
    normalized = fallback.map(normalizeSample);
  } else {
    normalized = [];
  }

  const filtered = normalized.filter((p) => {
    if (p.price > priceMax) return false;
    if (
      selectedSizes.length > 0 &&
      !selectedSizes.some((s) => p.sizes.includes(s))
    )
      return false;
    return true;
  });

  const toggleCategory = (val: string) =>
    setSelectedCategories((prev) =>
      prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val],
    );

  const toggleSize = (s: string) =>
    setSelectedSizes((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s],
    );

  type FilterChip = { label: string; remove: () => void };
  const activeFilters: FilterChip[] = [
    ...selectedCategories.map((c) => ({
      label: CATEGORY_OPTIONS.find((x) => x.value === c)?.label ?? c,
      remove: () => toggleCategory(c),
    })),
    ...selectedSizes.map((s) => ({ label: s, remove: () => toggleSize(s) })),
    ...(priceMax < 25000
      ? [{ label: `Under ₹${priceMax}`, remove: () => setPriceMax(25000) }]
      : []),
  ];

  return (
    <div>
      {/* Page header */}
      <div
        className="border-b border-border"
        style={{ background: "oklch(0.945 0.012 82)" }}
      >
        <div className="container mx-auto px-6 py-16 md:py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <p className="text-[11px] uppercase tracking-[0.22em] text-primary font-semibold mb-3">
              Vintage Garden
            </p>
            <h1
              className="font-serif text-5xl md:text-6xl"
              style={{ fontWeight: 300 }}
            >
              The{" "}
              <em className="italic" style={{ fontWeight: 600 }}>
                Collection
              </em>
            </h1>
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-10">
        {/* Search + mobile filter toggle */}
        <div className="flex gap-3 mb-6">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search pieces..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 rounded-lg border-border/80 bg-transparent focus:border-foreground transition-colors"
              data-ocid="products.search_input"
            />
          </div>
          <Button
            variant="outline"
            size="icon"
            className="md:hidden rounded-lg"
            onClick={() => setSidebarOpen((p) => !p)}
            data-ocid="products.toggle"
            aria-label="Toggle filters"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </Button>
        </div>

        {/* Category quick-tabs */}
        <div className="hidden md:flex gap-2 mb-7">
          <button
            type="button"
            onClick={() => setSelectedCategories([])}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-[0.12em] border transition-all duration-200 ${
              selectedCategories.length === 0
                ? "bg-foreground text-background border-foreground"
                : "border-border/70 text-muted-foreground hover:border-foreground hover:text-foreground"
            }`}
            data-ocid="products.tab"
          >
            All
          </button>
          {CATEGORY_OPTIONS.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => setSelectedCategories([cat.value])}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-[0.12em] border transition-all duration-200 ${
                selectedCategories.length === 1 &&
                selectedCategories[0] === cat.value
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border/70 text-muted-foreground hover:border-primary hover:text-primary"
              }`}
              data-ocid="products.tab"
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Active filter chips */}
        {activeFilters.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {activeFilters.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={chip.remove}
                className="flex items-center gap-1.5 h-7 px-3 bg-foreground text-background text-xs font-medium rounded-full hover:bg-foreground/80 transition-colors"
                data-ocid="products.button"
              >
                {chip.label} <X className="w-3 h-3" />
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setSelectedCategories([]);
                setSelectedSizes([]);
                setPriceMax(25000);
              }}
              className="flex items-center gap-1 h-7 px-3 border border-border rounded-full text-xs text-muted-foreground hover:text-foreground transition-colors"
              data-ocid="products.button"
            >
              Clear all
            </button>
          </div>
        )}

        <div className="flex gap-8">
          {/* Sidebar filters */}
          <aside
            className={`${
              sidebarOpen ? "block" : "hidden"
            } md:block w-56 flex-shrink-0 space-y-7`}
          >
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.15em] mb-4">
                Category
              </h3>
              <div className="space-y-3">
                {CATEGORY_OPTIONS.map((cat) => (
                  <div key={cat.value} className="flex items-center gap-2.5">
                    <Checkbox
                      id={`cat-${cat.value}`}
                      checked={selectedCategories.includes(cat.value)}
                      onCheckedChange={() => toggleCategory(cat.value)}
                      data-ocid="products.checkbox"
                    />
                    <Label
                      htmlFor={`cat-${cat.value}`}
                      className="text-sm cursor-pointer font-normal"
                    >
                      {cat.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.15em] mb-4">
                Price — up to ₹{priceMax}
              </h3>
              <Slider
                min={0}
                max={25000}
                step={500}
                value={[priceMax]}
                onValueChange={(vals) => setPriceMax(vals[0])}
                className="w-full"
                data-ocid="products.toggle"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-2">
                <span>₹0</span>
                <span>₹25,000+</span>
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.15em] mb-4">
                Size
              </h3>
              <div className="flex flex-wrap gap-2">
                {SIZE_OPTIONS.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => toggleSize(size)}
                    className={`w-10 h-10 text-xs font-medium border rounded-lg transition-all ${
                      selectedSizes.includes(size)
                        ? "bg-foreground text-background border-foreground"
                        : "border-border hover:border-foreground"
                    }`}
                    data-ocid="products.toggle"
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Product grid */}
          <div className="flex-1">
            {!isLoading && (
              <p className="text-xs text-muted-foreground mb-7 uppercase tracking-[0.1em]">
                {filtered.length} {filtered.length === 1 ? "piece" : "pieces"}
              </p>
            )}

            {isLoading ? (
              <div
                className="grid grid-cols-2 lg:grid-cols-3 gap-6"
                data-ocid="products.loading_state"
              >
                {SKELETON_KEYS.map((k) => (
                  <div key={k} className="space-y-3">
                    <Skeleton className="aspect-[3/4] rounded-xl" />
                    <Skeleton className="h-3 w-14" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-12" />
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div
                className="text-center py-28"
                data-ocid="products.empty_state"
              >
                <p className="font-serif text-3xl font-light mb-3">
                  No pieces found
                </p>
                <p className="text-muted-foreground text-sm">
                  Try adjusting your filters or search terms
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-9">
                {filtered.map((product, i) => (
                  <ProductCard key={product.id} product={product} index={i} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

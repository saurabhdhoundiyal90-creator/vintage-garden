import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Link, useParams } from "@tanstack/react-router";
import {
  ChevronLeft,
  Heart,
  Leaf,
  Maximize2,
  Ruler,
  ShoppingBag,
  Star,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Product } from "../backend.d";
import { useCart } from "../context/CartContext";
import { useRecentlyViewed } from "../context/RecentlyViewedContext";
import { useWishlist } from "../context/WishlistContext";
import type { SampleProduct } from "../data/sampleProducts";
import { sampleProducts } from "../data/sampleProducts";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAddReview,
  useAddToCart,
  useGetProduct,
  useGetReviews,
} from "../hooks/useQueries";

type DisplayProduct = {
  id: string;
  name: string;
  category: string;
  price: number;
  salePrice?: number;
  imageUrl: string | null;
  colors: string[];
  sizes: string[];
  description: string;
  stockQuantity: number;
};

function fromBackend(p: Product): DisplayProduct {
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    price: Number(p.price) / 100,
    imageUrl: p.image ? p.image.getDirectURL() : null,
    colors: p.colors,
    sizes: p.sizes,
    description: p.description,
    stockQuantity: Number(p.stockQuantity),
  };
}

function fromSample(p: SampleProduct): DisplayProduct {
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    price: p.price,
    salePrice: p.salePrice,
    imageUrl: p.image,
    colors: p.colors,
    sizes: p.sizes,
    description: p.description,
    stockQuantity: 10,
  };
}

function StarRating({
  rating,
  onChange,
}: { rating: number; onChange?: (r: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange?.(star)}
          className={`${
            onChange
              ? "cursor-pointer hover:scale-110 transition-transform"
              : "cursor-default"
          }`}
        >
          <Star
            className={`w-4 h-4 ${
              star <= rating
                ? "fill-accent text-accent"
                : "text-muted-foreground"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

const SAMPLE_REVIEWS = [
  {
    id: "sr1",
    name: "Priya S.",
    date: "March 2026",
    rating: 5,
    comment:
      "Absolutely beautiful piece! The fabric quality is outstanding and the fit is perfect. Will definitely be ordering more.",
  },
  {
    id: "sr2",
    name: "Ananya R.",
    date: "February 2026",
    rating: 4,
    comment:
      "Lovely vintage aesthetic, true to size. Shipped quickly and packaged beautifully. Perfect for special occasions.",
  },
  {
    id: "sr3",
    name: "Meera K.",
    date: "January 2026",
    rating: 5,
    comment:
      "This is my third purchase from Vintage Garden and they never disappoint. Timeless fashion with wonderful attention to detail.",
  },
];

const SIZE_GUIDE = [
  { size: "XS", chest: '32"', waist: '24"', hips: '34"' },
  { size: "S", chest: '34"', waist: '26"', hips: '36"' },
  { size: "M", chest: '36"', waist: '28"', hips: '38"' },
  { size: "L", chest: '38"', waist: '30"', hips: '40"' },
  { size: "XL", chest: '40"', waist: '32"', hips: '42"' },
  { size: "XXL", chest: '42"', waist: '34"', hips: '44"' },
];

export default function ProductDetailPage() {
  const { productId } = useParams({ from: "/products/$productId" });
  const { data: backendProduct, isLoading } = useGetProduct(productId);
  const { data: reviews } = useGetReviews(productId);
  const addToCartMutation = useAddToCart();
  const addReviewMutation = useAddReview();
  const { identity, login } = useInternetIdentity();
  const { openCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { addViewed } = useRecentlyViewed();

  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewName, setReviewName] = useState("");
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    addViewed(productId);
  }, [productId, addViewed]);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-10">
        <div className="grid md:grid-cols-2 gap-10">
          <Skeleton
            className="aspect-[3/4] rounded-xl"
            data-ocid="product.loading_state"
          />
          <div className="space-y-4">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-6 w-20" />
            <Skeleton className="h-20 w-full" />
          </div>
        </div>
      </div>
    );
  }

  const sampleFallback = sampleProducts.find((p) => p.id === productId);
  const product: DisplayProduct | null = backendProduct
    ? fromBackend(backendProduct)
    : sampleFallback
      ? fromSample(sampleFallback)
      : null;

  if (!product) {
    return (
      <div
        className="container mx-auto px-4 py-20 text-center"
        data-ocid="product.error_state"
      >
        <p className="font-serif text-2xl">Product not found</p>
        <Link to="/products">
          <Button className="mt-4">Back to Shop</Button>
        </Link>
      </div>
    );
  }

  const wishlisted = isWishlisted(product.id);

  const relatedProducts = sampleProducts
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const handleAddToCart = async () => {
    if (!identity) {
      toast.error("Please sign in to add items to cart");
      login();
      return;
    }
    if (!selectedSize || !selectedColor) {
      toast.error("Please select a size and color");
      return;
    }
    await addToCartMutation.mutateAsync({
      productId: product.id,
      size: selectedSize,
      color: selectedColor,
      quantity: BigInt(1),
    });
    openCart();
  };

  const handleSubmitReview = async () => {
    if (!identity) {
      toast.error("Please sign in to leave a review");
      return;
    }
    if (!reviewText.trim()) return;
    await addReviewMutation.mutateAsync({
      productId,
      review: {
        productId,
        comment: reviewText,
        rating: BigInt(reviewRating),
        user: identity.getPrincipal(),
      },
    });
    setReviewText("");
    setReviewRating(5);
    setReviewName("");
    toast.success("Review submitted! Thank you.");
  };

  const displayPrice = product.salePrice ?? product.price;
  const isOnSale = !!product.salePrice && product.salePrice < product.price;
  const savings = isOnSale ? product.price - (product.salePrice as number) : 0;
  const discountPct = isOnSale
    ? Math.round((savings / product.price) * 100)
    : 0;

  return (
    <div className="container mx-auto px-4 py-10">
      <Link
        to="/products"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors"
        data-ocid="product.link"
      >
        <ChevronLeft className="w-4 h-4" /> Back to Shop
      </Link>

      <div className="grid md:grid-cols-2 gap-10 lg:gap-16">
        {/* Image */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="relative group">
            {isOnSale && (
              <div
                className="absolute top-3 left-3 z-10 px-3 py-1.5 text-xs font-black uppercase tracking-widest rounded-full"
                style={{
                  background: "oklch(0.52 0.22 25)",
                  color: "white",
                }}
              >
                {discountPct}% OFF
              </div>
            )}
            <button
              type="button"
              className="aspect-[3/4] overflow-hidden bg-muted cursor-zoom-in w-full text-left"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.88 0.04 152), oklch(0.82 0.05 85))",
              }}
              onClick={() => setZoomOpen(true)}
              aria-label="View full image"
            >
              {product.imageUrl && (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              )}
              <div className="absolute bottom-4 right-4 w-9 h-9 bg-background/80 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Maximize2 className="w-4 h-4" />
              </div>
            </button>
          </div>
          {/* Zoom modal */}
          {zoomOpen && (
            <div
              className="fixed inset-0 z-[60] bg-foreground/80 flex items-center justify-center p-4"
              onClick={() => setZoomOpen(false)}
              onKeyDown={(e) => e.key === "Escape" && setZoomOpen(false)}
              aria-modal="true"
              data-ocid="product.modal"
            >
              <button
                type="button"
                className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center bg-background/90 hover:bg-background transition-colors"
                onClick={() => setZoomOpen(false)}
                data-ocid="product.close_button"
                aria-label="Close zoom"
              >
                <X className="w-5 h-5" />
              </button>
              {product.imageUrl && (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="max-w-full max-h-[90vh] object-contain"
                  onClick={(e: React.MouseEvent) => e.stopPropagation()}
                  onKeyDown={(e: React.KeyboardEvent) => e.stopPropagation()}
                  role="presentation"
                />
              )}
            </div>
          )}
        </motion.div>

        {/* Info */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-6"
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Badge
                  variant="outline"
                  className="text-xs uppercase tracking-widest"
                >
                  {product.category}
                </Badge>
                {isOnSale && (
                  <Badge
                    className="text-xs font-bold"
                    style={{
                      background: "oklch(0.52 0.22 25)",
                      color: "white",
                    }}
                  >
                    SALE
                  </Badge>
                )}
                {product.stockQuantity < 5 && product.stockQuantity > 0 && (
                  <Badge className="bg-accent text-accent-foreground text-xs">
                    Only {product.stockQuantity} left
                  </Badge>
                )}
              </div>
              {/* Wishlist toggle */}
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className="w-10 h-10 flex items-center justify-center border border-border hover:border-accent transition-colors"
                aria-label={
                  wishlisted ? "Remove from wishlist" : "Add to wishlist"
                }
                data-ocid="product.toggle"
              >
                <Heart
                  className={`w-5 h-5 transition-all ${
                    wishlisted ? "fill-accent text-accent" : "text-foreground"
                  }`}
                />
              </button>
            </div>
            <h1 className="font-serif text-3xl md:text-4xl font-bold leading-tight">
              {product.name}
            </h1>

            {/* Price block */}
            {isOnSale ? (
              <div className="mt-3 space-y-1">
                <div className="flex items-baseline gap-3">
                  <p
                    className="text-3xl font-bold"
                    style={{ color: "oklch(0.52 0.22 25)" }}
                  >
                    ₹{(product.salePrice as number).toLocaleString("en-IN")}
                  </p>
                  <p className="text-lg text-muted-foreground line-through">
                    ₹{product.price.toLocaleString("en-IN")}
                  </p>
                  <span
                    className="text-sm font-bold px-2 py-0.5 rounded-full"
                    style={{
                      background: "oklch(0.97 0.04 25)",
                      color: "oklch(0.45 0.22 25)",
                    }}
                  >
                    {discountPct}% OFF
                  </span>
                </div>
                <p
                  className="text-sm font-semibold"
                  style={{ color: "oklch(0.45 0.18 152)" }}
                >
                  You save ₹{savings.toLocaleString("en-IN")}!
                </p>
              </div>
            ) : (
              <p className="text-2xl font-semibold mt-3">
                ₹{displayPrice.toLocaleString("en-IN")}
              </p>
            )}
          </div>

          <p className="text-muted-foreground leading-relaxed">
            {product.description}
          </p>

          <Separator />

          {product.sizes.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <Label className="text-sm font-semibold">Size</Label>
                {/* Size Guide Dialog */}
                <Dialog>
                  <DialogTrigger asChild>
                    <button
                      type="button"
                      className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
                      data-ocid="product.open_modal_button"
                    >
                      <Ruler className="w-3.5 h-3.5" /> Size Guide
                    </button>
                  </DialogTrigger>
                  <DialogContent
                    className="max-w-md"
                    data-ocid="product.dialog"
                  >
                    <DialogHeader>
                      <DialogTitle className="font-serif">
                        Size Guide
                      </DialogTitle>
                    </DialogHeader>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Size</TableHead>
                          <TableHead>Chest</TableHead>
                          <TableHead>Waist</TableHead>
                          <TableHead>Hips</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {SIZE_GUIDE.map((row) => (
                          <TableRow key={row.size} data-ocid="product.row">
                            <TableCell className="font-semibold">
                              {row.size}
                            </TableCell>
                            <TableCell>{row.chest}</TableCell>
                            <TableCell>{row.waist}</TableCell>
                            <TableCell>{row.hips}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    <p className="text-xs text-muted-foreground mt-2">
                      All measurements are in inches. For the best fit, measure
                      your body and compare to the chart.
                    </p>
                  </DialogContent>
                </Dialog>
              </div>
              <div className="flex gap-2 flex-wrap">
                {product.sizes.map((size) => (
                  <Button
                    key={size}
                    variant={selectedSize === size ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedSize(size)}
                    className={`rounded-none ${
                      selectedSize === size
                        ? "bg-primary text-primary-foreground"
                        : ""
                    }`}
                    data-ocid="product.toggle"
                  >
                    {size}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {product.colors.length > 0 && (
            <div>
              <Label className="text-sm font-semibold mb-3 block">
                Color{selectedColor ? `: ${selectedColor}` : ""}
              </Label>
              <div className="flex gap-2 flex-wrap">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${
                      selectedColor === color
                        ? "border-foreground scale-110"
                        : "border-border"
                    }`}
                    style={{ backgroundColor: color.toLowerCase() }}
                    title={color}
                    data-ocid="product.toggle"
                  />
                ))}
              </div>
            </div>
          )}

          <Button
            size="lg"
            className="w-full bg-primary text-primary-foreground hover:opacity-90 gap-2 rounded-none"
            onClick={handleAddToCart}
            disabled={
              addToCartMutation.isPending || product.stockQuantity === 0
            }
            data-ocid="product.primary_button"
          >
            <ShoppingBag className="w-4 h-4" />
            {product.stockQuantity === 0
              ? "Out of Stock"
              : addToCartMutation.isPending
                ? "Adding..."
                : isOnSale
                  ? `Add to Cart — ₹${(product.salePrice as number).toLocaleString("en-IN")}`
                  : "Add to Cart"}
          </Button>

          <div className="bg-muted/50 p-4 flex items-start gap-3">
            <Leaf className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
            <p className="text-sm text-muted-foreground">
              Thoughtfully crafted from natural materials. Each piece is
              designed to wear beautifully and age gracefully.
            </p>
          </div>
        </motion.div>
      </div>
      <div className="mt-20 max-w-3xl">
        <h2 className="font-serif text-3xl mb-8" style={{ fontWeight: 300 }}>
          Customer{" "}
          <em className="italic" style={{ fontWeight: 600 }}>
            Reviews
          </em>
        </h2>

        <div className="space-y-5 mb-10" data-ocid="product.list">
          {SAMPLE_REVIEWS.map((review, i) => (
            <div
              key={review.id}
              className="border border-border p-5"
              data-ocid={`product.item.${i + 1}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-sm">{review.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {review.date}
                    </span>
                  </div>
                  <StarRating rating={review.rating} />
                </div>
              </div>
              <p className="text-sm leading-relaxed text-foreground/80">
                {review.comment}
              </p>
            </div>
          ))}
          {reviews &&
            reviews.length > 0 &&
            reviews.map((review, i) => (
              <div
                key={`${review.user.toString()}-${i}`}
                className="border border-border p-5"
                data-ocid={`product.item.${SAMPLE_REVIEWS.length + i + 1}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <StarRating rating={Number(review.rating)} />
                  <span className="text-xs text-muted-foreground">
                    {review.user.toString().slice(0, 10)}...
                  </span>
                </div>
                <p className="text-sm leading-relaxed">{review.comment}</p>
              </div>
            ))}
        </div>

        <div className="border border-border p-6 space-y-4">
          <h3 className="font-serif text-xl font-semibold">Leave a Review</h3>
          <div>
            <Label className="text-sm mb-2 block">Your Name</Label>
            <Input
              placeholder="Your name"
              value={reviewName}
              onChange={(e) => setReviewName(e.target.value)}
              className="rounded-none max-w-xs"
              data-ocid="product.input"
            />
          </div>
          <div>
            <Label className="text-sm mb-2 block">Rating</Label>
            <StarRating rating={reviewRating} onChange={setReviewRating} />
          </div>
          <div>
            <Label className="text-sm mb-2 block">Comment</Label>
            <Textarea
              placeholder="Share your experience with this piece..."
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              className="resize-none rounded-none"
              rows={3}
              data-ocid="product.textarea"
            />
          </div>
          <Button
            onClick={handleSubmitReview}
            disabled={addReviewMutation.isPending || !reviewText.trim()}
            className="bg-primary text-primary-foreground hover:opacity-90 rounded-none"
            data-ocid="product.submit_button"
          >
            {addReviewMutation.isPending ? "Submitting..." : "Submit Review"}
          </Button>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <div className="mt-20">
          <h2 className="font-serif text-3xl mb-8" style={{ fontWeight: 300 }}>
            You May Also{" "}
            <em className="italic" style={{ fontWeight: 600 }}>
              Like
            </em>
          </h2>
          <div
            className="grid grid-cols-2 md:grid-cols-4 gap-6"
            data-ocid="related.list"
          >
            {relatedProducts.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.07 }}
                className="group"
                data-ocid={`related.item.${i + 1}`}
              >
                <Link
                  to="/products/$productId"
                  params={{ productId: p.id }}
                  className="block"
                >
                  <div
                    className="aspect-[3/4] mb-3 overflow-hidden relative"
                    style={{
                      background:
                        "linear-gradient(135deg, oklch(0.88 0.04 152), oklch(0.82 0.05 85))",
                    }}
                  >
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      loading="lazy"
                    />
                    {p.salePrice && (
                      <div
                        className="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider rounded-full"
                        style={{
                          background: "oklch(0.52 0.22 25)",
                          color: "white",
                        }}
                      >
                        SALE
                      </div>
                    )}
                  </div>
                  <h3 className="font-serif text-sm leading-snug group-hover:text-primary transition-colors line-clamp-1">
                    {p.name}
                  </h3>
                  {p.salePrice ? (
                    <div className="flex items-baseline gap-2 mt-1">
                      <p
                        className="text-sm font-bold"
                        style={{ color: "oklch(0.52 0.22 25)" }}
                      >
                        ₹{p.salePrice.toLocaleString("en-IN")}
                      </p>
                      <p className="text-xs text-muted-foreground line-through">
                        ₹{p.price.toLocaleString("en-IN")}
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm font-semibold mt-1">
                      ₹{p.price.toLocaleString("en-IN")}
                    </p>
                  )}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

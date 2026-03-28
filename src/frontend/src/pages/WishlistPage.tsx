import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { Heart, ShoppingBag, X } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { sampleProducts } from "../data/sampleProducts";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useAddToCart } from "../hooks/useQueries";

export default function WishlistPage() {
  const { wishlist, removeFromWishlist } = useWishlist();
  const { openCart } = useCart();
  const { identity, login } = useInternetIdentity();
  const addToCartMutation = useAddToCart();

  const products = sampleProducts.filter((p) => wishlist.includes(p.id));

  const handleAddToCart = async (productId: string) => {
    if (!identity) {
      toast.error("Please sign in to add items to cart");
      login();
      return;
    }
    const product = sampleProducts.find((p) => p.id === productId);
    if (!product) return;
    await addToCartMutation.mutateAsync({
      productId,
      size: product.sizes[0] ?? "M",
      color: product.colors[0] ?? "",
      quantity: BigInt(1),
    });
    openCart();
    toast.success("Added to cart!");
  };

  return (
    <div className="container mx-auto px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-3 mb-2">
          <Heart className="w-5 h-5 text-primary" />
          <h1 className="font-serif text-4xl" style={{ fontWeight: 300 }}>
            My{" "}
            <em className="italic" style={{ fontWeight: 600 }}>
              Wishlist
            </em>
          </h1>
        </div>
        <p className="text-muted-foreground mb-10 text-sm">
          {products.length} {products.length === 1 ? "piece" : "pieces"} saved
        </p>

        {products.length === 0 ? (
          <div
            className="text-center py-32 flex flex-col items-center gap-5"
            data-ocid="wishlist.empty_state"
          >
            <Heart className="w-12 h-12 text-border" />
            <p className="font-serif text-2xl font-light">
              Your wishlist is empty
            </p>
            <p className="text-muted-foreground text-sm">
              Save pieces you love and find them here
            </p>
            <Link to="/products">
              <Button
                className="rounded-none bg-primary text-primary-foreground mt-2"
                data-ocid="wishlist.primary_button"
              >
                Browse Collection
              </Button>
            </Link>
          </div>
        ) : (
          <div
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
            data-ocid="wishlist.list"
          >
            {products.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.06 }}
                className="group"
                data-ocid={`wishlist.item.${i + 1}`}
              >
                <div className="relative mb-3">
                  <Link
                    to="/products/$productId"
                    params={{ productId: product.id }}
                    className="block"
                    data-ocid={`wishlist.item.${i + 1}`}
                  >
                    <div
                      className="aspect-[3/4] overflow-hidden"
                      style={{
                        background:
                          "linear-gradient(135deg, oklch(0.88 0.04 152), oklch(0.82 0.05 85))",
                      }}
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                        loading="lazy"
                      />
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeFromWishlist(product.id)}
                    className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center bg-background/90 backdrop-blur-sm hover:bg-background transition-colors"
                    aria-label="Remove from wishlist"
                    data-ocid={`wishlist.delete_button.${i + 1}`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground font-medium">
                    {product.category}
                  </p>
                  <h3 className="font-serif text-[15px] leading-snug font-normal line-clamp-1">
                    {product.name}
                  </h3>
                  <p className="text-sm font-semibold">
                    ₹{product.price.toFixed(2)}
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full rounded-none mt-2 gap-1.5 text-xs tracking-wide"
                    onClick={() => handleAddToCart(product.id)}
                    disabled={addToCartMutation.isPending}
                    data-ocid={`wishlist.secondary_button.${i + 1}`}
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Add to Cart
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useClearCart,
  useCreateCheckoutSession,
  useGetCart,
  useGetProduct,
  useRemoveFromCart,
} from "../hooks/useQueries";

function CartItemRow({
  productId,
  quantity,
  size,
  color,
  index,
}: {
  productId: string;
  quantity: bigint;
  size: string;
  color: string;
  index: number;
}) {
  const { data: product } = useGetProduct(productId);
  const removeMutation = useRemoveFromCart();

  if (!product) return <Skeleton className="h-20 w-full" />;

  const price = Number(product.price) / 100;

  return (
    <div className="flex gap-3 py-3" data-ocid={`cart.item.${index}`}>
      <div
        className="w-16 h-20 rounded bg-muted flex-shrink-0 overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.88 0.04 152), oklch(0.78 0.05 85))",
        }}
      >
        {product.image && (
          <img
            src={product.image.getDirectURL()}
            alt={product.name}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm truncate">{product.name}</p>
        <p className="text-xs text-muted-foreground mt-0.5">
          {size} · {color}
        </p>
        <p className="text-sm font-semibold mt-1">
          ₹{(price * Number(quantity)).toFixed(2)}
        </p>
        <div className="flex items-center gap-2 mt-2">
          <span className="text-xs text-muted-foreground">
            Qty: {Number(quantity)}
          </span>
        </div>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 text-muted-foreground hover:text-destructive flex-shrink-0"
        onClick={() => removeMutation.mutate(productId)}
        data-ocid={`cart.delete_button.${index}`}
      >
        <Trash2 className="w-4 h-4" />
      </Button>
    </div>
  );
}

export default function CartDrawer() {
  const { isCartOpen, closeCart } = useCart();
  const { data: cartItems, isLoading } = useGetCart();
  const { identity, login } = useInternetIdentity();
  const checkoutMutation = useCreateCheckoutSession();
  const clearMutation = useClearCart();

  const handleCheckout = async () => {
    if (!cartItems?.length) return;
    const origin = window.location.origin;
    const items = cartItems.map((item) => ({
      productName: item.productId,
      currency: "usd",
      quantity: item.quantity,
      priceInCents: BigInt(1000),
      productDescription: `Size: ${item.size}, Color: ${item.color}`,
    }));
    const url = await checkoutMutation.mutateAsync({
      items,
      successUrl: `${origin}/checkout/success`,
      cancelUrl: `${origin}/products`,
    });
    if (url) window.location.href = url;
  };

  return (
    <Sheet open={isCartOpen} onOpenChange={(open) => !open && closeCart()}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md flex flex-col"
        data-ocid="cart.sheet"
      >
        <SheetHeader className="pb-4">
          <SheetTitle className="font-serif text-xl flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" />
            Your Cart
          </SheetTitle>
        </SheetHeader>

        {!identity ? (
          <div
            className="flex-1 flex flex-col items-center justify-center gap-4 text-center"
            data-ocid="cart.empty_state"
          >
            <ShoppingBag className="w-12 h-12 text-muted-foreground" />
            <p className="text-muted-foreground">Sign in to view your cart</p>
            <Button onClick={() => login()} data-ocid="cart.primary_button">
              Sign In
            </Button>
          </div>
        ) : isLoading ? (
          <div className="flex-1 space-y-3 py-4" data-ocid="cart.loading_state">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        ) : !cartItems?.length ? (
          <div
            className="flex-1 flex flex-col items-center justify-center gap-3 text-center"
            data-ocid="cart.empty_state"
          >
            <ShoppingBag className="w-12 h-12 text-muted-foreground" />
            <p className="font-serif text-lg">Your cart is empty</p>
            <p className="text-sm text-muted-foreground">
              Add some beautiful pieces to begin
            </p>
            <Button
              variant="outline"
              onClick={closeCart}
              data-ocid="cart.secondary_button"
            >
              Continue Shopping
            </Button>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 -mx-6 px-6">
              <div className="divide-y divide-border">
                {cartItems.map((item, i) => (
                  <CartItemRow
                    key={`${item.productId}-${item.size}-${item.color}`}
                    productId={item.productId}
                    quantity={item.quantity}
                    size={item.size}
                    color={item.color}
                    index={i + 1}
                  />
                ))}
              </div>
            </ScrollArea>

            <div className="pt-4 space-y-4">
              <Separator />
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Items</span>
                <span>{cartItems.length}</span>
              </div>
              <Button
                className="w-full bg-primary text-primary-foreground hover:opacity-90"
                onClick={handleCheckout}
                disabled={checkoutMutation.isPending}
                data-ocid="cart.primary_button"
              >
                {checkoutMutation.isPending
                  ? "Processing..."
                  : "Checkout with Stripe"}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="w-full text-muted-foreground"
                onClick={() => clearMutation.mutate()}
                data-ocid="cart.delete_button"
              >
                Clear Cart
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

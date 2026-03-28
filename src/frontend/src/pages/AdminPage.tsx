import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQueryClient } from "@tanstack/react-query";
import {
  Package,
  Pencil,
  Plus,
  ShieldAlert,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Product } from "../backend.d";
import { ExternalBlob } from "../backend.d";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  OrderStatus,
  ProductCategory,
  useAdminListProducts,
  useDeleteProduct,
  useGetOrders,
  useIsAdmin,
  useUpdateOrderStatus,
} from "../hooks/useQueries";

const EMPTY_PRODUCT: Partial<Product> = {
  name: "",
  description: "",
  price: BigInt(0),
  stockQuantity: BigInt(0),
  category: ProductCategory.womens,
  sizes: [],
  colors: [],
};

function ProductDialog({
  open,
  onOpenChange,
  product,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  product: Partial<Product> | null;
}) {
  const { actor } = useActor();
  const qc = useQueryClient();
  const [form, setForm] = useState<Partial<Product>>(product ?? EMPTY_PRODUCT);
  const [sizesText, setSizesText] = useState(product?.sizes?.join(", ") ?? "");
  const [colorsText, setColorsText] = useState(
    product?.colors?.join(", ") ?? "",
  );
  const [imageUrl, setImageUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const isEdit = !!product?.id;

  const handleSave = async () => {
    if (!actor) return;
    setSaving(true);
    try {
      const sizes = sizesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const colors = colorsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const image = imageUrl
        ? ExternalBlob.fromURL(imageUrl)
        : (form.image ?? ExternalBlob.fromURL(""));
      const p: Product = {
        id: form.id ?? crypto.randomUUID(),
        name: form.name ?? "",
        description: form.description ?? "",
        price: form.price ?? BigInt(0),
        stockQuantity: form.stockQuantity ?? BigInt(0),
        category: form.category ?? ProductCategory.womens,
        sizes,
        colors,
        image,
      };
      if (isEdit) {
        await actor.updateProduct(p as any);
        toast.success("Product updated");
      } else {
        await actor.addProduct(p as any);
        toast.success("Product added");
      }
      qc.invalidateQueries({ queryKey: ["products"] });
      onOpenChange(false);
    } catch {
      toast.error("Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg" data-ocid="admin.dialog">
        <DialogHeader>
          <DialogTitle className="font-serif">
            {isEdit ? "Edit Product" : "Add Product"}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <div>
            <Label className="text-xs">Name</Label>
            <Input
              value={form.name ?? ""}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              data-ocid="admin.input"
            />
          </div>
          <div>
            <Label className="text-xs">Description</Label>
            <Input
              value={form.description ?? ""}
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
              data-ocid="admin.input"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Price (cents)</Label>
              <Input
                type="number"
                value={Number(form.price ?? 0)}
                onChange={(e) =>
                  setForm((p) => ({ ...p, price: BigInt(e.target.value) }))
                }
                data-ocid="admin.input"
              />
            </div>
            <div>
              <Label className="text-xs">Stock</Label>
              <Input
                type="number"
                value={Number(form.stockQuantity ?? 0)}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    stockQuantity: BigInt(e.target.value),
                  }))
                }
                data-ocid="admin.input"
              />
            </div>
          </div>
          <div>
            <Label className="text-xs">Category</Label>
            <Select
              value={form.category}
              onValueChange={(v) =>
                setForm((p) => ({ ...p, category: v as ProductCategory }))
              }
            >
              <SelectTrigger data-ocid="admin.select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.values(ProductCategory).map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs">Sizes (comma-separated)</Label>
            <Input
              value={sizesText}
              onChange={(e) => setSizesText(e.target.value)}
              placeholder="XS, S, M, L, XL"
              data-ocid="admin.input"
            />
          </div>
          <div>
            <Label className="text-xs">Colors (comma-separated)</Label>
            <Input
              value={colorsText}
              onChange={(e) => setColorsText(e.target.value)}
              placeholder="ivory, sage, rose"
              data-ocid="admin.input"
            />
          </div>
          <div>
            <Label className="text-xs">Image URL (optional)</Label>
            <Input
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
              data-ocid="admin.input"
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-ocid="admin.cancel_button"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={saving}
            className="bg-primary text-primary-foreground"
            data-ocid="admin.save_button"
          >
            {saving ? "Saving..." : isEdit ? "Update" : "Add Product"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminPage() {
  const { identity, login } = useInternetIdentity();
  const { data: isAdmin, isLoading: adminLoading } = useIsAdmin();
  const { data: products, isLoading: productsLoading } = useAdminListProducts();
  const { data: orders, isLoading: ordersLoading } = useGetOrders();
  const deleteProductMutation = useDeleteProduct();
  const updateStatusMutation = useUpdateOrderStatus();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<Partial<Product> | null>(null);

  if (!identity) {
    return (
      <div className="container mx-auto px-4 py-20 max-w-md text-center">
        <ShieldAlert className="w-12 h-12 text-muted-foreground mx-auto mb-6" />
        <h1 className="font-serif text-3xl font-bold mb-3">Admin Access</h1>
        <p className="text-muted-foreground mb-8">
          Please sign in to access the admin panel.
        </p>
        <Button
          className="w-full bg-primary text-primary-foreground"
          onClick={() => login()}
          data-ocid="admin.primary_button"
        >
          Sign In
        </Button>
      </div>
    );
  }

  if (adminLoading) {
    return (
      <div
        className="container mx-auto px-4 py-20 text-center"
        data-ocid="admin.loading_state"
      >
        <Skeleton className="h-8 w-48 mx-auto mb-3" />
        <Skeleton className="h-4 w-64 mx-auto" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div
        className="container mx-auto px-4 py-20 max-w-md text-center"
        data-ocid="admin.error_state"
      >
        <ShieldAlert className="w-12 h-12 text-destructive mx-auto mb-6" />
        <h1 className="font-serif text-3xl font-bold mb-3">Access Denied</h1>
        <p className="text-muted-foreground">
          You do not have admin privileges.
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold">Admin Panel</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage products and orders
        </p>
      </div>

      <Tabs defaultValue="products">
        <TabsList className="mb-6">
          <TabsTrigger value="products" className="gap-2" data-ocid="admin.tab">
            <ShoppingBag className="w-4 h-4" /> Products
          </TabsTrigger>
          <TabsTrigger value="orders" className="gap-2" data-ocid="admin.tab">
            <Package className="w-4 h-4" /> Orders
          </TabsTrigger>
        </TabsList>

        {/* Products */}
        <TabsContent value="products">
          <div className="flex justify-between items-center mb-4">
            <p className="text-sm text-muted-foreground">
              {products?.length ?? 0} products
            </p>
            <Button
              size="sm"
              className="gap-2 bg-primary text-primary-foreground"
              onClick={() => {
                setEditProduct(null);
                setDialogOpen(true);
              }}
              data-ocid="admin.open_modal_button"
            >
              <Plus className="w-4 h-4" /> Add Product
            </Button>
          </div>

          {productsLoading ? (
            <div className="space-y-2" data-ocid="admin.loading_state">
              {["p1", "p2", "p3"].map((k) => (
                <Skeleton key={k} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-border overflow-hidden">
              <Table data-ocid="admin.table">
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products?.map((product, i) => (
                    <TableRow key={product.id} data-ocid={`admin.row.${i + 1}`}>
                      <TableCell className="font-medium">
                        {product.name}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs capitalize">
                          {product.category}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        ₹{(Number(product.price) / 100).toFixed(2)}
                      </TableCell>
                      <TableCell>{Number(product.stockQuantity)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => {
                              setEditProduct(product);
                              setDialogOpen(true);
                            }}
                            data-ocid={`admin.edit_button.${i + 1}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive"
                            onClick={() =>
                              deleteProductMutation.mutate(product.id)
                            }
                            data-ocid={`admin.delete_button.${i + 1}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>

        {/* Orders */}
        <TabsContent value="orders">
          {ordersLoading ? (
            <div className="space-y-2" data-ocid="admin.loading_state">
              {["o1", "o2", "o3"].map((k) => (
                <Skeleton key={k} className="h-12 w-full" />
              ))}
            </div>
          ) : !orders?.length ? (
            <div className="text-center py-16" data-ocid="admin.empty_state">
              <Package className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="font-serif text-xl">No orders yet</p>
            </div>
          ) : (
            <div className="rounded-lg border border-border overflow-hidden">
              <Table data-ocid="admin.table">
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order, i) => (
                    <TableRow key={order.id} data-ocid={`admin.row.${i + 1}`}>
                      <TableCell className="font-mono text-xs">
                        {order.id.slice(0, 8)}...
                      </TableCell>
                      <TableCell>{order.items.length}</TableCell>
                      <TableCell>
                        ₹{(Number(order.total) / 100).toFixed(2)}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {new Date(
                          Number(order.timestamp) / 1_000_000,
                        ).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Select
                          value={order.status}
                          onValueChange={(v) =>
                            updateStatusMutation.mutate({
                              orderId: order.id,
                              status: v as OrderStatus,
                            })
                          }
                        >
                          <SelectTrigger
                            className="h-7 text-xs w-32"
                            data-ocid="admin.select"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.values(OrderStatus).map((s) => (
                              <SelectItem
                                key={s}
                                value={s}
                                className="text-xs capitalize"
                              >
                                {s}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>
      </Tabs>

      <ProductDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        product={editProduct}
      />
    </div>
  );
}

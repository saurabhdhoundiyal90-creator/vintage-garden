import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LogOut, MapPin, Package, User } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useGetOrders,
  useGetUserProfile,
  useSaveUserProfile,
} from "../hooks/useQueries";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  processing: "bg-blue-100 text-blue-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

export default function AccountPage() {
  const { identity, login, clear } = useInternetIdentity();
  const { data: profile, isLoading: profileLoading } = useGetUserProfile();
  const { data: orders, isLoading: ordersLoading } = useGetOrders();
  const saveProfileMutation = useSaveUserProfile();

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");

  useEffect(() => {
    if (profile) {
      setName(profile.name);
      setAddress(profile.shippingAddress);
    }
  }, [profile]);

  if (!identity) {
    return (
      <div className="container mx-auto px-4 py-20 max-w-md text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <User className="w-12 h-12 text-muted-foreground mx-auto mb-6" />
          <h1 className="font-serif text-3xl font-bold mb-3">Your Account</h1>
          <p className="text-muted-foreground mb-8">
            Sign in to manage your profile, track orders, and more.
          </p>
          <Button
            size="lg"
            className="bg-primary text-primary-foreground w-full"
            onClick={() => login()}
            data-ocid="account.primary_button"
          >
            Sign In
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10 max-w-3xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl font-bold">My Account</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {identity.getPrincipal().toString().slice(0, 20)}...
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => clear()}
          className="gap-2"
          data-ocid="account.button"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </Button>
      </div>

      <Tabs defaultValue="profile">
        <TabsList className="mb-6">
          <TabsTrigger
            value="profile"
            className="gap-2"
            data-ocid="account.tab"
          >
            <User className="w-4 h-4" /> Profile
          </TabsTrigger>
          <TabsTrigger value="orders" className="gap-2" data-ocid="account.tab">
            <Package className="w-4 h-4" /> Orders
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle className="font-serif text-xl flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" /> Shipping Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {profileLoading ? (
                <div className="space-y-3" data-ocid="account.loading_state">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ) : (
                <>
                  <div>
                    <Label htmlFor="name" className="text-sm">
                      Full Name
                    </Label>
                    <Input
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="mt-1"
                      data-ocid="account.input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="address" className="text-sm">
                      Shipping Address
                    </Label>
                    <Input
                      id="address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Street, City, State, ZIP"
                      className="mt-1"
                      data-ocid="account.input"
                    />
                  </div>
                  <Button
                    className="bg-primary text-primary-foreground hover:opacity-90"
                    onClick={() =>
                      saveProfileMutation.mutate({
                        name,
                        shippingAddress: address,
                      })
                    }
                    disabled={saveProfileMutation.isPending}
                    data-ocid="account.save_button"
                  >
                    {saveProfileMutation.isPending
                      ? "Saving..."
                      : "Save Profile"}
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Orders Tab */}
        <TabsContent value="orders">
          {ordersLoading ? (
            <div className="space-y-3" data-ocid="account.loading_state">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-20 w-full rounded-lg" />
              ))}
            </div>
          ) : !orders?.length ? (
            <div className="text-center py-16" data-ocid="account.empty_state">
              <Package className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="font-serif text-xl">No orders yet</p>
              <p className="text-muted-foreground text-sm mt-1">
                Start shopping to see your orders here
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order, i) => (
                <Card key={order.id} data-ocid={`account.item.${i + 1}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">
                          Order #{order.id.slice(0, 8)}
                        </p>
                        <p className="font-semibold">
                          ₹{(Number(order.total) / 100).toFixed(2)}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {order.items.length} item
                          {order.items.length !== 1 ? "s" : ""} ·{" "}
                          {new Date(
                            Number(order.timestamp) / 1_000_000,
                          ).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge
                        className={`${STATUS_COLORS[order.status] ?? ""} text-xs capitalize`}
                      >
                        {order.status}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

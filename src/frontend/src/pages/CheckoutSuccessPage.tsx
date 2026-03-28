import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, Leaf } from "lucide-react";
import { motion } from "motion/react";

export default function CheckoutSuccessPage() {
  return (
    <div className="container mx-auto px-4 py-24 max-w-md text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="space-y-6"
      >
        <div className="relative inline-flex">
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-primary" />
          </div>
          <Leaf className="absolute -top-1 -right-1 w-5 h-5 text-accent" />
        </div>

        <div>
          <h1 className="font-serif text-3xl font-bold mb-3">
            Order Confirmed!
          </h1>
          <p className="text-muted-foreground leading-relaxed">
            Thank you for your purchase. Your beautiful pieces from Vintage
            Garden are on their way. You'll receive a confirmation email
            shortly.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/account">
            <Button
              variant="outline"
              className="w-full sm:w-auto"
              data-ocid="success.secondary_button"
            >
              View Orders
            </Button>
          </Link>
          <Link to="/products">
            <Button
              className="w-full sm:w-auto bg-primary text-primary-foreground hover:opacity-90"
              data-ocid="success.primary_button"
            >
              Continue Shopping
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

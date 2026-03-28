import { Input } from "@/components/ui/input";
import { Link } from "@tanstack/react-router";
import { Instagram, Leaf } from "lucide-react";
import { useState } from "react";
import { SiFacebook } from "react-icons/si";
import { toast } from "sonner";

export default function Footer() {
  const year = new Date().getFullYear();
  const hostname =
    typeof window !== "undefined" ? window.location.hostname : "";
  const caffeineUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(hostname)}`;
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success("You're subscribed! Welcome to the garden. 🌸");
    setEmail("");
  };

  return (
    <footer className="border-t border-border bg-muted/30 mt-16">
      <div className="container mx-auto px-4 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <Leaf className="w-4 h-4 text-primary" />
              <span className="font-serif text-lg font-semibold">
                Vintage Garden
              </span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed mb-5">
              Timeless fashion rooted in botanical beauty. Curated pieces for
              the modern romantic.
            </p>
            <p className="text-xs text-muted-foreground italic">
              🌿 Subscribe to our newsletter for early access to new arrivals.
            </p>
          </div>

          {/* Shop */}
          <div>
            <h4 className="font-semibold text-sm tracking-wide mb-4 uppercase">
              Shop
            </h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>
                <a
                  href="/products?category=womens"
                  className="hover:text-foreground transition-colors"
                  data-ocid="footer.link"
                >
                  Women
                </a>
              </li>
              <li>
                <a
                  href="/products?category=mens"
                  className="hover:text-foreground transition-colors"
                  data-ocid="footer.link"
                >
                  Men
                </a>
              </li>
              <li>
                <a
                  href="/products?category=kids"
                  className="hover:text-foreground transition-colors"
                  data-ocid="footer.link"
                >
                  Kids
                </a>
              </li>
              <li>
                <a
                  href="/products?category=accessories"
                  className="hover:text-foreground transition-colors"
                  data-ocid="footer.link"
                >
                  Accessories
                </a>
              </li>
              <li>
                <a
                  href="/products"
                  className="hover:text-foreground transition-colors"
                  data-ocid="footer.link"
                >
                  New Arrivals
                </a>
              </li>
            </ul>
          </div>

          {/* Help */}
          <div>
            <h4 className="font-semibold text-sm tracking-wide mb-4 uppercase">
              Help
            </h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>
                <Link
                  to="/account"
                  className="hover:text-foreground transition-colors"
                  data-ocid="footer.link"
                >
                  My Account
                </Link>
              </li>
              <li>
                <Link
                  to="/account"
                  className="hover:text-foreground transition-colors"
                  data-ocid="footer.link"
                >
                  Order History
                </Link>
              </li>
              <li>
                <span className="cursor-default">Shipping Policy</span>
              </li>
              <li>
                <span className="cursor-default">Returns &amp; Exchanges</span>
              </li>
              <li>
                <span className="cursor-default">Privacy Policy</span>
              </li>
            </ul>
          </div>

          {/* Follow & Newsletter */}
          <div>
            <h4 className="font-semibold text-sm tracking-wide mb-4 uppercase">
              Follow Us
            </h4>
            <div className="flex items-center gap-3 mb-6">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 flex items-center justify-center border border-border hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all"
                aria-label="Instagram"
                data-ocid="footer.link"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 flex items-center justify-center border border-border hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all"
                aria-label="Facebook"
                data-ocid="footer.link"
              >
                <SiFacebook className="w-4 h-4" />
              </a>
            </div>
            <p className="text-xs text-muted-foreground mb-3">
              Get early access & style inspiration
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <Input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-none text-xs h-9 border-border/70"
                data-ocid="footer.input"
              />
              <button
                type="submit"
                className="h-9 px-3 text-xs font-semibold tracking-wide bg-primary text-primary-foreground hover:bg-primary/90 transition-colors whitespace-nowrap"
                data-ocid="footer.submit_button"
              >
                Join
              </button>
            </form>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <p>&copy; {year} Vintage Garden. All rights reserved.</p>
          <p>
            Built with ❤️ using{" "}
            <a
              href={caffeineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

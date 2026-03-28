import { X } from "lucide-react";
import { useState } from "react";

export default function PromoBanner() {
  const [dismissed, setDismissed] = useState(() => {
    try {
      return localStorage.getItem("vg_promo_dismissed") === "1";
    } catch {
      return false;
    }
  });

  if (dismissed) return null;

  const dismiss = () => {
    try {
      localStorage.setItem("vg_promo_dismissed", "1");
    } catch {
      // ignore
    }
    setDismissed(true);
  };

  return (
    <div
      className="relative flex items-center justify-center gap-3 px-10 py-2.5 text-center"
      style={{
        background: "oklch(0.60 0.12 42)",
        color: "oklch(0.97 0.006 82)",
      }}
      data-ocid="promo.section"
    >
      <span className="text-xs font-semibold uppercase tracking-[0.18em]">
        🌸 SUMMER SALE — Up to 50% off! Use code{" "}
        <span className="inline-block bg-white/20 px-2 py-0.5 ml-1 font-bold tracking-widest">
          VINTAGE50
        </span>
      </span>
      <button
        type="button"
        onClick={dismiss}
        className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center opacity-70 hover:opacity-100 transition-opacity"
        aria-label="Dismiss banner"
        data-ocid="promo.close_button"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

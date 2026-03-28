import { createContext, useContext, useEffect, useState } from "react";

const MAX = 8;

type RecentlyViewedContextType = {
  viewedIds: string[];
  addViewed: (id: string) => void;
};

const RecentlyViewedContext = createContext<RecentlyViewedContextType | null>(
  null,
);

export function RecentlyViewedProvider({
  children,
}: { children: React.ReactNode }) {
  const [viewedIds, setViewedIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem("vg_recently_viewed");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("vg_recently_viewed", JSON.stringify(viewedIds));
  }, [viewedIds]);

  const addViewed = (id: string) =>
    setViewedIds((prev) => {
      const filtered = prev.filter((x) => x !== id);
      return [id, ...filtered].slice(0, MAX);
    });

  return (
    <RecentlyViewedContext.Provider value={{ viewedIds, addViewed }}>
      {children}
    </RecentlyViewedContext.Provider>
  );
}

export function useRecentlyViewed() {
  const ctx = useContext(RecentlyViewedContext);
  if (!ctx)
    throw new Error(
      "useRecentlyViewed must be used within RecentlyViewedProvider",
    );
  return ctx;
}

"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { getListings, getCategories } from "@/lib/api";
import { ListingCard } from "@/components/listing-card";
import type { Listing, Category } from "@/types";
import { ZIMBABWE_CITIES } from "@/types";

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [listings, setListings] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const q = searchParams.get("q") || "";
  const category = searchParams.get("category") || "";
  const city = searchParams.get("city") || "";
  const sort = (searchParams.get("sort") as "newest" | "price_low" | "price_high") || "newest";

  const [searchInput, setSearchInput] = useState(q);

  const fetchListings = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getListings({
        search: q || undefined,
        category: category || undefined,
        city: city || undefined,
        sort,
        limit: 24,
      });
      setListings(result.listings);
      setTotalCount(result.count);
    } catch (err) {
      console.error("Search failed:", err);
    } finally {
      setLoading(false);
    }
  }, [q, category, city, sort]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  useEffect(() => {
    getCategories().then(setCategories).catch(console.error);
  }, []);

  function updateParams(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`/search?${params.toString()}`);
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    updateParams("q", searchInput);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Search bar */}
      <form onSubmit={handleSearch} className="flex gap-2 mb-6">
        <div className="relative flex-1">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search listings..."
            className="w-full pl-10 pr-4 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
        </div>
        <button
          type="button"
          onClick={() => setFiltersOpen(!filtersOpen)}
          className={`flex items-center gap-1.5 px-4 py-2.5 border rounded-lg text-sm ${
            filtersOpen || category || city
              ? "border-primary text-primary bg-primary/5"
              : "border-border text-text-secondary hover:border-gray-300"
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters
        </button>
      </form>

      {/* Filters */}
      {filtersOpen && (
        <div className="bg-white border border-border rounded-xl p-4 mb-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => updateParams("category", e.target.value)}
              className="w-full px-3 py-2 border border-border rounded-lg bg-white text-sm"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">City</label>
            <select
              value={city}
              onChange={(e) => updateParams("city", e.target.value)}
              className="w-full px-3 py-2 border border-border rounded-lg bg-white text-sm"
            >
              <option value="">All Cities</option>
              {ZIMBABWE_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Sort By</label>
            <select
              value={sort}
              onChange={(e) => updateParams("sort", e.target.value)}
              className="w-full px-3 py-2 border border-border rounded-lg bg-white text-sm"
            >
              <option value="newest">Newest First</option>
              <option value="price_low">Price: Low to High</option>
              <option value="price_high">Price: High to Low</option>
            </select>
          </div>
        </div>
      )}

      {/* Active filters */}
      {(q || category || city) && (
        <div className="flex flex-wrap gap-2 mb-4">
          {q && (
            <span className="inline-flex items-center gap-1 text-sm bg-primary/10 text-primary rounded-full px-3 py-1">
              &quot;{q}&quot;
              <button onClick={() => updateParams("q", "")}>
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}
          {category && (
            <span className="inline-flex items-center gap-1 text-sm bg-primary/10 text-primary rounded-full px-3 py-1">
              {categories.find((c) => c.slug === category)?.name || category}
              <button onClick={() => updateParams("category", "")}>
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}
          {city && (
            <span className="inline-flex items-center gap-1 text-sm bg-primary/10 text-primary rounded-full px-3 py-1">
              {city}
              <button onClick={() => updateParams("city", "")}>
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}
        </div>
      )}

      {/* Results count */}
      <p className="text-sm text-text-secondary mb-4">
        {loading ? "Searching..." : `${totalCount} result${totalCount !== 1 ? "s" : ""}`}
      </p>

      {/* Results grid */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-xl border border-border overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] bg-gray-200" />
              <div className="p-3 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-5 bg-gray-200 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : listings.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <p className="text-lg font-medium mb-2">No listings found</p>
          <p className="text-text-secondary text-sm">
            Try adjusting your search or filters
          </p>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="h-10 bg-gray-200 rounded-lg animate-pulse mb-6" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-xl border border-border overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-gray-200" />
                <div className="p-3 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-5 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, MapPin, TrendingUp, ShieldCheck } from "lucide-react";
import { getCategories, getListings } from "@/lib/api";
import { CategoryGrid } from "@/components/category-grid";
import { ListingCard } from "@/components/listing-card";
import type { Category, Listing } from "@/types";

export default function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [recentListings, setRecentListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [cats, { listings }] = await Promise.all([
          getCategories(),
          getListings({ limit: 12 }),
        ]);
        setCategories(cats);
        setRecentListings(listings);
      } catch (err) {
        console.error("Failed to load homepage data:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary to-primary-dark text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="text-center max-w-2xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Buy & Sell in Zimbabwe
            </h1>
            <p className="text-lg text-white/80 mb-8">
              The easiest way to find deals or sell your stuff. From Harare to
              Bulawayo, Nutinme connects buyers and sellers across the country.
            </p>
            <form
              action="/search"
              method="GET"
              className="flex gap-2 max-w-lg mx-auto"
            >
              <div className="relative flex-1">
                <input
                  type="text"
                  name="q"
                  placeholder="What are you looking for?"
                  className="w-full pl-10 pr-4 py-3 rounded-lg text-text border-0 focus:outline-none focus:ring-2 focus:ring-white/50"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
              </div>
              <button
                type="submit"
                className="bg-secondary hover:bg-secondary/90 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                Search
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-border p-5 flex items-start gap-3 shadow-sm">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-sm">Local Deals</h3>
              <p className="text-xs text-text-secondary mt-1">
                Find items in your city. From Harare to Victoria Falls.
              </p>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-border p-5 flex items-start gap-3 shadow-sm">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-sm">Safe & Secure</h3>
              <p className="text-xs text-text-secondary mt-1">
                Verified sellers and secure messaging for peace of mind.
              </p>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-border p-5 flex items-start gap-3 shadow-sm">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-sm">Free to List</h3>
              <p className="text-xs text-text-secondary mt-1">
                Post unlimited listings for free. Start selling in minutes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">Browse Categories</h2>
        </div>
        {loading ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="h-24 bg-white rounded-xl border border-border animate-pulse"
              />
            ))}
          </div>
        ) : (
          <CategoryGrid categories={categories} />
        )}
      </section>

      {/* Recent Listings */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">Recent Listings</h2>
          <Link
            href="/search"
            className="text-sm text-primary hover:underline font-medium"
          >
            View all
          </Link>
        </div>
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
                  <div className="h-3 bg-gray-200 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : recentListings.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {recentListings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-xl border border-border">
            <p className="text-text-secondary">
              No listings yet. Be the first to{" "}
              <Link href="/create" className="text-primary hover:underline">
                post something
              </Link>
              !
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

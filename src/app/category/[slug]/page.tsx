"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getListings, getCategories } from "@/lib/api";
import { ListingCard } from "@/components/listing-card";
import type { Listing, Category } from "@/types";

export default function CategoryPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [listings, setListings] = useState<Listing[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [cats, result] = await Promise.all([
          getCategories(),
          getListings({ category: slug, limit: 24 }),
        ]);
        const cat = cats.find((c) => c.slug === slug) || null;
        setCategory(cat);
        setListings(result.listings);
      } catch (err) {
        console.error("Failed to load category:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [slug]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text mb-4"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to home
      </Link>

      <h1 className="text-2xl font-bold mb-1">
        {category?.name || slug}
      </h1>
      {category?.description && (
        <p className="text-text-secondary text-sm mb-6">
          {category.description}
        </p>
      )}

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
        <div className="text-center py-16 bg-white rounded-xl border border-border">
          <p className="text-text-secondary">
            No listings in this category yet.
          </p>
          <Link
            href="/create"
            className="text-primary hover:underline text-sm mt-2 inline-block"
          >
            Be the first to post
          </Link>
        </div>
      )}
    </div>
  );
}

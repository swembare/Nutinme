"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Edit, Trash2, Eye, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { getSellerListings, deleteListing, updateListing } from "@/lib/api";
import { signInWithGoogle } from "@/lib/firebase";
import type { Listing } from "@/types";
import { CURRENCY_SYMBOLS } from "@/types";

export default function MyListingsPage() {
  const { profile, loading: authLoading } = useAuth();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!profile) return;
      try {
        const data = await getSellerListings(profile.id);
        setListings(data);
      } catch (err) {
        console.error("Failed to load listings:", err);
      } finally {
        setLoading(false);
      }
    }
    if (profile) load();
  }, [profile]);

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this listing?")) return;
    try {
      await deleteListing(id);
      setListings((prev) => prev.filter((l) => l.id !== id));
    } catch (err) {
      console.error("Failed to delete:", err);
    }
  }

  async function handleToggleStatus(listing: Listing) {
    const newStatus = listing.status === "active" ? "paused" : "active";
    try {
      await updateListing(listing.id, { status: newStatus });
      setListings((prev) =>
        prev.map((l) => (l.id === listing.id ? { ...l, status: newStatus } : l))
      );
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  }

  if (authLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">Sign in to manage listings</h1>
        <button
          onClick={() => signInWithGoogle()}
          className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary-dark transition-colors font-medium"
        >
          Sign in with Google
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">My Listings</h1>
        <Link
          href="/create"
          className="flex items-center gap-1.5 bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          New Listing
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-24 bg-white rounded-xl border border-border animate-pulse"
            />
          ))}
        </div>
      ) : listings.length > 0 ? (
        <div className="space-y-3">
          {listings.map((listing) => {
            const symbol = CURRENCY_SYMBOLS[listing.currency] || "$";
            return (
              <div
                key={listing.id}
                className="flex items-center gap-4 p-4 bg-white rounded-xl border border-border"
              >
                <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                  {listing.images?.[0] ? (
                    <Image
                      src={listing.images[0]}
                      alt={listing.title}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl">
                      📦
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/listing/${listing.id}`}
                    className="font-semibold text-sm hover:text-primary truncate block"
                  >
                    {listing.title}
                  </Link>
                  <p className="text-primary font-bold text-sm mt-0.5">
                    {symbol}
                    {listing.price.toLocaleString()}
                  </p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-text-secondary">
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      {listing.views} views
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        listing.status === "active"
                          ? "bg-green-100 text-green-700"
                          : listing.status === "sold"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {listing.status}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleToggleStatus(listing)}
                    className="text-xs px-3 py-1.5 rounded-lg border border-border hover:bg-gray-50"
                  >
                    {listing.status === "active" ? "Pause" : "Activate"}
                  </button>
                  <Link
                    href={`/listing/${listing.id}`}
                    className="p-2 text-text-secondary hover:text-primary"
                  >
                    <Edit className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => handleDelete(listing.id)}
                    className="p-2 text-text-secondary hover:text-danger"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-xl border border-border">
          <p className="text-text-secondary mb-4">
            You haven&apos;t posted any listings yet.
          </p>
          <Link
            href="/create"
            className="inline-flex items-center gap-1.5 bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition-colors text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            Create your first listing
          </Link>
        </div>
      )}
    </div>
  );
}

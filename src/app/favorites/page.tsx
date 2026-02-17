"use client";

import { useEffect, useState } from "react";
import { Heart, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { getFavorites, removeFavorite } from "@/lib/api";
import { signInWithGoogle } from "@/lib/firebase";
import { ListingCard } from "@/components/listing-card";
import type { Listing } from "@/types";

export default function FavoritesPage() {
  const { profile, loading: authLoading } = useAuth();
  const [favorites, setFavorites] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!profile) return;
      try {
        const data = await getFavorites(profile.id);
        setFavorites(data);
      } catch (err) {
        console.error("Failed to load favorites:", err);
      } finally {
        setLoading(false);
      }
    }
    if (profile) load();
  }, [profile]);

  async function handleRemoveFavorite(listingId: string) {
    if (!profile) return;
    try {
      await removeFavorite(profile.id, listingId);
      setFavorites((prev) => prev.filter((l) => l.id !== listingId));
    } catch (err) {
      console.error("Failed to remove favorite:", err);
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
        <Heart className="w-12 h-12 text-text-secondary mx-auto mb-4" />
        <h1 className="text-2xl font-bold mb-4">Sign in to see favorites</h1>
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold mb-6">My Favorites</h1>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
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
      ) : favorites.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {favorites.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              isFavorited={true}
              onFavorite={handleRemoveFavorite}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-xl border border-border">
          <Heart className="w-12 h-12 text-text-secondary mx-auto mb-4" />
          <p className="text-text-secondary">
            No favorites yet. Browse listings and tap the heart to save items
            you like.
          </p>
        </div>
      )}
    </div>
  );
}

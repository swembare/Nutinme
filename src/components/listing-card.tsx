"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, MapPin, Clock } from "lucide-react";
import type { Listing } from "@/types";
import { CURRENCY_SYMBOLS } from "@/types";

function timeAgo(dateString: string): string {
  const now = new Date();
  const date = new Date(dateString);
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return date.toLocaleDateString();
}

interface ListingCardProps {
  listing: Listing;
  onFavorite?: (listingId: string) => void;
  isFavorited?: boolean;
}

export function ListingCard({
  listing,
  onFavorite,
  isFavorited,
}: ListingCardProps) {
  const symbol = CURRENCY_SYMBOLS[listing.currency] || "$";
  const mainImage =
    listing.images?.[0] || "/placeholder-listing.svg";

  return (
    <div className="bg-white rounded-xl border border-border overflow-hidden hover:shadow-md transition-shadow group">
      <Link href={`/listing/${listing.id}`} className="block">
        <div className="relative aspect-[4/3] bg-gray-100">
          {listing.images?.[0] ? (
            <Image
              src={mainImage}
              alt={listing.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-text-secondary">
              <span className="text-4xl">📦</span>
            </div>
          )}
          {listing.condition === "new" && (
            <span className="absolute top-2 left-2 bg-primary text-white text-xs px-2 py-0.5 rounded-full">
              New
            </span>
          )}
          {listing.negotiable && (
            <span className="absolute top-2 right-2 bg-secondary text-white text-xs px-2 py-0.5 rounded-full">
              Negotiable
            </span>
          )}
        </div>
      </Link>
      <div className="p-3">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/listing/${listing.id}`} className="block flex-1 min-w-0">
            <h3 className="font-semibold text-sm truncate group-hover:text-primary transition-colors">
              {listing.title}
            </h3>
          </Link>
          {onFavorite && (
            <button
              onClick={(e) => {
                e.preventDefault();
                onFavorite(listing.id);
              }}
              className="shrink-0 p-1 hover:bg-gray-100 rounded-full transition-colors"
            >
              <Heart
                className={`w-4 h-4 ${
                  isFavorited
                    ? "fill-danger text-danger"
                    : "text-text-secondary"
                }`}
              />
            </button>
          )}
        </div>
        <p className="text-lg font-bold text-primary mt-1">
          {symbol}
          {listing.price.toLocaleString()}
        </p>
        <div className="flex items-center gap-3 mt-2 text-xs text-text-secondary">
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {listing.city}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {timeAgo(listing.created_at)}
          </span>
        </div>
      </div>
    </div>
  );
}

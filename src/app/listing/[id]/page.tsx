"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Heart,
  Share2,
  MapPin,
  Clock,
  Eye,
  MessageCircle,
  User,
  ChevronLeft,
  ChevronRight,
  Tag,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import {
  getListing,
  incrementViews,
  addFavorite,
  removeFavorite,
  isFavorited,
  getOrCreateConversation,
} from "@/lib/api";
import { signInWithGoogle } from "@/lib/firebase";
import type { Listing } from "@/types";
import { CURRENCY_SYMBOLS, CONDITION_LABELS } from "@/types";

function timeAgo(dateString: string): string {
  const now = new Date();
  const date = new Date(dateString);
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
  return date.toLocaleDateString();
}

export default function ListingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { profile } = useAuth();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImage, setCurrentImage] = useState(0);
  const [favorited, setFavorited] = useState(false);

  const id = params.id as string;

  useEffect(() => {
    async function load() {
      try {
        const data = await getListing(id);
        setListing(data);
        if (data) {
          incrementViews(id);
        }
      } catch (err) {
        console.error("Failed to load listing:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  useEffect(() => {
    async function checkFavorite() {
      if (profile && listing) {
        const fav = await isFavorited(profile.id, listing.id);
        setFavorited(fav);
      }
    }
    checkFavorite();
  }, [profile, listing]);

  async function handleFavorite() {
    if (!profile) {
      await signInWithGoogle();
      return;
    }
    if (!listing) return;
    try {
      if (favorited) {
        await removeFavorite(profile.id, listing.id);
        setFavorited(false);
      } else {
        await addFavorite(profile.id, listing.id);
        setFavorited(true);
      }
    } catch (err) {
      console.error("Favorite error:", err);
    }
  }

  async function handleContact() {
    if (!profile) {
      await signInWithGoogle();
      return;
    }
    if (!listing || !listing.seller) return;
    if (profile.id === listing.seller_id) return;

    try {
      const conversation = await getOrCreateConversation(
        listing.id,
        profile.id,
        listing.seller_id
      );
      router.push(`/messages/${conversation.id}`);
    } catch (err) {
      console.error("Contact error:", err);
    }
  }

  function handleShare() {
    if (navigator.share) {
      navigator.share({
        title: listing?.title,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("Link copied to clipboard!");
    }
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 w-24 bg-gray-200 rounded mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="aspect-square bg-gray-200 rounded-xl" />
            <div className="space-y-4">
              <div className="h-8 bg-gray-200 rounded w-3/4" />
              <div className="h-10 bg-gray-200 rounded w-1/3" />
              <div className="h-4 bg-gray-200 rounded w-1/2" />
              <div className="h-20 bg-gray-200 rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">Listing not found</h1>
        <p className="text-text-secondary mb-6">
          This listing may have been removed or doesn&apos;t exist.
        </p>
        <Link
          href="/"
          className="text-primary hover:underline font-medium"
        >
          Go back home
        </Link>
      </div>
    );
  }

  const symbol = CURRENCY_SYMBOLS[listing.currency] || "$";
  const images = listing.images?.length ? listing.images : [];

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      {/* Back button */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-1 text-sm text-text-secondary hover:text-text mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Image gallery */}
        <div>
          <div className="relative aspect-square bg-gray-100 rounded-xl overflow-hidden">
            {images.length > 0 ? (
              <>
                <Image
                  src={images[currentImage]}
                  alt={listing.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  priority
                />
                {images.length > 1 && (
                  <>
                    <button
                      onClick={() =>
                        setCurrentImage(
                          (prev) => (prev - 1 + images.length) % images.length
                        )
                      }
                      className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 rounded-full flex items-center justify-center hover:bg-white"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() =>
                        setCurrentImage(
                          (prev) => (prev + 1) % images.length
                        )
                      }
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 rounded-full flex items-center justify-center hover:bg-white"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
                      {images.map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setCurrentImage(i)}
                          className={`w-2 h-2 rounded-full ${
                            i === currentImage ? "bg-white" : "bg-white/50"
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-6xl">📦</span>
              </div>
            )}
          </div>
          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="flex gap-2 mt-3 overflow-x-auto">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentImage(i)}
                  className={`relative w-16 h-16 rounded-lg overflow-hidden shrink-0 border-2 ${
                    i === currentImage
                      ? "border-primary"
                      : "border-transparent"
                  }`}
                >
                  <Image
                    src={img}
                    alt={`${listing.title} ${i + 1}`}
                    fill
                    className="object-cover"
                    sizes="64px"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-2xl font-bold">{listing.title}</h1>
            <div className="flex gap-2 shrink-0">
              <button
                onClick={handleFavorite}
                className="p-2 rounded-full border border-border hover:bg-gray-50"
                title={favorited ? "Remove from favorites" : "Add to favorites"}
              >
                <Heart
                  className={`w-5 h-5 ${
                    favorited
                      ? "fill-danger text-danger"
                      : "text-text-secondary"
                  }`}
                />
              </button>
              <button
                onClick={handleShare}
                className="p-2 rounded-full border border-border hover:bg-gray-50"
                title="Share"
              >
                <Share2 className="w-5 h-5 text-text-secondary" />
              </button>
            </div>
          </div>

          <p className="text-3xl font-bold text-primary mt-3">
            {symbol}
            {listing.price.toLocaleString()}
            {listing.negotiable && (
              <span className="text-sm font-normal text-secondary ml-2">
                Negotiable
              </span>
            )}
          </p>

          <div className="flex flex-wrap gap-2 mt-4">
            <span className="inline-flex items-center gap-1 text-sm bg-gray-100 rounded-full px-3 py-1">
              <Tag className="w-3.5 h-3.5" />
              {CONDITION_LABELS[listing.condition]}
            </span>
            <span className="inline-flex items-center gap-1 text-sm bg-gray-100 rounded-full px-3 py-1">
              <MapPin className="w-3.5 h-3.5" />
              {listing.city}
            </span>
            {listing.category && (
              <Link
                href={`/category/${listing.category.slug}`}
                className="inline-flex items-center gap-1 text-sm bg-gray-100 rounded-full px-3 py-1 hover:bg-gray-200"
              >
                {listing.category.name}
              </Link>
            )}
          </div>

          <div className="flex items-center gap-4 mt-3 text-xs text-text-secondary">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              Posted {timeAgo(listing.created_at)}
            </span>
            <span className="flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" />
              {listing.views} views
            </span>
          </div>

          {/* Description */}
          <div className="mt-6">
            <h2 className="font-semibold mb-2">Description</h2>
            <p className="text-sm text-text-secondary whitespace-pre-wrap leading-relaxed">
              {listing.description}
            </p>
          </div>

          {/* Seller info */}
          {listing.seller && (
            <div className="mt-6 p-4 bg-gray-50 rounded-xl">
              <h3 className="font-semibold mb-3">Seller</h3>
              <div className="flex items-center gap-3">
                {listing.seller.avatar_url ? (
                  <Image
                    src={listing.seller.avatar_url}
                    alt={listing.seller.display_name}
                    width={40}
                    height={40}
                    className="rounded-full"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                    <User className="w-5 h-5 text-primary" />
                  </div>
                )}
                <div>
                  <p className="font-medium text-sm">
                    {listing.seller.display_name}
                  </p>
                  {listing.seller.city && (
                    <p className="text-xs text-text-secondary">
                      {listing.seller.city}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Contact button */}
          {profile?.id !== listing.seller_id && (
            <button
              onClick={handleContact}
              className="w-full mt-6 flex items-center justify-center gap-2 bg-primary text-white py-3 rounded-lg hover:bg-primary-dark transition-colors font-medium"
            >
              <MessageCircle className="w-5 h-5" />
              Contact Seller
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MessageCircle, User, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { getConversations } from "@/lib/api";
import { signInWithGoogle } from "@/lib/firebase";
import type { Conversation } from "@/types";
import { CURRENCY_SYMBOLS } from "@/types";

function timeAgo(dateString: string): string {
  const now = new Date();
  const date = new Date(dateString);
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d`;
  return date.toLocaleDateString();
}

export default function MessagesPage() {
  const { profile, loading: authLoading } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!profile) return;
      try {
        const data = await getConversations(profile.id);
        setConversations(data);
      } catch (err) {
        console.error("Failed to load conversations:", err);
      } finally {
        setLoading(false);
      }
    }
    if (profile) load();
  }, [profile]);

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
        <MessageCircle className="w-12 h-12 text-text-secondary mx-auto mb-4" />
        <h1 className="text-2xl font-bold mb-4">Sign in to see messages</h1>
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
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Messages</h1>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-20 bg-white rounded-xl border border-border animate-pulse"
            />
          ))}
        </div>
      ) : conversations.length > 0 ? (
        <div className="space-y-2">
          {conversations.map((conv) => {
            const otherUser =
              conv.buyer_id === profile.id ? conv.seller : conv.buyer;
            const listing = conv.listing;
            const symbol = listing
              ? CURRENCY_SYMBOLS[listing.currency] || "$"
              : "$";

            return (
              <Link
                key={conv.id}
                href={`/messages/${conv.id}`}
                className="flex items-center gap-3 p-4 bg-white rounded-xl border border-border hover:border-primary/30 hover:shadow-sm transition-all"
              >
                {otherUser?.avatar_url ? (
                  <Image
                    src={otherUser.avatar_url}
                    alt={otherUser.display_name}
                    width={44}
                    height={44}
                    className="rounded-full shrink-0"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                    <User className="w-5 h-5 text-primary" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-sm truncate">
                      {otherUser?.display_name || "User"}
                    </p>
                    <span className="text-xs text-text-secondary shrink-0 ml-2">
                      {timeAgo(conv.last_message_at)}
                    </span>
                  </div>
                  {listing && (
                    <p className="text-xs text-text-secondary truncate mt-0.5">
                      Re: {listing.title} - {symbol}
                      {listing.price?.toLocaleString()}
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-xl border border-border">
          <MessageCircle className="w-12 h-12 text-text-secondary mx-auto mb-4" />
          <p className="text-text-secondary">
            No messages yet. Contact a seller to start a conversation.
          </p>
        </div>
      )}
    </div>
  );
}

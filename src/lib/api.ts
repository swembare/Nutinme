import { supabase } from "@/lib/supabase";
import type {
  Listing,
  CreateListingData,
  Profile,
  Conversation,
  Message,
  Category,
} from "@/types";

// ============================================
// CATEGORIES
// ============================================

export async function getCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order");

  if (error) throw error;
  return data || [];
}

// ============================================
// LISTINGS
// ============================================

export async function getListings(params?: {
  category?: string;
  city?: string;
  search?: string;
  limit?: number;
  offset?: number;
  sort?: "newest" | "price_low" | "price_high";
}): Promise<{ listings: Listing[]; count: number }> {
  let query = supabase
    .from("listings")
    .select("*, seller:profiles(*), category:categories(*)", { count: "exact" })
    .eq("status", "active");

  if (params?.category) {
    // Get category id from slug
    const { data: cat } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", params.category)
      .single();
    if (cat) {
      query = query.eq("category_id", cat.id);
    }
  }

  if (params?.city) {
    query = query.eq("city", params.city);
  }

  if (params?.search) {
    query = query.textSearch("search_vector", params.search, {
      type: "websearch",
    });
  }

  // Sorting
  switch (params?.sort) {
    case "price_low":
      query = query.order("price", { ascending: true });
      break;
    case "price_high":
      query = query.order("price", { ascending: false });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }

  const limit = params?.limit || 20;
  const offset = params?.offset || 0;
  query = query.range(offset, offset + limit - 1);

  const { data, error, count } = await query;
  if (error) throw error;

  return { listings: (data as Listing[]) || [], count: count || 0 };
}

export async function getListing(id: string): Promise<Listing | null> {
  const { data, error } = await supabase
    .from("listings")
    .select("*, seller:profiles(*), category:categories(*)")
    .eq("id", id)
    .single();

  if (error) return null;
  return data as Listing;
}

export async function createListing(
  listingData: CreateListingData,
  sellerId: string
): Promise<Listing> {
  const { data, error } = await supabase
    .from("listings")
    .insert({ ...listingData, seller_id: sellerId })
    .select("*, seller:profiles(*), category:categories(*)")
    .single();

  if (error) throw error;
  return data as Listing;
}

export async function updateListing(
  id: string,
  updates: Partial<CreateListingData & { status: string }>
): Promise<Listing> {
  const { data, error } = await supabase
    .from("listings")
    .update(updates)
    .eq("id", id)
    .select("*, seller:profiles(*), category:categories(*)")
    .single();

  if (error) throw error;
  return data as Listing;
}

export async function deleteListing(id: string): Promise<void> {
  const { error } = await supabase
    .from("listings")
    .update({ status: "deleted" })
    .eq("id", id);

  if (error) throw error;
}

export async function incrementViews(id: string): Promise<void> {
  await supabase.rpc("increment_views", { listing_id: id });
}

export async function getSellerListings(sellerId: string): Promise<Listing[]> {
  const { data, error } = await supabase
    .from("listings")
    .select("*, seller:profiles(*), category:categories(*)")
    .eq("seller_id", sellerId)
    .neq("status", "deleted")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data as Listing[]) || [];
}

// ============================================
// PROFILES
// ============================================

export async function getProfile(id: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .single();

  if (error) return null;
  return data;
}

export async function updateProfile(
  id: string,
  updates: Partial<Profile>
): Promise<Profile> {
  const { data, error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ============================================
// FAVORITES
// ============================================

export async function getFavorites(userId: string): Promise<Listing[]> {
  const { data, error } = await supabase
    .from("favorites")
    .select("listing:listings(*, seller:profiles(*), category:categories(*))")
    .eq("user_id", userId);

  if (error) throw error;
  return (data?.map((f) => (f as unknown as { listing: Listing }).listing) || []).filter(Boolean);
}

export async function addFavorite(
  userId: string,
  listingId: string
): Promise<void> {
  const { error } = await supabase
    .from("favorites")
    .insert({ user_id: userId, listing_id: listingId });

  if (error && error.code !== "23505") throw error; // Ignore duplicate
}

export async function removeFavorite(
  userId: string,
  listingId: string
): Promise<void> {
  const { error } = await supabase
    .from("favorites")
    .delete()
    .eq("user_id", userId)
    .eq("listing_id", listingId);

  if (error) throw error;
}

export async function isFavorited(
  userId: string,
  listingId: string
): Promise<boolean> {
  const { data } = await supabase
    .from("favorites")
    .select("id")
    .eq("user_id", userId)
    .eq("listing_id", listingId)
    .single();

  return !!data;
}

// ============================================
// CONVERSATIONS & MESSAGES
// ============================================

export async function getConversations(
  userId: string
): Promise<Conversation[]> {
  const { data, error } = await supabase
    .from("conversations")
    .select(
      "*, listing:listings(id, title, images, price, currency), buyer:profiles!conversations_buyer_id_fkey(*), seller:profiles!conversations_seller_id_fkey(*)"
    )
    .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`)
    .order("last_message_at", { ascending: false });

  if (error) throw error;
  return (data as Conversation[]) || [];
}

export async function getOrCreateConversation(
  listingId: string,
  buyerId: string,
  sellerId: string
): Promise<Conversation> {
  // Try to find existing
  const { data: existing } = await supabase
    .from("conversations")
    .select("*")
    .eq("listing_id", listingId)
    .eq("buyer_id", buyerId)
    .eq("seller_id", sellerId)
    .single();

  if (existing) return existing as Conversation;

  // Create new
  const { data, error } = await supabase
    .from("conversations")
    .insert({ listing_id: listingId, buyer_id: buyerId, seller_id: sellerId })
    .select("*")
    .single();

  if (error) throw error;
  return data as Conversation;
}

export async function getMessages(
  conversationId: string
): Promise<Message[]> {
  const { data, error } = await supabase
    .from("messages")
    .select("*, sender:profiles(*)")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data as Message[]) || [];
}

export async function sendMessage(
  conversationId: string,
  senderId: string,
  content: string
): Promise<Message> {
  const { data, error } = await supabase
    .from("messages")
    .insert({
      conversation_id: conversationId,
      sender_id: senderId,
      content,
    })
    .select("*, sender:profiles(*)")
    .single();

  if (error) throw error;
  return data as Message;
}

export async function markMessagesAsRead(
  conversationId: string,
  userId: string
): Promise<void> {
  const { error } = await supabase
    .from("messages")
    .update({ read: true })
    .eq("conversation_id", conversationId)
    .neq("sender_id", userId)
    .eq("read", false);

  if (error) throw error;
}

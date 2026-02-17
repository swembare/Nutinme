export type ListingStatus = "active" | "sold" | "paused" | "deleted";
export type ListingCondition = "new" | "like_new" | "good" | "fair" | "poor";
export type CurrencyType = "USD" | "ZWL" | "ZAR" | "BWP";

export interface Profile {
  id: string;
  firebase_uid: string;
  display_name: string;
  email: string;
  avatar_url: string | null;
  phone: string | null;
  city: string | null;
  bio: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  description: string | null;
  parent_id: string | null;
  sort_order: number;
  created_at: string;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  price: number;
  currency: CurrencyType;
  condition: ListingCondition;
  category_id: string;
  seller_id: string;
  city: string;
  images: string[];
  status: ListingStatus;
  views: number;
  negotiable: boolean;
  created_at: string;
  updated_at: string;
  // Joined fields
  seller?: Profile;
  category?: Category;
}

export interface Favorite {
  id: string;
  user_id: string;
  listing_id: string;
  created_at: string;
  listing?: Listing;
}

export interface Conversation {
  id: string;
  listing_id: string;
  buyer_id: string;
  seller_id: string;
  last_message_at: string;
  created_at: string;
  // Joined fields
  listing?: Listing;
  buyer?: Profile;
  seller?: Profile;
  last_message?: Message;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  read: boolean;
  created_at: string;
  sender?: Profile;
}

export interface CreateListingData {
  title: string;
  description: string;
  price: number;
  currency: CurrencyType;
  condition: ListingCondition;
  category_id: string;
  city: string;
  images: string[];
  negotiable: boolean;
}

// Zimbabwean cities for location selection
export const ZIMBABWE_CITIES = [
  "Harare",
  "Bulawayo",
  "Chitungwiza",
  "Mutare",
  "Gweru",
  "Kwekwe",
  "Kadoma",
  "Masvingo",
  "Chinhoyi",
  "Marondera",
  "Norton",
  "Chegutu",
  "Zvishavane",
  "Bindura",
  "Beitbridge",
  "Redcliff",
  "Victoria Falls",
  "Hwange",
  "Kariba",
  "Karoi",
  "Chipinge",
  "Chiredzi",
  "Rusape",
  "Shurugwi",
  "Plumtree",
] as const;

export const CONDITION_LABELS: Record<ListingCondition, string> = {
  new: "New",
  like_new: "Like New",
  good: "Good",
  fair: "Fair",
  poor: "Poor",
};

export const CURRENCY_LABELS: Record<CurrencyType, string> = {
  USD: "US Dollar (USD)",
  ZWL: "ZiG (ZWL)",
  ZAR: "SA Rand (ZAR)",
  BWP: "Botswana Pula (BWP)",
};

export const CURRENCY_SYMBOLS: Record<CurrencyType, string> = {
  USD: "$",
  ZWL: "ZiG",
  ZAR: "R",
  BWP: "P",
};

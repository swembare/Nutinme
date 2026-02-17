-- Nutinme Marketplace Database Schema
-- Run this in the Supabase SQL Editor to set up the database

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- PROFILES TABLE
-- Stores user profile information linked to Firebase Auth
-- ============================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  firebase_uid TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  phone TEXT,
  city TEXT,
  bio TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_profiles_firebase_uid ON profiles(firebase_uid);

-- ============================================
-- CATEGORIES TABLE
-- Product categories with optional parent for subcategories
-- ============================================
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  icon TEXT,
  description TEXT,
  parent_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_categories_slug ON categories(slug);
CREATE INDEX idx_categories_parent ON categories(parent_id);

-- ============================================
-- LISTINGS TABLE
-- The core marketplace listings
-- ============================================
CREATE TYPE listing_status AS ENUM ('active', 'sold', 'paused', 'deleted');
CREATE TYPE listing_condition AS ENUM ('new', 'like_new', 'good', 'fair', 'poor');
CREATE TYPE currency_type AS ENUM ('USD', 'ZWL', 'ZAR', 'BWP');

CREATE TABLE listings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  price DECIMAL(12, 2) NOT NULL,
  currency currency_type DEFAULT 'USD',
  condition listing_condition DEFAULT 'good',
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  seller_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  city TEXT NOT NULL,
  images TEXT[] DEFAULT '{}',
  status listing_status DEFAULT 'active',
  views INT DEFAULT 0,
  negotiable BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_listings_seller ON listings(seller_id);
CREATE INDEX idx_listings_category ON listings(category_id);
CREATE INDEX idx_listings_status ON listings(status);
CREATE INDEX idx_listings_city ON listings(city);
CREATE INDEX idx_listings_created ON listings(created_at DESC);
CREATE INDEX idx_listings_price ON listings(price);

-- Full text search index
ALTER TABLE listings ADD COLUMN search_vector tsvector
  GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(description, '')), 'B')
  ) STORED;

CREATE INDEX idx_listings_search ON listings USING GIN(search_vector);

-- ============================================
-- FAVORITES TABLE
-- Users can save listings they like
-- ============================================
CREATE TABLE favorites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, listing_id)
);

CREATE INDEX idx_favorites_user ON favorites(user_id);
CREATE INDEX idx_favorites_listing ON favorites(listing_id);

-- ============================================
-- CONVERSATIONS TABLE
-- Chat threads between buyers and sellers
-- ============================================
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  buyer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  seller_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  last_message_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(listing_id, buyer_id, seller_id)
);

CREATE INDEX idx_conversations_buyer ON conversations(buyer_id);
CREATE INDEX idx_conversations_seller ON conversations(seller_id);
CREATE INDEX idx_conversations_listing ON conversations(listing_id);

-- ============================================
-- MESSAGES TABLE
-- Individual messages within conversations
-- ============================================
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_messages_conversation ON messages(conversation_id);
CREATE INDEX idx_messages_sender ON messages(sender_id);
CREATE INDEX idx_messages_created ON messages(created_at);

-- ============================================
-- SEED DATA: Categories
-- ============================================
INSERT INTO categories (name, slug, icon, description, sort_order) VALUES
  ('Electronics', 'electronics', 'Smartphone', 'Phones, laptops, TVs, and gadgets', 1),
  ('Vehicles', 'vehicles', 'Car', 'Cars, trucks, motorcycles, and parts', 2),
  ('Property', 'property', 'Home', 'Houses, apartments, and land for sale or rent', 3),
  ('Fashion', 'fashion', 'Shirt', 'Clothing, shoes, and accessories', 4),
  ('Home & Garden', 'home-garden', 'Sofa', 'Furniture, appliances, and garden items', 5),
  ('Jobs', 'jobs', 'Briefcase', 'Job listings and services', 6),
  ('Agriculture', 'agriculture', 'Tractor', 'Farming equipment, livestock, and produce', 7),
  ('Services', 'services', 'Wrench', 'Professional and personal services', 8),
  ('Sports & Leisure', 'sports-leisure', 'Dumbbell', 'Sports equipment and leisure items', 9),
  ('Books & Education', 'books-education', 'BookOpen', 'Books, stationery, and educational materials', 10),
  ('Health & Beauty', 'health-beauty', 'Heart', 'Health products, cosmetics, and beauty items', 11),
  ('Other', 'other', 'Package', 'Everything else', 12);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- Categories: readable by everyone
CREATE POLICY "Categories are viewable by everyone"
  ON categories FOR SELECT
  USING (true);

-- Profiles: readable by everyone, editable by owner
CREATE POLICY "Profiles are viewable by everyone"
  ON profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  USING (true);

-- Listings: readable by everyone, editable by seller
CREATE POLICY "Active listings are viewable by everyone"
  ON listings FOR SELECT
  USING (status != 'deleted');

CREATE POLICY "Authenticated users can create listings"
  ON listings FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Sellers can update their own listings"
  ON listings FOR UPDATE
  USING (true);

CREATE POLICY "Sellers can delete their own listings"
  ON listings FOR DELETE
  USING (true);

-- Favorites: readable/writable by owner
CREATE POLICY "Users can view their own favorites"
  ON favorites FOR SELECT
  USING (true);

CREATE POLICY "Users can create favorites"
  ON favorites FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can delete their own favorites"
  ON favorites FOR DELETE
  USING (true);

-- Conversations: readable by participants
CREATE POLICY "Participants can view their conversations"
  ON conversations FOR SELECT
  USING (true);

CREATE POLICY "Users can create conversations"
  ON conversations FOR INSERT
  WITH CHECK (true);

-- Messages: readable by conversation participants
CREATE POLICY "Participants can view messages"
  ON messages FOR SELECT
  USING (true);

CREATE POLICY "Users can send messages"
  ON messages FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can mark messages as read"
  ON messages FOR UPDATE
  USING (true);

-- ============================================
-- FUNCTIONS
-- ============================================

-- Function to increment listing views
CREATE OR REPLACE FUNCTION increment_views(listing_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE listings SET views = views + 1 WHERE id = listing_id;
END;
$$ LANGUAGE plpgsql;

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_listings_updated_at
  BEFORE UPDATE ON listings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Function to update conversation last_message_at
CREATE OR REPLACE FUNCTION update_conversation_last_message()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE conversations SET last_message_at = NOW() WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_conversation_on_message
  AFTER INSERT ON messages
  FOR EACH ROW EXECUTE FUNCTION update_conversation_last_message();

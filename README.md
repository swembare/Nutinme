# Nutinme - Zimbabwe's Online Marketplace

A full-featured marketplace web application for Zimbabweans to buy and sell goods. Think Amazon/eBay/Craigslist but built specifically for the Zimbabwean market.

## Features

- **Google Sign-in** - Quick and secure authentication via Firebase Auth
- **Browse & Search** - Full-text search with category and city filters
- **Create Listings** - Post items with up to 8 photos, pricing in multiple currencies (USD, ZiG, ZAR, BWP)
- **Messaging** - Real-time chat between buyers and sellers via Supabase Realtime
- **Favorites** - Save listings you're interested in
- **Location-based** - Filter by 25+ Zimbabwean cities
- **Responsive** - Works on mobile, tablet, and desktop
- **12 Categories** - Electronics, Vehicles, Property, Fashion, Agriculture, and more

## Tech Stack

| Layer | Technology | Free Tier |
|-------|-----------|-----------|
| **Frontend** | Next.js 15 + React 19 + TypeScript | - |
| **Styling** | Tailwind CSS v4 | - |
| **Auth** | Firebase Authentication (Google Sign-in) | 10K verifications/month |
| **Storage** | Firebase Cloud Storage (listing images) | 5GB storage, 1GB/day download |
| **Database** | Supabase PostgreSQL | 500MB database, 2GB bandwidth |
| **Realtime** | Supabase Realtime (messaging) | 200 concurrent connections |
| **Icons** | Lucide React | - |
| **State** | Zustand | - |

## Project Structure

```
src/
  app/
    layout.tsx            # Root layout with AuthProvider, Navbar, Footer
    page.tsx              # Homepage - hero, categories, recent listings
    globals.css           # Tailwind v4 theme configuration
    create/page.tsx       # Create new listing form
    search/page.tsx       # Search results with filters
    listing/[id]/page.tsx # Listing detail with image gallery
    category/[slug]/      # Category browse page
    profile/page.tsx      # Edit user profile
    my-listings/page.tsx  # Manage your listings
    favorites/page.tsx    # Saved listings
    messages/page.tsx     # Conversation list
    messages/[id]/page.tsx # Chat thread with realtime
  components/
    navbar.tsx            # Navigation with search, auth, mobile menu
    footer.tsx            # Site footer with links
    listing-card.tsx      # Reusable listing card component
    category-grid.tsx     # Category icon grid
  lib/
    firebase.ts           # Firebase init, auth, storage helpers
    supabase.ts           # Supabase client
    auth-context.tsx      # React context for auth state
    api.ts                # All Supabase data operations
  types/
    index.ts              # TypeScript types, constants, Zim cities
supabase/
  schema.sql              # Full database schema with RLS, triggers, seeds
```

## Getting Started

### Prerequisites

- Node.js 18+
- A Firebase project (free tier)
- A Supabase project (free tier)

### 1. Clone and install

```bash
git clone https://github.com/swembare/Nutinme.git
cd Nutinme
npm install
```

### 2. Set up Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/) and create a new project
2. Enable **Authentication** > **Sign-in method** > **Google**
3. Enable **Cloud Storage** and set up security rules:
   ```
   rules_version = '2';
   service firebase.storage {
     match /b/{bucket}/o {
       match /listings/{userId}/{allPaths=**} {
         allow read: if true;
         allow write: if request.auth != null && request.auth.uid == userId;
       }
     }
   }
   ```
4. Go to **Project Settings** > **General** > **Your apps** > **Web app** and copy the config values

### 3. Set up Supabase

1. Go to [Supabase Dashboard](https://supabase.com/dashboard) and create a new project
2. Go to **SQL Editor** and run the contents of `supabase/schema.sql`
3. Go to **Project Settings** > **API** and copy the URL and anon key
4. Enable **Realtime** for the `messages` table:
   - Go to **Database** > **Replication**
   - Enable replication for the `messages` table

### 4. Configure environment

```bash
cp .env.example .env.local
```

Fill in your Firebase and Supabase credentials in `.env.local`.

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Schema

The database includes:

- **profiles** - User profiles linked to Firebase Auth UIDs
- **categories** - 12 pre-seeded product categories
- **listings** - Marketplace listings with full-text search
- **favorites** - User saved listings
- **conversations** - Chat threads between buyers and sellers
- **messages** - Individual messages with read status

All tables have Row Level Security (RLS) enabled. Automatic triggers handle `updated_at` timestamps and conversation `last_message_at` updates.

## Currency Support

Designed for the Zimbabwean market with support for:

- **USD** - US Dollar (most common)
- **ZWL** - ZiG (Zimbabwe Gold)
- **ZAR** - South African Rand
- **BWP** - Botswana Pula

## Deployment

### Vercel (recommended)

```bash
npm run build
# Deploy to Vercel with environment variables configured
```

### Firebase Hosting

```bash
npm run build
firebase deploy --only hosting
```

## Free Tier Limits

This project is designed to operate within free tiers:

| Service | Limit | Notes |
|---------|-------|-------|
| Firebase Auth | 10K verifications/month | Google sign-in |
| Firebase Storage | 5GB stored, 1GB/day downloads | Listing images |
| Supabase DB | 500MB | PostgreSQL with full-text search |
| Supabase Bandwidth | 2GB/month | API calls |
| Supabase Realtime | 200 concurrent | Live messaging |

## License

MIT

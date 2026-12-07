# MarketMint — Full-Stack Next.js E-Commerce Application

**Tagline:** *Better finds. Better living.*

MarketMint is a beginner-friendly, production-ready multi-category e-commerce platform built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS**, **MongoDB + Mongoose**, **Auth.js (NextAuth v5)**, **Zustand**, **React Hook Form**, and **Zod**.

---

## Storefront Features

- **Editorial Home Page (`/`):** Shop by Category, Featured Products, New Arrivals, and transparent Cash on Delivery benefits.
- **Product Catalog (`/products`):** Server-side MongoDB filtering (search, category, subcategory, brand, min/max price), sorting (newest, price low-to-high, price high-to-low, highest rated), 12-item pagination, shared filter sidebar, and mobile filter drawer.
- **Category Directory (`/categories`, `/categories/[...slug]`):** Real database category/subcategory counts, breadcrumbs, and 404 handling for invalid categories.
- **Product Details (`/products/[id]`):** Image gallery with fallback handling, variant selection, stock-capped quantity controls, wishlist toggle, verified buyer reviews, related products, and recently viewed items.
- **Guest & Synced Cart (`/cart`):** Persisted in `localStorage` via Zustand and automatically merged with MongoDB upon login.
- **Wishlist (`/wishlist`):** Saved in Zustand and synced to the user's MongoDB record.
- **Cash on Delivery Checkout (`/checkout`):** React Hook Form + Zod validation for Indian phone numbers (`^[6-9]\d{9}$`) and pincodes (`^[1-9]\d{5}$`), atomic MongoDB transaction for order creation and stock decrement, and order confirmation screen (`/orders/[id]/success`).
- **Customer Orders (`/orders`, `/orders/[id]`):** Filterable order history, status timeline, customer cancellation (Pending/Confirmed), 7-day return requests (Delivered), and printable COD order summary.
- **Verified Purchase Reviews:** Customers can add, edit, or delete one review per product only after receiving a Delivered order containing that item.
- **Static Pages:** `/about`, `/contact`, and `/terms`.

## Admin Panel Features (`/admin`)

- **Protected Admin Layout:** Separate Forest Green sidebar and operations header; non-admin users see an Access Denied screen.
- **Analytics Dashboard (`/admin`):** Real MongoDB aggregations for order status distribution, Asia/Kolkata revenue ledger metrics (Today, Yesterday, This Week, Last Week, This Month, Total), 7-day net revenue bar chart, recent orders, and low-stock alerts (`stock <= 5`).
- **Product Management (`/admin/products`, `/new`, `/[id]/edit`):** Search, category/status filters, React Hook Form + `zodResolver` forms with dynamic image URLs and variants, soft deletion (`isActive = false`) when referenced by orders, and reactivation.
- **Order Workflow (`/admin/orders`, `/admin/orders/[id]`):** Defaults to `PENDING`, supports search by order number or customer email, enforces allowed status transitions, restores stock on cancellation/rejection/return, and writes `SALE`/`REFUND` entries to `RevenueEntry`.
- **Users Directory (`/admin/users`):** Read-only list with joined dates and order counts (passwords are never exposed).
- **Review Moderation (`/admin/reviews`):** Delete inappropriate reviews with automatic product rating recalculation.

---

## Technology Stack

- **Framework:** Next.js 16.5.0 (App Router, Cache Components, Partial Prefetching)
- **Language:** TypeScript + React 19
- **Styling:** Tailwind CSS v4 + Manrope & DM Sans (`next/font/google`) + Lucide React icons
- **Database:** MongoDB Atlas + Mongoose
- **Authentication:** NextAuth v5 (`next-auth@beta`) with Credentials (`bcrypt`) + Google OAuth + JWT sessions
- **State Management:** Zustand (`persist` middleware)
- **Forms & Validation:** React Hook Form + Zod + `@hookform/resolvers`

---

## Folder Structure

```text
public/
  images/
    logo.svg
scripts/
  seed.ts
src/
  actions/          # Server Actions (auth, product, cart, order, review)
  app/
    (store)/        # Storefront pages (home, products, categories, cart, about, contact, terms)
    (auth)/         # Login and register pages
    (account)/      # Protected user pages (account, checkout, orders, wishlist)
    admin/          # Protected admin pages (dashboard, products, orders, users, reviews)
    api/            # App Router Route Handlers
  components/
    ui/             # Button, Input, Badge, ProductImage
    store/          # Navbar, Footer, ProductCard, Filters, Reviews, SessionSyncBridge
    cart/           # CartView
    orders/         # OrderStatusActionsClient, PrintOrderButton
    forms/          # LoginForm, RegisterForm, CheckoutForm, ProductForm, ProfileForm
    admin/          # AdminShell, RevenueChart, AdminProductRowActions, AdminReviewDeleteButton
  lib/
    mongodb.ts
    auth-helpers.ts
    order-status.ts
    date-ranges.ts
    shipping.ts
    services/       # product, cart, order, review, stats services
    stores/         # Zustand cart & wishlist stores + sync actions
    validations/    # Shared Zod schemas
  models/           # User, Product, Cart, Order, Review, RevenueEntry
  types/            # Shared TypeScript DTOs & NextAuth augmentation
  auth.ts
```

---

## Assignment 14 — State Management Explanation (Viva Notes)

1. **Why Zustand is used for cart and wishlist:**
   Zustand gives us a lightweight global store outside React component trees so the navbar badge, product cards, product details page, cart page, and checkout page all read the exact same live cart/wishlist state without prop drilling.
2. **Why simple local UI state stays inside components:**
   UI-only state such as mobile menu open/close, active image thumbnail index, selected product variant before adding to cart, or modal confirmation inputs only belongs to one component, so keeping it in `useState` keeps the global store small and predictable.
3. **Why Zustand does not require a global Context Provider:**
   Zustand stores are created as module-level hooks (`create(...)`) backed by external subscriptions (`useSyncExternalStore`). Components subscribe directly to the slices they need without wrapping the app in extra Context Providers or causing whole-tree re-renders.
4. **Why product prices and backend data must come from MongoDB:**
   Client `localStorage` can be edited in browser DevTools. During checkout (`placeOrderAction`), the server ignores any client-submitted prices or totals, re-fetches every product from MongoDB inside a transaction, and computes `subtotal`, `shippingFee`, and `total` strictly from database values.
5. **How guest cart persistence works:**
   Zustand's `persist` middleware stores guest cart items under `marketmint-cart` in `localStorage`. `hasHydrated` prevents React hydration mismatches by waiting until browser storage finishes rehydrating before showing live cart counts or checkout actions.
6. **How cart synchronization after login works:**
   `SessionSyncBridge` watches `useSession()` and Zustand `hasHydrated`. Once logged in, if `syncedUserId !== session.user.id`, it sends the guest cart once to `PUT /api/cart?mode=merge`, where the server merges matching `(productId, variant)` quantities, caps quantities at real stock, removes inactive/deleted items, saves the merged cart in MongoDB, and replaces the Zustand store with the returned database cart.
7. **Why the database is the source of truth for authenticated users:**
   While logged in, every cart update writes to MongoDB (`PUT /api/cart`) using a sequential counter to prevent out-of-order overwrites. On logout, local Zustand cart/wishlist stores are cleared so the next user on the same device sees nothing from the previous user, while the logged-out user's cart stays safely saved in MongoDB for when they log in from another browser.

---

## Setup & Installation

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your values (never commit `.env.local`):

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/marketmint?retryWrites=true&w=majority
AUTH_SECRET=your-generated-random-secret
AUTH_GOOGLE_ID=your-google-oauth-client-id
AUTH_GOOGLE_SECRET=your-google-oauth-client-secret
ADMIN_NAME=MarketMint Admin
ADMIN_EMAIL=admin@marketmint.example
ADMIN_PASSWORD=YourStrongAdminPassword123
```

Generate `AUTH_SECRET`:
```bash
npx auth secret
```

### 3. MongoDB Atlas Setup (Transactions Required)
- Create a free MongoDB Atlas cluster (Atlas replica sets support multi-document transactions used by checkout and order status transitions).
- Add your IP / `0.0.0.0/0` (for Vercel) under Network Access and create a database user.
- Paste the connection string into `MONGODB_URI` in `.env.local`.

### 4. Google OAuth Setup
- Go to Google Cloud Console -> APIs & Services -> Credentials -> Create OAuth 2.0 Client ID (Web application).
- Authorized JavaScript origins: `http://localhost:3000` (and your Vercel domain).
- Authorized redirect URIs:
  - `http://localhost:3000/api/auth/callback/google`
  - `https://<your-vercel-domain>/api/auth/callback/google`
- Put the Client ID and Client Secret into `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`.

### 5. Seed the Database
Place your `product.json` file in the project root (or `/data/product.json`), then run:
```bash
npm run seed
```
The seed script is non-destructive: it creates the initial `ADMIN` account from `ADMIN_*` environment variables if missing and imports products from `product.json` without duplicating existing records or overwriting stock.

### 6. Dedicated Evaluator / Viva Test Account Setup
Do not share personal or production passwords in source control. To create an evaluator account safely:
1. Temporarily set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env.local` (or register a normal customer account via `/register`).
2. Run `npm run seed` to provision the dedicated evaluator admin account in MongoDB.

---

## Commands

```bash
npm run dev        # Start local development server (http://localhost:3000)
npm run seed       # Seed admin user and product.json into MongoDB
npx tsc --noEmit   # Run TypeScript type check
npm run lint       # Run ESLint check
npm run build      # Create production build
npm run start      # Run production server locally
```

---

## Business Rules Reference

### Shipping Calculation (`src/lib/shipping.ts`)
- Orders with subtotal `>= ₹1,499` receive **Free Shipping (`₹0`)**.
- Orders with subtotal `< ₹1,499` have a flat **`₹79` Shipping Fee**.
- Applied identically in the cart summary, checkout summary, and server-side order creation.

### Order Status Transitions (`src/lib/order-status.ts`)

| Current Status | Next Status | Allowed Role | Stock Effect | Revenue Ledger |
|---|---|---|---|---|
| `PENDING` | `CONFIRMED` | `ADMIN` | None | None |
| `PENDING` | `REJECTED` | `ADMIN` | Restore stock | None |
| `PENDING` | `CANCELLED` | `USER` or `ADMIN` | Restore stock | None |
| `CONFIRMED` | `SHIPPED` | `ADMIN` | None | None |
| `CONFIRMED` | `REJECTED` | `ADMIN` | Restore stock | None |
| `CONFIRMED` | `CANCELLED` | `USER` or `ADMIN` | Restore stock | None |
| `SHIPPED` | `DELIVERED` | `ADMIN` | None (sets `deliveredAt`) | Create `SALE` (`+total`) |
| `DELIVERED` | `RETURN_REQUESTED` | `USER` (within 7 days) | None | None |
| `RETURN_REQUESTED` | `RETURNED` | `ADMIN` | Restore stock | Create `REFUND` (`-total`) |
| `RETURN_REQUESTED` | `RETURN_REJECTED` | `ADMIN` | None | None |

Terminal statuses (`CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED`) cannot transition further.

### Revenue Ledger & Timezone (`src/lib/date-ranges.ts`)
- All date windows use **Asia/Kolkata (IST, UTC+05:30)**.
- Refunds impact the calendar date on which the refund entry is recorded, not the original sale date.
- Unique compound index `{ order, type }` on `RevenueEntry` guarantees no duplicate `SALE` or `REFUND` entries.

### Rendering & Caching Strategies (Next.js 16 Cache Components)
- **Home (`/`), Categories (`/categories`), Product Details (`/products/[id]`):** Uses `'use cache'` with a 60-second revalidation profile (`cacheLife({ stale: 60, revalidate: 60, expire: 3600 })`) and cache tags (`products`, `categories`, `home`, `product-<id>`). Product details also exports `generateStaticParams()`.
- **Product Listing (`/products`):** Reads URL `searchParams` dynamically inside `<Suspense>` while product queries are cached for 60 seconds via `getCachedStorefrontProducts`.
- **Static Pages (`/about`, `/contact`, `/terms`):** Prerendered statically.
- **Cart (`/cart`):** Client-rendered from Zustand `localStorage`.
- **Authenticated User & Admin Routes (`/checkout`, `/orders`, `/account`, `/wishlist`, `/admin/*`):** Dynamic server-rendered behind `<Suspense>` and verified on every request against MongoDB.

---

## API Endpoints

| Endpoint | Methods | Access | Purpose |
|---|---|---|---|
| `/api/products` | `GET`, `POST` | Public / Admin | Query active products (or `?ids=...`) / Create product |
| `/api/products/[id]` | `GET`, `PUT`, `PATCH`, `DELETE` | Public / Admin | Get product / Update / Soft-delete or delete |
| `/api/products/[id]/reviews` | `GET` | Public | List verified reviews newest first |
| `/api/cart` | `GET`, `PUT` | Authenticated | Fetch or save/merge (`?mode=merge`) DB cart |
| `/api/wishlist` | `GET`, `PUT` | Authenticated | Fetch or save/merge DB wishlist IDs |
| `/api/orders` | `GET` | Authenticated | User's orders or admin all-orders (`?scope=all`) |
| `/api/orders/[id]` | `GET` | Owner or Admin | Single order details |
| `/api/admin/stats` | `GET` | Admin | Dashboard order, revenue, and stock metrics |

---

## Deployment on Vercel

1. Push the repository to GitHub (`https://github.com/RavalMunjal/MarketMint-Eco.git`).
2. Import the repository into Vercel.
3. Add all environment variables from `.env.example` in Vercel Project Settings -> Environment Variables.
4. Set `AUTH_URL` (if required by your domain) and add the production Google OAuth callback URL (`https://<your-domain>/api/auth/callback/google`).
5. Deploy and run `npm run seed` locally once pointing to your Atlas `MONGODB_URI` so initial admin and catalog records exist.

---

## Screenshots & Testing Status

- **TypeScript (`npx tsc --noEmit`), ESLint (`npm run lint`), and Production Build (`npm run build`):** Verified passing.
- **Storefront & Admin Screenshots:** Not yet captured because `.env.local` (`MONGODB_URI`) and `product.json` have not been populated in this environment yet. Once seeded locally, capture screenshots of `/` , `/products`, `/cart`, `/checkout`, `/orders`, `/admin`, and `/admin/orders` and place them under `docs/screenshots/`.

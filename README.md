# WholeMart Ecommerce

A full-stack Next.js ecommerce application with a public storefront, persistent guest cart, authenticated account area, and separate admin panel.

## Features

- Storefront, product search/filter/pagination, category browsing, product details and reviews
- Zustand guest cart and wishlist persisted in `localStorage`
- Database cart merge after login and checkout from database stock/prices
- Credentials authentication with MongoDB-backed sessions
- Account order history, cancellation and return requests
- Admin dashboard, order workflow, product management and user list
- MongoDB/Mongoose models, route handlers, server authorization and shared order transition rules

## Tech Stack

- Next.js App Router, React, TypeScript, Tailwind CSS
- MongoDB and Mongoose
- Custom credentials authentication backed by MongoDB
- Zustand with persistence
- React Hook Form and Zod
- Server Components, Server Actions support, and Route Handlers

## Setup

1. Copy `.env.example` to `.env.local`.
2. Set `MONGODB_URI` to a local MongoDB or MongoDB Atlas database.
3. Set a strong `AUTH_SECRET` and optional Google provider values.
4. Install dependencies:
   ```bash
   npm install
   ```
5. Seed products and create the test admin:
   ```bash
   npm run seed
   ```
   To create or reset only the test admin account without changing product data:
   ```bash
   npm run seed:admin
   ```
6. Start the app:
   ```bash
   npm run dev
   ```

## Testing Admin

- Email: `admin@wholemart.local`
- Password: `Admin@123`

These values are configurable through `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`.

## State Management

Zustand owns cart and wishlist UI state. The cart is persisted in `localStorage` for guests, so refreshes preserve shopping state without a provider. After login, guest cart items merge with the database cart and the database becomes the source of truth. Later cart changes update both local state and the database. Logout clears only the local cart. Product details and catalog data remain server-fetched MongoDB data rather than Zustand state.

## Order Statuses

`PENDING -> CONFIRMED -> SHIPPED -> DELIVERED`

Allowed alternatives:

- `PENDING` or `CONFIRMED` -> `CANCELLED`
- `PENDING` or `CONFIRMED` -> `REJECTED`
- `DELIVERED` -> `RETURN_REQUESTED` (within 7 days)
- `RETURN_REQUESTED` -> `RETURNED` or `RETURN_REJECTED`

The transition map is shared between user/admin UI and server status validation. Terminal statuses cannot change further.

## Revenue

Revenue is recorded in a ledger:

- `DELIVERED`: positive `order.total` sale entry
- `RETURNED`: negative `order.total` refund entry
- Pending, confirmed, shipped, cancelled and rejected orders do not count as revenue

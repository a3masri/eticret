# Firebase Start Guide

This project is now wired for Firebase SDK usage:

- Client SDK: `src/lib/firebase-client.ts`
- Admin SDK: `src/lib/firebase-admin.ts`
- Env config: `.env`

## 1) Finish environment variables

In `.env`, fill:

- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY`

Get them from:

Firebase Console -> Project settings -> Service accounts -> Generate new private key.

> Important: keep these server keys private (never expose in client code).

## 2) Enable services in Firebase console

Enable these products:

- Authentication (Email/Password)
- Firestore Database
- Storage

## 3) Firestore suggested starter collections

- `users/{uid}`: name, email, role, createdAt
- `sellers/{sellerId}`: userId, storeName, status
- `categories/{categoryId}`: name, slug
- `products/{productId}`: sellerId, categoryId, title, price, stock, isActive
- `carts/{uid}`: items[]
- `orders/{orderId}`: buyerId, status, subtotal, createdAt

## 4) Basic Firestore security rule direction

- Public read: active products and categories
- Buyer: read/write own user doc, own cart, own addresses, own orders
- Seller: write only own products/orders
- Admin: full access

Use custom claims or `users/{uid}.role` checks.

## 5) Minimal usage examples

### Client side

```ts
import { firebaseAuth, firebaseDb, firebaseStorage } from "@/lib/firebase-client";
```

### Server side (API routes/actions)

```ts
import { adminAuth, adminDb, adminStorage } from "@/lib/firebase-admin";
```

## 6) Recommended next migration steps (from Prisma)

1. Move auth to Firebase Auth (keep roles in Firestore `users` docs).
2. Move product/category reads to Firestore first.
3. Move cart + checkout flow.
4. Remove Prisma after all reads/writes are migrated.


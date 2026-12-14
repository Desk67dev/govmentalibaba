# Firestore Security Specification

## 1. Data Invariants
1. **Admin-Only CMS Mutation**: `siteConfig`, `products`, and `categories` are publicly readable for storefront visitors, while `create`, `update`, and `delete` are strictly restricted to verified Admins (`isAdmin()`).
2. **Identity Integrity & No Self-Assigned Roles**: Regular users cannot create or modify `/admins/{uid}`, and cannot inject `role` or `isAdmin` fields into `/users/{uid}`.
3. **PII Isolation**: User email addresses reside exclusively under `/users/{userId}/private/{docId}` readable/writable only by `isOwner(userId)` or `isAdmin()`.
4. **Order Ownership & Terminal State Locking**: Orders belong to `request.auth.uid`, enforce `createdAt == request.time`, and once `status == 'completed'`, regular users cannot alter the order.
5. **Path ID & String Size Guards**: Every document ID matches `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), and every string/list enforces explicit size boundaries.

## 2. Dirty Dozen Adversarial Payloads
1. Unauthenticated `write` to `/siteConfig/main` (Must fail: `PERMISSION_DENIED`).
2. Non-admin verified user `update` to `/products/prod-1` (Must fail: `PERMISSION_DENIED`).
3. Non-admin user attempting to self-grant admin by writing `/admins/{uid}` (Must fail: `PERMISSION_DENIED`).
4. Shadow field injection (`isAdmin: true`) inside `/users/{uid}` create payload (Must fail: `PERMISSION_DENIED`).
5. Spoofed admin email without `email_verified: true` attempting `/siteConfig/main` update (Must fail: `PERMISSION_DENIED`).
6. Non-owner reading `/users/{otherUid}/private/info` PII document (Must fail: `PERMISSION_DENIED`).
7. Oversized `siteTitle` (`> 140` chars) on `/siteConfig/main` even by admin (Must fail: `PERMISSION_DENIED`).
8. Invalid hex `primaryColor` (`"javascript:alert(1)"`) on `/siteConfig/main` (Must fail: `PERMISSION_DENIED`).
9. Malicious oversized document ID (`1500` chars) on `/products/{badId}` (Must fail: `PERMISSION_DENIED`).
10. Unbounded array (`subcategories` > 20 items) on `/categories/cat1` (Must fail: `PERMISSION_DENIED`).
11. Order creation with forged `userId != request.auth.uid` (Must fail: `PERMISSION_DENIED`).
12. Regular user updating an already `completed` order or changing `createdAt` (Must fail: `PERMISSION_DENIED`).

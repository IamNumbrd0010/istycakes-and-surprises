# Firestore Security Specification

## 1. Data Invariants
1. Customers can browse public storefront collections (`business`, `products`, `categories`, `themes`, `homepage`, `bespokeOptions`, `deliverySettings`, approved `reviews`, visible `gallery`) without signing in.
2. Customers can submit orders (`orders`), initial CRM records (`customers`), pending reviews (`reviews`), and new-order notifications (`notifications`) without creating an account, strictly validated against field allowlists, data types, bounded arrays/strings, server timestamps, and safe initial statuses (`New Order`, `pending`, `isRead == false`).
3. Customers can NEVER read, list, update, or delete private collections (`orders`, `customers`, `staff`, `staffInvites`, `roles`, `notifications`, `activityLogs`).
4. Promotion codes (`promotions/{promoId}`) allow single-document `get` by exact uppercase code for checkout validation, while bulk `list` and writes are restricted to authorized staff.
5. Staff access requires a verified Firebase Auth user (`email_verified == true`) who is either the bootstrapped owner (`abdulsalamjamiu10@gmail.com`) or has an active (`isActive == true`) record in `/staff/{uid}` with the required granular permission.
6. Staff cannot grant themselves extra permissions or `isOwner: true`. Claiming an invite in `/staff/{uid}` must match the exact `permissions`, `roleId`, `roleName`, and `isActive` from `/staffInvites/{emailLower}` with `isOwner == false`.
7. Activity logs (`activityLogs`) are append-only for authorized staff (`actorUid == request.auth.uid`), never modifiable or deletable except by the owner.

## 2. Adversarial Payloads Blocked
1. Unauthenticated `list` on `/orders` -> `PERMISSION_DENIED`.
2. Unauthenticated `get` on `/customers/{id}` -> `PERMISSION_DENIED`.
3. Order `create` with `status: "Payment Confirmed"` or `status: "Completed"` -> `PERMISSION_DENIED` (must be `"New Order"`).
4. Order `create` with shadow field `isPaid: true` or `adminOverride: true` -> `PERMISSION_DENIED` (`hasOnly` rejects).
5. Order `create` with forged `createdAt` timestamp != `request.time` -> `PERMISSION_DENIED`.
6. Review `create` by customer with `status: "approved"` -> `PERMISSION_DENIED` (must be `"pending"`).
7. Staff `create` by invited user attempting `isOwner: true` or extra permissions -> `PERMISSION_DENIED`.
8. Staff member without `manage_staff` updating their own `/staff/{uid}` `permissions` array -> `PERMISSION_DENIED`.
9. Non-owner staff updating an owner's `/staff/{ownerUid}` record -> `PERMISSION_DENIED`.
10. Unverified email (`email_verified == false`) matching owner email -> `PERMISSION_DENIED`.
11. Document ID longer than 128 chars or containing invalid path chars -> `PERMISSION_DENIED`.
12. `activityLogs` update/tampering by staff -> `PERMISSION_DENIED`.

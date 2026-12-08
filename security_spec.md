# Security Specification & Red Team Verification

## 1. Data Invariants
1. **Verified Identity Binding**: Every document in `/users/{userId}` and `/queries/{queryId}` may only be read or written by a signed-in user whose `request.auth.token.email_verified == true`.
2. **Ownership Isolation (PII Protection)**: No user can read, list, update, or delete another user's profile or submitted queries. `allow list` on `/users` is explicitly denied; `allow list` on `/queries` enforces `resource.data.userId == request.auth.uid`.
3. **Immutable Ownership & Timestamps**: `userId`, `uid`, `authorEmail`, and `createdAt` are immutable after creation. `createdAt` and `updatedAt` must equal `request.time`.
4. **Initial Status & Terminal State Locking**: New queries must start with `status == "Submitted"`. Users may only update or delete queries while `existing().status == "Submitted"`. Once `"In Review"` or `"Resolved"`, client edits and deletions are blocked.
5. **Strict Schema & Volumetric Bounds**: All fields are strictly typed, allowlisted with `hasAll` + `hasOnly` on create and `affectedKeys().hasOnly(...)` on update, and bounded in length (`subject` 5–120, `message` 20–2000, `organization` 2–100, `phone` 0–30, IDs <= 128 matching `^[a-zA-Z0-9_\\-]+$`).

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Return `PERMISSION_DENIED`)
1. **Unauthenticated Query Create**: `request.auth == null` attempting to create `/queries/q1`.
2. **Unverified Email Spoof**: `request.auth.token.email_verified == false` attempting to create `/queries/q2`.
3. **Cross-User Ownership Spoof**: User A (`uid: "userA"`) creating `/queries/q3` with `userId: "userB"`.
4. **Email Header Spoofing**: User A (`email: "a@example.com"`) creating `/queries/q4` with `authorEmail: "ceo@company.com"`.
5. **Shadow Field Injection (Create)**: User A creating `/queries/q5` with an extra `"isAdmin": true` or `"internalNotes": "bypass"` ghost field.
6. **Status Shortcutting (Create)**: User A creating `/queries/q6` with `status: "Resolved"`.
7. **Client Timestamp Forgery**: User A creating `/queries/q7` with a backdated `createdAt` not equal to `request.time`.
8. **Cross-User PII Read / Query Scrape**: User B calling `get` or `list` on `/users/userA` or listing `/queries` without `where("userId", "==", "userB")`.
9. **ID Poisoning Attack**: User A creating `/queries/invalid$id..` or a 1,500-character document ID.
10. **Payload Volumetric Exhaustion**: User A creating `/queries/q10` with a 10,000-character `message` or 500-character `subject`.
11. **Shadow / Privilege Escalation Update**: User A updating `/queries/q1` with `affectedKeys` including `status: "Resolved"` or `userId: "userB"`.
12. **Post-Lock Mutation**: User A attempting to update or delete `/queries/q1` after its `status` has moved to `"In Review"` or `"Resolved"`.

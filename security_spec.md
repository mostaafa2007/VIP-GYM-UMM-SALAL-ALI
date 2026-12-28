# FITNESS ONE GYM — Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Default-Deny Safety Net**: Every Firestore path not explicitly allowed returns `PERMISSION_DENIED`.
2. **Verified Admin RBAC**: Administrative writes and PII reads require `request.auth != null`, `request.auth.token.email_verified == true`, AND either the bootstrapped owner email (`engcybers@gmail.com`) or an existing document at `/admins/$(request.auth.uid)`.
3. **No Self-Assigned Roles**: Non-super-admin users cannot create, elevate, or alter documents in `/admins/{uid}`.
4. **PII Isolation**: `/membership_inquiries` and `/contact_messages` allow strictly validated public `create` (forced `status == 'new'`, `internalNotes == ''`, server timestamp `request.time`). Zero public `get`, `list`, `update`, or `delete`.
5. **Strict Key & Size Enforcement**: Every `create` verifies `hasAll` and `hasOnly` (no shadow/ghost fields); every `update` runs its `isValid[Entity]` helper plus `affectedKeys().hasOnly(...)` action allowlist. Every string has explicit `.size()` bounds.
6. **Immutable Audit Trail**: `/activity_logs` allows admin-only `get`, `list`, and `create` (with `actorUid == request.auth.uid` and `createdAt == request.time`), and forbids `update` and `delete`.
7. **ID Poisoning Guard**: Every single-document operation (`get`, `create`, `update`, `delete`) enforces `isValidId(docId)` (`^[a-zA-Z0-9_\\-]+$`, max 128 chars).

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Self-Privilege Escalation**: Non-admin POSTs `/admins/attacker` with `{ uid: "attacker", role: "super_admin" }`.
2. **Email Spoofing**: Unverified token (`email_verified: false`) with `email: "engcybers@gmail.com"` attempts to read `/membership_inquiries`.
3. **Public PII Read**: Unauthenticated client runs `getDocs(collection(db, 'membership_inquiries'))`.
4. **Shadow Field Injection on Inquiry**: Public client creates `/membership_inquiries/inq-1` with extra ghost field `isAdminApproved: true`.
5. **Status Bypass on Create**: Public client creates `/membership_inquiries/inq-2` with `status: "confirmed"` instead of `"new"`.
6. **Client Timestamp Forgery**: Public client submits `createdAt: "2020-01-01T00:00:00Z"` instead of `serverTimestamp()`.
7. **Oversized Denial-of-Wallet Payload**: Public client submits `message` of 10,000 characters.
8. **Poisoned Document ID**: Client attempts `setDoc(doc(db, 'membership_inquiries', 'a'.repeat(500)), ...)`.
9. **Unauthorized Membership Price Tampering**: Signed-in non-admin attempts `updateDoc(doc(db, 'membership_plans', 'monthly'), { price: '0' })`.
10. **Audit Log Tampering**: Admin attempts `updateDoc` or `deleteDoc` on `/activity_logs/log-1`.
11. **Array Poisoning on Benefits**: Admin tries to create a membership plan with `benefitsEn` containing 50 items.
12. **Public Settings Overwrite**: Unauthenticated client tries to overwrite `/settings/business` phone or WhatsApp number.

# Flashly Courier Accounts & Referral Tracking Security Spec

## 1. Data Invariants
1. Every `/couriers/{uid}` document belongs strictly to Firebase Auth UID `{uid}` (`uid == request.auth.uid`, `email_verified == true`), and contains private PII (`phone`, `email`, `woltId`). Only the owning courier or a verified Fleet Admin (`flashfleet6@gmail.com` or `/admins/{uid}`) may read it.
2. Every `/couriers/{uid}` creation must atomically create `/ref_codes/{refCode}` (`existsAfter` + `getAfter` verifies `ownerUid == uid`) so every courier account owns an immutable, collision-free referral code.
3. `/ref_codes/{refCode}` exposes only non-PII lookup fields (`refCode`, `ownerUid`, `ownerFirstName`, `createdAt`) on single-document `get` (no `allow list` scraping) so referral links `?ref=CODE` resolve accurately.
4. Every `/referrals/{referralId}` document must reference an existing `/ref_codes/{inviterCode}` whose `ownerUid` matches `inviterUid`. New referral creations must start at `status == 'registered'` and `bonusAzn == 0` with server timestamps (`createdAt == request.time`, `updatedAt == request.time`).
5. Couriers cannot elevate privileges, edit another user's profile, edit `/admins`, or self-approve referral bonuses (`status == 'completed'`, `bonusAzn == 5`). Only verified Admins may update referral bonus status or delete records.

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Courier Read**: `get /couriers/uid123` with `auth: null`.
2. **Cross-User PII Snooping**: `get /couriers/victimUid` as `auth: { uid: 'attackerUid', email_verified: true }`.
3. **Courier Collection Scraping**: `list /couriers` as non-admin signed-in user.
4. **Unverified Email Spoofing Admin**: `list /couriers` as `{ email: 'flashfleet6@gmail.com', email_verified: false }`.
5. **Self-Assigned Admin Escalation**: `create /admins/attackerUid` as normal courier.
6. **Shadow Field Injection on Courier Profile**: `create /couriers/uid1` with `{ ..., isAdmin: true }`.
7. **Orphaned Courier Account (Missing Atomic Code)**: `create /couriers/uid1` without batch-creating `/ref_codes/{refCode}`.
8. **Referral Code Hijacking**: `create /ref_codes/FLASHLY-ALI92` when `/ref_codes/FLASHLY-ALI92` already exists or `ownerUid != request.auth.uid`.
9. **Fake Inviter Spoofing**: `create /referrals/evt1` where `inviterUid` does not match `ref_codes/{inviterCode}.ownerUid`.
10. **Self-Approved Bonus Fraud on Create**: `create /referrals/evt2` with `status: 'completed', bonusAzn: 5`.
11. **Courier Self-Updating Bonus Status**: `update /referrals/evt1` (`status: 'completed', bonusAzn: 5`) signed in as the inviter courier (`inviterUid`).
12. **Timestamp Tampering / Resource Poisoning**: `create /referrals/evt3` with client-backdated `createdAt` or `inviteeName` exceeding 50 characters or `ref_codes` `list` query.

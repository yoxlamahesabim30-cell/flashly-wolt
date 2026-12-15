# Flashly Courier Accounts, Earnings & Referral Tracking Security Spec

## 1. Data Invariants
1. Every `/couriers/{uid}` document belongs strictly to Firebase Auth UID `{uid}` (`uid == request.auth.uid`), supporting both Google Sign-In and Courier ID + Password Sign-In. Only the owning courier or a verified Fleet Admin (`email_verified == true` and `flashfleet6@gmail.com` or `/admins/{uid}`) may read it.
2. Every `/couriers/{uid}` creation must atomically create `/ref_codes/{refCode}` (`existsAfter` + `getAfter` verifies `ownerUid == uid`), and if `woltId` is set it must atomically create `/wolt_id_registry/{woltId}` (`existsAfter` + `getAfter` verifies `ownerUid == uid`), preventing duplicate Wolt ID registrations or impersonation.
3. Once a courier's `woltId` is set in `/couriers/{uid}`, the courier cannot arbitrarily reassign it to another courier's Wolt ID; only a verified Fleet Admin may reassign it.
4. `/ref_codes/{refCode}` exposes only non-PII lookup fields on single-document `get`; `/wolt_id_registry/{woltId}` exposes only ownership binding on single-document `get` (no unauthenticated `list`).
5. Every `/earnings/{entryId}` entry may ONLY be created, updated, or deleted by a verified Fleet Admin. Couriers may `get` / `list` ONLY earnings documents whose `woltId` strictly matches their own bound `/couriers/{request.auth.uid}.data.woltId`.
6. Every `/referrals/{referralId}` document must reference an existing `/ref_codes/{inviterCode}` whose `ownerUid` matches `inviterUid`, starting at `status == 'registered'` and `bonusAzn == 0`. Only verified Admins may approve `+5 AZN` bonuses.

## 2. Attack Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Courier or Earnings Read**: `get /couriers/uid123` or `list /earnings` with `auth: null`.
2. **Cross-User Earnings Snooping**: `list /earnings` where `woltId == '999999'` when signed-in courier has `woltId == '847392'`.
3. **Wolt ID Hijacking via Profile Update**: Courier A (`woltId: '847392'`) updates `/couriers/{uidA}` setting `woltId: '111111'` to read Courier B's earnings.
4. **Courier Self-Crediting Earnings**: Signed-in courier attempts `create /earnings/847392_2026-12-15` with `{ netAzn: 500 }`.
5. **Unverified Admin Spoof**: Sign in with synthetic password email or unverified email matching admin string trying `list /couriers` or `create /earnings/...`.
6. **Duplicate Wolt ID Claim**: Courier B attempts `create /wolt_id_registry/847392` when `/wolt_id_registry/847392` already exists.
7. **Shadow Field Injection / Bounds Overflow**: `create /earnings/e1` with `{ ordersCount: 999999 }` or `{ extraFlag: true }`.
8. **Self-Approved Referral Bonus**: `update /referrals/evt1` (`status: 'completed', bonusAzn: 5`) as non-admin courier.

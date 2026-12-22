# Karmakura Firestore Security Specification

## 1. Data Invariants
1. **Strict Private Ownership**: Every document under `/users/{userId}`, `/users/{userId}/readings/{readingId}`, and `/users/{userId}/empowermentLogs/{logId}` is strictly private to the authenticated, email-verified user whose `request.auth.uid == userId`. No cross-user reads or collection-wide `list` on `/users` are permitted.
2. **Master Gate Relational Integrity**: Subcollection documents (`readings`, `empowermentLogs`) require the parent `/users/{userId}` document to exist before creation.
3. **Immutable Identity & Server Timestamps**: `uid`, `userId`, and `createdAt` cannot be forged or mutated after creation. All `createdAt` and `updatedAt` fields must strictly equal `request.time`.
4. **Strict Payload Boundaries**: Every string and array enforces explicit `.size()` ceilings matching `firebase-blueprint.json` to prevent resource exhaustion and shadow-field injection.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Profile Read**: `GET /users/uid_victim` with `auth == null`.
2. **Cross-User Profile Read (PII/DOB Leak)**: `GET /users/uid_victim` as `uid_attacker`.
3. **Blanket Users List Scrape**: `LIST /users` as any signed-in user.
4. **Unverified Email Write**: `CREATE /users/uid_1` with `auth.token.email_verified == false`.
5. **Identity Spoofing on Create**: `CREATE /users/uid_1` with `uid: "uid_other"`.
6. **Shadow Field Injection**: `CREATE /users/uid_1` including extra field `isAdmin: true` or `role: "superadmin"`.
7. **Client Timestamp Forgery**: `CREATE /users/uid_1` with backdated `createdAt: "2020-01-01T00:00:00Z"`.
8. **ID Poisoning**: `CREATE /users/uid_1/readings/invalid$id!with/slash` or 200-char document ID.
9. **Orphan Subcollection Write**: `CREATE /users/uid_1/readings/r1` when `/users/uid_1` does not exist.
10. **Immutable Field Tampering**: `UPDATE /users/uid_1` changing `createdAt` or `uid`.
11. **Value Poisoning / Oversized String**: `UPDATE /users/uid_1` setting `bio` to a 5,000-character string or `deepPasses` to `-5` or `999999`.
12. **Array Overflow Attack**: `CREATE /users/uid_1/readings/r2` with `numbers` array containing 50 elements or non-string entries.

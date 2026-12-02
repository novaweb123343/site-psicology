# Security Specification & Payload Audit

## Data Invariants
1. Only a Google-authenticated user with verified email `omendasuavida123@gmail.com` (`request.auth.token.email_verified == true && request.auth.token.email == 'omendasuavida123@gmail.com'`) can create or update `/site_config/profile`.
2. Public visitors may read `/site_config/profile` (`get` only; `list` is disabled to prevent collection scraping).
3. Every write must pass `isValidClinicProfile(incoming())` checking exact required/allowed keys, string types, length bounds, `updatedByUid == request.auth.uid`, and `updatedAt == request.time`.
4. All other Firestore paths and collections are denied by default (`match /{document=**} { allow read, write: if false; }`).

## Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated write to `/site_config/profile`.
2. Authenticated write from a different verified Gmail account (e.g., `attacker@gmail.com`).
3. Spoofed admin email with `email_verified: false`.
4. Shadow field injection (`isAdmin: true` or `role: "superadmin"`).
5. Missing required field (`nome` omitted).
6. Oversized `nome` exceeding 120 characters (resource exhaustion).
7. Oversized `heroPhotoUrl` exceeding 250,000 characters.
8. Invalid type (`crp: 12345` integer instead of string).
9. Spoofed `updatedByUid` not matching `request.auth.uid`.
10. Client-forged `updatedAt` not matching `request.time`.
11. Write to an unauthorized document ID (`/site_config/other_doc` or invalid ID characters).
12. `list` query against `/site_config` or delete attempt on `/site_config/profile`.

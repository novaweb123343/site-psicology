# Security Specification & TDD Plan

## 1. Data Invariants
1. **Admin Authority**: Only verified Google accounts matching `omendasuavida123@gmail.com` (`email_verified == true`) or holding a trusted `/admins/{uid}` document can modify `/clinics/{clinicId}` or read/list/update/delete `/appointments/{appointmentId}`.
2. **Public Profile Boundary**: `/clinics/default` contains only public professional copy and safe image URLs (`https://...` or relative `/assets/...` / `/src/assets/...`). Visitors cannot list or mutate clinics.
3. **PII Isolation**: `/appointments/{appointmentId}` stores visitor contact details (`fullName`, `email`, `phone`). Only verified admins can execute `get` or `list`. Public visitors may only `create` a strictly validated document starting with `status == 'new'` and server timestamps.
4. **No Self-Assigned Roles**: Client SDKs can never create, update, or delete `/admins/{userId}`.
5. **Secret Isolation**: Private third-party API keys (`WEB3FORMS_ACCESS_KEY`, `HCAPTCHA_SECRET_KEY`) reside exclusively in server-side `process.env` inside `server.ts` and are never exposed to the browser bundle or API responses.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return `PERMISSION_DENIED`)
1. Unauthenticated `update` on `/clinics/default` with `{ name: "Hacked" }`.
2. Signed-in non-admin `update` on `/clinics/default` with `{ bio: "Injected" }`.
3. Spoofed admin email with `email_verified: false` reading `/appointments`.
4. Public `list` query on `/appointments` attempting to scrape visitor emails and phones.
5. Public `create` on `/appointments/bad$id!` (invalid ID poisoning).
6. Public `create` on `/appointments/req1` with shadow field `{ ..., isAdmin: true }`.
7. Public `create` on `/appointments/req2` shortcutting state `{ ..., status: "scheduled" }`.
8. Public `create` on `/appointments/req3` with forged timestamp `{ ..., createdAt: "2020-01-01T00:00:00Z" }`.
9. Public `create` on `/appointments/req4` with oversized `fullName` (101+ chars).
10. Public `create` on `/appointments/req5` with invalid `sessionFormat: "Unknown"`.
11. Admin `update` on `/clinics/default` with `portraitUrl: "javascript:alert(1)"`.
12. Signed-in user `create` on `/admins/{ownUid}` with `{ email: "attacker@example.com", role: "admin" }`.

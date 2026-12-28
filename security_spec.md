# Security Specification — MWC NU Caringin Firestore Rules

## 1. Data Invariants
1. **Default-Deny Baseline**: Every unspecified collection and subcollection is explicitly denied read and write (`match /{document=**} { allow read, write: if false; }`).
2. **Verified Admin Identity**:
   - Bootstrapped superadmin: `request.auth.token.email == 'rocky.sastradjumena@gmail.com' && request.auth.token.email_verified == true`.
   - Delegated admins: Verified signed-in users whose UID exists in `/admins/{uid}` (`exists(/databases/$(database)/documents/admins/$(request.auth.uid))`).
   - Superadmins can manage `/admins/{uid}` records; delegated `editor` admins can manage news, agenda, and aspirasi status, but cannot elevate roles or add other admins.
3. **News & Publications (`/mwcnu_news/{newsId}`)**:
   - Public users may `get` and `list` only documents where `resource.data.status == 'published'`.
   - Verified admins may read drafts and execute `create`, `update`, and `delete`.
   - On `create`: `authorUid == request.auth.uid`, `createdAt == request.time`, `updatedAt == request.time`, strict allowed keys, bounded lengths, bounded `isi` array (`1..25` items, first element string), valid category and slug pattern.
   - On `update`: `authorUid` and `createdAt` remain immutable; `updatedAt == request.time`; `affectedKeys().hasOnly(...)` restricts writable fields.
4. **Agenda (`/mwcnu_agenda/{agendaId}`)**:
   - Public users may `get` and `list` agenda records (contains no PII).
   - Verified admins only may `create`, `update`, and `delete`, enforcing `isValidAgenda(incoming())`, immutable `authorUid`/`createdAt`, and server `updatedAt == request.time`.
5. **Aspirasi Inbox (`/mwcnu_aspirasi/{aspirasiId}`)**:
   - Contains PII (`nama`, `kontak`). Strictly zero public read/list/update/delete access.
   - Public `create` is allowed only with `status == 'baru'`, `catatanAdmin == ''`, `createdAt == request.time`, `updatedAt == request.time`, and exact bounded keys.
   - Verified admins only may `get`, `list`, `update` (only `status`, `catatanAdmin`, `updatedAt`), and `delete`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return `PERMISSION_DENIED`)
1. **Unauthenticated news creation**: Anonymous client attempts `create /mwcnu_news/test-1`.
2. **Email spoofing without verification**: Token carries `email: 'rocky.sastradjumena@gmail.com'` with `email_verified: false`.
3. **Public reading draft news**: Unauthenticated user queries `/mwcnu_news` without `where('status', '==', 'published')` or gets a `draft` document.
4. **Public reading aspirasi PII**: Non-admin authenticated user attempts `list /mwcnu_aspirasi`.
5. **Shadow field injection on news create**: Admin submits valid news plus ghost key `isSuperFeatured: true`.
6. **Self-assigned admin escalation**: Regular signed-in user attempts `create /admins/{ownUid}` with `role: 'superadmin'`.
7. **Editor escalating own role**: Delegated `editor` admin attempts `update /admins/{ownUid}` setting `role: 'superadmin'`.
8. **ID poisoning attack**: Attacker targets `/mwcnu_news/` with a 200-char ID or invalid characters (`../bad$id`).
9. **Aspirasi status forging on submit**: Public user creates aspirasi with `status: 'selesai'` or non-empty `catatanAdmin`.
10. **Immutable timestamp tampering**: Admin updates news while altering `createdAt` or passing client timestamp instead of `request.time`.
11. **Array flooding on news body**: Admin submits `isi` with 100 paragraphs (> max 25).
12. **Author UID spoofing**: Admin creates news with `authorUid` set to another user's UID.

## 3. Red Team Audit Checklist
- Master Gate & global catch-all deny: PASS
- Validation helpers on every create & update (no `existing()`/`diff()` inside helpers): PASS
- `isValidId()` on single-doc target operations (not on `list`): PASS
- `affectedKeys().hasOnly(...)` on every update action branch: PASS
- `email_verified == true` enforced on every email check and admin write: PASS
- PII (`mwcnu_aspirasi`, `admins`) strictly restricted from public/non-admin reads: PASS
- Server timestamp `request.time` enforced on `createdAt` and `updatedAt`: PASS
- Bounded arrays (`isi.size() <= 25`) with first-element type check: PASS

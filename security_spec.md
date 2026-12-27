# Security Specification & Data Invariants

## 1. Data Invariants
1. Every document inside `/workspaces/{ownerId}` and its subcollections (`candidates`, `voters`, `printLogs`) MUST be owned exclusively by `ownerId`, and `request.auth.uid == ownerId`.
2. Write operations require an authenticated, email-verified user (`request.auth != null && request.auth.token.email_verified == true`).
3. Every single-document path ID (`ownerId`, `candidateId`, `voterId`, `logId`) MUST pass `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
4. Subcollection writes require the parent `/workspaces/{ownerId}` document to exist (Master Gate), preventing orphaned sub-resources.
5. `ownerId` and `createdAt` are immutable after creation.
6. Every document write enforces exact required keys (`hasAll`) and exact allowed keys (`hasOnly`) to block shadow fields.
7. String lengths and image data sizes match `firebase-blueprint.json` verbatim (e.g., `logoUrl <= 65000`, `voterNo <= 40`, `notes <= 300`).
8. List queries on subcollections are strictly gated by `isOwner(ownerId)` so cross-tenant scraping is mathematically impossible.
9. `printLogs` are append-only audit records (no client update or delete allowed).

## 2. The Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Cross-tenant read**: User B attempts `get /workspaces/userA/voters/voter-1`.
2. **Cross-tenant list**: User B attempts `list /workspaces/userA/voters`.
3. **Owner ID spoofing**: User A writes `/workspaces/userA/voters/v1` with `ownerId: "userB"`.
4. **Shadow field injection**: User A creates a `WorkspaceBrand` containing extra field `isSuperAdmin: true`.
5. **Unverified email write**: User with `email_verified: false` attempts to write a voter record.
6. **ID poisoning**: User A creates `/workspaces/userA/voters/<150-char string>`.
7. **Oversized image blob**: User A sets `logoUrl` to a 100KB string exceeding `65000`.
8. **Invalid color hex**: User A sets `primaryColor` to `"javascript:alert(1)"`.
9. **Immutable owner mutation**: User A updates a voter changing `ownerId` or `createdAt`.
10. **Invalid enum**: User A sets voter `gender` to `"unknown_value"`.
11. **Out-of-bounds printCount**: User A sets voter `printCount` to `-5` or `999999`.
12. **Tampering printLogs**: User A attempts to update or delete an existing `printLogs` document.

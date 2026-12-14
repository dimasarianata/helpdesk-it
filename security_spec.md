# Security Specification — HelpDesk IT

## 1. Data Invariants
1. Every document ID in `users`, `tickets`, `responses`, and `activity_logs` must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.
2. Users cannot assign themselves an `admin` or `helpdesk` role during self-registration (only `role: 'user'`, unless matching the verified bootstrap admin email).
3. Users cannot modify their own `role` or `active` status on `/users/{userId}`.
4. A user with `role: 'user'` can only read/list tickets where `ownerId == request.auth.uid`, and can only create tickets with `status: 'Open'`, `assigneeId: null`, `resolutionNote: ''`, `responseCount: 0`, and server timestamps.
5. Responses under `/tickets/{ticketId}/responses/{responseId}` are strictly scoped via parent ticket ownership (`ownerId == uid`) or staff (`helpdesk` / `admin`), and cannot be appended once the parent ticket reaches `Closed` status.
6. System activity logs (`/activity_logs`) can only be read/listed by `admin`.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read on `/tickets` or `/users`.
2. User self-registration with `role: 'admin'` on `/users/{uid}`.
3. User updating their own `/users/{uid}` document to change `role` from `'user'` to `'admin'`.
4. Admin attempting to update their own `role` field on `/users/{adminUid}`.
5. User A reading or listing User B's ticket (`ownerId != uid`).
6. User creating a ticket with `ownerId` spoofed to another UID.
7. User creating a ticket directly in `status: 'Resolved'` or with extra shadow field `isUrgentOverride: true`.
8. User updating their own ticket's `status` or `resolutionNote`.
9. Inactive user (`active: false`) creating a ticket or response.
10. Helpdesk user listing `/users` (PII email isolation) or updating `/users/{id}`.
11. Helpdesk or User posting a response to a `Closed` ticket.
12. Helpdesk or User reading `/activity_logs`.

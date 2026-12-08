# Worked Example 2: Payments & Webhook Worker (Distributed Backend)

This transcript shows how `unblur` auto-infers a backend distributed-systems domain and respects an existing `GLOSSARY.md` ledger.

---

## Turn 1 — Symptom Prompt About Double Charges

**User:**
> Users on spotty mobile networks keep clicking "Pay" twice and getting billed twice in `checkout.ts`. Fix it so duplicate clicks don't double-charge.

**Assistant (with `unblur` active):**
> **Unblurred:** You are describing an **Idempotency Key** — ensuring retried payment requests execute at most once.  
> **Approach:** Implementing via a client-generated `Idempotency-Key` header persisted in an atomic unique-constraint ledger before calling Stripe.

*(Edits `src/api/checkout.ts` and adds the migration/constraint immediately.)*

> **Radar (Next Bottlenecks):**
> - **Transactional Outbox Pattern:** If your database commits the order right before publishing the receipt event and the process crashes, downstream fulfillment will silently miss the order.
> - **In-Flight Request Lock (Concurrent Duplicate):** Two simultaneous retries arriving milliseconds apart before the first finishes need a `PROCESSING` lock state or `409 Conflict` handling, not just a post-completion cache.

---

## Turn 2 — Already Precise Prompt (Loop 1 Correctly Stays Silent)

**User:**
> Add an atomic `INSERT ... ON CONFLICT DO NOTHING` guard returning `409` while the Idempotency-Key status is `IN_PROGRESS`.

**Assistant:**
*(Skips Loop 1 completely because the user already used precise domain terminology—zero clutter, executes immediately, and omits `Idempotency Key` from Loop 2 since it is already understood.)*

> **Radar (Next Bottlenecks):**
> - **Lease Expiration (Stale Lock Recovery):** If a worker crashes mid-charge while the row stays `IN_PROGRESS`, the client will be locked out forever unless keys carry a bounded TTL lease.

---

## Turn 3 — On-Demand Loop 3 (`extract terms`)

**User:**
> extract terms

**Assistant:**

| Symptom / What You Asked | What We Actually Built | Official Domain Term | Next-Time Prompt Keyword |
| :--- | :--- | :--- | :--- |
| "Spotty mobile retries double-charge users" | Required `Idempotency-Key` header backed by unique key storage in `src/api/checkout.ts` | **Idempotency Key** | `"Enforce client-generated Idempotency-Key with atomic dedupe store"` |
| "Handle two identical clicks arriving at the same millisecond" | Added `IN_PROGRESS` atomic upsert lock returning `409` for concurrent duplicates | **In-Flight Deduplication Lock** | `"Add atomic IN_PROGRESS lock with TTL lease for concurrent idempotent requests"` |

Logged 2 new terms to `GLOSSARY.md` (2 total unlocked).

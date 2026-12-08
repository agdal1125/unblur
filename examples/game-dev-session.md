# Worked Example 1: 2D Platformer & Top-Down Shooter (Game Dev)

This transcript shows how **Tier 1 (Loops 1 & 2)** and **Tier 2 (Loop 3 & Deep Dive)** operate across a real build session without slowing down code execution.

---

## Turn 1 — Symptom Prompt With Single Clear Primitive (No Blocking Questions)

**User:**
> Players keep complaining that jumping feels broken and unresponsive right as they run off the edge of a platform. Can you fix `PlayerController.ts`?

**Assistant (with `unblur` active):**
> **Unblurred:** You are describing **Coyote Time** — a brief grace window allowing jumps after leaving a ledge.  
> **Approach:** Implementing via a decaying `coyoteTimerMs` countdown reset on grounded frames (`100ms` default).

*(Edits `src/player/PlayerController.ts` immediately without asking for confirmation, adding `coyoteTimerMs` and updating `canJump()`.)*

> **Radar (Next Bottlenecks):**
> - **Jump Buffering:** Players pressing jump a few frames *before* touching down will still feel missed inputs until you queue early jump presses.
> - **Variable Jump Height:** Cutting upward velocity on early button release prevents floaty hops and gives players precise platform control.

---

## Turn 2 — Ambiguous Prompt With 2+ Incompatible Architectures (Bounded Disambiguation)

**User:**
> Now add shooting to the character for our multiplayer arena mode.

**Assistant:**
> **Unblurred:** You are choosing between **Hitscan** (instant raycast) and **Simulated Projectile** weapon mechanics, plus network authority ownership.  
> **Approach:** Needs 1 architectural choice before coding so collision and replication match.

Before I implement `WeaponSystem.ts`, pick your target behavior:
1. **Ballistics:**
   - **A. Hitscan (Instant Raycast)** — Zero travel time; snappy feel, simpler collision.
   - **B. Physical Projectile** — Visible travel speed, dodging, and bullet drop.
2. **Authority (for multiplayer):**
   - **A. Server-Authoritative with Client Visuals** — Cheat-resistant; server confirms hits.
   - **B. Client-Side Hit Detection** — Instant feel, higher exploit surface.

*(User replies: `1B, 2A`. Assistant proceeds directly to implementing server-authoritative projectiles and surfaces **Physics Tunneling (CCD)** and **Lag Compensation (Hitbox Rewind)** in Loop 2 Radar.)*

---

## Turn 3 — On-Demand Loop 3 (`/glossary`)

**User:**
> `/glossary`

**Assistant (loads `skills/unblur/SKILL.md`, inspects `git diff` and conversation):**

| Symptom / What You Asked | What We Actually Built | Official Domain Term | Next-Time Prompt Keyword |
| :--- | :--- | :--- | :--- |
| "Jump feels unresponsive right as I walk off a ledge" | Added a `100ms` post-grounded countdown timer in `PlayerController.ts` | **Coyote Time** | `"Add 100ms coyote time to the jump controller"` |
| "Add shooting to the multiplayer arena" | Spawned velocity-integrated bullets validated on the server in `WeaponSystem.ts` | **Server-Authoritative Projectile** | `"Implement server-authoritative projectiles with client-side cosmetic spawning"` |

Logged 2 new terms to `GLOSSARY.md` (2 total unlocked).

---

## Turn 4 — On-Demand Escape Hatch (`"go deeper"`)

**User:**
> Go deeper on Physics Tunneling (CCD)

**Assistant:**
- **Code Anchor:** `src/weapons/WeaponSystem.ts:48-61` moves projectiles via discrete `pos += vel * dt` each frame.
- **Failure mode prevented:** When `speed * dt` exceeds a wall's thickness (or during a frame-rate hitch), the projectile's point skips from one side of the collider to the other without ever overlapping it.
- **Core invariant:** Replace point-overlap checks with a **swept segment / raycast** from `prevPos` to `nextPos` each physics tick.
- **Primary alternative:** **Fixed Timestep Sub-stepping** (dividing large `dt` into smaller ticks)—better for bouncy physics bodies, higher CPU cost than raycast sweeps for bullets.
- **Next edge case:** Sweeping against *moving* players requires relative velocity or swept-capsule intersection.
- **Canonical search queries:** `"Continuous Collision Detection swept raycast"`, `"Fix Your Timestep Glenn Fiedler"`, `"2D physics tunneling prevention"`.

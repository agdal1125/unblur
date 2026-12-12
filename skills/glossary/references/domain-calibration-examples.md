# Domain Calibration Examples

Use these examples to calibrate **specificity** during the Unblurred note, the Radar, and `/glossary`.

**The Specificity Rule:** Name the exact engineering primitive a senior domain specialist would type into Google, a design doc, or a postmortem. Reject generic software terms (*caching*, *state management*, *error handling*, *loop*, *API call*) unless narrowed to a canonical domain pattern (*Stale-While-Revalidate*, *Finite State Machine*, *Circuit Breaker*, *Fixed Timestep Accumulator*).

---

## 1. 2D / 3D Game Feel & Physics

| Novice Symptom / Prompt | Canonical Domain Term | Next-Time Prompt Keyword | Common Radar Bottlenecks |
| :--- | :--- | :--- | :--- |
| "Jump feels unresponsive right as I walk off a ledge" | **Coyote Time** | `"Add 100ms coyote time to the jump controller"` | *Jump Buffering*, *Variable Jump Height* |
| "Pressing jump a split-second before landing does nothing" | **Jump Buffering** | `"Add a 120ms input buffer for jump presses"` | *Corner Correction*, *Apex Gravity Modifier* |
| "Fast bullets skip straight through thin walls" | **Physics Tunneling / Continuous Collision Detection (CCD)** | `"Enable swept raycast CCD for high-velocity projectiles"` | *Fixed Timestep Accumulator*, *Spatial Hashing* |
| "Hits feel floaty with no impact" | **Hitstop (Hit Freeze)** | `"Add 50ms hitstop frames on heavy melee impact"` | *Screen Shake Decay*, *Animation Cancel Windows* |

## 2. Multiplayer & Real-Time Netcode

| Novice Symptom / Prompt | Canonical Domain Term | Next-Time Prompt Keyword | Common Radar Bottlenecks |
| :--- | :--- | :--- | :--- |
| "Movement feels laggy waiting for the server to confirm" | **Client-Side Prediction** | `"Implement client-side prediction with input sequence numbers"` | *Server Reconciliation*, *Rubber-Banding Smoothing* |
| "Other players teleport/stutter between network packets" | **Entity / Snapshot Interpolation** | `"Buffer 100ms of server snapshots for entity interpolation"` | *Lag Compensation (Hitbox Rewind)*, *Delta Compression* |
| "One dropped packet stalls every message behind it" | **Head-of-Line (HoL) Blocking** | `"Move unreliable state updates off TCP to unordered UDP/WebRTC DataChannels"` | *Packet Coalescing*, *Congestion Control* |

## 3. Frontend & Interactive UI Engineering

| Novice Symptom / Prompt | Canonical Domain Term | Next-Time Prompt Keyword | Common Radar Bottlenecks |
| :--- | :--- | :--- | :--- |
| "Typing in the search box fires 15 API requests and shows old results" | **Debouncing + Request Cancellation (Race Condition Guard)** | `"Debounce search input by 250ms and cancel stale requests with AbortController"` | *Stale-While-Revalidate*, *Request Deduplication* |
| "Rendering 10,000 rows freezes the browser tab" | **List Virtualization (Windowing)** | `"Virtualize the table rows with overscan windowing"` | *Dynamic Row Height Measurement*, *Scroll Anchoring* |
| "Clicking Like feels slow waiting for the server response" | **Optimistic UI with Rollback** | `"Apply optimistic state update on toggle with rollback on failure"` | *In-Flight Mutation Queuing*, *Cache Invalidation* |
| "Tabbing inside my modal escapes to buttons behind it" | **Focus Trapping** | `"Add focus trapping and restore trigger focus on modal close"` | *Inert Background Subtree*, *ARIA Live Regions* |

## 4. Distributed Backend & Data Pipelines

| Novice Symptom / Prompt | Canonical Domain Term | Next-Time Prompt Keyword | Common Radar Bottlenecks |
| :--- | :--- | :--- | :--- |
| "Users clicking Pay twice get double-charged on slow Wi-Fi" | **Idempotency Key** | `"Enforce client-generated Idempotency-Key with atomic dedupe store"` | *Distributed Locking*, *Webhook Replay Protection* |
| "DB commit succeeds but Kafka publish fails and data drifts" | **Transactional Outbox Pattern** | `"Write domain events to a transactional outbox table in the same DB transaction"` | *At-Least-Once Deduplication*, *Change Data Capture (CDC)* |
| "When the API restarts, all clients retry at once and crash it again" | **Thundering Herd / Exponential Backoff with Full Jitter** | `"Add exponential backoff with full jitter to client retries"` | *Circuit Breaker*, *Token Bucket Rate Limiting* |
| "Fast producer overwhelms our slow worker until it OOMs" | **Backpressure** | `"Enforce bounded queue backpressure with load shedding"` | *Dead-Letter Queue (DLQ)*, *Consumer Lag Alerting* |

## 5. Graphics, Audio & Media

| Novice Symptom / Prompt | Canonical Domain Term | Next-Time Prompt Keyword | Common Radar Bottlenecks |
| :--- | :--- | :--- | :--- |
| "Scaled UI text looks blurry on Retina displays" | **Signed Distance Field (SDF) Font Rendering** | `"Render vector glyphs with MSDF shader anti-aliasing"` | *Texture Atlas Packing*, *Device Pixel Ratio Scaling* |
| "Transparent PNG edges have dark halos when blended" | **Premultiplied Alpha** | `"Export sprites with premultiplied alpha and adjust blend mode"` | *sRGB vs. Linear Color Space Blending*, *Mipmap Bleeding* |
| "Web audio clicks and pops under CPU load" | **Audio Callback Starvation / Ring Buffer** | `"Decouple audio synthesis into an AudioWorklet fed by a lock-free ring buffer"` | *Sample Rate Drift*, *Zero-Crossing Fade (De-clicking)* |

## 6. LLM & Agent Engineering

| Novice Symptom / Prompt | Canonical Domain Term | Next-Time Prompt Keyword | Common Radar Bottlenecks |
| :--- | :--- | :--- | :--- |
| "Loading all my instructions upfront makes the model forget rules" | **Context Rot & Progressive Disclosure** | `"Split always-on micro-rules from progressively disclosed SKILL.md docs"` | *Prompt Caching Prefix Invalidation*, *Lost-in-the-Middle* |
| "Model keeps returning broken JSON that crashes my parser" | **Constrained Decoding / Structured Outputs** | `"Enforce responseJsonSchema constrained decoding on the model call"` | *Schema Union Complexity Limits*, *Semantic Validation* |

## 7. Generative Image & Cinematography Prompting

| Novice Symptom / Prompt | Canonical Domain Term | Next-Time Prompt Keyword | Common Radar Bottlenecks |
| :--- | :--- | :--- | :--- |
| "I want that blinding look when the hero stares at the sky" | **Veiling Glare** | `"veiling glare, washed-out contrast, sun just out of frame"` | *Dynamic Range Clipping*, *Catchlight* |
| "Bright spots should glow like old film, not look digital" | **Halation** | `"halation around highlights, 35mm film still"` | *Bloom vs. Halation*, *Film Stock Emulation* |
| "The face looks flat even though the scene is sunny" | **Hard Light / Lighting Ratio** | `"harsh direct midday sun, hard shadows, high lighting ratio"` | *Blown Highlights*, *Fill Light Spill* |

---

## Anti-Patterns (Never Put These in Loop 3)

Do **not** extract terms like these unless tied to a genuinely domain-specific invariant:
- `For loop`, `If statement`, `Function`, `Variable`, `Class`
- `API`, `JSON`, `Database`, `Error handling`, `Logging`, `Refactoring`
- `CSS styling`, `Debugging`, `Testing`, `Git commit`

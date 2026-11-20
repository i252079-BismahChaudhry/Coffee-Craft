# Coffee Craft — Architecture Process Evidence (Deliverable 3)

**Team:** Rabbia Akhtar (25i-2523), Bismah Chaudhry (25i-2079), Hafza Naz (25i-2086) — SE-3C  
**Prepared:** 19–20 November 2026  
**Inputs:** Final validated PRD v1.0 (`PRD.md`), `architecture.md`, `AGENTS.md`, `ADR/ADR-001` to `ADR-006`.

This document is the evidence for the four items the D3 brief asks for: (1) ASRs and their sources, (2) alternatives and trade-offs, (3) evaluation of the AI-proposed structure, (4) refinements to the architectural context.

---

## 1. ASRs and architectural drivers, with sources

The full table (source requirement, why it is architecturally significant, concern created, response) is in `architecture.md` section 3.2. Summary:

| ASR | PRD source | Main architectural effect | Decided in |
|---|---|---|---|
| ASR-01 Product information integrity | FR-03, FR-04, BR-18, EC-03 | One owner of catalogue data (Product Catalog, MongoDB) | ADR-003, ADR-004 |
| ASR-02 Customization state preservation | FR-05, EC-10, BR-19 | Selection state held in the browser across screens | ADR-006 |
| ASR-03 Error handling and reliability | EC-08, EC-09, EC-11, EC-21, NFR-03 | Cross-cutting handling; never false success | ADR-005 |
| ASR-04 Configuration validation | FR-06, BR-14, EC-07, EC-15 | One server-side rule set | ADR-006 |
| ASR-05 Price consistency | FR-07, BR-15, EC-16 | Pricing is the only calculator | ADR-006 |
| ASR-06 Availability check and recheck | FR-08, FR-10, BR-08 to BR-13, CON-04, CON-05 | Status in the catalogue; stateless Cart check | ADR-006 |
| ASR-07 Cart consistency and persistence | FR-09, BR-16, BR-17, BR-19, EC-12, EC-18 | Local Storage snapshot, validated and refreshed by the server | ADR-003, ADR-006 |
| ASR-08 Performance | NFR-02 | One request per user action | architecture 3.2 |
| ASR-09 Responsive/accessible UI | NFR-04, NFR-05, NFR-06 | Plain responsive CSS, text labels | architecture 3.2 |
| ASR-10 Security and privacy | NFR-07, BR-20 | Server validates input; no personal data; browser data untrusted | AGENTS.md section 12 |

Not classified as ASRs (they do not change the structure): FR-01, FR-04 display, NFR-01 usability.

## 2. Alternatives and trade-offs for the major decisions

| ADR | Decision | Alternatives considered | Main trade-off |
|---|---|---|---|
| ADR-001 | Modular Monolith | Plain monolith without boundaries; microservices | One deployment and clear internal boundaries, but boundaries must be enforced by the team |
| ADR-002 | MERN (+ tools in Amendments 1 to 3) | Other frontend/backend frameworks; relational database; Create React App, Next.js, Redux, TypeScript, native Mongo driver, Jest | One familiar JavaScript stack; no extra libraries |
| ADR-003 | MongoDB for catalogue, Local Storage for Cart | Cart in memory only; Cart in MongoDB; cross-device sync | No accounts needed, but Cart is browser-only and can be lost |
| ADR-004 | Five logical modules | One combined module; many tiny modules; five services | Clear ownership, but boundaries are not enforced by tools |
| ADR-005 | REST/JSON, internal function calls, four operations, full contract (Amendment 2) | GraphQL, WebSockets, message queue | Simple and testable, but contract must be kept in sync |
| ADR-006 | Server applies all rules; browser holds state; stateless Cart check | All rules in the browser; Cart stored on the server | One rule set and no accounts, but the Cart screen needs the server to confirm readiness |

## 3. Evaluation of the AI-proposed structure (D3 steps 6 and 7)

**Method.** An empty workspace was created containing only `PRD.md`, `architecture.md`, `AGENTS.md`, and the ADR files. A fresh AI agent with no other conversation context was asked to read them and propose an initial project structure, without building anything. This was repeated three times, after each refinement (proposals saved as `evidence/AI_Proposal_Round1.md`, `Round2.md`, `Round3.md`). Each proposal was checked against the D3 evaluation questions.

### Round 1 (first version of the context)
| D3 question | Finding |
|---|---|
| Satisfies the relevant ASRs? | Yes. Rules only on the server (ASR-04, 05, 06); Cart in Local Storage with shape validation (ASR-07); errors surfaced, never false success (ASR-03). |
| Preserves module boundaries? | Yes. Five modules, same names on both sides; server dependency directions exactly as in ADR-004 Amendment 1; Cart is not used by any module; only one file touches Mongoose. |
| Responsibilities in the right modules? | Yes, with one place of confusion: who multiplies line totals (Pricing vs Cart). |
| Interfaces consistent? | Mostly. Four endpoints only (no extra). But the agent had to **guess every request and response shape**, the problem codes, and which call checks before adding. |
| Unnecessary complexity? | None found. No extra modules, folders, or services. |
| Unjustified dependencies? | Only `@vitejs/plugin-react` (needed by Vite for JSX; not in the approved list). Test DOM libraries were deliberately not used. |
| Violated an ADR? | No ADR violation. The agent reported 10 deviations, all about files not named in AGENTS.md. |
| Consistent with architecture.md and AGENTS.md? | Mostly. The agent listed **33 questions**: contradictions between ADR-005 and ADR-006 (which call checks before adding), stale "pending" wording in ADR bodies, missing exact message texts, missing client-side import rules, and an unclear missing-selection status code (200 or 400). |

### Round 2 (after refinement 1)
20 questions and 5 deviations. Remaining real issues: "not available" vs "not offered" wording clash between AGENTS.md and the PRD; "Please choose a Amount" grammar; Pricing vs Cart ownership of line total and subtotal; how a screen that needs several client modules is composed; which trigger shows "Your selections were lost"; edit route for Cart lines; when the Cart check is sent; what is shown when the check fails; precedence when a line has several problems; missing seed description and brewing text; file names.

### Round 3 (after refinement 2)
12 items: **1 contradiction, 2 gaps, 9 minor guesses**, 1 deviation.
- Contradiction: the PRD said only listed options can be selected, but the invalid-combination demonstration (Light Roast on Espresso Blend) needs an unsupported option to be selectable.
- Gap: how the "selections lost" case is detected without the browser deciding validity.
- Gap: which call validates "Save changes" on an edited Cart line.
- Minor: ports, collection name, saved-Cart format, test mocking, filter parameter names.

All 12 items were then closed (refinement 3). A fourth run was not made; the three fixes were targeted at the exact points the agent named.

## 4. Refinements made to the architectural context (D3 step 8)

For each failure the cause was identified first, then the right document was changed. The generated structure was not corrected by hand.

| Finding | Cause | Change made |
|---|---|---|
| Payload shapes, problem codes, status values, filter parameter names, error codes unknown | **Missing architectural information** | ADR-005 Amendment 2: full API contract |
| ADR-005 and ADR-006 disagreed on which call checks before adding to the Cart | **Unclear component boundary** | ADR-005 Amendment 1 and ADR-006: the browser sends the one new line to the Cart check |
| Missing selection: 200 or 400 | **Ambiguous AGENTS.md instruction** | AGENTS.md section 11.2 and ADR-005 Amendment 2: absent/empty selection is a 200 problem; wrong types are 400 |
| Message texts missing; "not available" vs "not offered"; "a Amount" | **Undocumented constraint** | PRD Appendix A (exact texts) and AGENTS.md wording unified |
| Line total/subtotal: who calculates | **Unclear component boundary** | architecture 6.4, AGENTS.md 5.4, ADR-005 Amendment 2: Pricing does the arithmetic, the Cart check decides which lines count |
| Client-side dependencies and screen composition unclear | **Missing architectural decision** | AGENTS.md section 3: `app/pages/` composes; `cart` may import `customization` and `pricing` display parts |
| Tools: JSX plugin, package manager, module system, versions, test locations, no-database API tests | **Missing architectural decision** | ADR-002 Amendments 2 and 3 |
| ADR bodies still said "pending/proposed" | **Vague instructions** | Reading note added to ADR-002 to ADR-005 and the Amendments decide |
| Sample catalogue had no description or brewing text | **Missing information** | PRD 6.5: seed text added |
| Cart edit route, check timing, failure display, empty Cart, saved-Cart format | **Missing information** | PRD BR-16, EC-18, EC-21, EC-22; ADR-002 Amendment 3 |
| Unsupported options not reachable on screen | **Contradictory requirements** | PRD BR-14(i), AC-05, AC-CU-04, AC-CU-08: unsupported options are shown labelled "Not offered" and flagged if chosen |
| EC-10 "selections lost" trigger and edit validation call | **Undocumented constraint** | PRD EC-10; ADR-005 Amendment 2 rule 9 |

## 5. Result

| Round | Questions/ambiguities | Deviations |
|---|---|---|
| 1 | 33 | 10 |
| 2 | 20 | 5 |
| 3 | 12 (1 contradiction, 2 gaps, 9 minor) | 1 |
| After refinement 3 | All items answered in the context files | — |

Across all three rounds the agent never added an endpoint, a module, a top-level folder, a business rule, or a dependency outside the approved list. The architectural boundaries (five modules, server-side rules, browser-held state) were followed from the first round; the refinements were about missing detail, not about wrong architecture.

## 6. Notes for the demo

- Each member should be able to explain: the ten ASRs and where they come from (section 1), why the server applies all rules (ADR-006), why the Cart is stored in Local Storage and rechecked by a stateless server check (ADR-003, ADR-006), the five module boundaries and allowed dependencies (ADR-004 Amendment 1), and what the three validation rounds found (section 3).
- The validation runs were carried out with an AI assistant in the group's shared AI project on 19–20 November 2026; the proposals are kept as evidence in the `evidence/` folder.

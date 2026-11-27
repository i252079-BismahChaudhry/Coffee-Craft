# Coffee Craft — Plan

**Version:** v3.1

**Status:** All nine feature slices (S-01 to S-09) are Done and merged into `main`. The D4 UI improvement (S-10) is Done. Final validation (S-11) is Done: every check passed on 21 Nov. S-12 (Accessories page, instructor addition after D4) and S-13 (About Us page) are Done. S-14 (demo Checkout, instructor addition) is Done: merged into `main`, CO-1 to CO-9 passed on 27 Nov after a fix, accepted by the team, and PRD v1.4 confirmed by all three members.

> This plan records the build order and progress (ADR-002 Amendment 4). It does not add or change requirements, rules or architecture. If it disagrees with `PRD.md`, `architecture.md` or an Accepted ADR, those decide, and the difference is raised with the team. The Git history of this file is the plan history.

---

## 1. Objective

Build Coffee Craft as a working web application that runs locally. It lets a coffee drinker browse and filter the six-Product sample catalogue (PRD 6.5), understand each Product (Taste Information and Product Details), configure Bean Type, Roast Level, grind and Amount, see the configured price, and add a valid, available configuration to a Cart. The Cart can then be managed, rechecked and edited, and it is kept in the same browser after a reload.

The flow ends at the Cart (PRD 2.2, CON-01, CON-07), followed only by the demo Checkout (PRD v1.4, 6.9), which takes no payment and sends or saves nothing. Real checkout, payment, orders, accounts, admin and inventory are out of scope.

The build follows the approved architecture: a Modular Monolith on the MERN stack (ADR-001, ADR-002) with five modules: Product Catalog, Filtering, Customization, Pricing and Cart (ADR-004), plus, since S-12, a separate server-only `accessories` module (ADR-004 Amendment 2). React talks to Express through five REST operations (ADR-005 Amendments 1, 2 and 4). MongoDB holds the catalogue and browser Local Storage holds the Cart (ADR-003). All validation, pricing and availability rules run on the server (ADR-006).

Each slice is a vertical piece (screen, API and module rules) that can be shown working with the seeded catalogue. Together the slices give the TA demonstration cases in PRD 9.5: availability handling (AC-AV-01, AC-AV-02 / Example 7) and customization and pricing (AC-CU-01 to AC-CU-03 / Examples 1 to 3).

---

## 2. Assumptions and Open Issues

### 2.1 Assumptions

All six assumptions (A-1 to A-6) were confirmed by Rabbia Akhtar, then by Bismah Chaudhry and Hafza Naz, on 21 Nov 2026.

| ID | Assumption | Source |
|---|---|---|
| A-1 | The application runs locally for the demo: Express on port 5000, Vite on port 5173 with `/api` proxied, and a local MongoDB database `coffeecraft`. No hosting is needed. | CON-06, ADR-002 Amendment 3 |
| A-2 | The seeded six-Product catalogue (PRD 6.5) is the demo data, including the seed availability: Decaf Smooth unavailable; Highland Single Origin Dark Roast unavailable. | PRD 6.5, AGENTS.md 7.1 |
| A-3 | The project team acts as catalogue maintainer and changes availability and prices directly in MongoDB (no admin panel). The manual tests that need a catalogue change then re-seed. | BR-08, BR-09, CON-05 |
| A-4 | Automated API tests replace MongoDB with a Vitest mock of `catalogRepository` that returns a changeable copy of `seedProducts.js`. No DOM test library is used; screen behaviour is checked with the steps in `MANUAL_TESTS.md`. | ADR-002 Amendments 2 and 3, AGENTS.md 13 |
| A-5 | Every slice is built on its own `slice/s0N-…` branch and merged through a pull request. S-01 was committed directly to `main` before the branch workflow began. | Git history |
| A-6 | The browser never calculates prices or decides validity. Before sending a request, it only checks the Cart limits (Cart Quantity 1 to 10, at most 20 lines, the merge limit). | ADR-005 Amendment 2 rule 6, ADR-006 |

### 2.2 Open Issues (for the team)

None of these changes a PRD rule. They are choices made in the code where the PRD is silent, or gaps in the evidence. The team should confirm each one or record a decision.

| ID | Issue | Current behaviour | Slice | Status |
|---|---|---|---|---|
| OI-1 | No Appendix A text exists for a Cart change that cannot be saved (Local Storage refuses it) or for a "Save changes" that fails. | "Your Cart could not be saved. Please try again." (with Retry when saving an edit). | S-06, S-09 | Decided 21 Nov 2026: keep this text; added to PRD v1.1 Appendix A (D3-OI-1) |
| OI-2 | No rule exists for a Customization address whose `?lineId=` is not in the Cart, or belongs to another Product. | Treated as an unknown page (EC-17): "Page not found". | S-09 | Decided 21 Nov 2026: keep "Page not found"; PRD v1.1 EC-17 (D3-OI-2) |
| OI-3 | No rule exists for editing a line whose saved option name the catalogue no longer knows. | That field opens empty, and the server's "Please choose a …" message names it. Nothing is substituted. | S-09 | Decided 21 Nov 2026: keep this behaviour; PRD v1.1 BR-17 (D3-OI-3) |
| OI-4 | "Edit" is shown on a `no_longer_offered` line, but the Product no longer exists, so the edit opens "Page not found". BR-17 keeps the line "for edit or removal". | Edit is hidden on these lines; only Remove is shown. | S-09 | Decided 21 Nov 2026: hide Edit on these lines; PRD v1.1 BR-17 (D3-OI-4) |
| OI-5 | `MANUAL_TESTS.md` has no timing procedure for NFR-02 (20 actions within 2 seconds), which AGENTS.md 13 requires. The NFR-01 test with five users and the NFR-05 browser runs are not recorded in the repository either. | Steps N-1 to N-4 are in `MANUAL_TESTS.md`. N-4 (NFR-07) passed. The API part of N-2 (NFR-02) was measured: 20 of 20 actions answered in 0.022 s or less. Still to run: N-1 (5 users), N-3 (3 browsers), and N-2 in Chrome including rendering. | All | Closed: N-1, N-2 (Chrome) and N-3 passed, reported 21 Nov 2026 (`MANUAL_TESTS.md` Results) |
| OI-6 | The order of the merges differs from the planned order. S-03 was merged before S-02's final fix (PR #2 then PR #3). | S-02's fix (`a0824ac`) resolved the conflict. No functional effect. | S-02, S-03 | Closed (recorded only) |
| OI-7 | The `refrence image/` folder (one 1.7 MB PNG) is committed at the root. AGENTS.md section 3 allows no such folder, and ADR-002 Amendment 6 says it "is not part of the repository". | The folder is on `main` (`0169511`). | S-10 | Closed: removed from Git and added to `.gitignore` (`d5d541a`) |
| OI-8 | ADR-005 Amendment 3 requires each Unsplash photo's page to be recorded next to its URL, and ADR-002 Amendment 6 asks the team to confirm the source and licence of `home-hero.jpeg`. | `cardImages.js` says the pages are "still to be recorded"; the hero image source is not recorded. | S-10 | Closed: hero image recorded as AI-generated by the team (ADR-002 Amendment 6); the Unsplash page and photographer of each of the 3 photos are recorded in `cardImages.js` |
| OI-9 | The S-10 commits went straight to `main` with no slice branch or PR (A-5), and two of them have the same message. | Commits `0169511`, `82149c1`, `7ef0616` on `main`. All automated tests still pass (115 + 107). | S-10 | Closed (recorded only) |
| OI-10 | `npm install` changed `lucide-react` in `client/package.json` and `package-lock.json` from `1.77.0` to `^1.77.0` (not committed). ADR-002 Amendment 5 requires an exact version. | Change only in the working copy. | S-10 | Closed: the `^` was committed in `05da49b`, then set back to the exact `1.77.0` in `package.json` and `package-lock.json` |
| OI-11 | `Coffee Craft Accessories Collection.png` (the S-12 reference design) was committed at the root. AGENTS.md section 3 allows no such file. | On `main` since `c2f56bb`. | S-12 | Closed 27 Nov 2026: removed from Git, kept locally and added to `.gitignore` |
| OI-12 | NFR-04: `/checkout` scrolled sideways and broke line totals at 360px; a 360px desktop window also scrolled 8px because of the Cart badge. | Found by the 27 Nov check (CO-9 failed). | S-14, S-10 | Closed 27 Nov 2026: fixed in `CheckoutPage.css` and `global.css`; retest passed (`MANUAL_TESTS.md` Results) |
| OI-13 | ADR-005 Amendment 3 requires `loading="lazy"` on the Unsplash photos; the Product Details and Taste Information photos did not have it. | Found by the 27 Nov check. | S-10 | Closed 27 Nov 2026: added |

### 2.3 Context review before and during implementation (D4 Stage 2)

D4 Stage 2 asks the team to have the AI agent review `PRD.md`, `architecture.md`, `AGENTS.md` and the ADRs for gaps, ambiguities, contradictions and missing decisions, and to resolve the important ones before implementation.

| When | What was reviewed | Found | Resolved by | Evidence |
|---|---|---|---|---|
| 19–20 Nov 2026, before S-01 | A fresh AI agent read only the PRD, architecture, AGENTS.md and the ADRs, and proposed a project structure (3 rounds) | Round 1: 33 questions (for example missing request and response shapes, problem codes and message texts, and stale "pending" wording). Round 2: 20 questions. Round 3: 12 items (1 contradiction, 2 gaps, 9 minor guesses) | All closed before coding: ADR-005 Amendments 1 and 2 (full API contract), ADR-002 Amendments 2 and 3, PRD Appendix A (exact texts), PRD BR-14(i), EC-10 and EC-18, AGENTS.md §3 and §11.2 | `Architecture_Process_Evidence.md` §3 to §5 |
| During each slice | Each slice prompt said "Read AGENTS.md and PRD.md carefully before writing any code". The agent stopped when the prompt disagreed with them | S-01 `index.js` versus `app.js` + `server.js`; S-05 Cart line shape; S-06 "Clear entire Cart"; S-09 four unanswered questions | The team decided each one (`docs/workflow-evidence.md`); S-09 → PRD v1.1 | `docs/workflow-evidence.md`, OI-1 to OI-4 |
| 21 Nov 2026, after S-09 | D4 completeness check against the three D4 PDFs | Missing D4 documents, NFR steps, EP/BVA and results; a documents-versus-code mismatch | ADR-002 Amendment 4, `plan.md`, the `docs/` files, OI-5 to OI-10 | This plan, v1.0 to v1.4 |
| 21 Nov 2026, after S-12 / S-13 | Documents checked against the new code | Dates in the new ADR amendments; the final report still said four operations and 222 tests; the `accessories` collection was not seeded | Fixed in v2.5 and v2.6 | Version History |
| 27 Nov 2026, before submission | The three D4 course PDFs against the repository, the tests and the running application | CO-9 failure (NFR-04), missing `loading="lazy"`, a root image not allowed by AGENTS.md, and out-of-date statements in the final report, this plan and both logs | Fixed in v3.0 | OI-11 to OI-13; `MANUAL_TESTS.md` Results |

---

## 3. Slices

Priority: **P1** means the slice is needed for the main task (find, understand, configure and add to the Cart; NFR-01) or for a TA demonstration case (PRD 9.5). **P2** means a required FR that completes the flow. All FRs are final, so every slice is in scope.

### 3.1 Overview

| Order | Slice | Priority | Depends on | Main requirements | Status |
|---:|---|---|---|---|---|
| 1 | S-01 Project setup and seed data | P1 | — | ADR-001 to ADR-006 structure, PRD 6.5, BR-18 | Done |
| 2 | S-02 Browse Products and Product Details | P1 | S-01 | FR-01, FR-04, AC-01, AC-04, EC-03, EC-08, EC-17 | Done |
| 3 | S-03 Filter Products | P2 | S-01, S-02 | FR-02, BR-21, AC-02, EC-01, EC-02, EC-09 | Done |
| 4 | S-04 Customization and Price Quote | P1 | S-02 | FR-05 to FR-07, BR-14, BR-15, AC-05 to AC-07, AC-CU-01 to AC-CU-09, EC-06, EC-07, EC-10, EC-15, EC-16 | Done |
| 5 | S-05 Add to Cart | P1 | S-04 | FR-08, FR-09 (review), BR-10, BR-16, BR-17, BR-19, AC-08, AC-AV-01, AC-AV-03, AC-CA-01 to AC-CA-05, EC-11, EC-12, EC-18, EC-21, EC-22 | Done |
| 6 | S-06 Cart Management | P2 | S-05 | FR-09, BR-16, AC-09, AC-CA-03, EC-20, EC-22, NFR-03 | Done |
| 7 | S-07 Cart Availability Recheck | P1 | S-05, S-06 | FR-10, BR-11, BR-12, BR-17, AC-10, AC-AV-02, AC-CA-06, EC-13, EC-19, EC-21, Examples 7 and 8 | Done |
| 8 | S-08 Taste Information | P2 | S-02, S-04 | FR-03, AC-03, EC-03, EC-10, EC-17 | Done |
| 9 | S-09 Edit Cart Line | P1 | S-04, S-06, S-07 | BR-13, BR-16 (edit and merge), EC-14, AC-AV-02, AC-AV-05, Example 7 | Done |
| 10 | S-10 UI design improvement (D4) | P2 | S-01 to S-09 | NFR-01, NFR-04, NFR-06; ADR-002 Amendments 5 and 6; ADR-005 Amendment 3 | Done |
| 11 | S-11 Final validation | P1 | S-01 to S-10 | PRD 15, PRD 9.5, NFR-01 to NFR-07, Gate 5 | Done |
| 12 | S-12 Accessories page (instructor addition) | P1 | S-01 to S-10 | Accessories browse and cart | Done |
| 13 | S-13 About Us page | P2 | S-10 | FR-13 (PRD v1.3) | Done |
| 14 | S-14 Demo Checkout (instructor addition) | P1 | S-07, S-12 | FR-14, BR-26, BR-27, EC-25 to EC-28 (PRD v1.4) | Done |

Dependency order: S-01 → S-02 → (S-03, S-04) → S-05 → S-06 → S-07 → S-09. S-08 needs S-02 and S-04. S-10 restyles every screen after S-09. S-11 comes last.

### 3.2 Slice Details

Acceptance criteria refer to the PRD (Sections 5.1, 8, 9 and Appendix A). Manual test IDs refer to `MANUAL_TESTS.md`. Automated tests are in `server/tests/` and next to the client modules (`*.test.js`).

#### S-01 Project setup and seed data — P1 — Done
- **Order / depends on:** 1 / none.
- **Scope:** The `client/` (Vite + React) and `server/` (Express) projects with the structure in AGENTS.md section 3. MongoDB connection through `dotenv` (`server/.env.example`, with `.env` ignored by Git). The Mongoose Product model and `seed.js`, which upserts the six Products by `productId`.
- **Acceptance criteria:**
  - The seed data matches PRD 6.5 exactly: names, base prices, strengths, taste tags, origins, descriptions, brewing suggestions, options with defaults and surcharges, last-updated date `2026-11-19`.
  - Seed availability: P6 Decaf Smooth unavailable; P5 Dark Roast unavailable; everything else available.
  - Every Product has the mandatory fields of BR-18.
  - No secrets are committed (NFR-07).
- **Evidence:** `server/tests/seedProducts.test.js`; commit `c986ec4`.

#### S-02 Browse Products and Product Details — P1 — Done
- **Order / depends on:** 2 / S-01.
- **Scope:** `GET /api/products` and `GET /api/products/:productId` (Product Catalog). The Home / Coffee Selection list, the Product page and Product Details. "Page not found".
- **Acceptance criteria:**
  - AC-01: all six Products shown; Decaf Smooth labelled "Unavailable".
  - AC-04: the Section 13.2 fields are shown, including "From Rs. X for 250g" and the last-updated date; an empty optional field shows "Not available" (EC-03).
  - EC-08: "Products could not be loaded." with "Retry".
  - EC-17: unknown address or Product → "Page not found" with "Go to Home"; the API returns 404 `NOT_FOUND`.
- **Evidence:** `server/tests/products.api.test.js`, `client/src/services/api/productsApi.test.js`, `shared/format/*.test.js`; manual section S-02; PRs #1 and #3.

#### S-03 Filter Products — P2 — Done
- **Order / depends on:** 3 / S-01, S-02 (the list it filters).
- **Scope:** The Filtering module behind `GET /api/products` query values. The filter panel, with the filter choices kept in the page address.
- **Acceptance criteria:**
  - AC-02 exactly: Dark → Classic Blend, Espresso Blend, Midnight Dark, Highland Single Origin; Dark + Strong → Espresso Blend, Midnight Dark; Robusta → Midnight Dark only; "Available only" hides Decaf Smooth.
  - BR-21: AND across filters, OR within a filter; supported options match even when unavailable; Strength groups Mild 1–2, Medium 3, Strong 4–5; "{n} products found" / "1 product found".
  - EC-01: "No products found" with "Clear filters".
  - EC-09: "Filtering failed. Please try again." with "Retry"; no old results shown as new.
  - Bad filter input → 400.
- **Evidence:** `server/tests/filtering.test.js`, `client/src/modules/filtering/filterParams.test.js`; manual section S-03; PR #2.

#### S-04 Customization and Price Quote — P1 — Done
- **Order / depends on:** 4 / S-02 (Product options).
- **Scope:** `POST /api/configurations/quote`, which uses the Customization option rules (BR-14) and Pricing (BR-15). The Customization screen, with selections kept per Product in browser memory.
- **Acceptance criteria:**
  - AC-05 / AC-CU-04: Classic Blend preselects Arabica, Medium, Whole Bean, 250g; options it does not list are labelled "Not offered".
  - AC-06 / AC-CU-03 / Example 3: "Light Roast is not offered for Espresso Blend." and Add to Cart blocked; the French Press grind is flagged the same way.
  - AC-07 / AC-CU-01, 02, 05, 09: Examples 1, 2, 4, 5 give Rs. 1,200; Rs. 2,600 / 5,200; Rs. 6,400; Rs. 3,600 / 10,800.
  - AC-CU-06 / EC-15: a missing selection → `MISSING_SELECTION` with "Please choose a …" (status 200).
  - AC-CU-07: Midnight Dark Roast Level shown as fixed.
  - AC-CU-08: Highland Single Origin 1kg → "1kg is not offered for Highland Single Origin."
  - AC-AV-04 / EC-06: "Dark Roast is currently unavailable for Highland Single Origin."
  - EC-10: selections kept across screens; "Your selections were lost. Please choose your options again." when damaged.
  - "The price could not be calculated. Please try again." with "Retry".
- **Evidence:** `server/tests/quote.api.test.js`, `client/src/modules/customization/selectionState.test.js`, `client/src/services/api/configurationsApi.test.js`; manual section S-04; PR #5.

#### S-05 Add to Cart — P1 — Done
- **Order / depends on:** 5 / S-04 (valid quote, Cart Quantity control).
- **Scope:** `POST /api/cart/check` (Cart module, stateless). The check of the one new line before adding. The Cart in Local Storage under `coffeeCraftCart`. The Cart screen with the check when it opens.
- **Acceptance criteria:**
  - AC-08 / AC-AV-01: a valid, available item is added and the user goes to the Cart, which shows the Product, options, Amount, Cart Quantity, price and line total.
  - AC-AV-03 / EC-05: Decaf Smooth cannot be added.
  - AC-CA-01: Example 1 added twice → one line, Cart Quantity 2, Rs. 2,400.
  - AC-CA-02: a different Roast Level → a new line.
  - Example 6: subtotal Rs. 12,800.
  - AC-CA-04 / EC-12: the Cart survives a reload.
  - AC-CA-05 / EC-18: a damaged saved Cart → empty Cart and "Your saved Cart could not be restored."
  - EC-11: "The item was not added to your Cart. Please try again." with "Retry"; the Cart is unchanged.
  - EC-21: "Availability could not be checked." with "Saved price" and no totals.
  - EC-22: "Your Cart is empty.", with no server call.
- **Evidence:** `server/tests/cart.api.test.js`, `client/src/modules/cart/cartStorage.test.js`, `cartLines.test.js`, `client/src/services/api/cartApi.test.js`; manual section S-05; PR #6.

#### S-06 Cart Management — P2 — Done
- **Order / depends on:** 6 / S-05.
- **Scope:** Change a line's Cart Quantity and remove a line. Each change is saved, then the whole Cart is checked again.
- **Acceptance criteria:**
  - AC-09: values stay correct after a change, a removal and a reload.
  - AC-CA-03 / EC-20: Cart Quantity only 1 to 10 ("Cart Quantity must be between 1 and 10."); a 21st line is blocked ("Your Cart can hold at most 20 different items.").
  - EC-22: removing the last line → "Your Cart is empty."
  - NFR-03: a failed save leaves the Cart unchanged (see OI-1 for the message).
- **Evidence:** `client/src/modules/cart/cartLines.test.js`; manual section S-06 (G-1 to G-9); PR #7.

#### S-07 Cart Availability Recheck — P1 — Done
- **Order / depends on:** 7 / S-05, S-06.
- **Scope:** "Recheck availability", line flags, the available subtotal, readiness, and price reconciliation (BR-17).
- **Acceptance criteria:**
  - AC-10 / AC-AV-02 / Example 7: with Arabica–Robusta unavailable for Classic Blend, line 2 shows "Arabica–Robusta is currently unavailable for Classic Blend.", the subtotal is Rs. 7,600, the Cart shows "Needs attention", and the line stays.
  - AC-CA-06 / Example 8 / EC-19: "Price updated from Rs. 1,200 to Rs. 1,300", and the stored price is replaced.
  - EC-13: unavailable lines are excluded from the subtotal, with no substitution.
  - BR-17: a Product no longer in the catalogue → "{Product} is no longer offered."
  - EC-21: a failed recheck → "Availability could not be checked." with "Retry"; no "Ready for confirmation".
- **Evidence:** `server/tests/cart.api.test.js`, `client/src/modules/cart/cartLines.test.js` (`findPriceChanges`); manual section S-07 (R-1 to R-7); PR #8.

#### S-08 Taste Information — P2 — Done
- **Order / depends on:** 8 / S-02 (Product data), S-04 (the selections kept on return).
- **Scope:** `/products/:productId/taste`: taste tags, strength with label and scale, and the Bean Type and Roast Level explanations from `optionExplanations.js`.
- **Acceptance criteria:**
  - AC-03: P1 shows Taste "Nutty, Caramel", Strength "3 — Medium", and the PRD 6.5 explanations; no value is invented (EC-03).
  - EC-10: Customization selections are kept after visiting Taste Information (by Back and by the "Customize" link).
  - EC-17: an unknown Product → "Page not found".
  - EC-08: a load failure → "Products could not be loaded." with "Retry".
- **Evidence:** `client/src/shared/hooks/useBack.test.js`; manual section S-08 (T-1 to T-9); PR #9.

#### S-09 Edit Cart Line — P1 — Done
- **Order / depends on:** 9 / S-04 (Customization screen), S-06 (Cart actions), S-07 (line flags).
- **Scope:** "Edit" on each Cart line opens `/products/:productId/customize?lineId=…` with the line's values and Cart Quantity. The button reads "Save changes". The one edited line is checked with the same `lineId` (ADR-005 Amendment 2 rule 9). Only an `ok` line replaces the old line or merges into an identical line. The Cart then opens and checks every line.
- **Acceptance criteria:**
  - AC-AV-05 / Example 7 / EC-14 / BR-13: line 2 edited to Arabica → Rs. 2,400 package, Rs. 4,800 line total, flag cleared, subtotal Rs. 12,400, "Ready for confirmation".
  - BR-13: an edit that is still invalid or unavailable cannot be saved, and the old line is unchanged.
  - BR-16 merge: an edit identical to another line merges into it and the Cart Quantities add up; above 10 the save is blocked with "An identical item is already in your Cart. Together they would exceed Cart Quantity 10."
  - EC-10: edit selections are kept across Taste Information and Product Details; pressing "Edit" again starts from the line's saved values; the selections for a new item of the same Product are not affected.
  - Open questions OI-1 to OI-4 were decided in PRD v1.1 (D3-OI-1 to D3-OI-4). Edit is hidden on lines that are no longer offered (manual check E-12).
- **Evidence:** `client/src/modules/cart/cartLines.test.js` (`editLine`, `editLimitProblem`), `client/src/modules/customization/selectionState.test.js`, `server/tests/cart.api.test.js` (single edited line checks); manual section S-09 (E-1 to E-11); PR #10.

#### S-10 UI design improvement (D4) — P2 — Done
- **Order / depends on:** 10 / every earlier slice, because it restyles every screen.
- **Why:** D4 Instructions section 2 asks the team to improve the product before the demo. The goal is a clearer, more attractive store that first-time users can use without help (NFR-01). No rule, price, message or API changes.
- **Scope:**
  - A new visual theme: `tokens.css`, `premium.css` and restyled module CSS.
  - Lucide icons placed next to text labels (ADR-002 Amendment 5).
  - Google Fonts and decorative Unsplash photos (ADR-005 Amendment 3).
  - A bundled Home hero image (ADR-002 Amendment 6).
  - A Cart count in the navigation bar (the sum of Cart Quantity, counted only), shown as a small badge on the cart icon to the right of the plain "Cart" link.
  - A − / + Cart Quantity stepper.
- **Acceptance criteria:**
  - Every automated test still passes.
  - Every Appendix A text is unchanged.
  - The browser still does no price arithmetic.
  - U-1 to U-9 pass, and the earlier NFR-04 and NFR-06 checks (M-08, M-09, F-11, F-12, C-13, C-14, A-13, G-8, G-9, E-11) pass again on the new design.
- **Evidence:** commits `0169511`, `82149c1`, `7ef0616` (Rabbia); `MANUAL_TESTS.md` section "UI design (D4)"; automated tests on `7ef0616`: server 115/115, client 107/107; build passes.
- **Open questions:** OI-7, OI-8, OI-9 and OI-10 are closed.

#### S-11 Final validation — P1 — Done
- **Order / depends on:** 11 / everything.
- **Scope:**
  - Run every check in `MANUAL_TESTS.md` and record the actual result and Pass/Fail (section "Results").
  - Run the NFR checks N-1 to N-4.
  - Rehearse the PRD 9.5 demonstration cases.
  - Complete `docs/workflow-evidence.md`, `docs/contribution-log.md` and `docs/final-report.md`.
- **Acceptance criteria (Gate 5):**
  - The main flow (find, understand, configure, add to the Cart, review, recheck, edit) works end to end with the seeded catalogue.
  - AC-AV-01, AC-AV-02 and Example 7, and AC-CU-01 to AC-CU-03, pass.
  - The selected NFRs are measured and recorded.
  - No critical failure is left open.

#### S-12 Accessories page (instructor addition) — P1 — Done
- **Order / depends on:** 12 / S-01 to S-10. Instructor-directed addition after D4; recorded in PRD v1.2 (3.1, FR-11, FR-12, 6.8, EC-23, EC-24, 9.6, 10.4) and in ADR-002 Amendment 7, ADR-003 Amendment 2, ADR-004 Amendment 2, ADR-005 Amendment 4 and ADR-006 Amendment 1.
- **Scope:**
  - `/accessories`, after the "Accessories Collection" reference design: hero with a team image, category tabs (All, Mugs & Cups, Brewing Tools, Grinders, Kettles, Scales, Gift Sets), a sort (Featured, Price: Low to High, Price: High to Low) and a grid of the twelve accessories in PRD 6.8.
  - `GET /api/accessories` (`server/src/routes/accessories.js`), the `Accessory` model (`server/src/models/Accessory.js`, collection `accessories`), the separate `accessories` server module, and `server/seedAccessories.js` (`npm run seed:accessories`).
  - Photos: free Unsplash photos credited in the seed file, and team images in `client/public/images/` (the hero and A2, A3, A4, A7, A8, A10, A12).
  - "Add to Cart" adds an accessory line (`type: "accessory"`, with its photo) to the same Cart in Local Storage, without a server check; the same accessory adds 1 to its line (max 10); at most 20 lines.
  - The Cart shows accessory lines with photo, name, price per item, Cart Quantity, line total and Remove. Only coffee lines go to `POST /api/cart/check`; the subtotal is the server's coffee subtotal plus the accessory line totals.
  - "Accessories" link in the navigation bar; the Cart count includes accessory quantities.
- **Acceptance criteria:** PRD 9.6 (AC-AC-01 to AC-AC-04); manual steps AC-1 to AC-6 in `MANUAL_TESTS.md`; all prior tests pass (server 115, client 107), plus the new tests.
- **Evidence:** server 118/118, client 121/121, build passes (21 Nov 2026). Manual steps AC-1 to AC-6 pass in a real browser (headless Chrome, 360 and 1280 px), including AC-AC-03 (subtotal Rs. 3,300) — `MANUAL_TESTS.md` Results. The local `accessories` collection was empty until `npm run seed:accessories` was run, so run it before the demo.

#### S-13 About Us page — P2 — Done
- **Order / depends on:** 13 / S-10 (theme). Recorded in PRD v1.3 (3.1, FR-13) and ADR-002 Amendment 8.
- **Scope:** `/about` with an "About" link in the navigation bar: hero (bundled Home hero image), "Our Story" (PRD 1.2, 1.3), "What You Can Do", "Our Promise" (BR-12, BR-17, BR-19, BR-20) and "Our Team" (the three members, Section SE-3C). Static: no API call, no new module.
- **Acceptance criteria:** the page shows only PRD facts; it works at 360px and 1280px with no horizontal scrolling; keyboard focus is visible; all prior tests pass.
- **Evidence:** server 118/118, client 121/121, build passes (21 Nov 2026); manual steps AB-1 to AB-3 in `MANUAL_TESTS.md`: AB-1 to AB-3 pass in a real browser (headless Chrome, 360 and 1280 px).

#### S-14 Demo Checkout (instructor addition) — P1 — Done
- **Order / depends on:** 14 / S-07 (readiness from the Cart check), S-12 (accessory totals). The instructor asked for a payment page that takes the user's details; Rabbia decided on 27 Nov 2026: demo only, details name / phone / email / address, no card, nothing saved, total = Cart subtotal. Recorded in PRD v1.4 (3.1, FR-14, 6.9, EC-25 to EC-28, 9.7, 10.5, Appendix A) and in ADR-002 Amendment 9, ADR-003 Amendment 3, ADR-004 Amendment 3, ADR-005 Amendment 5 and ADR-006 Amendment 2.
- **Scope:**
  - "Proceed to Checkout" in the Cart summary, only when the Cart is "Ready for confirmation" or holds only accessory lines.
  - `/checkout` (`app/pages/CheckoutPage.jsx`): checks the coffee lines again with `POST /api/cart/check`; shows the lines and the total (server coffee subtotal + accessory line totals) and the form only when ready; "Needs attention" or "Availability could not be checked." otherwise.
  - The form: full name, phone, email, delivery address, checked in the browser (`checkoutForm.js`); kept in page state only, never sent or saved.
  - "Place demo order" empties the Cart (`clearCart` in the `cart` module) and shows the demo confirmation.
  - No server change, no new endpoint, no new dependency.
- **Acceptance criteria:** PRD 9.7 (AC-CO-01 to AC-CO-05); manual steps CO-1 to CO-9 in `MANUAL_TESTS.md`; all prior tests pass, plus `checkoutForm.test.js`.
- **Evidence:** commit `482d157` (its message and branch name say "S-13"; the work is S-14), merged by pull request (`7001a16`); fixes in `f6049b4`; server 118/118, client 128/128 (7 new), build passes (27 Nov 2026). The first browser check failed CO-9 (OI-12); after the fix CO-1 to CO-9 passed in headless Chrome (`MANUAL_TESTS.md` Results).
- **Decision:** accepted by all members, and Bismah Chaudhry and Hafza Naz confirmed PRD v1.4 and the S-14 ADR amendments (PRD 15 change control), reported 27 Nov 2026.

---

## 4. Next Steps

1. Done: Bismah and Hafza confirmed the PRD v1.1 decisions D3-OI-1 to D3-OI-4 (PRD 10.3) and the assumptions A-1 to A-6. Any further change to a PRD rule or message needs a new PRD version first (PRD 15 change control).
2. Done: N-1 to N-4 passed and are recorded (OI-5 closed).
3. Done: every check in `MANUAL_TESTS.md` passed on the S-10 design (reported 21 Nov 2026, "Results" table).
4. Done: the Unsplash photo pages are recorded (OI-8). OI-7 to OI-10 are closed.
5. Done: all three members filled in their entries in `docs/workflow-evidence.md` and `docs/contribution-log.md` (21 Nov 2026).
6. Before the demo, on the demo laptop: run `npm run seed` and `npm run seed:accessories` in `server/`. Then rehearse the demo before 27 Nov: the PRD 9.5 cases (AC-AV-01, AC-AV-02 / Example 7, AC-CU-01 to AC-CU-03), the plan history (`git log plan.md`), one complete slice loop, a revised or rejected AI output (`docs/final-report.md` section 3), and one CCP trade-off. Every member must be able to explain each part.
7. Record each change to this plan as its own commit, with a new version number at the top.
8. Done: CO-1 to CO-9 run and recorded; S-14 accepted; PRD v1.4 and the S-14 ADR amendments confirmed by all three members (27 Nov 2026).

---

## 5. Version History

Each version is its own commit, so `git log -p plan.md` shows every change, with these exceptions: v1.0 was written after S-01 to S-09 were built (the earlier planning is reconstructed from the Git history and PRs #1 to #10), and v2.0, v2.2 and v2.3 were committed together with v2.1 (`c2f56bb`) and v2.4 (`aa6ffb2`), so they cannot be retrieved on their own; their content is in those commits and in this table.

| Version | Date | Change |
|---|---|---|
| v1.0 | 21 Nov 2026 | First version: objective, assumptions, open issues, slices S-01 to S-09 (all Done). |
| v1.1 | 21 Nov 2026 | OI-1 to OI-4 decided (PRD v1.1, Section 10.3); Edit hidden on lines whose Product is no longer offered (OI-4). Assumptions A-1 to A-6 confirmed. OI-5 stays open. |
| v1.2 | 21 Nov 2026 | Added S-10 (the UI redesign already on `main`) and S-11 (final validation). Added open issues OI-7 to OI-10. Next steps now cover the NFR checks N-1 to N-4, the results table and the final report. |
| v1.3 | 21 Nov 2026 | OI-7 closed (reference image removed from Git, `d5d541a`) and OI-10 closed (exact `lucide-react` version restored). OI-8 stays open. |
| v1.4 | 21 Nov 2026 | PRD v1.1 decisions and A-1 to A-6 confirmed by all three members. OI-5 partly done (N-4 passed; NFR-02 API timing measured). OI-8 partly done (hero image source recorded). |
| v1.5 | 21 Nov 2026 | OI-1: removed the stale remark about "S-06 notes" (no such comment exists in the code). |
| v1.6 | 21 Nov 2026 | OI-8 closed: the Unsplash page and photographer of each card photo are recorded in `cardImages.js`. |
| v1.7 | 21 Nov 2026 | OI-5 closed and S-10 Done: N-1 to N-3 and every manual check passed (reported by Rabbia, `MANUAL_TESTS.md` Results). S-11 waits only for the members' "To fill" entries in `docs/`. |
| v1.8 | 21 Nov 2026 | ADR check: ADR-002 Amendments 4 to 6 and ADR-005 Amendment 3 recorded as agreed by all three members; the hero image size accepted for the demo (ADR-002 Amendment 6); a reading note added to ADR-001 (its "open"/"pending" text is superseded by PRD v1.1); the ADR-002 to ADR-005 reading notes point to PRD v1.1; dates removed from the amendment headings. Added a demo rehearsal step (Next Steps 6). |
| v1.9 | 21 Nov 2026 | S-11 Done: all three members completed their entries in `docs/workflow-evidence.md` and `docs/contribution-log.md`. Next Step 5 marked Done. |
| v1.10 | 21 Nov 2026 | `docs/workflow-evidence.md` and `docs/contribution-log.md` corrected to the Git history at the team's request: S-02 and S-08 led by Bismah, S-05 to S-07 by Hafza; six Products; Taste Information fields as in the PRD; commits, PRs and test results restored. |
| v2.0 | 21 Nov 2026 | S-12 added: Accessories page (mugs, brewing tools, grinders, kettles, scales, gift sets) — instructor-directed addition after D4 completion. |
| v2.1 | 21 Nov 2026 | S-12 recorded in PRD v1.2 and the ADR amendments (ADR-002 A7, ADR-003 A2, ADR-004 A2, ADR-005 A4, ADR-006 A1); `architecture.md` and `AGENTS.md` updated; scope now follows the Accessories reference design with team photos and Cart thumbnails. |
| v2.2 | 21 Nov 2026 | S-13 added: About Us page (PRD v1.3, FR-13; ADR-002 Amendment 8). |
| v2.3 | 21 Nov 2026 | S-10: the navigation-bar Cart is now a plain link like the others, with the cart icon to its right and the item count as a badge on the icon (U-7 updated). |
| v2.4 | 21 Nov 2026 | Bismah Chaudhry and Hafza Naz confirmed PRD v1.2 (Accessories) and v1.3 (About Us) and the ADR amendments for S-12 and S-13; all three members agree. |
| v2.5 | 21 Nov 2026 | Objective now names the separate `accessories` module (S-12). Dates removed from the new ADR amendment headings. `docs/final-report.md` updated for S-12: five operations, the accessories collection, the accessory-line exception to ADR-006, and 239 tests. AC-1 to AC-6 and AB-1 recorded in the "Results" table (data, API and logic pass; screen parts need a browser). AB-2 and AB-3 are still open, and the accessories must be seeded before the demo. |
| v2.6 | 21 Nov 2026 | Added §2.3 (the D4 Stage 2 context review, with evidence). The Workflow Evidence Log now has every D4 field for every slice (acceptance criteria, mode with reason, plan version, major issue / change, integration status, quality gates), an S-11 entry, and S-01, S-02 and S-05 to S-08 corrected from the build session. The contribution log has the real AI session references and decisions. Version History notes v2.0, v2.2 and v2.3. |
| v2.7 | 21 Nov 2026 | AC-1 to AC-6 and AB-1 to AB-3 run in a real browser (headless Chrome driven through the DevTools Protocol, 360 and 1280 px): all pass, with screenshots; recorded in `MANUAL_TESTS.md` Results. S-12 and S-13 have no open checks left. |
| v2.8 | 21 Nov 2026 | Evidence of prompts and context (D4 Stage 4 step 2): every slice in `docs/workflow-evidence.md` has a "Task prompt" row (word for word for S-01, S-02, S-05 to S-08 and S-11, from session `38e956fe-…`) and a "Context provided" row. For S-03, S-04, S-09, S-10, S-12 and S-13 the prompt is summarised and the full text is in the lead's own session history. |
| v2.9 | 27 Nov 2026 | S-14 added: demo Checkout (instructor addition): PRD v1.4 and ADR-002 A9, ADR-003 A3, ADR-004 A3, ADR-005 A5, ADR-006 A2; `architecture.md`, `AGENTS.md`, `MANUAL_TESTS.md` (CO-1 to CO-9) and `docs/` updated. Built; manual checks and team confirmation open. |
| v3.0 | 27 Nov 2026 | Final check against the D4 PDFs: CO-9 failed (sideways scrolling), then fixed and retested; CO-1 to CO-9 recorded; OI-11 to OI-13 added and closed; the objective now says five operations; final report and both logs brought up to date. S-14 acceptance and team confirmation still open. |
| v3.1 | 27 Nov 2026 | S-14 Done: all members accept it; Bismah and Hafza confirmed PRD v1.4 and the S-14 ADR amendments. Corrected: S-14 was merged into `main` by a pull request (`7001a16`), which the check behind v3.0 had not fetched. |

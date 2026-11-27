# Coffee Craft — Workflow Evidence Log

**Project:** Coffee Craft  
**Course:** SE-3C, FAST-NUCES  
**Team:** Bismah Chaudhry (25i-2079), Hafza Naz (25i-2086), Rabbia Akhtar (25i-2523)  
**Last updated:** 27 November 2026

> This log records how each slice was built (ADR-002 Amendment 4). It does not add or change requirements. `PRD.md`, `architecture.md` and the ADRs decide.
>
> **Sources:** lead, commits, PR and integration come from the Git history of `main` (commit authors and merge commits). Test results were re-run at each slice's own commit. HITL/AFK, AI chat reference, iterations and the Accept reason were written by the team members on 21 Nov 2026. A `Co-Authored-By: Claude` trailer on a commit shows that an AI agent took part in that commit.

>
> **Correction (`plan.md` v2.6):** the iterations, AI chat references and HITL reasons of S-01, S-02 and S-05 to S-08 were rewritten from the Claude Code session in which those slices were built (`38e956fe-380e-4d60-bfe3-4319af647f3c`), because the earlier text did not match what happened. Every slice now has all the D4 fields: acceptance criteria, mode with reason, plan version, major issue / change, integration status and quality gates.
>
> **Prompts and context (`plan.md` v2.8):** every slice now has a "Task prompt" row and a "Context provided" row (D4 Stage 4 step 2, "Context/task reference"). The prompts of S-01, S-02, S-05 to S-08 and S-11 are copied word for word from the session history of Claude Code session `38e956fe-380e-4d60-bfe3-4319af647f3c` (times in Pakistan time). For the other slices the prompt is summarised in the AI Chat ref row, and the full text is in the lead's own session history.
---

## S-01 — Project Setup + Seed Data

| Field | Detail |
|---|---|
| **Lead member** | Bismah Chaudhry (Hafza verified the seed fields; Rabbia wrote `plan.md` and the README later) |
| **PRD items** | PRD 6.5, BR-18, BR-20, CON-06, CON-08, NFR-07 |
| **HITL/AFK** | HITL — reason: the first slice fixes the folder structure every later slice must follow (AGENTS.md §3), so each step was reviewed |
| **AI Chat ref** | Claude Code session `38e956fe-380e-4d60-bfe3-4319af647f3c` (Claude Opus 5.5) — prompt: "Implement Slice S-01: Project Setup + Seed Data. Follow AGENTS.md folder structure EXACTLY." |
| **Task prompt** | 20 Nov 2026 17:07 (PKT): "Read all 3 uploaded files carefully before doing anything. / I am building "Coffee Craft" - an online coffee store using MERN stack. / Implement Slice S-01: Project Setup + Seed Data. / Follow AGENTS.md folder structure EXACTLY. Do not create any files or folders not mentioned in AGENTS.md. / Tasks: / 1. Create client/ folder: Vite + React setup, React Router, folder structure as per AGENTS.md section 3 / 2. Create server/ folder: Express, dotenv, cors, mongoose, folder structure as per AGENTS.md / 3. Create server/.env.example with: PORT=5000, CLIENT_ORIGIN=http://localhost:5173, MONGODB_URI= / 4. Create server/src/db/productModel.js: Mongoose schema with all fields from PRD section 6.5 / 5. Create server/src/db/seedProducts.js: All 6 products P1-P6 with exact data from PRD (correct defaults, surcharges, availability) / 6. Create server/src/db/seed.js: script to run seeding / 7. Set up Vite proxy: /api → http://localhost:5000 / 8. Create server/src/index.js: basic Express server on port 5000 / Do NOT implement any features yet. Just setup and seed data." |
| **Context provided** | The three D4 course PDFs; `AGENTS.md` (§3 project structure); `PRD.md` (6.5 sample catalogue, 13.1 Product record, BR-18); ADR-002 Amendments 2 and 3 (set-up, ports, collection, seed); `architecture.md`. The D3 folder was added as a working directory. No earlier code |
| **Iterations** | 3 — (1) the prompt asked for `server/src/index.js`, but AGENTS.md §3 names `app.js` + `server.js`; the agent raised the conflict and `app.js` + `server.js` were used (so Supertest can test `app.js` without starting the server); (2) a seed test expected P6 before P5; it was fixed to the catalogue order; (3) Mongoose `validateSync` is deprecated, so the test now uses `await validate()` |
| **Commits** | `c986ec4` |
| **Test result** | Server 7/7 passed at `c986ec4` (client had no tests yet); server starts on port 5000, MongoDB connects, seed loads |
| **Accept/Revise** | Revised, then accepted — the structure matches AGENTS.md §3; the seed matches PRD 6.5 (Decaf Smooth unavailable; Highland Single Origin Dark Roast unavailable) |
| **PR** | None: committed directly to `main` |
| **Acceptance criteria** | Seed equals PRD 6.5, including the seed availability; mandatory fields (BR-18); no secrets committed (NFR-07); `npm run seed` and the server start work — `plan.md` §3.2 S-01 |
| **Major issue / change** | The task prompt (`index.js`) conflicted with AGENTS.md (`app.js`, `server.js`); AGENTS.md was followed (AGENTS.md §2.3) |
| **Plan version** | Built before `plan.md` existed; recorded in v1.0 (reconstructed from the Git history) |
| **Integration status** | Committed directly to `main` (`c986ec4`, 20 Nov 2026); no PR, because the branch workflow started with S-02 (`plan.md` A-5) |
| **Quality gates** | G1 acceptance criteria from the PRD (`plan.md` §3.2 lists them; Git does not show the plan entry before the code) · G2 tests above pass · G3 no ADR / AGENTS.md violation found in review · G4 all earlier tests still pass at the merge |

---

## S-02 — Browse Products + Product Details

| Field | Detail |
|---|---|
| **Lead member** | Bismah Chaudhry |
| **PRD items** | FR-01, FR-04, BR-18, EC-03, EC-08, EC-17 |
| **HITL/AFK** | HITL — reason: the first user-visible slice; it set the API response shape and the loading / error / Retry pattern that later screens reuse |
| **AI Chat ref** | Claude Code session `38e956fe-380e-4d60-bfe3-4319af647f3c` (Claude Opus 5.5) — prompts: "Implement S-02: Browse Products + Product Details" and "Two issues to fix from S-03 merge …" |
| **Task prompt** | 20 Nov 2026 21:07 (PKT): "Read AGENTS.md and PRD.md carefully first. / Implement S-02: Browse Products + Product Details. / What to build: / 1. Backend: GET /api/products - return all products from MongoDB / 2. Backend: GET /api/products/:productId - return one product by ID / 3. Frontend: Product list page at route / showing all 6 products / 4. Frontend: Product detail page at route /products/:productId / Rules: / - Follow AGENTS.md strictly / - Controllers go in server/src/api/ / - Catalog service goes in server/src/modules/catalog/ / - UI components go in client/src/modules/catalog/ / - No business logic in frontend / - Show loading, error, and empty states / - Display product name, description, price, availability" — fix prompt 20 Nov 2026 22:15 (PKT): "Two issues to fix from S-03 merge: / 1. Route / now shows S-03's HomePage instead of S-02's ProductListScreen. / Update HomePage to use S-02's ProductCard component so "Available" / status shows correctly on product cards. / 2. ProductListScreen is now unused - either connect it or remove it cleanly. / Fix both issues, run tests, then commit to slice/s02-catalog with message / "S-02: Fix product card after S-03 merge"" |
| **Context provided** | `AGENTS.md`, `PRD.md` (FR-01, FR-04, 6.5, 13.2 Product Details fields, EC-03, EC-08, EC-17, Appendix A); ADR-004 Amendment 1 (module placement); ADR-005 Amendments 1 and 2 (`GET /api/products` and `GET /api/products/:productId` contract); S-01 code (Product model, seed, `catalogRepository.js`). For the fix: the merged S-03 `HomePage` and the S-02 `ProductCard` |
| **Iterations** | 2 — (1) the list and Product Details were built with loading, error + Retry and "Page not found". The single-Product response is sent unwrapped, and its error reuses "Products could not be loaded." (choices reported to the team). (2) After the S-03 merge, HomePage had its own card, so "Available" was missing: HomePage now uses `ProductCard`, and the unused `ProductListScreen` was removed (`a0824ac`) |
| **Commits** | `92aa620`, fix `a0824ac` |
| **Test result** | Server 38/38, client 23/23 at `a0824ac` |
| **Accept/Revise** | Revised once (`a0824ac`), then accepted — the list and details match the PRD; "Not available" for missing optional fields (EC-03) |
| **PR** | #1 and fix #3, merged by Bismah |
| **Acceptance criteria** | AC-01, AC-04, EC-03, EC-08, EC-17 — `plan.md` §3.2 S-02 |
| **Major issue / change** | The S-03 merge replaced the S-02 product card; fixed in `a0824ac` (PR #3) |
| **Plan version** | Built before `plan.md` existed; recorded in v1.0 (reconstructed from the Git history) |
| **Integration status** | Merged to `main` by PR #1 (`6d42c77`), and the fix by PR #3 (`4b4b6bd`), 20 Nov 2026 |
| **Quality gates** | G1 acceptance criteria from the PRD (`plan.md` §3.2 lists them; Git does not show the plan entry before the code) · G2 tests above pass · G3 no ADR / AGENTS.md violation found in review · G4 all earlier tests still pass at the merge |

---

## S-03 — Filter Products

| Field | Detail |
|---|---|
| **Lead member** | Rabbia Akhtar |
| **PRD items** | FR-02, BR-21, EC-01, EC-02, EC-09 |
| **HITL/AFK** | HITL — reason: the filter results must equal the exact AC-02 lists, so a person compared every result |
| **AI Chat ref** | Claude Code — asked how to build the filter panel with Bean Type, Roast Level, Strength (Mild/Medium/Strong) and available-only |
| **Task prompt** | Summarised in the AI Chat ref row; the full prompt is in the lead's own Claude Code session history and can be shown on request |
| **Context provided** | `AGENTS.md`, `PRD.md` (FR-02, BR-21, AC-02, EC-01, EC-02, EC-09); ADR-002 Amendment 3 (filter values in the page address); ADR-005 Amendment 2 (filter parameters of `GET /api/products`); S-01 code |
| **Iterations** | 2 — first version used OR between filter types; corrected to AND between types, OR within a type (BR-21). Merge conflicts with S-02 resolved in `65cb696` |
| **Commits** | `2f7b64d`, merge-conflict fix `65cb696` |
| **Test result** | Server 29/29, client 13/13 at the slice commit (branch started from S-01, so S-02 tests are not included) |
| **Accept/Revise** | Accepted, after resolving the merge conflicts with S-02 |
| **PR** | #2, merged by Rabbia |
| **Acceptance criteria** | AC-02 (exact results), EC-01, EC-02, EC-09 — `plan.md` §3.2 S-03 |
| **Major issue / change** | AND between filter types and OR within a type corrected (BR-21); merge conflicts with S-02 (`65cb696`) |
| **Plan version** | Built before `plan.md` existed; recorded in v1.0 (reconstructed from the Git history) |
| **Integration status** | Merged to `main` by PR #2 (`c68fdb0`, 20 Nov 2026) |
| **Quality gates** | G1 acceptance criteria from the PRD (`plan.md` §3.2 lists them; Git does not show the plan entry before the code) · G2 tests above pass · G3 no ADR / AGENTS.md violation found in review · G4 all earlier tests still pass at the merge |

---

## S-04 — Customization + Price Quote

| Field | Detail |
|---|---|
| **Lead member** | Rabbia Akhtar |
| **PRD items** | FR-05 to FR-07, BR-14, BR-15, EC-06, EC-07, EC-10, EC-15, EC-16 |
| **HITL/AFK** | HITL — reason: it implements the pricing and validation rules (BR-14, BR-15), whose values must equal PRD Examples 1 to 5 |
| **AI Chat ref** | Claude Code — asked how to send the configuration to `POST /api/configurations/quote`, show the package price and the validation messages |
| **Task prompt** | Summarised in the AI Chat ref row; the full prompt is in the lead's own Claude Code session history and can be shown on request |
| **Context provided** | `AGENTS.md`, `PRD.md` (FR-05 to FR-07, BR-14, BR-15, 6.5, Examples 1 to 5, AC-CU-01 to AC-CU-09); ADR-005 Amendment 2 (quote contract and problem codes); ADR-006 (server-only rules); ADR-002 Amendment 2 (`amountMultipliers.js`); S-02 code |
| **Iterations** | 3 — first draft computed the price in the browser; moved to the server after the ADR-006 review; error display for invalid options fixed |
| **Commits** | `f6b5b8a` |
| **Test result** | Server 87/87, client 43/43 |
| **Accept/Revise** | Accepted — server-only pricing; selections kept across screens (EC-10) |
| **PR** | #5, merged by Rabbia |
| **Acceptance criteria** | AC-05 to AC-07, AC-CU-01 to AC-CU-09, AC-AV-04, Examples 1 to 5 — `plan.md` §3.2 S-04 |
| **Major issue / change** | The first draft priced in the browser; it was moved to the server (ADR-006) |
| **Plan version** | Built before `plan.md` existed; recorded in v1.0 (reconstructed from the Git history) |
| **Integration status** | Merged to `main` by PR #5 (`7f89445`, 20 Nov 2026) |
| **Quality gates** | G1 acceptance criteria from the PRD (`plan.md` §3.2 lists them; Git does not show the plan entry before the code) · G2 tests above pass · G3 no ADR / AGENTS.md violation found in review · G4 all earlier tests still pass at the merge |

---

## S-05 — Add to Cart

| Field | Detail |
|---|---|
| **Lead member** | Hafza Naz |
| **PRD items** | FR-08, FR-09 (review), BR-10, BR-16, BR-17, BR-19, EC-11, EC-12, EC-18, EC-21, EC-22 |
| **HITL/AFK** | HITL — reason: the first Cart slice fixes the saved-Cart format in Local Storage, which every later Cart slice depends on |
| **AI Chat ref** | Claude Code session `38e956fe-380e-4d60-bfe3-4319af647f3c` (Claude Opus 5.5) — prompt: "Implement S-05: Add to Cart", with the item shape `{ productId, name, grindType, bagSize, quantity, unitPrice, totalPrice }` |
| **Task prompt** | 20 Nov 2026 23:26 (PKT): "Read AGENTS.md and PRD.md carefully before writing any code. / Implement S-05: Add to Cart. / Requirements: / - Cart persists in browser Local Storage, key: "coffeeCraftCart" / - POST /api/cart/check endpoint — validates product availability / - Cart item shape: { productId, name, grindType, bagSize, quantity, unitPrice, totalPrice } / - "Add to Cart" button on Customize screen (/products/:productId/customize) / - After adding: redirect to /cart / - CartScreen at /cart showing all items, total price / - Format prices as "Rs. X,XXX" / Branch: slice/s05-cart-add" |
| **Context provided** | `AGENTS.md` (5.5 Cart, 7.2 Local Storage); `PRD.md` (FR-08, BR-10, BR-16, BR-17, BR-19, EC-11, EC-12, EC-18, EC-21, EC-22, Example 6, Appendix A); ADR-002 Amendment 3 (saved-Cart format); ADR-005 Amendment 2 (`POST /api/cart/check` contract); ADR-006 (stateless Cart check); S-04 code (Customization screen, quote, Cart Quantity control) |
| **Iterations** | 2 — (1) the requested Cart line shape conflicted with the approved format (ADR-002 Amendment 3, AGENTS.md 7.2) and would store a total in the browser (ADR-006). The agent stopped and asked, and the team chose the approved format, so the requested shape was **rejected**. (2) The new manual-test IDs (C-) clashed with S-04, so they were renamed A-1 to A-13. Example 6 was checked with a real request: Rs. 12,800, "ready" |
| **Commits** | `d1eed1a` (has a Claude co-author trailer) |
| **Test result** | Server 112/112, client 74/74 |
| **Accept/Revise** | Accepted after the requested shape was rejected — a line is saved under `coffeeCraftCart` only after the server check passes; an identical configuration merges (BR-16) |
| **PR** | #6, merged by Hafza |
| **Acceptance criteria** | AC-08, AC-AV-01, AC-AV-03, AC-CA-01 to AC-CA-05, Example 6 — `plan.md` §3.2 S-05 |
| **Major issue / change** | The requested Cart shape was rejected in favour of the approved format (the demo example of a rejected AI task output) |
| **Plan version** | Built before `plan.md` existed; recorded in v1.0 (reconstructed from the Git history) |
| **Integration status** | Merged to `main` by PR #6 (`3de2244`, 20 Nov 2026) |
| **Quality gates** | G1 acceptance criteria from the PRD (`plan.md` §3.2 lists them; Git does not show the plan entry before the code) · G2 tests above pass · G3 no ADR / AGENTS.md violation found in review · G4 all earlier tests still pass at the merge |

---

## S-06 — Cart Management

| Field | Detail |
|---|---|
| **Lead member** | Hafza Naz |
| **PRD items** | FR-09, BR-16, EC-20, EC-22, NFR-03 |
| **HITL/AFK** | HITL — reason: it changes the saved Cart, and a wrong change could lose the user's items (NFR-03) |
| **AI Chat ref** | Claude Code session `38e956fe-380e-4d60-bfe3-4319af647f3c` (Claude Opus 5.5) — prompt: "Implement S-06: Cart Management" (change Cart Quantity, remove a line, clear the entire Cart) |
| **Task prompt** | 21 Nov 2026 00:04 (PKT): "Read AGENTS.md and PRD.md carefully before writing any code. / Implement S-06: Cart Management. / Requirements: / - Change Cart Quantity for a line (1–10) / - Remove a line from the Cart / - Clear entire Cart / - After any change: re-run POST /api/cart/check and update the display / - All changes persist to Local Storage under "coffeeCraftCart" / - Empty Cart shows "Your Cart is empty." / Branch: slice/s06-cart-mgmt" |
| **Context provided** | `AGENTS.md`, `PRD.md` (FR-09, BR-16, BR-19, EC-20, EC-22, NFR-03, NFR-06, Appendix A); ADR-002 Amendment 3 (saved-Cart format); ADR-005 Amendment 2; ADR-006; S-05 code (`cartStorage.js`, `CartContext.jsx`, `CartScreen.jsx`) |
| **Iterations** | 2 — (1) "Clear entire Cart" was requested, but it is not in PRD v1.0; the agent asked, and the team left it out (AGENTS.md §14). (2) Two lines of the same Product had identical "Remove" labels for screen readers; the label now names the configuration (NFR-06). The save-failure text was a code choice, later decided in PRD v1.1 (D3-OI-1) |
| **Commits** | `eb974ec` (has a Claude co-author trailer) |
| **Test result** | Server 112/112, client 85/85 |
| **Accept/Revise** | Accepted — Cart Quantity 1–10 enforced; Remove works by `lineId`; the Cart is kept after a reload; "Clear entire Cart" rejected |
| **PR** | #7, merged by Hafza |
| **Acceptance criteria** | AC-09, AC-CA-03, EC-20, EC-22 — `plan.md` §3.2 S-06 |
| **Major issue / change** | "Clear entire Cart" rejected as outside the PRD |
| **Plan version** | Built before `plan.md` existed; recorded in v1.0 (reconstructed from the Git history) |
| **Integration status** | Merged to `main` by PR #7 (`35ab4e0`, 21 Nov 2026) |
| **Quality gates** | G1 acceptance criteria from the PRD (`plan.md` §3.2 lists them; Git does not show the plan entry before the code) · G2 tests above pass · G3 no ADR / AGENTS.md violation found in review · G4 all earlier tests still pass at the merge |

---

## S-07 — Cart Availability Recheck

| Field | Detail |
|---|---|
| **Lead member** | Hafza Naz |
| **PRD items** | FR-10, BR-11, BR-12, BR-17, EC-13, EC-19, EC-21 |
| **HITL/AFK** | HITL — reason: it shows prices and readiness from the server, and the exact PRD texts and Examples 7 and 8 had to be checked |
| **AI Chat ref** | Claude Code session `38e956fe-380e-4d60-bfe3-4319af647f3c` (Claude Opus 5.5) — prompt: "Implement S-07: Cart Availability Recheck" ("Recheck availability" button, "Price updated" notice, loading state) |
| **Task prompt** | 21 Nov 2026 00:32 (PKT): "Read AGENTS.md and PRD.md carefully before writing any code. / Implement S-07: Cart Availability Recheck. / Requirements: / - "Recheck availability" button on the Cart screen / - When clicked: re-run POST /api/cart/check for all current Cart lines / - Show updated statuses, prices, and line totals / - If a price changed: show "Price updated" on that line / - If a product became unavailable: show warning on that line / - Update Local Storage with new prices after recheck / - Loading state while check is running / Branch: slice/s07-recheck" |
| **Context provided** | `AGENTS.md` (7.2 reconciliation); `PRD.md` (FR-10, BR-11, BR-12, BR-17, EC-13, EC-19, EC-21, Examples 7 and 8, Appendix A); ADR-006 (revalidation moments, price snapshots); ADR-005 Amendment 2 (line statuses, readiness); S-05 and S-06 code |
| **Iterations** | 2 — (1) the prompt said "Price updated", but the full Appendix A text "Price updated from Rs. X to Rs. Y" was kept; (2) two automatic text edits failed on Windows CRLF line endings and were redone with the editor, then the tests were re-run |
| **Commits** | `8149ede` |
| **Test result** | Server 112/112, client 90/90 |
| **Accept/Revise** | Accepted — "Recheck availability", "Ready for confirmation" / "Needs attention" and "Price updated from Rs. X to Rs. Y" work (Examples 7 and 8) |
| **PR** | #8, merged by Hafza |
| **Acceptance criteria** | AC-10, AC-AV-02, AC-CA-06, EC-13, EC-19, EC-21, Examples 7 and 8 — `plan.md` §3.2 S-07 |
| **Major issue / change** | The prompt shortened a PRD message; the exact PRD text was kept |
| **Plan version** | Built before `plan.md` existed; recorded in v1.0 (reconstructed from the Git history) |
| **Integration status** | Merged to `main` by PR #8 (`aa49bbf`, 21 Nov 2026) |
| **Quality gates** | G1 acceptance criteria from the PRD (`plan.md` §3.2 lists them; Git does not show the plan entry before the code) · G2 tests above pass · G3 no ADR / AGENTS.md violation found in review · G4 all earlier tests still pass at the merge |

---

## S-08 — Taste Information

| Field | Detail |
|---|---|
| **Lead member** | Bismah Chaudhry |
| **PRD items** | FR-03, EC-03, EC-10, EC-17 |
| **HITL/AFK** | HITL — reason: the Back button and the kept selections (EC-10) are navigation behaviour a person has to try |
| **AI Chat ref** | Claude Code session `38e956fe-380e-4d60-bfe3-4319af647f3c` (Claude Opus 5.5) — prompt: "Implement S-08: Taste Information screen" |
| **Task prompt** | 21 Nov 2026 00:49 (PKT): "Read AGENTS.md and PRD.md carefully before writing any code. / Implement S-08: Taste Information screen. / Requirements: / - Route: /products/:productId/taste / - Show taste tags, strength (e.g. "3 — Medium"), Bean Type explanations, Roast Level explanations / - Link from Product screen to this Taste Information screen / - When coming from Customization screen, selections must be preserved (EC-10) / - Back button returns to previous screen / Branch: slice/s08-taste-info" |
| **Context provided** | `AGENTS.md` (§3: explanations in `optionExplanations.js`); `PRD.md` (FR-03, AC-03, 6.5 option explanations, EC-03, EC-10, EC-17); ADR-004 Amendment 1; S-02 catalog code and the S-04 `CustomizationProvider` (EC-10) |
| **Iterations** | 2 — (1) "Back returns to the previous screen", but a page opened directly has no previous screen, so `useBack` goes back when there is a previous entry and otherwise opens the Product page (unit test `useBack.test.js`); (2) a quick render check printed nothing, so it was made to fail on purpose to show the output, then deleted |
| **Commits** | `84bd4b6` |
| **Test result** | Server 112/112, client 92/92 |
| **Accept/Revise** | Accepted — matches FR-03 / AC-03; "Not available" for missing values (EC-03); selections kept on return to Customization (EC-10) |
| **PR** | #9, merged by Bismah |
| **Acceptance criteria** | AC-03, EC-03, EC-10, EC-17 — `plan.md` §3.2 S-08 |
| **Major issue / change** | Back behaviour for a page opened directly (not in the PRD): it opens the Product page |
| **Plan version** | Built before `plan.md` existed; recorded in v1.0 (reconstructed from the Git history) |
| **Integration status** | Merged to `main` by PR #9 (`ba5b227`, 21 Nov 2026) |
| **Quality gates** | G1 acceptance criteria from the PRD (`plan.md` §3.2 lists them; Git does not show the plan entry before the code) · G2 tests above pass · G3 no ADR / AGENTS.md violation found in review · G4 all earlier tests still pass at the merge |

---

## S-09 — Edit Cart Line

| Field | Detail |
|---|---|
| **Lead member** | Rabbia Akhtar |
| **PRD items** | BR-13, BR-16 (edit and merge), EC-14, AC-AV-02, AC-AV-05 |
| **HITL/AFK** | HITL — reason: edit and merge change existing Cart lines (BR-13, BR-16). One written task prompt; the agent implemented and tested it; Rabbia reviewed the result and merged the PR |
| **AI Chat ref** | Claude Code session `6cbe528f-6619-4e1f-87be-4c9e24caa06d` (Claude Opus 5.5) |
| **Task prompt** | One written task prompt in Claude Code session `6cbe528f-6619-4e1f-87be-4c9e24caa06d` (Rabbia); it can be shown on request |
| **Context provided** | `AGENTS.md` (§8 "Save changes"), `PRD.md` (BR-13, BR-16 edit and merge, EC-14, AC-AV-05, Example 7, Appendix A); ADR-005 Amendment 2 rule 9; S-04, S-06 and S-07 code |
| **Iterations** | 1 implementation pass; all tests passed on the first run; one formatting fix before the commit |
| **Commits** | `7f4e1ad` |
| **Test result** | Server 115/115, client 107/107; client build compiles |
| **Accept/Revise** | Accepted. Four open questions were raised (`plan.md` OI-1 to OI-4) and decided on 21 Nov 2026 in PRD v1.1 (D3-OI-1 to D3-OI-4); Edit is now hidden on lines whose Product is no longer offered |
| **PR** | #10, merged by Rabbia |
| **Acceptance criteria** | AC-AV-05, Example 7, EC-14, BR-16 merge and merge limit — `plan.md` §3.2 S-09 |
| **Major issue / change** | Four questions the PRD did not answer (OI-1 to OI-4) → PRD v1.1 (D3-OI-1 to D3-OI-4) |
| **Plan version** | Built before `plan.md` existed; recorded in v1.0 (reconstructed from the Git history); decisions in v1.1 |
| **Integration status** | Merged to `main` by PR #10 (`9d9dd73`, 21 Nov 2026) |
| **Quality gates** | G1 acceptance criteria from the PRD (`plan.md` §3.2 lists them; Git does not show the plan entry before the code) · G2 tests above pass · G3 no ADR / AGENTS.md violation found in review · G4 all earlier tests still pass at the merge |

---

## S-10 — UI Redesign

| Field | Detail |
|---|---|
| **Lead member** | Rabbia Akhtar |
| **PRD items** | NFR-01, NFR-04, NFR-06; ADR-002 Amendments 5 and 6; ADR-005 Amendment 3 |
| **HITL/AFK** | HITL — Rabbia gave reference images and feedback at each step |
| **AI Chat ref** | Claude Code (Claude Opus 5.5), 21 Nov 2026 — theme, Google Fonts, Lucide icons, `premium.css` |
| **Task prompt** | Summarised in the AI Chat ref row; the full prompt is in the lead's own Claude Code session history and can be shown on request |
| **Context provided** | the team reference images; `PRD.md` NFR-01, NFR-04, NFR-06; ADR-002 Amendments 5 and 6; ADR-005 Amendment 3; every existing screen and its CSS |
| **Iterations** | Several — gold finish added; Cart subtotal band resized so the price fits; Taste Information gold reduced, then set to the reference caramel and dark brown; selected Customization option toned down; the navigation-bar Cart made a plain link with the item count as a badge on the cart icon |
| **Commits** | `0169511`, `82149c1`, `7ef0616` and later style commits, directly on `main` |
| **Test result** | Server 115/115, client 107/107, build passes; manual checks U-1 to U-9 passed (`MANUAL_TESTS.md` Results) |
| **Accept/Revise** | Accepted — no rule, price, message or API changed; Lucide icons and the hero image recorded in ADR-002 Amendments 5 and 6, Google Fonts and Unsplash photos in ADR-005 Amendment 3 |
| **PR** | None: committed directly to `main` (`plan.md` OI-9) |
| **Acceptance criteria** | All automated tests pass; Appendix A texts unchanged; no price arithmetic in the browser; U-1 to U-9 — `plan.md` §3.2 S-10 |
| **Major issue / change** | No PR (OI-9); the `lucide-react` range fixed to an exact version (OI-10); the reference image removed from Git (OI-7) |
| **Plan version** | Added in v1.2; Done in v1.7 |
| **Integration status** | Committed directly to `main` (`0169511`, `82149c1`, `7ef0616`, 21 Nov 2026) |
| **Quality gates** | G1 acceptance criteria from the PRD (`plan.md` §3.2 lists them; Git does not show the plan entry before the code) · G2 tests above pass · G3 no ADR / AGENTS.md violation found in review · G4 all earlier tests still pass at the merge |

---

## S-11 — Final Validation

| Field | Detail |
|---|---|
| **Lead member** | All three members |
| **PRD items** | PRD 15, PRD 9.5, NFR-01 to NFR-07, Gate 5 |
| **HITL/AFK** | HITL — reason: acceptance is a human decision (Testing guide: a slice is not complete just because the agent says it works) |
| **AI Chat ref** | Claude Code session `38e956fe-380e-4d60-bfe3-4319af647f3c` (Claude Opus 5.5) (D4 completeness checks, the NFR-07 inspection, the NFR-02 API timing and the S-12 / S-13 checks); Rabbia's Claude Code session for N-1 to N-3 |
| **Task prompt** | Prompts 13 to 42 of the session history: for example 21 Nov 2026 00:40 (PKT): "read the files carefully at C:\Users\Public\FALL_2026\Intro_to_SE\Project\Cluade_CheckIt and check is everything done in the project !!"; and 21 Nov 2026 21:27 (PKT): "ok now i give you the access to the folder C:\Users\Public\FALL_2026\Intro_to_SE\Project\Cluade_CheckIt and you have to go and check that if according to the techaer all the instructions are fullfilled for the submission ??" |
| **Context provided** | The three D4 course PDFs (`Cluade_CheckIt` folder); `PRD.md` §11 and §15; `MANUAL_TESTS.md`; `plan.md`; the `docs/` files; the running application |
| **Iterations** | Several — added N-1 to N-4, the EP/BVA table and the Results table to `MANUAL_TESTS.md`; two timing requests used a wrong filter format and were re-run correctly |
| **Commits** | `c104fe9`, `05da49b`, `a1bf1df`, `cd72885`, `16f8cee`, `dff5560` |
| **Test result** | N-1 to N-4 Pass; NFR-02 API part: 20 of 20 within 0.022 s (`MANUAL_TESTS.md` Results) |
| **Accept/Revise** | Accepted |
| **PR** | None: documentation commits on `main` |
| **Acceptance criteria** | The main flow end to end; AC-AV-01, AC-AV-02 / Example 7, AC-CU-01 to AC-CU-03; selected NFRs measured — `plan.md` §3.2 S-11 |
| **Major issue / change** | Several documents disagreed with the code (OI-7 to OI-10) and were corrected |
| **Plan version** | Added in v1.2; Done in v1.9 |
| **Integration status** | On `main` |
| **Quality gates** | Gate 5 — main flows work, the promised scope is demonstrable, and the selected NFRs are verified |

---

## S-12 — Accessories Page (instructor addition)

| Field | Detail |
|---|---|
| **Lead member** | Hafza Naz |
| **PRD items** | Instructor addition after D4; now PRD v1.2: FR-11, FR-12, BR-23 to BR-25, EC-23, EC-24, AC-AC-01 to AC-AC-04 |
| **HITL/AFK** | HITL — reason: a new feature outside PRD v1.1, so the PRD and five ADRs had to be changed and agreed first |
| **AI Chat ref** | Claude Code (Claude Opus 5.5), 21 Nov 2026 session |
| **Task prompt** | Summarised in the AI Chat ref row; the full prompt is in the lead's own Claude Code session history and can be shown on request |
| **Context provided** | the instructor request and the "Accessories Collection" reference design; `PRD.md` v1.2 (3.1, FR-11, FR-12, 6.8, BR-23 to BR-25, EC-23, EC-24, 9.6); ADR-002 A7, ADR-003 A2, ADR-004 A2, ADR-005 A4, ADR-006 A1; the Cart code (S-05 to S-09) |
| **Iterations** | Several — first version with 13 items; then rebuilt after the "Accessories Collection" reference design (12 items, hero, category tabs, sort); team photos for the hero and seven accessories; photos added to Cart thumbnails |
| **Commits** | `c2f56bb` (committed from Rabbia Akhtar's Git account) |
| **Test result** | Server 118/118 (115 + 3 new), client 121/121 (107 + 14 new), build passes; manual checks AC-1 to AC-6 pass in a real browser at 360 and 1280 px (`MANUAL_TESTS.md` Results) |
| **Accept/Revise** | Accepted — instructor-directed feature added after D4 submission, theme consistent, all prior tests pass; recorded in PRD v1.2 and the ADR amendments |
| **PR** | #11, merged by Rabbia |
| **Acceptance criteria** | AC-AC-01 to AC-AC-04 (PRD 9.6), AC-1 to AC-6 — `plan.md` §3.2 S-12 |
| **Major issue / change** | Instructor-requested feature → PRD v1.2 and ADR-002 A7, ADR-003 A2, ADR-004 A2, ADR-005 A4, ADR-006 A1. The local `accessories` collection was empty until `npm run seed:accessories` was run |
| **Plan version** | Added in v2.0; PRD and ADRs in v2.1; results in v2.5 |
| **Integration status** | Merged to `main` by PR #11 (`c025744`, 21 Nov 2026) |
| **Quality gates** | G1 acceptance criteria from the PRD (`plan.md` §3.2 lists them; Git does not show the plan entry before the code) · G2 tests above pass · G3 no ADR / AGENTS.md violation found in review · G4 all earlier tests still pass at the merge |

---

## S-13 — About Us Page

| Field | Detail |
|---|---|
| **Lead member** | Rabbia Akhtar |
| **PRD items** | FR-13 (PRD v1.3) |
| **HITL/AFK** | HITL — reason: the page may show only PRD facts and the team names, so a person checked the text |
| **AI Chat ref** | Claude Code (Claude Opus 5.5), 21 Nov 2026 session |
| **Task prompt** | Summarised in the AI Chat ref row; the full prompt is in the lead's own Claude Code session history and can be shown on request |
| **Context provided** | `PRD.md` v1.3 (1.2, 1.3, FR-13, BR-12, BR-17, BR-19, BR-20); ADR-002 Amendment 8; the S-10 theme and the bundled Home hero image |
| **Iterations** | 1 |
| **Commits** | `8a1f645` |
| **Test result** | Server 118/118, client 121/121, build passes; AB-1 to AB-3 pass in a real browser at 360 and 1280 px (`MANUAL_TESTS.md` Results) |
| **Accept/Revise** | Accepted — static page with PRD facts only, same theme |
| **PR** | #12, merged by Rabbia |
| **Acceptance criteria** | AB-1 to AB-3; only PRD facts on the page — `plan.md` §3.2 S-13 |
| **Major issue / change** | New page → PRD v1.3 (FR-13) and ADR-002 Amendment 8 |
| **Plan version** | Added in v2.2; confirmed in v2.4 |
| **Integration status** | Merged to `main` by PR #12 (`00d2ba3`, 21 Nov 2026) |
| **Quality gates** | G1 acceptance criteria from the PRD (`plan.md` §3.2 lists them; Git does not show the plan entry before the code) · G2 tests above pass · G3 no ADR / AGENTS.md violation found in review · G4 all earlier tests still pass at the merge |

## S-14 — Demo Checkout (instructor addition)

| Field | Detail |
|---|---|
| **Lead member** | Rabbia Akhtar |
| **PRD items** | FR-14, BR-26, BR-27, EC-25 to EC-28, AC-CO-01 to AC-CO-05 (PRD v1.4) |
| **HITL/AFK** | HITL — reason: payment and checkout were out of scope, so the AI stopped and asked before building; Rabbia decided demo only, the four details, nothing saved, total = Cart subtotal |
| **AI Chat ref** | Claude Code (Claude Opus 5.5), 27 Nov 2026: the build session, and a later session on the team laptop that checked the project against the D4 course PDFs and fixed the findings |
| **Task prompt** | "mam … keh ri thi ke payment page bhi bano or usme user ki info lelo" — then the answers: demo payment; name, phone, email, address; no card; option (a) nothing saved; total of the Cart; update all documents. Fix prompt, after the check report: "chalo ye sara fix kro seubmission ready krna h h" |
| **Context provided** | `AGENTS.md`, `PRD.md` v1.3, `architecture.md`, ADR-002 to ADR-006 with amendments, `plan.md`, the Cart module code. For the check: the three D4 course PDFs, the repository and the running application |
| **Iterations** | 2 — (1) one clarification round before coding, then the build. (2) The 27 Nov check **failed CO-9**: `/checkout` scrolled sideways (91px at 1280, 22 to 24px at 360) because the title's flourish was stretched by the grid; line totals broke over two lines at 360; in a 360px desktop window the Cart badge added 8px of sideways scrolling. Fixed in `CheckoutPage.css` and `global.css`, then retested |
| **Commits** | `482d157` (committed from Rabbia Akhtar's Git account on the branch `slice/s13-about-page`; the branch name and the commit message say "S-13", but the work is S-14). The 27 Nov fixes are in `f6049b4` |
| **Test result** | Server 118/118, client 128/128 (including `checkoutForm.test.js`, 7 tests), build passes. CO-1 to CO-9 pass after the fix (32 of 32 headless Chrome checks, `MANUAL_TESTS.md` Results) |
| **Accept/Revise** | **Revise** (27 Nov 2026): the team asked for the fix after the check reported the failures. Then **Accept**: all members accept S-14 with the fixes (reported 27 Nov 2026 in the Claude Code session) |
| **PR** | Pull request merged on GitHub by Rabbia (`7001a16`, 27 Nov 2026 13:34), before the check. The fixes were committed to `main` |
| **Acceptance criteria** | AC-CO-01 to AC-CO-05; CO-1 to CO-9 — `plan.md` §3.2 S-14 |
| **Major issue / change** | Conflict found: PRD v1.3 excluded checkout and payment (NG-01, NG-02, CON-02) → PRD v1.4 and ADR-002 A9, ADR-003 A3, ADR-004 A3, ADR-005 A5, ADR-006 A2. Later: the NFR-04 failure above |
| **Plan version** | Added in v2.9; check results in v3.0 |
| **Integration status** | Merged to `main` by the pull request (`7001a16`); fixes in `f6049b4`. PRD v1.4 and the S-14 ADR amendments confirmed by Bismah and Hafza (reported 27 Nov 2026) |
| **Quality gates** | G1 criteria in PRD 9.7 · G2 CO-1 to CO-9 and automated tests pass after the fix · G3 no server change, no new endpoint or dependency · G4 all earlier tests pass; no sideways scrolling on 10 routes at 360 and 1280px |

---

## Integration check on `main`

| Date | Commit | Server | Client |
|---|---|---|---|
| 21 Nov 2026 | `31b04d1` (after `plan.md` v1.0 and the README update) | 115/115 passed (5 files) | 107/107 passed (11 files) |
| 21 Nov 2026 | `7ef0616` (after the S-10 UI redesign) | 115/115 passed (5 files) | 107/107 passed (11 files); `vite build` passes |
| 21 Nov 2026 | `dff5560` (after S-12 and S-13) | 118/118 passed (6 files) | 121/121 passed (13 files); `vite build` passes |
| 27 Nov 2026 | `482d157` (after S-14) | 118/118 passed (6 files) | 128/128 passed (14 files); `vite build` passes; CO-9 failed in the browser check |
| 27 Nov 2026 | The fixes after the check (committed with this log) | 118/118 passed (6 files) | 128/128 passed (14 files); `vite build` passes; 32/32 browser checks |

Manual and NFR checks are recorded in the "Results" table of `MANUAL_TESTS.md`.

## Other merged work (not a slice)

| PR / commit | What | By |
|---|---|---|
| PR #4 (`f6b7276`) | Project documents: `AGENTS.md`, `PRD.md`, ADRs | Hafza (authored and merged) |
| `d20aa93` | ADR-002 Amendment 4: allows `plan.md` and `docs/` | Bismah |
| `11d5898`, `31b04d1` | `plan.md` v1.0; README setup, run and test instructions | Rabbia |
| `2758d3a` | First version of this log and `docs/contribution-log.md` | Rabbia |
| `c104fe9`, `05da49b`, `d5d541a` | `plan.md` v1.2 and v1.3; NFR, EP/BVA and Results sections in `MANUAL_TESTS.md`; `docs/final-report.md` draft; `refrence image/` removed from Git | Bismah (with Claude Code) |
| 21 Nov 2026 commits | PRD v1.1 (D3-OI-1 to D3-OI-4); `plan.md` v1.1 and v1.5 to v1.7; Unsplash photo pages; manual check results; `architecture.md` and `AGENTS.md` alignment | Rabbia (with Claude Code), confirmed by all three |
| `16f8cee` | `plan.md` v1.9: S-11 Done | Bismah |

---

*Log prepared: 21 November 2026; updated 27 November 2026*

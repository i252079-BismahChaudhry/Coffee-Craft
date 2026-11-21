# Coffee Craft — Workflow Evidence Log

**Project:** Coffee Craft  
**Course:** SE-3C, FAST-NUCES  
**Team:** Bismah Chaudhry (25i-2079), Hafza Naz (25i-2086), Rabbia Akhtar (25i-2523)  
**Last updated:** 21 November 2026

> This log records how each slice was built (ADR-002 Amendment 4). It does not add or change requirements. `PRD.md`, `architecture.md` and the ADRs decide.
>
> **Sources:** lead, commits, PR and integration come from the Git history of `main` (commit authors and merge commits). Test results were re-run at each slice's own commit. HITL/AFK, AI chat reference, iterations and the Accept reason were written by the team members on 21 Nov 2026. A `Co-Authored-By: Claude` trailer on a commit shows that an AI agent took part in that commit.

>
> **Correction (`plan.md` v2.6):** the iterations, AI chat references and HITL reasons of S-01, S-02 and S-05 to S-08 were rewritten from the Claude Code session in which those slices were built (`38e956fe-380e-4d60-bfe3-4319af647f3c`), because the earlier text did not match what happened. Every slice now has all the D4 fields: acceptance criteria, mode with reason, plan version, major issue / change, integration status and quality gates.
---

## S-01 — Project Setup + Seed Data

| Field | Detail |
|---|---|
| **Lead member** | Bismah Chaudhry (Hafza verified the seed fields; Rabbia wrote `plan.md` and the README later) |
| **PRD items** | PRD 6.5, BR-18, BR-20, CON-06, CON-08, NFR-07 |
| **HITL/AFK** | HITL — reason: the first slice fixes the folder structure every later slice must follow (AGENTS.md §3), so each step was reviewed |
| **AI Chat ref** | Claude Code session `38e956fe-380e-4d60-bfe3-4319af647f3c` (Claude Opus 5.5) — prompt: "Implement Slice S-01: Project Setup + Seed Data. Follow AGENTS.md folder structure EXACTLY." |
| **Iterations** | 3 — (1) the prompt asked for `server/src/index.js`, but AGENTS.md §3 names `app.js` + `server.js`; the agent raised the conflict and `app.js` + `server.js` were used (so Supertest can test `app.js` without starting the server); (2) a seed test expected P6 before P5; it was fixed to the catalogue order; (3) Mongoose `validateSync` is deprecated, so the test now uses `await validate()` |
| **Commits** | `c986ec4` |
| **Test result** | Server 7/7 passed at `c986ec4` (client had no tests yet); server starts on port 5000, MongoDB connects, seed loads |
| **Accept/Revise** | Revised, then accepted — the structure matches AGENTS.md §3; the seed matches PRD 6.5 (Decaf Smooth unavailable; Highland Single Origin Dark Roast unavailable) |
| **PR** | None: committed directly to `main` |
| **Acceptance criteria** | Seed equals PRD 6.5, including the seed availability; mandatory fields (BR-18); no secrets committed (NFR-07); `npm run seed` and the server start work — `plan.md` §3.2 S-01 |
| **Major issue / change** | The task prompt (`index.js`) conflicted with AGENTS.md (`app.js`, `server.js`); AGENTS.md was followed (AGENTS.md §2.3) |
| **Plan version** | Built before `plan.md` existed; recorded in v1.0 (reconstructed from the Git history) |
| **Integration status** | Committed directly to `main` (`c986ec4`, 20 Nov 2026); no PR, because the branch workflow started with S-02 (`plan.md` A-5) |
| **Quality gates** | G1 criteria set before coding (`plan.md` §3.2) · G2 tests above pass · G3 no ADR / AGENTS.md violation found in review · G4 all earlier tests still pass at the merge |

---

## S-02 — Browse Products + Product Details

| Field | Detail |
|---|---|
| **Lead member** | Bismah Chaudhry |
| **PRD items** | FR-01, FR-04, BR-18, EC-03, EC-08, EC-17 |
| **HITL/AFK** | HITL — reason: the first user-visible slice; it set the API response shape and the loading / error / Retry pattern that later screens reuse |
| **AI Chat ref** | Claude Code session `38e956fe-380e-4d60-bfe3-4319af647f3c` (Claude Opus 5.5) — prompts: "Implement S-02: Browse Products + Product Details" and "Two issues to fix from S-03 merge …" |
| **Iterations** | 2 — (1) the list and Product Details were built with loading, error + Retry and "Page not found". The single-Product response is sent unwrapped, and its error reuses "Products could not be loaded." (choices reported to the team). (2) After the S-03 merge, HomePage had its own card, so "Available" was missing: HomePage now uses `ProductCard`, and the unused `ProductListScreen` was removed (`a0824ac`) |
| **Commits** | `92aa620`, fix `a0824ac` |
| **Test result** | Server 38/38, client 23/23 at `a0824ac` |
| **Accept/Revise** | Revised once (`a0824ac`), then accepted — the list and details match the PRD; "Not available" for missing optional fields (EC-03) |
| **PR** | #1 and fix #3, merged by Bismah |
| **Acceptance criteria** | AC-01, AC-04, EC-03, EC-08, EC-17 — `plan.md` §3.2 S-02 |
| **Major issue / change** | The S-03 merge replaced the S-02 product card; fixed in `a0824ac` (PR #3) |
| **Plan version** | Built before `plan.md` existed; recorded in v1.0 (reconstructed from the Git history) |
| **Integration status** | Merged to `main` by PR #1 (`6d42c77`), and the fix by PR #3 (`4b4b6bd`), 20 Nov 2026 |
| **Quality gates** | G1 criteria set before coding (`plan.md` §3.2) · G2 tests above pass · G3 no ADR / AGENTS.md violation found in review · G4 all earlier tests still pass at the merge |

---

## S-03 — Filter Products

| Field | Detail |
|---|---|
| **Lead member** | Rabbia Akhtar |
| **PRD items** | FR-02, BR-21, EC-01, EC-02, EC-09 |
| **HITL/AFK** | HITL — reason: the filter results must equal the exact AC-02 lists, so a person compared every result |
| **AI Chat ref** | Claude Code — asked how to build the filter panel with Bean Type, Roast Level, Strength (Mild/Medium/Strong) and available-only |
| **Iterations** | 2 — first version used OR between filter types; corrected to AND between types, OR within a type (BR-21). Merge conflicts with S-02 resolved in `65cb696` |
| **Commits** | `2f7b64d`, merge-conflict fix `65cb696` |
| **Test result** | Server 29/29, client 13/13 at the slice commit (branch started from S-01, so S-02 tests are not included) |
| **Accept/Revise** | Accepted, after resolving the merge conflicts with S-02 |
| **PR** | #2, merged by Rabbia |
| **Acceptance criteria** | AC-02 (exact results), EC-01, EC-02, EC-09 — `plan.md` §3.2 S-03 |
| **Major issue / change** | AND between filter types and OR within a type corrected (BR-21); merge conflicts with S-02 (`65cb696`) |
| **Plan version** | Built before `plan.md` existed; recorded in v1.0 (reconstructed from the Git history) |
| **Integration status** | Merged to `main` by PR #2 (`c68fdb0`, 20 Nov 2026) |
| **Quality gates** | G1 criteria set before coding (`plan.md` §3.2) · G2 tests above pass · G3 no ADR / AGENTS.md violation found in review · G4 all earlier tests still pass at the merge |

---

## S-04 — Customization + Price Quote

| Field | Detail |
|---|---|
| **Lead member** | Rabbia Akhtar |
| **PRD items** | FR-05 to FR-07, BR-14, BR-15, EC-06, EC-07, EC-10, EC-15, EC-16 |
| **HITL/AFK** | HITL — reason: it implements the pricing and validation rules (BR-14, BR-15), whose values must equal PRD Examples 1 to 5 |
| **AI Chat ref** | Claude Code — asked how to send the configuration to `POST /api/configurations/quote`, show the package price and the validation messages |
| **Iterations** | 3 — first draft computed the price in the browser; moved to the server after the ADR-006 review; error display for invalid options fixed |
| **Commits** | `f6b5b8a` |
| **Test result** | Server 87/87, client 43/43 |
| **Accept/Revise** | Accepted — server-only pricing; selections kept across screens (EC-10) |
| **PR** | #5, merged by Rabbia |
| **Acceptance criteria** | AC-05 to AC-07, AC-CU-01 to AC-CU-09, AC-AV-04, Examples 1 to 5 — `plan.md` §3.2 S-04 |
| **Major issue / change** | The first draft priced in the browser; it was moved to the server (ADR-006) |
| **Plan version** | Built before `plan.md` existed; recorded in v1.0 (reconstructed from the Git history) |
| **Integration status** | Merged to `main` by PR #5 (`7f89445`, 20 Nov 2026) |
| **Quality gates** | G1 criteria set before coding (`plan.md` §3.2) · G2 tests above pass · G3 no ADR / AGENTS.md violation found in review · G4 all earlier tests still pass at the merge |

---

## S-05 — Add to Cart

| Field | Detail |
|---|---|
| **Lead member** | Hafza Naz |
| **PRD items** | FR-08, FR-09 (review), BR-10, BR-16, BR-17, BR-19, EC-11, EC-12, EC-18, EC-21, EC-22 |
| **HITL/AFK** | HITL — reason: the first Cart slice fixes the saved-Cart format in Local Storage, which every later Cart slice depends on |
| **AI Chat ref** | Claude Code session `38e956fe-380e-4d60-bfe3-4319af647f3c` (Claude Opus 5.5) — prompt: "Implement S-05: Add to Cart", with the item shape `{ productId, name, grindType, bagSize, quantity, unitPrice, totalPrice }` |
| **Iterations** | 2 — (1) the requested Cart line shape conflicted with the approved format (ADR-002 Amendment 3, AGENTS.md 7.2) and would store a total in the browser (ADR-006). The agent stopped and asked, and the team chose the approved format, so the requested shape was **rejected**. (2) The new manual-test IDs (C-) clashed with S-04, so they were renamed A-1 to A-13. Example 6 was checked with a real request: Rs. 12,800, "ready" |
| **Commits** | `d1eed1a` (has a Claude co-author trailer) |
| **Test result** | Server 112/112, client 74/74 |
| **Accept/Revise** | Accepted after the requested shape was rejected — a line is saved under `coffeeCraftCart` only after the server check passes; an identical configuration merges (BR-16) |
| **PR** | #6, merged by Hafza |
| **Acceptance criteria** | AC-08, AC-AV-01, AC-AV-03, AC-CA-01 to AC-CA-05, Example 6 — `plan.md` §3.2 S-05 |
| **Major issue / change** | The requested Cart shape was rejected in favour of the approved format (the demo example of a rejected AI task output) |
| **Plan version** | Built before `plan.md` existed; recorded in v1.0 (reconstructed from the Git history) |
| **Integration status** | Merged to `main` by PR #6 (`3de2244`, 20 Nov 2026) |
| **Quality gates** | G1 criteria set before coding (`plan.md` §3.2) · G2 tests above pass · G3 no ADR / AGENTS.md violation found in review · G4 all earlier tests still pass at the merge |

---

## S-06 — Cart Management

| Field | Detail |
|---|---|
| **Lead member** | Hafza Naz |
| **PRD items** | FR-09, BR-16, EC-20, EC-22, NFR-03 |
| **HITL/AFK** | HITL — reason: it changes the saved Cart, and a wrong change could lose the user's items (NFR-03) |
| **AI Chat ref** | Claude Code session `38e956fe-380e-4d60-bfe3-4319af647f3c` (Claude Opus 5.5) — prompt: "Implement S-06: Cart Management" (change Cart Quantity, remove a line, clear the entire Cart) |
| **Iterations** | 2 — (1) "Clear entire Cart" was requested, but it is not in PRD v1.0; the agent asked, and the team left it out (AGENTS.md §14). (2) Two lines of the same Product had identical "Remove" labels for screen readers; the label now names the configuration (NFR-06). The save-failure text was a code choice, later decided in PRD v1.1 (D3-OI-1) |
| **Commits** | `eb974ec` (has a Claude co-author trailer) |
| **Test result** | Server 112/112, client 85/85 |
| **Accept/Revise** | Accepted — Cart Quantity 1–10 enforced; Remove works by `lineId`; the Cart is kept after a reload; "Clear entire Cart" rejected |
| **PR** | #7, merged by Hafza |
| **Acceptance criteria** | AC-09, AC-CA-03, EC-20, EC-22 — `plan.md` §3.2 S-06 |
| **Major issue / change** | "Clear entire Cart" rejected as outside the PRD |
| **Plan version** | Built before `plan.md` existed; recorded in v1.0 (reconstructed from the Git history) |
| **Integration status** | Merged to `main` by PR #7 (`35ab4e0`, 21 Nov 2026) |
| **Quality gates** | G1 criteria set before coding (`plan.md` §3.2) · G2 tests above pass · G3 no ADR / AGENTS.md violation found in review · G4 all earlier tests still pass at the merge |

---

## S-07 — Cart Availability Recheck

| Field | Detail |
|---|---|
| **Lead member** | Hafza Naz |
| **PRD items** | FR-10, BR-11, BR-12, BR-17, EC-13, EC-19, EC-21 |
| **HITL/AFK** | HITL — reason: it shows prices and readiness from the server, and the exact PRD texts and Examples 7 and 8 had to be checked |
| **AI Chat ref** | Claude Code session `38e956fe-380e-4d60-bfe3-4319af647f3c` (Claude Opus 5.5) — prompt: "Implement S-07: Cart Availability Recheck" ("Recheck availability" button, "Price updated" notice, loading state) |
| **Iterations** | 2 — (1) the prompt said "Price updated", but the full Appendix A text "Price updated from Rs. X to Rs. Y" was kept; (2) two automatic text edits failed on Windows CRLF line endings and were redone with the editor, then the tests were re-run |
| **Commits** | `8149ede` |
| **Test result** | Server 112/112, client 90/90 |
| **Accept/Revise** | Accepted — "Recheck availability", "Ready for confirmation" / "Needs attention" and "Price updated from Rs. X to Rs. Y" work (Examples 7 and 8) |
| **PR** | #8, merged by Hafza |
| **Acceptance criteria** | AC-10, AC-AV-02, AC-CA-06, EC-13, EC-19, EC-21, Examples 7 and 8 — `plan.md` §3.2 S-07 |
| **Major issue / change** | The prompt shortened a PRD message; the exact PRD text was kept |
| **Plan version** | Built before `plan.md` existed; recorded in v1.0 (reconstructed from the Git history) |
| **Integration status** | Merged to `main` by PR #8 (`aa49bbf`, 21 Nov 2026) |
| **Quality gates** | G1 criteria set before coding (`plan.md` §3.2) · G2 tests above pass · G3 no ADR / AGENTS.md violation found in review · G4 all earlier tests still pass at the merge |

---

## S-08 — Taste Information

| Field | Detail |
|---|---|
| **Lead member** | Bismah Chaudhry |
| **PRD items** | FR-03, EC-03, EC-10, EC-17 |
| **HITL/AFK** | HITL — reason: the Back button and the kept selections (EC-10) are navigation behaviour a person has to try |
| **AI Chat ref** | Claude Code session `38e956fe-380e-4d60-bfe3-4319af647f3c` (Claude Opus 5.5) — prompt: "Implement S-08: Taste Information screen" |
| **Iterations** | 2 — (1) "Back returns to the previous screen", but a page opened directly has no previous screen, so `useBack` goes back when there is a previous entry and otherwise opens the Product page (unit test `useBack.test.js`); (2) a quick render check printed nothing, so it was made to fail on purpose to show the output, then deleted |
| **Commits** | `84bd4b6` |
| **Test result** | Server 112/112, client 92/92 |
| **Accept/Revise** | Accepted — matches FR-03 / AC-03; "Not available" for missing values (EC-03); selections kept on return to Customization (EC-10) |
| **PR** | #9, merged by Bismah |
| **Acceptance criteria** | AC-03, EC-03, EC-10, EC-17 — `plan.md` §3.2 S-08 |
| **Major issue / change** | Back behaviour for a page opened directly (not in the PRD): it opens the Product page |
| **Plan version** | Built before `plan.md` existed; recorded in v1.0 (reconstructed from the Git history) |
| **Integration status** | Merged to `main` by PR #9 (`ba5b227`, 21 Nov 2026) |
| **Quality gates** | G1 criteria set before coding (`plan.md` §3.2) · G2 tests above pass · G3 no ADR / AGENTS.md violation found in review · G4 all earlier tests still pass at the merge |

---

## S-09 — Edit Cart Line

| Field | Detail |
|---|---|
| **Lead member** | Rabbia Akhtar |
| **PRD items** | BR-13, BR-16 (edit and merge), EC-14, AC-AV-02, AC-AV-05 |
| **HITL/AFK** | HITL — reason: edit and merge change existing Cart lines (BR-13, BR-16). One written task prompt; the agent implemented and tested it; Rabbia reviewed the result and merged the PR |
| **AI Chat ref** | Claude Code session `6cbe528f-6619-4e1f-87be-4c9e24caa06d` (Claude Opus 5.5) |
| **Iterations** | 1 implementation pass; all tests passed on the first run; one formatting fix before the commit |
| **Commits** | `7f4e1ad` |
| **Test result** | Server 115/115, client 107/107; client build compiles |
| **Accept/Revise** | Accepted. Four open questions were raised (`plan.md` OI-1 to OI-4) and decided on 21 Nov 2026 in PRD v1.1 (D3-OI-1 to D3-OI-4); Edit is now hidden on lines whose Product is no longer offered |
| **PR** | #10, merged by Rabbia |
| **Acceptance criteria** | AC-AV-05, Example 7, EC-14, BR-16 merge and merge limit — `plan.md` §3.2 S-09 |
| **Major issue / change** | Four questions the PRD did not answer (OI-1 to OI-4) → PRD v1.1 (D3-OI-1 to D3-OI-4) |
| **Plan version** | Built before `plan.md` existed; recorded in v1.0 (reconstructed from the Git history); decisions in v1.1 |
| **Integration status** | Merged to `main` by PR #10 (`9d9dd73`, 21 Nov 2026) |
| **Quality gates** | G1 criteria set before coding (`plan.md` §3.2) · G2 tests above pass · G3 no ADR / AGENTS.md violation found in review · G4 all earlier tests still pass at the merge |

---

## S-10 — UI Redesign

| Field | Detail |
|---|---|
| **Lead member** | Rabbia Akhtar |
| **PRD items** | NFR-01, NFR-04, NFR-06; ADR-002 Amendments 5 and 6; ADR-005 Amendment 3 |
| **HITL/AFK** | HITL — Rabbia gave reference images and feedback at each step |
| **AI Chat ref** | Claude Code (Claude Opus 5.5), 21 Nov 2026 — theme, Google Fonts, Lucide icons, `premium.css` |
| **Iterations** | Several — gold finish added; Cart subtotal band resized so the price fits; Taste Information gold reduced, then set to the reference caramel and dark brown; selected Customization option toned down; the navigation-bar Cart made a plain link with the item count as a badge on the cart icon |
| **Commits** | `0169511`, `82149c1`, `7ef0616` and later style commits, directly on `main` |
| **Test result** | Server 115/115, client 107/107, build passes; manual checks U-1 to U-9 passed (`MANUAL_TESTS.md` Results) |
| **Accept/Revise** | Accepted — no rule, price, message or API changed; Lucide icons and the hero image recorded in ADR-002 Amendments 5 and 6, Google Fonts and Unsplash photos in ADR-005 Amendment 3 |
| **PR** | None: committed directly to `main` (`plan.md` OI-9) |
| **Acceptance criteria** | All automated tests pass; Appendix A texts unchanged; no price arithmetic in the browser; U-1 to U-9 — `plan.md` §3.2 S-10 |
| **Major issue / change** | No PR (OI-9); the `lucide-react` range fixed to an exact version (OI-10); the reference image removed from Git (OI-7) |
| **Plan version** | Added in v1.2; Done in v1.7 |
| **Integration status** | Committed directly to `main` (`0169511`, `82149c1`, `7ef0616`, 21 Nov 2026) |
| **Quality gates** | G1 criteria set before coding (`plan.md` §3.2) · G2 tests above pass · G3 no ADR / AGENTS.md violation found in review · G4 all earlier tests still pass at the merge |

---

## S-11 — Final Validation

| Field | Detail |
|---|---|
| **Lead member** | All three members |
| **PRD items** | PRD 15, PRD 9.5, NFR-01 to NFR-07, Gate 5 |
| **HITL/AFK** | HITL — reason: acceptance is a human decision (Testing guide: a slice is not complete just because the agent says it works) |
| **AI Chat ref** | Claude Code session `38e956fe-380e-4d60-bfe3-4319af647f3c` (Claude Opus 5.5) (D4 completeness checks, the NFR-07 inspection, the NFR-02 API timing and the S-12 / S-13 checks); Rabbia's Claude Code session for N-1 to N-3 |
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
| **Iterations** | Several — first version with 13 items; then rebuilt after the "Accessories Collection" reference design (12 items, hero, category tabs, sort); team photos for the hero and seven accessories; photos added to Cart thumbnails |
| **Commits** | `c2f56bb` (committed from Rabbia Akhtar's Git account) |
| **Test result** | Server 118/118 (115 + 3 new), client 121/121 (107 + 14 new), build passes; the data, API and logic parts of manual checks AC-1 to AC-6 pass (`MANUAL_TESTS.md` Results) |
| **Accept/Revise** | Accepted — instructor-directed feature added after D4 submission, theme consistent, all prior tests pass; recorded in PRD v1.2 and the ADR amendments |
| **PR** | #11, merged by Rabbia |
| **Acceptance criteria** | AC-AC-01 to AC-AC-04 (PRD 9.6), AC-1 to AC-6 — `plan.md` §3.2 S-12 |
| **Major issue / change** | Instructor-requested feature → PRD v1.2 and ADR-002 A7, ADR-003 A2, ADR-004 A2, ADR-005 A4, ADR-006 A1. The local `accessories` collection was empty until `npm run seed:accessories` was run |
| **Plan version** | Added in v2.0; PRD and ADRs in v2.1; results in v2.5 |
| **Integration status** | Merged to `main` by PR #11 (`c025744`, 21 Nov 2026) |
| **Quality gates** | G1 criteria set before coding (`plan.md` §3.2) · G2 tests above pass · G3 no ADR / AGENTS.md violation found in review · G4 all earlier tests still pass at the merge; the on-screen parts of the manual checks still have to be seen in a browser |

---

## S-13 — About Us Page

| Field | Detail |
|---|---|
| **Lead member** | Rabbia Akhtar |
| **PRD items** | FR-13 (PRD v1.3) |
| **HITL/AFK** | HITL — reason: the page may show only PRD facts and the team names, so a person checked the text |
| **AI Chat ref** | Claude Code (Claude Opus 5.5), 21 Nov 2026 session |
| **Iterations** | 1 |
| **Commits** | `8a1f645` |
| **Test result** | Server 118/118, client 121/121, build passes; AB-1 content and links pass (rendered page); AB-2 and AB-3 still need a browser |
| **Accept/Revise** | Accepted — static page with PRD facts only, same theme |
| **PR** | #12, merged by Rabbia |
| **Acceptance criteria** | AB-1 to AB-3; only PRD facts on the page — `plan.md` §3.2 S-13 |
| **Major issue / change** | New page → PRD v1.3 (FR-13) and ADR-002 Amendment 8 |
| **Plan version** | Added in v2.2; confirmed in v2.4 |
| **Integration status** | Merged to `main` by PR #12 (`00d2ba3`, 21 Nov 2026) |
| **Quality gates** | G1 criteria set before coding (`plan.md` §3.2) · G2 tests above pass · G3 no ADR / AGENTS.md violation found in review · G4 all earlier tests still pass at the merge; the on-screen parts of the manual checks still have to be seen in a browser |

---

## Integration check on `main`

| Date | Commit | Server | Client |
|---|---|---|---|
| 21 Nov 2026 | `31b04d1` (after `plan.md` v1.0 and the README update) | 115/115 passed (5 files) | 107/107 passed (11 files) |
| 21 Nov 2026 | `7ef0616` (after the S-10 UI redesign) | 115/115 passed (5 files) | 107/107 passed (11 files); `vite build` passes |
| 21 Nov 2026 | `dff5560` (after S-12 and S-13) | 118/118 passed (6 files) | 121/121 passed (13 files); `vite build` passes |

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

*Log prepared: 21 November 2026*

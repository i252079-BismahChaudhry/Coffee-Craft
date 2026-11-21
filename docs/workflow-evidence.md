# Coffee Craft — Workflow Evidence Log

**Project:** Coffee Craft  
**Course:** SE-3C, FAST-NUCES  
**Team:** Bismah Chaudhry (25i-2079), Hafza Naz (25i-2086), Rabbia Akhtar (25i-2523)  
**Last updated:** 21 November 2026

> This log records how each slice was built (ADR-002 Amendment 4). It does not add or change requirements. `PRD.md`, `architecture.md` and the ADRs decide.
>
> **Sources:** lead, commits, PR and integration come from the Git history of `main` (commit authors and merge commits). Test results were re-run at each slice's own commit. HITL/AFK, AI chat reference, iterations and the Accept reason were written by the team members on 21 Nov 2026. A `Co-Authored-By: Claude` trailer on a commit shows that an AI agent took part in that commit.

---

## S-01 — Project Setup + Seed Data

| Field | Detail |
|---|---|
| **Lead member** | Bismah Chaudhry (Hafza verified the seed fields; Rabbia wrote `plan.md` and the README later) |
| **PRD items** | PRD 6.5, BR-18, BR-20, CON-06, CON-08, NFR-07 |
| **HITL/AFK** | HITL |
| **AI Chat ref** | Claude Code — asked how to structure the MERN project folders, set up Express + MongoDB, and write the seed script for the six PRD 6.5 Products |
| **Iterations** | 2 — first seed script used wrong field names; fixed to match the PRD 13.1 Product record |
| **Commits** | `c986ec4` |
| **Test result** | Server 7/7 passed at `c986ec4` (client had no tests yet); server starts on port 5000, MongoDB connects, seed loads |
| **Accept/Revise** | Accepted — the team confirmed the project runs locally |
| **PR** | None: committed directly to `main` |

---

## S-02 — Browse Products + Product Details

| Field | Detail |
|---|---|
| **Lead member** | Bismah Chaudhry |
| **PRD items** | FR-01, FR-04, BR-18, EC-03, EC-08, EC-17 |
| **HITL/AFK** | HITL |
| **AI Chat ref** | Claude Code — asked how to fetch products from `GET /api/products`, show them as cards, and route to the Product Details page |
| **Iterations** | 2 — initial design had no loading state; added loading and error handling with Retry (EC-08). Then the product card was fixed after the S-03 merge (`a0824ac`, has a Claude co-author trailer) |
| **Commits** | `92aa620`, fix `a0824ac` |
| **Test result** | Server 38/38, client 23/23 at `a0824ac` |
| **Accept/Revise** | Accepted, revised once — list and details match the PRD; "Not available" for missing optional fields (EC-03) |
| **PR** | #1 and fix #3, merged by Bismah |

---

## S-03 — Filter Products

| Field | Detail |
|---|---|
| **Lead member** | Rabbia Akhtar |
| **PRD items** | FR-02, BR-21, EC-01, EC-02, EC-09 |
| **HITL/AFK** | HITL |
| **AI Chat ref** | Claude Code — asked how to build the filter panel with Bean Type, Roast Level, Strength (Mild/Medium/Strong) and available-only |
| **Iterations** | 2 — first version used OR between filter types; corrected to AND between types, OR within a type (BR-21). Merge conflicts with S-02 resolved in `65cb696` |
| **Commits** | `2f7b64d`, merge-conflict fix `65cb696` |
| **Test result** | Server 29/29, client 13/13 at the slice commit (branch started from S-01, so S-02 tests are not included) |
| **Accept/Revise** | Accepted, after resolving the merge conflicts with S-02 |
| **PR** | #2, merged by Rabbia |

---

## S-04 — Customization + Price Quote

| Field | Detail |
|---|---|
| **Lead member** | Rabbia Akhtar |
| **PRD items** | FR-05 to FR-07, BR-14, BR-15, EC-06, EC-07, EC-10, EC-15, EC-16 |
| **HITL/AFK** | HITL |
| **AI Chat ref** | Claude Code — asked how to send the configuration to `POST /api/configurations/quote`, show the package price and the validation messages |
| **Iterations** | 3 — first draft computed the price in the browser; moved to the server after the ADR-006 review; error display for invalid options fixed |
| **Commits** | `f6b5b8a` |
| **Test result** | Server 87/87, client 43/43 |
| **Accept/Revise** | Accepted — server-only pricing; selections kept across screens (EC-10) |
| **PR** | #5, merged by Rabbia |

---

## S-05 — Add to Cart

| Field | Detail |
|---|---|
| **Lead member** | Hafza Naz |
| **PRD items** | FR-08, FR-09 (review), BR-10, BR-16, BR-17, BR-19, EC-11, EC-12, EC-18, EC-21, EC-22 |
| **HITL/AFK** | HITL |
| **AI Chat ref** | Claude Code — asked how to structure the Cart line (`lineId, productId, name, beanType, roastLevel, grind, amount, cartQuantity, packagePrice`) and check the new line with `POST /api/cart/check` |
| **Iterations** | 2 — first draft had Cart validation in the browser; moved to the server check |
| **Commits** | `d1eed1a` (has a Claude co-author trailer) |
| **Test result** | Server 112/112, client 74/74 |
| **Accept/Revise** | Accepted — the line is saved under `coffeeCraftCart` only after the server check passes; an identical configuration merges |
| **PR** | #6, merged by Hafza |

---

## S-06 — Cart Management

| Field | Detail |
|---|---|
| **Lead member** | Hafza Naz |
| **PRD items** | FR-09, BR-16, EC-20, EC-22, NFR-03 |
| **HITL/AFK** | HITL |
| **AI Chat ref** | Claude Code — asked how to change Cart Quantity and remove a line without breaking the other lines |
| **Iterations** | 2 — first attempt removed the wrong line by array index; fixed by using `lineId` |
| **Commits** | `eb974ec` (has a Claude co-author trailer) |
| **Test result** | Server 112/112, client 85/85 |
| **Accept/Revise** | Accepted — Cart Quantity 1–10 enforced; Remove works; the Cart is kept after a reload |
| **PR** | #7, merged by Hafza |

---

## S-07 — Cart Availability Recheck

| Field | Detail |
|---|---|
| **Lead member** | Hafza Naz |
| **PRD items** | FR-10, BR-11, BR-12, BR-17, EC-13, EC-19, EC-21 |
| **HITL/AFK** | HITL |
| **AI Chat ref** | Claude Code — asked how to call `POST /api/cart/check` for the whole Cart and show the line statuses (ok, unavailable, invalid, no_longer_offered) |
| **Iterations** | 3 — first draft showed wrong status labels; revised to the exact PRD texts |
| **Commits** | `8149ede` |
| **Test result** | Server 112/112, client 90/90 |
| **Accept/Revise** | Accepted — "Ready for confirmation" / "Needs attention" and "Price updated from Rs. X to Rs. Y" work (Examples 7 and 8) |
| **PR** | #8, merged by Hafza |

---

## S-08 — Taste Information

| Field | Detail |
|---|---|
| **Lead member** | Bismah Chaudhry |
| **PRD items** | FR-03, EC-03, EC-10, EC-17 |
| **HITL/AFK** | HITL |
| **AI Chat ref** | Claude Code — asked how to show the taste tags, the strength (number and label) and the Bean Type and Roast Level explanations from the Product record, and add a Back button |
| **Iterations** | 2 — confirmed that a missing value shows "Not available" (EC-03) |
| **Commits** | `84bd4b6` |
| **Test result** | Server 112/112, client 92/92 |
| **Accept/Revise** | Accepted — matches FR-03 / AC-03; selections are kept on return to Customization (EC-10) |
| **PR** | #9, merged by Bismah |

---

## S-09 — Edit Cart Line

| Field | Detail |
|---|---|
| **Lead member** | Rabbia Akhtar |
| **PRD items** | BR-13, BR-16 (edit and merge), EC-14, AC-AV-02, AC-AV-05 |
| **HITL/AFK** | HITL — one written task prompt; the agent implemented and tested it; Rabbia reviewed the result and merged the PR |
| **AI Chat ref** | Claude Code session `6cbe528f-6619-4e1f-87be-4c9e24caa06d` (Claude Opus 5.5) |
| **Iterations** | 1 implementation pass; all tests passed on the first run; one formatting fix before the commit |
| **Commits** | `7f4e1ad` |
| **Test result** | Server 115/115, client 107/107; client build compiles |
| **Accept/Revise** | Accepted. Four open questions were raised (`plan.md` OI-1 to OI-4) and decided on 21 Nov 2026 in PRD v1.1 (D3-OI-1 to D3-OI-4); Edit is now hidden on lines whose Product is no longer offered |
| **PR** | #10, merged by Rabbia |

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

---

## S-12 — Accessories Page (instructor addition)

| Field | Detail |
|---|---|
| **Lead member** | Hafza Naz |
| **PRD items** | Instructor addition after D4; now PRD v1.2: FR-11, FR-12, BR-23 to BR-25, EC-23, EC-24, AC-AC-01 to AC-AC-04 |
| **HITL/AFK** | HITL |
| **AI Chat ref** | Claude Code (Claude Opus 5.5), 21 Nov 2026 session |
| **Iterations** | Several — first version with 13 items; then rebuilt after the "Accessories Collection" reference design (12 items, hero, category tabs, sort); team photos for the hero and seven accessories; photos added to Cart thumbnails |
| **Commits** | Not committed yet |
| **Test result** | Pass — server 118/118 (115 earlier + 3 new), client 121/121 (107 earlier + 14 new), build passes |
| **Accept/Revise** | Accepted — instructor-directed feature added after D4 submission, theme consistent, all prior tests pass; recorded in PRD v1.2 and the ADR amendments |
| **PR** | Not yet |

---

## S-13 — About Us Page

| Field | Detail |
|---|---|
| **Lead member** | Rabbia Akhtar |
| **PRD items** | FR-13 (PRD v1.3) |
| **HITL/AFK** | HITL |
| **AI Chat ref** | Claude Code (Claude Opus 5.5), 21 Nov 2026 session |
| **Iterations** | 1 |
| **Commits** | Not committed yet |
| **Test result** | Pass — server 118/118, client 121/121, build passes |
| **Accept/Revise** | Accepted — static page with PRD facts only, same theme |
| **PR** | Not yet |

---

## Integration check on `main`

| Date | Commit | Server | Client |
|---|---|---|---|
| 21 Nov 2026 | `31b04d1` (after `plan.md` v1.0 and the README update) | 115/115 passed (5 files) | 107/107 passed (11 files) |
| 21 Nov 2026 | `7ef0616` (after the S-10 UI redesign) | 115/115 passed (5 files) | 107/107 passed (11 files); `vite build` passes |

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

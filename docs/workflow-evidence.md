# Coffee Craft — Workflow Evidence Log

**Project:** Coffee Craft  
**Course:** SE-3C, FAST-NUCES  
**Team:** Bismah Chaudhry (25i-2079), Hafza Naz (25i-2086), Rabbia Akhtar (25i-2523)

---

## S-01 — Project Setup + Seed Data

| Field | Detail |
|---|---|
| **Lead member** | All (Bismah led setup) |
| **PRD items** | CON-06, CON-08, BR-20 |
| **HITL/AFK** | HITL |
| **AI Chat ref** | Claude Code — asked how to structure MERN project folders, set up Express + MongoDB connection, write seed script for 8 products |
| **Iterations** | 2 — first seed script used wrong field names; fixed to match PRD 13.1 product record fields |
| **Test result** | Pass — server starts on port 5000, MongoDB connects, seed data loads correctly |
| **Accept/Revise** | Accepted — all team members confirmed project runs locally after setup |
| **PR** | Merged to main directly |

---

## S-02 — Browse Products + Product Details

| Field | Detail |
|---|---|
| **Lead member** | Hafza Naz |
| **PRD items** | FR-01, FR-04, BR-18, EC-03, EC-08 |
| **HITL/AFK** | HITL |
| **AI Chat ref** | Claude Code — asked how to fetch products from GET /api/products and display them as cards; also how to route to product details page |
| **Iterations** | 2 — initial design had no loading state; added "Loading products..." and error handling per EC-08 |
| **Test result** | Pass — product list loads correctly, filter params work, details page shows all PRD 13.2 fields |
| **Accept/Revise** | Accepted — product list and details page match PRD requirements; "Not available" shown for missing optional fields per BR-18 |
| **PR** | Merged to main |

---

## S-03 — Filter Products

| Field | Detail |
|---|---|
| **Lead member** | Rabbia Akhtar |
| **PRD items** | FR-02, BR-21, EC-09 |
| **HITL/AFK** | HITL |
| **AI Chat ref** | Claude Code — asked how to implement filter panel with Bean Type, Roast Level, Strength (Mild/Medium/Strong), and available-only toggle |
| **Iterations** | 2 — first version had OR logic between filter types; corrected to AND between types, OR within same type (BR-21) |
| **Test result** | Pass — filter results match PRD BR-21 rules; product count updates correctly |
| **Accept/Revise** | Accepted — all four filter types working correctly; combined filter logic confirmed |
| **PR** | Merged to main |

---

## S-04 — Customization + Price Quote

| Field | Detail |
|---|---|
| **Lead member** | Rabbia Akhtar |
| **PRD items** | FR-05, FR-06, FR-07, BR-14, BR-15, EC-07, EC-10, EC-15, EC-16, ASR-04, ASR-05 |
| **HITL/AFK** | HITL |
| **AI Chat ref** | Claude Code — asked how to send configuration to POST /api/configurations/quote and display package price; how to handle validation errors |
| **Iterations** | 3 — first draft computed price on frontend; moved to server-only after ADR-006 review; also fixed error display for invalid options |
| **Test result** | Pass — price shown only after server quote; validation errors display correctly per BR-14 and BR-15 |
| **Accept/Revise** | Accepted — server-side only pricing confirmed; customization selections preserved across screens per EC-10 |
| **PR** | PR #5, merged to main |

---

## S-05 — Add to Cart

| Field | Detail |
|---|---|
| **Lead member** | Bismah Chaudhry |
| **PRD items** | FR-08, BR-10, BR-11, BR-16, EC-05, EC-11 |
| **HITL/AFK** | HITL |
| **AI Chat ref** | Claude Code — asked how to structure cart line object with lineId, productId, name, beanType, roastLevel, grind, amount, cartQuantity, packagePrice |
| **Iterations** | 2 — first draft had cart logic on frontend; AI suggested moving validation to server; revised |
| **Test result** | Pass — server-side validation confirmed working, Local Storage saving correctly with key coffeeCraftCart |
| **Accept/Revise** | Accepted — cart line saved to Local Storage after server check passes; identical config merges into existing line |
| **PR** | PR #6, merged to main |

---

## S-06 — Cart Management

| Field | Detail |
|---|---|
| **Lead member** | Bismah Chaudhry |
| **PRD items** | FR-09, BR-16, BR-17, BR-19, EC-12, EC-18, EC-19, EC-20 |
| **HITL/AFK** | HITL |
| **AI Chat ref** | Claude Code — asked how to handle quantity increment/decrement and remove from cart without breaking other lines |
| **Iterations** | 2 — first attempt removed wrong line index; fixed by using lineId instead of array index |
| **Test result** | Pass — Remove and quantity change both working, Cart state updates correctly in Local Storage |
| **Accept/Revise** | Accepted — Cart Quantity 1–10 enforced; remove works correctly; cart persists after page reload |
| **PR** | PR #7, merged to main |

---

## S-07 — Cart Availability Recheck

| Field | Detail |
|---|---|
| **Lead member** | Bismah Chaudhry |
| **PRD items** | FR-10, BR-10, BR-11, BR-12, BR-13, BR-17, EC-13, EC-14, EC-21, ASR-06, CON-07 |
| **HITL/AFK** | HITL |
| **AI Chat ref** | Claude Code — asked how to call POST /api/cart/check and display line statuses (ok, unavailable, no_longer_offered) |
| **Iterations** | 3 — first draft showed wrong status labels; revised to match PRD EC-13 and EC-14 messages exactly |
| **Test result** | Pass — recheck shows correct "Ready for confirmation" / "Needs attention" status per PRD FR-10 |
| **Accept/Revise** | Accepted — all line statuses display correctly; price update message "Price updated from Rs. X to Rs. Y" working |
| **PR** | PR #8, merged to main |

---

## S-08 — Taste Information

| Field | Detail |
|---|---|
| **Lead member** | Hafza Naz |
| **PRD items** | FR-03, BR-18, EC-03 |
| **HITL/AFK** | HITL |
| **AI Chat ref** | Claude Code — asked how to display taste profile data (acidity, body, aroma, flavor notes) from product record and add Back button |
| **Iterations** | 2 — first draft showed "Not available" for missing fields; confirmed this matches PRD BR-18 |
| **Test result** | Pass — Taste Information screen shows all fields; missing fields show "Not available" correctly |
| **Accept/Revise** | Accepted — screen matches PRD FR-03 requirements; Back button navigates correctly |
| **PR** | Merged to main |

---

## S-09 — Edit Cart Line

| Field | Detail |
|---|---|
| **Lead member** | Rabbia Akhtar |
| **PRD items** | BR-13, BR-16, EC-14, AC-AV-02, AC-AV-05 |
| **HITL/AFK** | HITL |
| **AI Chat ref** | Claude Code — asked how to open Customization screen with ?lineId= param for editing and handle save vs add-to-cart flow |
| **Iterations** | 2 — first version always added new line; revised to detect lineId and update existing line; merge logic added for identical configurations |
| **Test result** | Pass — Edit opens correct line, Save updates cart, identical config merges correctly per BR-16 |
| **Accept/Revise** | Accepted — Edit button opens Customization with existing values pre-filled; Save changes updates cart line correctly |
| **PR** | Merged to main |

---

## S-10 — UI Redesign

| Field | Detail |
|---|---|
| **Lead member** | Rabbia Akhtar |
| **PRD items** | NFR-04, NFR-05, NFR-06, ASR-09 |
| **HITL/AFK** | HITL |
| **AI Chat ref** | Claude Code — asked how to apply consistent styling across all screens; Google Fonts import; responsive layout for 360px to 1280px |
| **Iterations** | 2 — first pass had inconsistent button styles; unified component styles in second pass |
| **Test result** | Pass — layout works on mobile (360px) and desktop (1280px); keyboard navigation works |
| **Accept/Revise** | Accepted — all three members agreed on final visual style; ADR-002 Amendment 5 and ADR-005 Amendment 3 updated to record Lucide icons and Google Fonts |
| **PR** | Merged to main |

---

*Log prepared: 21 November 2026*

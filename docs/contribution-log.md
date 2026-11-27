# Coffee Craft — Group Contribution Log

**Project:** Coffee Craft  
**Course:** SE-3C, FAST-NUCES  
**Team:** Bismah Chaudhry (25i-2079), Hafza Naz (25i-2086), Rabbia Akhtar (25i-2523)  
**Last updated:** 27 November 2026

> Slice leads, commits and PRs come from the Git history of `main` (commit authors and merge commits). The work, decisions and AI sessions were written by the members on 21 Nov 2026. A decision that changes a PRD rule or the architecture is recorded in the PRD or an ADR, not here (ADR-002 Amendment 4). Details per slice are in `docs/workflow-evidence.md`.

## Summary

| Member | Slices led | PRs merged | Other contributions |
|---|---|---|---|
| Bismah Chaudhry | S-01, S-02, S-08 | #1, #3, #9 | ADR-002 Amendment 4 (`d20aa93`); D4 completeness check, `plan.md` v1.2, v1.3 and v1.9, removal of `refrence image/`; owner of the GitHub repository |
| Hafza Naz | S-05, S-06, S-07, S-12 | #4, #6, #7, #8 | Project documents `AGENTS.md`, `PRD.md`, ADRs (PR #4, `f6b7276`); verified the seed fields in S-01 |
| Rabbia Akhtar | S-03, S-04, S-09, S-10, S-13, S-14 | #2, #5, #10, #11, #12, and the S-14 pull request (`7001a16`) | S-02/S-03 merge fix (`65cb696`); `plan.md` v1.0 and later versions; README; PRD v1.1 decisions; manual check results |

Each slice PR was merged by its lead, except #11 (S-12, led by Hafza, merged by Rabbia). S-01 and S-10 were committed directly to `main` (no PR).

---

## Bismah Chaudhry — 25i-2079

### S-01 — Project Setup + Seed Data (lead) — `c986ec4`
- Set up the MERN project folder structure (`client/` and `server/`)
- Configured the Express server on port 5000 with CORS and dotenv
- Connected the MongoDB database `coffeecraft`, collection `products`
- Wrote the seed script for the six Products of the PRD 6.5 catalogue
- **Decisions made:** Used `server/src/app.js` + `server.js` instead of the `server/src/index.js` asked for in the prompt, because AGENTS.md §3 names those files; seeded exactly the six PRD 6.5 Products with their seed availability
- **AI sessions:** Claude Code session `38e956fe-380e-4d60-bfe3-4319af647f3c` (Claude Opus 5.5) — project structure, MongoDB connection, seed data

### S-02 — Browse Products + Product Details — `92aa620`, fix `a0824ac` — PR #1, #3
- Built the Product list fetching from `GET /api/products`
- Product cards with name, Roast Level, Bean Type, strength, price and availability
- Built the Product Details page at `/products/:productId` using `GET /api/products/:productId`
- Loading state, and an error message with Retry (EC-08); fixed the product card after the S-03 merge
- **Decisions made:** Show "Not available" for missing optional fields (EC-03); show a clear error if the fetch fails
- **AI sessions:** Claude Code session `38e956fe-380e-4d60-bfe3-4319af647f3c` (Claude Opus 5.5) — React Router routes for the Product pages; loading and error states; the PRD 13.2 fields; the fix after the S-03 merge (`a0824ac`, Claude co-author trailer)

### S-08 — Taste Information — `84bd4b6` — PR #9
- Built the Taste Information screen: taste tags, strength (number and label), and the Bean Type and Roast Level options with their explanations
- "Not available" for any missing value (EC-03)
- Back button to the previous screen
- **Decisions made:** Use the Product data already fetched (no extra API call); missing values show "Not available"; Back opens the Product page when the screen was opened directly (`useBack`)
- **AI sessions:** Claude Code session `38e956fe-380e-4d60-bfe3-4319af647f3c` (Claude Opus 5.5)

### Documents
- ADR-002 Amendment 4 (`d20aa93`): `plan.md` at the root and the `docs/` folder
- D4 completeness check (`c104fe9`, `05da49b`, `d5d541a`): `plan.md` v1.2 and v1.3; NFR, EP/BVA and Results sections in `MANUAL_TESTS.md`; first draft of `docs/final-report.md`; removed `refrence image/` from Git
- `plan.md` v1.9 (`16f8cee`): S-11 Done
- **AI sessions:** Claude Code (Claude Opus 5.5)

---

## Hafza Naz — 25i-2086

### S-01 — Project Setup + Seed Data (support)
- Verified that the seed data fields match the PRD 13.1 Product record
- Tested the MongoDB connection and confirmed the `products` collection fills correctly
- **AI sessions:** Claude Code — checking the seed field names against the PRD

### S-05 — Add to Cart — `d1eed1a` — PR #6
- Built the Add to Cart button and flow on the Customization screen
- Cart line creation with a unique `lineId` (`crypto.randomUUID()`)
- Saved the Cart to browser Local Storage under the key `coffeeCraftCart`
- Calls `POST /api/cart/check` for the new line before adding it
- **Decisions made:** **Rejected** the Cart line shape in the task prompt (`grindType, bagSize, quantity, unitPrice, totalPrice`) and kept the approved format (ADR-002 Amendment 3), so the browser stores no total (ADR-006). The server validates before the add; an identical configuration merges into the existing line (BR-16)
- **AI sessions:** Claude Code session `38e956fe-380e-4d60-bfe3-4319af647f3c` (Claude Opus 5.5) — Cart line structure, Local Storage, `POST /api/cart/check`. The commit has a Claude co-author trailer

### S-06 — Cart Management — `eb974ec` — PR #7
- Built the Cart review screen with all saved lines
- Cart Quantity change (1–10, BR-16) and Remove per line
- Used `lineId` (not the array index) to find and update the right line
- Text "Your Cart could not be saved. Please try again." for a failed save, later confirmed in PRD v1.1 (D3-OI-1)
- **Decisions made:** **Left out "Clear entire Cart"** (asked for in the prompt, but not in PRD v1.0; AGENTS.md §14). `lineId` identifies each line; each Remove button names the configuration (NFR-06)
- **AI sessions:** Claude Code session `38e956fe-380e-4d60-bfe3-4319af647f3c` (Claude Opus 5.5). The commit has a Claude co-author trailer

### S-07 — Cart Availability Recheck — `8149ede` — PR #8
- "Recheck availability" calls `POST /api/cart/check` for all lines
- Shows the line status from the server: ok, unavailable, invalid, no_longer_offered
- Shows "Ready for confirmation" or "Needs attention" from the server's answer
- Shows "Price updated from Rs. X to Rs. Y" when a price changed (BR-17)
- **Decisions made:** The readiness and every line status come only from the server's answer; the full Appendix A text "Price updated from Rs. X to Rs. Y" was kept instead of the shorter "Price updated" in the prompt
- **AI sessions:** Claude Code session `38e956fe-380e-4d60-bfe3-4319af647f3c` (Claude Opus 5.5) — mapping the server statuses to the PRD messages (EC-13, EC-19, EC-21)

### Documents
- Wrote `AGENTS.md` with the AI coding guidelines and security rules
- Wrote the final `PRD.md` after team validation
- Wrote and updated the ADRs (ADR-001 to ADR-006) from the team decisions (PR #4, `f6b7276`)

### S-12 — Accessories page (lead) — `c2f56bb` (committed from Rabbia Akhtar's Git account) — PR #11
- `/accessories` page after the reference design: hero, category tabs, sort, and the 12 reference accessories; `GET /api/accessories`, the `Accessory` model and `npm run seed:accessories`
- "Add to Cart" for accessories; accessory lines in the Cart with Cart Quantity, line total and Remove; the subtotal includes them
- "Add to Cart" stores the accessory's photo with the line, so the Cart shows it
- **Decisions made:** Added on instructor instruction after D4 and recorded in PRD v1.2 (6.8, 10.4) and the ADR amendments; no customization or pricing formula for accessories; kept accessory lines separate from coffee lines in cart storage to avoid breaking existing cart logic; only coffee lines go to the Cart check.
- **AI sessions:** Claude Code (Claude Opus 5.5), 21 Nov 2026

---

## Rabbia Akhtar — 25i-2523

### S-01 — Project Setup (documents, after the slices)
- Wrote `plan.md` v1.0 with the slice plan, assumptions and dependencies (`11d5898`)
- Wrote `README.md` with prerequisites, set-up and run instructions (`31b04d1`)
- Set up the workflow evidence log template (`2758d3a`)
- **AI sessions:** Claude Code — `plan.md` structure, README format

### S-03 — Filter Products — `2f7b64d`, `65cb696` — PR #2
- Built the filter panel with Bean Type, Roast Level, Strength and available-only
- AND between filter types, OR within one type (BR-21)
- Filter values sent as query parameters to `GET /api/products`
- Product count updates with each filter change; resolved the merge conflicts with S-02
- **Decisions made:** Strength mapped to Mild (1–2), Medium (3), Strong (4–5) per BR-21
- **AI sessions:** Claude Code — query parameters for the filter API; AND/OR logic; product count

### S-04 — Customization + Price Quote — `f6b5b8a` — PR #5
- Built the Customization form for Bean Type, Roast Level, grind and Amount
- Sends the selected configuration to `POST /api/configurations/quote` for validation and pricing
- Shows the package price from the server (never calculated in the browser, ADR-006)
- Shows the server's validation messages for invalid options (BR-14)
- Keeps the selections when moving to Taste Information and back (EC-10)
- **Decisions made:** The browser never calculates a price; validation messages are shown exactly as the server returns them
- **AI sessions:** Claude Code — quote request and response; keeping state across screens with React Context

### S-09 — Edit Cart Line — `7f4e1ad` — PR #10
- "Edit" opens the Customization screen with `?lineId=`
- The form is filled with the line's values; the button reads "Save changes"
- An edit that makes a line identical to another merges them (BR-16); the PRD message is shown when the merge would exceed Cart Quantity 10
- **Decisions made:** Raised OI-1 to OI-4; decided on 21 Nov 2026 and confirmed by all three in PRD v1.1: the save-failure text (D3-OI-1); unknown `lineId` shows "Page not found" (D3-OI-2); a saved option no longer listed opens empty with "Please choose a …" (D3-OI-3); Edit hidden on lines whose Product is no longer offered (D3-OI-4)
- **AI sessions:** Claude Code session `6cbe528f-6619-4e1f-87be-4c9e24caa06d` (Claude Opus 5.5)

### S-10 — UI Redesign — `0169511`, `82149c1`, `7ef0616` and later style commits
- One visual theme across all screens (`tokens.css`, `premium.css`)
- Google Fonts (Playfair Display for headings, Inter for body)
- Lucide React icons, exact version 1.77.0 (ADR-002 Amendment 5)
- Decorative Unsplash photos; the page and photographer of each are recorded in `cardImages.js` (ADR-005 Amendment 3)
- Layout from 360px to 1280px (NFR-04)
- **Decisions made:** Exact `lucide-react` version 1.77.0 (no `^`); the AI-generated Home hero image accepted for the demo (ADR-002 Amendment 6)
- **AI sessions:** Claude Code (Claude Opus 5.5), 21 Nov 2026 — theme and `premium.css` from reference images, Google Fonts, responsive layout

### S-13 — About Us page (lead)
- `/about` page: hero, Our Story, What You Can Do, Our Promise and Our Team, in the Coffee Craft theme; "About" link in the navigation bar
- **Decisions made:** only facts from the PRD (1.1 to 1.3, BR-12, BR-17, BR-19, BR-20) and the team list; no invented history or claims; recorded in PRD v1.3 (FR-13) and ADR-002 Amendment 8
- **AI sessions:** Claude Code (Claude Opus 5.5), 21 Nov 2026

### S-14 — Demo Checkout (lead) — `482d157`, pull request merge `7001a16`
- "Proceed to Checkout" in the Cart; `/checkout` with the Cart check, order summary and the contact form (name, phone, email, address); demo confirmation; Cart emptied
- **Decisions made (27 Nov 2026):** demo only, no card and no payment; the four details; nothing sent or saved; total = Cart subtotal; recorded in PRD v1.4 (10.5) and the S-14 ADR amendments
- **AI sessions:** Claude Code (Claude Opus 5.5), 27 Nov 2026

### Documents (21 Nov 2026)
- PRD v1.1 and `plan.md` v1.1, v1.5 to v1.7; manual check results in `MANUAL_TESTS.md`; Unsplash photo pages; `architecture.md` and `AGENTS.md` alignment
- **AI sessions:** Claude Code (Claude Opus 5.5)

---

## Final check and fixes (27 November 2026)
- Checked the project against the three D4 course PDFs, then fixed the findings: the sideways scrolling on `/checkout` and in narrow desktop windows (NFR-04), line totals breaking on `/checkout`, `loading="lazy"` on two photos (ADR-005 Amendment 3), the root reference image removed from Git, and out-of-date documents
- Ran CO-1 to CO-9 and the layout check in headless Chrome and recorded them in `MANUAL_TESTS.md`
- Committed with the Git user set on that laptop (Hafza Naz, `f6049b4`)
- **Decision:** all members accept S-14, the fixes and the updated documents (reported 27 Nov 2026 in the session)
- **AI sessions:** Claude Code, 27 Nov 2026, on the team laptop

---

## Shared Decisions (All Three Members)

| Decision | Date | Agreed by |
|---|---|---|
| Modular Monolith architecture (ADR-001) | Nov 2026 | All three |
| MERN stack (ADR-002) | Nov 2026 | All three |
| Local Storage for the Cart, MongoDB for the catalogue (ADR-003) | Nov 2026 | All three |
| Five modules: Product Catalog, Filtering, Customization, Pricing, Cart (ADR-004) | Nov 2026 | All three |
| REST/JSON communication, only the 4 API operations (ADR-005; Amendment 4 later added a fifth, `GET /api/accessories`) | Nov 2026 | All three |
| Server-only rules: validation, pricing, availability (ADR-006) | Nov 2026 | All three |
| D3-OI-1: "Your Cart could not be saved. Please try again." | 21 Nov 2026 | All three |
| D3-OI-2: unknown `lineId` → "Page not found", no code change | 21 Nov 2026 | All three |
| D3-OI-3: saved option no longer listed → field empty, "Please choose a …" | 21 Nov 2026 | All three |
| D3-OI-4: Edit hidden for no_longer_offered lines, only Remove shown | 21 Nov 2026 | All three |
| Assumptions A-1 to A-6 in `plan.md` | 21 Nov 2026 | All three |
| Hero image 673×354px accepted for the demo (ADR-002 Amendment 6) | Nov 2026 | All three |
| `Architecture_Process_Evidence.md` allowed at the root (AGENTS.md section 3) | 21 Nov 2026 | All three |
| PRD v1.2: Accessories (S-12) and the ADR amendments ADR-002 A7, ADR-003 A2, ADR-004 A2, ADR-005 A4, ADR-006 A1 | 21 Nov 2026 | All three |
| PRD v1.3: About Us page (S-13) and ADR-002 Amendment 8 | 21 Nov 2026 | All three |
| PRD v1.4: demo Checkout (S-14) and ADR-002 A9, ADR-003 A3, ADR-004 A3, ADR-005 A5, ADR-006 A2 | 27 Nov 2026 | All three |

---

*Log prepared: 21 November 2026; updated 27 November 2026*

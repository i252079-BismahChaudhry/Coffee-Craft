# Coffee Craft — Group Contribution Log

**Project:** Coffee Craft  
**Course:** SE-3C, FAST-NUCES  
**Team:** Bismah Chaudhry (25i-2079), Hafza Naz (25i-2086), Rabbia Akhtar (25i-2523)

---

## Bismah Chaudhry — 25i-2079

### S-01 — Project Setup + Seed Data (All members)
- Set up MERN project folder structure (client/ and server/ directories)
- Configured Express server on port 5000 with CORS and dotenv
- Connected MongoDB database `coffeecraft`, collection `products`
- Wrote seed script to populate 8 coffee products matching PRD 6.5 catalogue
- **Decisions made:** Agreed on exact cart line shape: `{ lineId, productId, name, beanType, roastLevel, grind, amount, cartQuantity, packagePrice }`
- **AI sessions:** Claude Code — project structure, MongoDB connection setup, seed data format

### S-05 — Add to Cart
- Built Add to Cart button and flow on Customization screen
- Implemented cart line creation with unique lineId (UUID)
- Saved cart to Browser Local Storage under key `coffeeCraftCart`
- Called POST /api/cart/check before adding to validate the new line
- **Decisions made:** Server validates before add; frontend only stores result. Identical config merges into existing line and adds quantities.
- **AI sessions:** Claude Code — cart line object structure, Local Storage read/write, POST /api/cart/check request format

### S-06 — Cart Management
- Built Cart review screen showing all saved lines
- Added quantity +/- buttons (Cart Quantity 1–10 enforced per BR-16)
- Added Remove button per line
- Used lineId (not array index) to find and update correct line
- **Decisions made:** Use lineId as unique identifier so order does not matter when updating/removing lines
- **AI sessions:** Claude Code — how to update one line in array without mutating whole cart state; Local Storage sync after each change

### S-07 — Cart Availability Recheck
- Built Recheck Availability button calling POST /api/cart/check for all lines
- Displayed per-line status: ok, unavailable, no_longer_offered, invalid
- Showed "Ready for confirmation" or "Needs attention" based on server response
- Showed "Price updated from Rs. X to Rs. Y" message when price changed (BR-17)
- **Decisions made:** Show OI-4 resolution — hide Edit button for no_longer_offered lines, show only Remove
- **AI sessions:** Claude Code — mapping server response statuses to PRD EC-13/EC-14 messages; "Needs attention" vs "Ready" logic

---

## Hafza Naz — 25i-2086

### S-01 — Project Setup + Seed Data (All members)
- Helped verify seed data fields match PRD 13.1 product record specification
- Tested MongoDB connection and confirmed products collection populates correctly
- **AI sessions:** Claude Code — checking seed data field names against PRD

### S-02 — Browse Products + Product Details
- Built product listing page fetching from GET /api/products
- Displayed product cards with name, roast level, bean type, strength, price, availability
- Built Product Details page at route /products/:productId using GET /api/products/:productId
- Added "Loading products..." state and error message with retry per EC-08
- **Decisions made:** Show "Not available" for missing optional fields per BR-18; show error clearly if fetch fails
- **AI sessions:** Claude Code — React Router setup for /products and /products/:id routes; fetch with loading and error states; displaying PRD 13.2 fields

### S-08 — Taste Information
- Built Taste Information screen showing taste profile from product data
- Displayed fields: acidity, body, aroma, flavor notes, brewing tips
- Showed "Not available" for any missing optional field per BR-18
- Added Back button to return to previous screen
- **Decisions made:** Use same product data already fetched; no extra API call needed; missing fields show "Not available" not hidden
- **AI sessions:** Claude Code — accessing taste profile fields from product response; "Not available" display logic

### Documentation
- Wrote AGENTS.md with AI coding guidelines and security rules
- Wrote PRD.md final version after team validation
- Wrote and updated ADRs (ADR-001 to ADR-006) based on team decisions

---

## Rabbia Akhtar — 25i-2523

### S-01 — Project Setup + Seed Data (All members)
- Wrote plan.md v1.0 with initial slice plan, assumptions, and dependencies
- Wrote README.md with prerequisites, setup steps, and run instructions
- Set up workflow evidence log template
- **AI sessions:** Claude Code — plan.md structure, README format

### S-03 — Filter Products
- Built filter panel with four filter types: Bean Type, Roast Level, Strength, available-only
- Implemented AND logic between filter types, OR within same filter type (BR-21)
- Sent filter values as query params to GET /api/products
- Showed product count updating with each filter change
- **Decisions made:** Strength mapped to Mild (1–2), Medium (3), Strong (4–5) per PRD BR-21
- **AI sessions:** Claude Code — query param structure for filter API; AND/OR filter logic; product count display

### S-04 — Customization + Price Quote
- Built customization form with Bean Type, Roast Level, Grind, Amount dropdowns
- Sent selected config to POST /api/configurations/quote for validation and pricing
- Displayed package price from server response (never calculated on frontend per ADR-006)
- Showed validation error messages from server for invalid option combinations (BR-14)
- Preserved customization selections when navigating to Taste Information and back (EC-10)
- **Decisions made:** Frontend never calculates price — always shows server result; validation errors shown exactly as server returns them
- **AI sessions:** Claude Code — POST /api/configurations/quote request/response; preserving state across screens with React Context

### S-09 — Edit Cart Line
- Built Edit Cart Line feature opening Customization screen with ?lineId= URL param
- Pre-filled customization form with existing line values when lineId is present
- Changed "Add to Cart" button to "Save changes" in edit mode
- Checked if edited line becomes identical to another line and merged them (BR-16)
- Showed PRD error message when merge would exceed Cart Quantity 10
- **Decisions made:** OI-2 resolution: unknown lineId shows "Page not found" (EC-17); OI-3 resolution: saved option no longer in catalogue shows field empty with "Please choose a..." message
- **AI sessions:** Claude Code — URL param detection for edit mode; pre-filling form from cart line data; merge logic for identical configurations

### S-10 — UI Redesign
- Applied consistent visual design across all screens
- Added Google Fonts (Playfair Display for headings, Inter for body)
- Added Lucide React icons (version 1.77.0 exact per ADR-002 Amendment 5)
- Added decorative images from Unsplash (free licence, credited in ADR-005 Amendment 3)
- Ensured responsive layout from 360px to 1280px (NFR-04)
- **Decisions made:** Exact lucide-react version 1.77.0 (no caret ^) to prevent breaking changes; AI-generated hero image accepted for demo (ADR-002 Amendment 6)
- **AI sessions:** Claude Code — Lucide import fix; Google Fonts import in CSS; responsive CSS layout

---

## Shared Decisions (All Three Members)

| Decision | Date | Agreed by |
|---|---|---|
| Modular Monolith architecture (ADR-001) | Nov 2026 | All three |
| MERN stack (ADR-002) | Nov 2026 | All three |
| Local Storage for cart, MongoDB for catalogue (ADR-003) | Nov 2026 | All three |
| Five modules: Catalog, Filtering, Customization, Pricing, Cart (ADR-004) | Nov 2026 | All three |
| REST/JSON communication, 4 API endpoints only (ADR-005) | Nov 2026 | All three |
| Server-only rules: validation, pricing, availability (ADR-006) | Nov 2026 | All three |
| OI-2: unknown lineId → Page not found, no code change | Nov 2026 | All three |
| OI-3: saved option removed from catalogue → field empty, "Please choose a..." | Nov 2026 | All three |
| OI-4: Edit hidden for no_longer_offered lines, only Remove shown | Nov 2026 | All three |
| Hero image 673×354px accepted for demo (ADR-002 Amendment 6) | Nov 2026 | All three |
| PRD v1.1 — §10.3 confirmed, stray git commands removed | Nov 2026 | All three |

---

*Log prepared: 21 November 2026*

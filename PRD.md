# Coffee Craft — Product Requirements Document (PRD)

**Document status:** Final validated PRD — Version 1.4  
**Project:** Coffee Craft  
**Team:** Rabbia Akhtar (25i-2523), Bismah Chaudhry (25i-2079), Hafza Naz (25i-2086) — Section SE-3C  
**Last updated:** 21 November 2026 (Version 1.1: decisions D3-OI-1 to D3-OI-4, Section 10.3; Version 1.2: Accessories, Sections 6.8 and 10.4; Version 1.3: About Us page, FR-13; Version 1.4, 27 November 2026: demo Checkout page, FR-14, Sections 6.9 and 10.5)  
**Supersedes:** Draft 0.3 (Deliverable 2, 23 Oct 2026) and Draft 0.4 (8 Nov 2026)  
**Source of truth:** Deliverable 1 prototype, Deliverable 2 requirements discovery, the TA/client feedback after the Deliverable 2 demo, and the team decisions recorded in Section 10.  
**Approval status:** Approved by the project team as the final baseline for Deliverable 3 (architecture) and the final AI-assisted build. Acceptance by the TAs (acting as clients) is shown at the demo using the acceptance criteria in Section 9. See Section 15.

> **How to read this PRD:** Every item that was "Open", "Proposed" or "Pending" in Draft 0.3 / 0.4 now has a decision. Section 10 lists each former open question with its decision and where it is specified. Section 16 lists exactly what changed from Draft 0.4.

---

## 1. Product Overview

### 1.1 Product Summary
Coffee Craft is an online coffee store that helps coffee drinkers understand the differences between coffee products and choose coffee that matches their personal taste.

### 1.2 Problem Statement
Coffee drinkers may struggle to understand the differences between coffee products, Bean Type, Roast Level, taste, and strength. This makes informed selection difficult.

### 1.3 Product Intent
Coffee Craft helps users browse and filter coffee Products, understand their characteristics, configure supported options, see the price of their configuration, and add a valid, available configuration to a Cart.

### 1.4 Users and Roles
| Role | Description |
|---|---|
| **Coffee drinker** (primary user) | An ordinary user who wants coffee matching personal taste and may not know coffee terminology. Uses the application. No login. |
| **Client / business owner** | Provides the problem and approves the catalogue. **Accountable** for Product information, prices and availability data. Does not use a screen in the application. |
| **Catalogue maintainer** | A person designated by the client who updates catalogue data (Product information, prices, availability). For this project, the project team acts as the maintainer on the client's behalf. The maintainer changes data **outside the application** (directly in the catalogue data); there is no admin panel (CON-05). |

---

## 2. Product Goals and Non-Goals

### 2.1 Goals
| ID | Goal |
|---|---|
| GOAL-01 | Help users browse coffee Products. |
| GOAL-02 | Help users narrow down Products using filters. |
| GOAL-03 | Help users understand Bean Type and Roast Level. |
| GOAL-04 | Present understandable Taste Information (taste and strength). |
| GOAL-05 | Provide Product Details that support informed selection. |
| GOAL-06 | Let users configure Bean Type, Roast Level, grind, and Amount using supported options. |
| GOAL-07 | Show the price of a customized configuration clearly. |
| GOAL-08 | Let users review and add a valid, available configuration to the Cart, and manage the Cart. |

### 2.2 Non-Goals (decided: excluded from this project)
| ID | Capability |
|---|---|
| NG-01 | Real checkout (Version 1.4 adds only the demo Checkout page in Section 6.9) |
| NG-02 | Payment processing (the demo Checkout takes no card and no payment) |
| NG-03 | Customer accounts and login |
| NG-04 | Real order placement, order confirmation, and order tracking (a demo order is not sent or saved anywhere) |
| NG-05 | Delivery management |
| NG-06 | Inventory-management software, stock counts, and external inventory integration |
| NG-07 | Administrative panel and in-app product management |
| NG-08 | Personalized recommendations and explanations of why a coffee matches a taste |
| NG-09 | Customer reviews and ratings |
| NG-10 | Product comparison |
| NG-11 | Saved taste preferences |
| NG-12 | Cross-device or cross-browser Cart synchronization |
| NG-13 | Taxes, delivery fees, discounts, and coupons |

**Boundary:** The product flow ends at the Cart, followed only by the demo Checkout page (Version 1.4, Section 6.9). Adding to the Cart is not an order. The Cart-level availability recheck (FR-10) shows whether the Cart is ready for confirmation; the demo Checkout uses that status, but it takes no payment and places no real order: nothing is sent to the server or saved.

---

## 3. Scope

### 3.1 In Scope
- Browsing and filtering Products.
- Bean Type, Roast Level, taste, and strength information.
- Product Details.
- Product-specific customization: Bean Type, Roast Level, grind, Amount.
- Required/default selection handling and invalid-selection validation.
- Customized price calculation and display.
- Cart: add, review, change Cart Quantity, edit configuration, remove, same-browser persistence.
- Availability checks before adding to the Cart and again whenever the Cart is rechecked.
- The documented edge cases (Section 8).
- Accessories (Version 1.2, instructor-directed addition): browse the accessories by category and add them to the same Cart (Section 6.8). No customization.
- About Us page (Version 1.3): a static page about Coffee Craft and the team (FR-13).
- Demo Checkout page (Version 1.4, instructor-directed addition): the user enters name, phone number, email and delivery address and places a demo order for the Cart total. No card, no payment, nothing sent or saved (FR-14, Section 6.9).

### 3.2 Out of Scope
Everything in Section 2.2.

### 3.3 Deliverable Format
A working web application (browser-based, runs locally for the demo) with a seeded sample catalogue of six Products (Section 6.5) and twelve accessories (Section 6.8).

---

## 4. Main User Flow

### 4.1 Approved Prototype Sequence
**Home → Filters → Coffee Selection → Customization → Taste Information → Product Details → Cart**

This is the reference flow. It is not a rule that users must move in a straight line.

### 4.2 Navigation Rules (decided)
1. Users can browse all Products without applying any filter.
2. Users can move between stages in any order. The only gate is the Cart: only a valid, available configuration can be added (FR-08).
3. **Taste Information** and **Product Details** are two separate views of the selected Product, both reachable from the Product page.
4. Customization selections are kept when the user moves between Customization, Taste Information, and Product Details, and when the user goes back (EC-10).
5. Customization selections that are not yet added to the Cart are **not** kept after a page reload; they return to defaults (BR-19). Selections are kept per Product until the page is reloaded.
6. "Home" and "Coffee Selection" are one page (the Product list with the filter panel). Filter choices are kept in the page address so Back keeps them; they are not saved anywhere else.

### 4.3 Main Flow
1. User opens Coffee Craft and sees the Products.
2. User optionally filters Products and opens one.
3. User reads Taste Information (taste tags, strength) and Product Details.
4. User configures the Product (Bean Type, Roast Level, grind, Amount). Defaults are preselected.
5. System checks that required selections are present, the combination is supported, and the options are available.
6. System calculates and shows the configured package price.
7. User chooses a Cart Quantity and adds the configuration to the Cart.
8. System checks current availability again and adds the item only if it is valid and available.
9. In the Cart, the user reviews items, changes Cart Quantity, edits or removes items.
10. When the Cart is opened or "Recheck availability" is pressed, the system rechecks every item and shows whether the Cart is **Ready for confirmation** or **Needs attention** (FR-10).

**Successful outcome:** a valid, available configured item appears in the Cart with its customization, Cart Quantity, price and line total. It is not an order or payment confirmation.

### 4.4 Alternative Flows
- **Unavailable item in the Cart:** the item is flagged, excluded from the available subtotal, and the user may edit or remove it (BR-12, EC-13, EC-14).
- **Invalid or missing selection:** the system names the option that must change and does not add to the Cart (EC-07, EC-15).
- **Failure:** clear error with retry, never a false success (EC-08, EC-09, EC-11).

---

## 5. Functional Requirements (FR)

All FRs (FR-01 to FR-14) are **final**.

| ID | Functional requirement | Status |
|---|---|---|
| FR-01 | The system shall allow users to browse coffee Products. | Final |
| FR-02 | The system shall allow users to filter coffee Products by Bean Type, Roast Level, and Strength, and to show available Products only (BR-21). | Final |
| FR-03 | The system shall present understandable coffee profile information for a Product: Bean Type, Roast Level, taste, and strength (BR-18, BR-22). | Final |
| FR-04 | The system shall allow users to view Product Details for an individual Product (fields in Section 13). | Final |
| FR-05 | The system shall allow users to configure a Product using its supported Bean Type, Roast Level, grind, and Amount options, with defaults preselected. | Final |
| FR-06 | The system shall validate that required selections are present and that the chosen options are supported and available for the selected Product (BR-14). | Final |
| FR-07 | The system shall calculate and display the configured package price and line total using the formula in BR-15. | Final |
| FR-08 | The system shall allow users to add a valid and currently available configured Product to the Cart. | Final |
| FR-09 | The system shall allow users to review Cart items (Product, customization, Amount, Cart Quantity, configured price, line total, subtotal), change Cart Quantity, edit a configuration, and remove an item, and shall keep the Cart after a page reload in the same browser (BR-16, BR-19). | Final |
| FR-10 | The system shall recheck Product and option availability and current price for every Cart item whenever the Cart is opened or the user selects "Recheck availability", flag unavailable items, and show the Cart's confirmation-readiness status, so that unavailable items cannot be confirmed at a future order-confirmation stage. | Final |
| FR-11 | The system shall show the accessories (Section 6.8) on an Accessories page, with a category filter (All, Mugs & Cups, Brewing Tools, Grinders, Kettles, Scales, Gift Sets) and a sort (Featured, Price: Low to High, Price: High to Low). | Final |
| FR-12 | The system shall let the user add an available accessory to the Cart, review it there with its price, Cart Quantity and line total, change its Cart Quantity, and remove it (BR-24, BR-25). | Final |
| FR-13 | The system shall show an About Us page with what Coffee Craft is and the problem it solves (1.1 to 1.3), what users can do, its promises (no account, no personal data, clear prices and availability: BR-12, BR-17, BR-19, BR-20) and the team. It shows only these facts and calls no API. | Final |
| FR-14 | The system shall offer a demo Checkout page, opened from a Cart that is "Ready for confirmation" (or holds only accessory lines), that shows the Cart lines and total, asks for full name, phone number, email address and delivery address, checks them (BR-27), and on "Place demo order" empties the Cart and shows a demo confirmation. It takes no card and no payment, and sends or saves no contact details (BR-26). | Final |

### 5.1 Acceptance Criteria for Core FRs

The six-Product catalogue and its seed availability are in Section 6.5.

| AC | FR | Given / When / Then |
|---|---|---|
| AC-01 | FR-01 | **Given** the seeded catalogue, **when** the user opens the browsing area with no filter, **then** all six Products are shown; the unavailable Product (Decaf Smooth) is shown with an "Unavailable" label. |
| AC-02 | FR-02 | **Given** the seeded catalogue, **when** the user filters Roast Level = Dark, **then** exactly Classic Blend, Espresso Blend, Midnight Dark, and Highland Single Origin are shown. **When** Roast Level = Dark and Strength = Strong are both selected, **then** exactly Espresso Blend and Midnight Dark are shown. **When** Bean Type = Robusta, **then** only Midnight Dark is shown. **When** "Available only" is on, **then** Decaf Smooth is hidden. |
| AC-03 | FR-03 | **Given** a Product page, **when** the user opens Taste Information, **then** Bean Type options, Roast Level options, taste tags, and the strength (number and label, e.g. "3 — Medium") are shown with the short explanations in Section 6.5; no value is invented. |
| AC-04 | FR-04 | **Given** a Product, **when** the user opens Product Details, **then** the fields in Section 13 are shown; an empty optional field shows "Not available". |
| AC-05 | FR-05 | **Given** Classic Blend, **when** the user opens Customization, **then** Arabica, Medium, Whole Bean, and 250g are preselected and visible, and options that Classic Blend does not list are labelled "Not offered" and are flagged if chosen (BR-14(i)). |
| AC-06 | FR-06 | **Given** Espresso Blend, **when** the user selects Light Roast, **then** the message "Light Roast is not offered for Espresso Blend" is shown, the configuration is not valid, and Add to Cart is blocked until the selection is corrected. |
| AC-07 | FR-07 | **Given** a valid configuration, **when** the user changes Amount or a chargeable option, **then** the price is recalculated and equals the worked examples in Section 9.1. |
| AC-08 | FR-08 | **Given** a valid, available configuration, **when** the user adds it, **then** the Cart shows the Product, options, Amount, Cart Quantity, configured price, and line total; no order or payment is implied. |
| AC-09 | FR-09 | **Given** items in the Cart, **when** the user reviews, edits, changes Cart Quantity, removes an item, and reloads the page, **then** the values stay correct and consistent (AC-CA-01 to AC-CA-04). |
| AC-10 | FR-10 | **Given** an item became unavailable after it was added, **when** the Cart is opened or rechecked, **then** the item is flagged, the Cart shows "Needs attention", and the item stays in the Cart for edit or removal (AC-AV-02). |

---

## 6. Business Rules (BR)

### 6.1 Terminology Rules
| ID | Rule |
|---|---|
| BR-01 | Use **Bean Type**, not Bean Variety. |
| BR-02 | Use **Roast Level** consistently. |
| BR-03 | **Taste Information** means taste and strength information. |
| BR-04 | **Product Details** means broader information about one Product. |
| BR-05 | **Amount** means the package size selected during customization (250g, 500g, 1kg). |
| BR-06 | **Cart Quantity** means the number of configured packages in the Cart; it is not Amount. |
| BR-07 | Adding an item to the Cart does not place an order or confirm payment. The demo Checkout (6.9) shows a demo confirmation only; no real order or payment exists. |

### 6.2 Availability Rules (final)
| ID | Rule |
|---|---|
| BR-08 | The client/business owner is accountable for Product and customization-option availability data. The client designates a **catalogue maintainer**; for this project the project team is that maintainer. |
| BR-09 | The maintainer changes the availability status of a Product or of a customization option in the catalogue data whenever it becomes unavailable or available again. This is done outside the application (no admin panel). The application always reads the current catalogue status. |
| BR-10 | Availability is checked before a configuration is added to the Cart. An unavailable Product, or a configuration that uses an unavailable option, cannot be added. |
| BR-11 | Availability is checked again whenever the Cart is opened or "Recheck availability" is selected. Adding to the Cart does not reserve stock or guarantee later availability. |
| BR-12 | If a Product or selected option has become unavailable after Cart addition: the item is flagged "Unavailable" with the reason (which Product or option); it is excluded from the available subtotal; the Cart shows "Needs attention" and is not ready for confirmation; the item stays in the Cart for edit or removal; the system never silently substitutes an option and never silently deletes the item. Other items are not changed. |
| BR-13 | If the user edits an unavailable item, the new configuration is validated, checked for availability, and re-priced before it replaces the old one. If it is valid and available, the item is no longer flagged. |

### 6.3 Customization Validation Rules (final)
| ID | Rule |
|---|---|
| BR-14 | (a) **Supported option:** an option listed in the catalogue for that Product. **Available option:** a supported option currently marked Available. (b) Product, Bean Type, Roast Level, grind, and Amount are all required. (c) The user must choose a Product explicitly; no default Product exists. (d) When a field has a default, it is preselected and visible; the user may change it to another supported option. (e) If a Product lists only one option for a field, that option is fixed and shown as fixed; no other option is shown for that field and it cannot be changed. (f) A selection that is not supported is **invalid**; the system names the option and Product. (g) A supported option that is unavailable is **unavailable** (EC-06), not invalid. (h) Invalid and unavailable selections block Add to Cart. (i) For a field with more than one supported option, the Customization screen shows every option of that category. Options that are not supported for the Product carry the text label "Not offered"; if the user chooses one, the message "{Option} is not offered for {Product}." is shown and Add to Cart stays blocked until the user changes it. Unsupported options are therefore reachable on screen, which lets the invalid-combination rule be demonstrated. |

Invalid examples: Espresso Blend + Light Roast; Espresso Blend + French Press grind; Highland Single Origin + 1kg; Decaf Smooth + Dark Roast. Any option not listed for the Product is invalid.

### 6.4 Pricing Rules (final)
| ID | Rule |
|---|---|
| BR-15 | **Configured package price** = (Base price for 250g × Amount multiplier) + (Bean Type surcharge per 250g × Amount multiplier). Amount multipliers: 250g = 1, 500g = 2, 1kg = 4. Roast Level and grind have no extra charge. **Line total** = configured package price × Cart Quantity. **Cart subtotal** = sum of line totals of available items. All prices are whole Pakistani rupees (Rs.), shown as "Rs. 1,200". No rounding is needed. No taxes, delivery fees, discounts, or other charges (NG-13). |

### 6.5 Product Catalogue Rules and Sample Catalogue (final)

The catalogue below is the final sample catalogue for this project. The client's real catalogue can replace it by changing catalogue data only.

**Bean Type options:** Arabica, Robusta, Arabica–Robusta. **Roast Level options:** Light, Medium, Dark. **Grind options:** Whole Bean, Espresso, Filter, French Press. **Amount options:** 250g, 500g, 1kg.

| # | Product | Base price (250g) | Strength | Taste tags | Origin |
|---|---|---:|---|---|---|
| P1 | Classic Blend | Rs. 1,200 | 3 — Medium | Nutty, Caramel | Brazil, Colombia |
| P2 | Espresso Blend | Rs. 1,400 | 4 — Strong | Chocolatey, Smoky | Brazil, Vietnam |
| P3 | Morning Sunrise | Rs. 1,100 | 2 — Mild | Fruity, Floral | Ethiopia |
| P4 | Midnight Dark | Rs. 1,300 | 5 — Very Strong | Smoky, Chocolatey | Vietnam |
| P5 | Highland Single Origin | Rs. 1,800 | 3 — Medium | Fruity, Caramel | Colombia |
| P6 | Decaf Smooth | Rs. 1,500 | 2 — Mild | Nutty, Caramel | Colombia |

**Supported options, defaults and extra charges** (D = default; "extra" is per 250g and is multiplied by the Amount multiplier):

| Product | Bean Type | Roast Level | Grind | Amount |
|---|---|---|---|---|
| P1 Classic Blend | Arabica (D, Rs. 0); Arabica–Robusta (Rs. 100 extra) | Medium (D), Light, Dark — Rs. 0 | Whole Bean (D), Espresso, Filter, French Press — Rs. 0 | 250g (D), 500g, 1kg |
| P2 Espresso Blend | Arabica–Robusta (D, Rs. 0); Arabica (Rs. 200 extra) | Medium (D), Dark — Rs. 0 | Espresso (D), Whole Bean — Rs. 0 | 250g (D), 500g, 1kg |
| P3 Morning Sunrise | Arabica (D, Rs. 0); Arabica–Robusta (Rs. 100 extra) | Light (D), Medium — Rs. 0 | Filter (D), French Press, Whole Bean — Rs. 0 | 250g (D), 500g, 1kg |
| P4 Midnight Dark | Arabica–Robusta (D, Rs. 0); Robusta (Rs. 0); Arabica (Rs. 150 extra) | Dark (fixed) | Espresso (D), Filter, French Press, Whole Bean — Rs. 0 | 250g (D), 500g, 1kg |
| P5 Highland Single Origin | Arabica (fixed, Rs. 0) | Medium (D), Light, Dark — Rs. 0 | Whole Bean (D), Filter, French Press, Espresso — Rs. 0 | 250g (D), 500g |
| P6 Decaf Smooth | Arabica (fixed, Rs. 0) | Medium (D), Light — Rs. 0 | Whole Bean (D), Filter, French Press — Rs. 0 | 250g (D), 500g |

**Seed description and brewing suggestion:**

| Product | Description | Brewing suggestion |
|---|---|---|
| P1 Classic Blend | A smooth, balanced everyday coffee with nutty and caramel notes. | Works well with a filter or French press. |
| P2 Espresso Blend | A bold blend made for espresso, with chocolate and smoky notes. | Best as espresso or in a moka pot. |
| P3 Morning Sunrise | A light, bright coffee with fruity and floral notes. | Best with a filter or pour-over. |
| P4 Midnight Dark | A very strong, dark roast with deep smoky notes. | Best as espresso or with milk. |
| P5 Highland Single Origin | A single-origin coffee from Colombia with fruity and caramel notes. | Best with a filter or pour-over. |
| P6 Decaf Smooth | A smooth decaffeinated coffee with nutty and caramel notes. | Best with a French press or filter. |

**Seed availability (used for the demo):** everything is Available except **P6 Decaf Smooth (Product unavailable)** and **P5 Highland Single Origin — Dark Roast (option unavailable)**.

**Explanations shown to the user (novice-friendly):**
- Arabica: smoother, slightly sweet, less bitter. Robusta: stronger, more bitter, more caffeine. Arabica–Robusta: a balance of smooth and strong.
- Light roast: bright and fruity. Medium roast: balanced. Dark roast: bold, smoky, more bitter.
- Whole Bean: grind it yourself. Espresso: very fine. Filter: medium. French Press: coarse.
- Strength scale: 1 Very Mild, 2 Mild, 3 Medium, 4 Strong, 5 Very Strong. Strength is a fixed value of the Product; it does not change with customization.

### 6.6 Cart Rules (final)
| ID | Rule |
|---|---|
| BR-16 | A Cart line is one Product with one exact configuration (Bean Type, Roast Level, grind, Amount). Adding the same Product with the same configuration increases that line's Cart Quantity; a different configuration creates a new line. Cart Quantity is a whole number from 1 to 10 per line. The Cart holds at most 20 lines. The user can change Cart Quantity, edit a line's configuration (the Customization screen opens with the line's values), and remove a line. If editing a line makes it identical to another line, the two lines merge; if the merged Cart Quantity would be more than 10, the edit is blocked with the message in Appendix A. An empty Cart does not call the server and shows no readiness status. The Cart Quantity (default 1) is chosen on the Customization screen next to the "Add to Cart" button. After a successful add, the user goes to the Cart. To edit a line, the user opens the Customization screen for that line (address `/products/:productId/customize?lineId=...`), the button reads "Save changes", and after saving the user returns to the Cart. "Save changes" first checks the edited line alone (same check as adding, same line identifier); only if it is valid and available does it replace or merge the line. The server Cart check is sent for the whole Cart after the Cart is opened, after "Recheck availability", and after every Cart Quantity change, edit, merge, or removal; before adding, only the one new line is checked. |
| BR-17 | The price stored with a Cart line is the configured package price shown when the line was added. When the Cart is rechecked, prices are recalculated from the current catalogue. If a line's price changed, the new price is shown with the notice "Price updated from Rs. X to Rs. Y". If a Product is no longer in the catalogue, or a selected option is no longer listed, the line is flagged as no longer available/valid and stays for edit or removal. A line whose Product is no longer in the catalogue can only be removed: it shows no "Edit", because there is no Product to customize (D3-OI-4). When a line is edited and a saved option name is no longer listed for the Product, that field opens with no selection and the missing-selection message (EC-15) names it; nothing is substituted (D3-OI-3). |

### 6.7 Product Information and Data Rules (final)
| ID | Rule |
|---|---|
| BR-18 | Every Product record must contain: name, base price, strength, taste tags, Bean Type options, Roast Level options, grind options, Amount options, availability status, and "last updated" date. Description, origin, and brewing suggestion are optional; if empty, the screen shows "Not available". Values are never invented (EC-03). |
| BR-19 | The Cart is kept in the browser's Local Storage and survives a page reload in the same browser until the user removes items or clears browser data. It is not shared between browsers or devices. Customization selections that are not yet in the Cart are not kept after a reload. Nothing else is stored. |
| BR-20 | The application stores no personal data, has no accounts, and uses no tracking. Local Storage holds only the Cart. The contact details typed on the demo Checkout (6.9) are kept only in the page's memory until the demo order is placed or the page is left; they are never sent to the server, saved in Local Storage, or saved anywhere else. |
| BR-21 | Filters work like this: the three filters are combined with AND; several values inside one filter are combined with OR. Bean Type and Roast Level match any **supported** option of the Product (even if currently unavailable). Strength groups: Mild = 1–2, Medium = 3, Strong = 4–5. "Available only" hides Products that are unavailable. The screen always shows the number of Products found. |
| BR-22 | The catalogue maintainer is responsible for correcting incorrect or outdated Product information (EC-04). The Product Details view shows the "last updated" date. |

### 6.8 Accessories (Version 1.2, instructor-directed addition)
Accessories are not Products: they have no Bean Type, Roast Level, grind or Amount, no customization, and no pricing formula. They are kept apart from the coffee catalogue.

| ID | Rule |
|---|---|
| BR-23 | The accessory catalogue is the twelve accessories below. Each has an identifier, name, description, price in whole rupees, category, availability status (all available in the seed) and a decorative photo. |
| BR-24 | Adding an accessory puts one of it in the Cart as an accessory line. Adding the same accessory again adds 1 to that line's Cart Quantity (at most 10, BR-16). A new accessory line needs room in the Cart (at most 20 lines, coffee and accessory lines together). Accessory lines are not sent to the Cart check and show no availability flag or readiness status. |
| BR-25 | An accessory line's price is the accessory price shown when it was added. Its line total is price × Cart Quantity. The Cart subtotal is the subtotal of the available coffee lines from the Cart check (BR-15) plus the accessory line totals. A Cart with only accessory lines does not call the server and shows no readiness status. |

| ID | Accessory | Category | Price |
|---|---|---|---|
| A1 | Premium Ceramic Mug | Mugs & Cups | Rs. 1,050 |
| A2 | Rustic Leaf Ceramic Mug | Mugs & Cups | Rs. 1,250 |
| A3 | Double-Wall Espresso Cup (Set of 2) | Mugs & Cups | Rs. 1,600 |
| A4 | Travel Mug | Mugs & Cups | Rs. 2,200 |
| A5 | French Press (600 ml) | Brewing Tools | Rs. 3,500 |
| A6 | Pour-Over Set | Brewing Tools | Rs. 4,200 |
| A7 | Gooseneck Kettle (900 ml) | Kettles | Rs. 4,800 |
| A8 | Manual Coffee Grinder | Grinders | Rs. 4,200 |
| A9 | Coffee Scale | Scales | Rs. 2,900 |
| A10 | Milk Frother | Brewing Tools | Rs. 2,600 |
| A11 | Reusable Coffee Filter | Brewing Tools | Rs. 650 |
| A12 | Coffee Lover Gift Set | Gift Sets | Rs. 5,900 |

### 6.9 Demo Checkout (Version 1.4, instructor-directed addition)
The instructor asked for a payment page that takes the user's details. The team decided (27 November 2026) on a **demo** page: it shows how a checkout would look, without real payment or real orders.

| ID | Rule |
|---|---|
| BR-26 | The Cart shows "Proceed to Checkout" only when its summary is shown and it is "Ready for confirmation", or it holds only accessory lines. The Checkout page (`/checkout`) checks the coffee lines again with the Cart check (BR-11) when it opens; the form is shown only if the Cart is still ready. The total is the Cart subtotal (BR-15, BR-25); no tax, fee or delivery charge (NG-13). "Place demo order" empties the Cart and shows "Thank you, {name}!", "Your demo order has been placed.", the order total, and "This is a demo: no payment was taken, and your details were not sent or saved." No card or payment detail is asked for. Nothing is sent to the server or saved, except that the emptied Cart is saved in Local Storage. |
| BR-27 | Contact details: **full name**, **phone number**, **email address** and **delivery address** are all required (spaces only count as empty). The phone number has 10 to 15 digits and may contain spaces, dashes and one leading "+". The email address has the form `name@domain.ext` with no spaces. A field with a problem shows its message (Appendix A) under the field, and the order is not placed until every field is valid. These checks run in the browser, because the details never reach the server. |

---

## 7. Constraints (CON)

| ID | Constraint |
|---|---|
| CON-01 | The current scope ends at adding to and reviewing items in the Cart, followed only by the demo Checkout (6.9). |
| CON-02 | Real checkout, payment, order placement/confirmation, and delivery are excluded. The demo Checkout (6.9) takes no payment and sends or saves no order. |
| CON-03 | Customer accounts, login, order tracking, and delivery management are excluded. |
| CON-04 | Inventory-management software, stock counts, and external inventory integration are excluded. Availability is a status stored in the catalogue. |
| CON-05 | No administrative panel is built. The maintainer changes catalogue data outside the application. |
| CON-06 | Technology, frameworks, hosting and integrations are not set by this PRD. They are set by the architecture decisions (ADR-002 and later). The application runs locally for the demo; no cloud hosting is required. |
| CON-07 | The availability recheck (FR-10) defines required behaviour at the Cart only. It shows readiness for confirmation; the demo Checkout (6.9) uses that status but does not build real checkout, payment, or order placement. |
| CON-08 | **Schedule and resources:** a team of three students; the final AI-assisted build is due 27 November 2026; no budget; Git is mandatory for all three members. |
| CON-09 | The application language is English; currency is Pakistani rupees (Rs.); weights are in grams and kilograms. |

---

## 8. Edge Cases and Failure Scenarios

All edge cases are decided.

| ID | Scenario | Expected behavior | Status |
|---|---|---|---|
| EC-01 | No Products match filters | Show "No products found"; allow clearing or changing filters. | Accepted |
| EC-02 | Too many Products match | Show the count; allow refining filters. | Accepted |
| EC-03 | Product information is missing | Show available information; show "Not available" for the missing optional field; do not invent values. | Accepted |
| EC-04 | Incorrect or outdated Product information | The catalogue maintainer corrects the catalogue data (BR-22). The next page load and the next Cart recheck show the corrected data. The application has no in-app reporting. | Decided |
| EC-05 | Product unavailable before Cart addition | Show "Unavailable" and prevent adding. | Decided |
| EC-06 | Customization option unavailable | Show which option is unavailable and let the user choose another supported option. | Decided |
| EC-07 | Unsupported (invalid) customization | Name the invalid option and Product; block Add to Cart; ask the user to change it. | Decided |
| EC-08 | Product information fails to load | Clear error and a Retry action. | Accepted |
| EC-09 | Filter action fails | Error and Retry; no false success; the previous results are not shown as new results. | Accepted |
| EC-10 | User moves between Customization and Product information | Selections are kept per Product. If the kept selections for a Product are missing or damaged when the user returns to Customization (for example the application state was reset), tell the user and return to the defaults so the user can choose again. A reload quietly returns to defaults (BR-19) and shows no message. | Accepted |
| EC-11 | Add-to-Cart fails | Tell the user it was not added; offer Retry; no false success; the existing Cart is unchanged. | Accepted |
| EC-12 | User reloads or leaves the site | Cart is restored from Local Storage in the same browser (BR-19). Unsaved customization returns to defaults. If browser data was cleared, the Cart is empty. | Decided |
| EC-13 | Product/option becomes unavailable after Cart addition | At recheck: flag the item with the reason, exclude it from the available subtotal, show "Needs attention", keep it for edit/removal, no silent substitution. | Decided |
| EC-14 | User changes an unavailable option to a valid alternative | Revalidate, check availability, recalculate price, replace the line; the flag is cleared if valid. | Decided |
| EC-15 | Required selection missing | Name the missing selection; do not mark the configuration complete or add it. | Decided |
| EC-16 | Amount/surcharge boundary | 250g/500g/1kg use multipliers 1/2/4; surcharges scale the same way; no rounding; no extra fees. | Decided |
| EC-17 | Unknown page address, or a Product address with an unknown Product, or a Customization address whose `lineId` is not in the Cart or belongs to another Product | Show "Page not found" with a link to Home (D3-OI-2). | Decided |
| EC-18 | Saved Cart in Local Storage is damaged or unreadable | Start with an empty Cart and tell the user "Your saved Cart could not be restored"; never show a restored Cart that was not restored. If one line is bad, the whole saved Cart is treated as unreadable (no line is silently dropped). If nothing is saved (first visit, or browser data cleared), the Cart is simply empty with no message. If saving to Local Storage fails, the add is treated as failed (EC-11). | Decided |
| EC-19 | Price or catalogue data changed after Cart addition | At recheck, recalculate; show "Price updated from Rs. X to Rs. Y" (BR-17). | Decided |
| EC-20 | Cart Quantity outside 1–10, or more than 20 lines | Block the change and show the limit. | Decided |
| EC-21 | Availability recheck cannot be completed (server not reachable) | Show "Availability could not be checked" with Retry; show the saved items with their stored package price (labelled "Saved price") and Cart Quantity, but no line total, no subtotal, and no "Ready for confirmation". | Decided |
| EC-22 | Cart is empty | Show "Your Cart is empty." with a link to Home; do not call the server; show no readiness status. | Decided |
| EC-23 | Accessories fail to load | Show "Accessories could not be loaded." with Retry; show no accessories; no false success. | Decided |
| EC-24 | Adding an accessory fails (Cart Quantity 10 reached, 20 lines, or the Cart cannot be saved) | Show the limit message (Appendix A) or "Your Cart could not be saved. Please try again."; the Cart is unchanged. | Decided |
| EC-25 | The Checkout page is opened with an empty Cart, or reloaded after the demo order was placed | Show "Your Cart is empty." with a link to Home; no form. | Decided |
| EC-26 | The Checkout check finds a line that is not ok, or cannot be completed | Not ok: show "Needs attention" and "Your Cart needs attention. Please review it in the Cart before placing the order." with a "Back to Cart" link; no form. Cannot be completed: "Availability could not be checked." with Retry; no form (EC-21). A changed price shows "Price updated from Rs. X to Rs. Y" (BR-17). | Decided |
| EC-27 | A contact detail is missing or invalid | Show the field's message (Appendix A) under it, move focus to the first field with a problem, keep what the user typed, and do not place the order. | Decided |
| EC-28 | The emptied Cart cannot be saved when placing the demo order | Show "Your demo order could not be placed. Please try again."; the Cart and the form stay; no confirmation (no false success). | Decided |

---

## 9. Acceptance Criteria — Worked Examples and Checks

### 9.1 Worked Pricing Examples (final values)

**Example 1 — Normal case (Classic Blend, defaults, 250g):**
Arabica (Rs. 0), Medium, Whole Bean, 250g (×1), Cart Quantity 1.
`(1,200 × 1) + (0 × 1) = Rs. 1,200` → **package Rs. 1,200; line total Rs. 1,200.**

**Example 2 — Charged option and larger Amount:**
Classic Blend, Arabica–Robusta (Rs. 100), Dark, Espresso grind, 500g (×2), Cart Quantity 2.
`(1,200 × 2) + (100 × 2) = Rs. 2,600` → **package Rs. 2,600; line total Rs. 5,200.**

**Example 3 — Invalid/boundary case:**
Espresso Blend + Light Roast. Expected: "Light Roast is not offered for Espresso Blend"; no valid final configuration, no price for a valid item, not added. After the user selects Medium or Dark, the price is recalculated.

**Example 4 — Largest Amount:**
Espresso Blend, Arabica (Rs. 200), Dark, Espresso grind, 1kg (×4), Cart Quantity 1.
`(1,400 × 4) + (200 × 4) = 5,600 + 800 = Rs. 6,400` → **package Rs. 6,400; line total Rs. 6,400.**

**Example 5 — Higher Cart Quantity:**
Highland Single Origin, Arabica (fixed), Light, Filter, 500g (×2), Cart Quantity 3.
`(1,800 × 2) + (0 × 2) = Rs. 3,600` → **package Rs. 3,600; line total Rs. 10,800.**

**Example 6 — Cart subtotal:**
Cart lines: Example 1 (Rs. 1,200) + Example 2 (Rs. 5,200) + Example 4 (Rs. 6,400).
`1,200 + 5,200 + 6,400 =` **Rs. 12,800.**

**Example 7 — Failure case: item becomes unavailable (continues Example 6):**
The maintainer marks Arabica–Robusta unavailable for Classic Blend. The user opens the Cart. Line 2 (Example 2) is flagged "Arabica–Robusta is currently unavailable for Classic Blend". The available subtotal is `1,200 + 6,400 =` **Rs. 7,600**. The Cart shows "Needs attention".
The user edits line 2 to Arabica (Rs. 0), keeping Dark, Espresso, 500g, Cart Quantity 2: `(1,200 × 2) + (0 × 2) = Rs. 2,400` per package; line total **Rs. 4,800**. The flag clears. New subtotal: `1,200 + 4,800 + 6,400 =` **Rs. 12,400**. The Cart shows "Ready for confirmation".

**Example 8 — Price change:**
The maintainer changes the Classic Blend base price from Rs. 1,200 to Rs. 1,300. At the next recheck, Example 1's line shows **Rs. 1,300** with "Price updated from Rs. 1,200 to Rs. 1,300".

### 9.2 Availability Checks
| ID | Rule / FR | Verification case | Expected result |
|---|---|---|---|
| AC-AV-01 (normal) | BR-08–BR-10 / FR-08 | Product and all selected options are Available; the user adds the configuration. | It is added; the Cart shows the configuration and price. |
| AC-AV-02 (failure) | BR-11–BR-12 / FR-10 | After Example 6 is in the Cart, the maintainer marks Arabica–Robusta unavailable for Classic Blend; the user opens the Cart. | The item is flagged with the reason; excluded from the available subtotal (Rs. 7,600); "Needs attention" is shown; the item can be edited or removed; no silent substitution. |
| AC-AV-03 | BR-10 / EC-05 | The user tries to add Decaf Smooth (seed: unavailable). | "Unavailable" is shown; not added. |
| AC-AV-04 | BR-10 / EC-06 | The user selects Dark Roast for Highland Single Origin (seed: option unavailable). | "Dark Roast is currently unavailable for Highland Single Origin"; the user can choose Light or Medium; Add is blocked until then. |
| AC-AV-05 | BR-13 / EC-14 | Continue AC-AV-02: the user edits the flagged line to Arabica. | Revalidated, re-priced (Rs. 4,800), flag cleared; subtotal Rs. 12,400; "Ready for confirmation". |

### 9.3 Customization and Pricing Checks
| ID | Rule / FR | Verification case | Expected result |
|---|---|---|---|
| AC-CU-01 (normal) | BR-14, BR-15 / FR-05–FR-07 | Classic Blend, defaults, 250g. | Valid; price Rs. 1,200. |
| AC-CU-02 (normal) | BR-15 / FR-07, FR-09 | Example 2. | Package Rs. 2,600; line total Rs. 5,200. |
| AC-CU-03 (failure) | BR-14 / FR-06 | Espresso Blend + Light Roast, or French Press grind. | Invalid option named; Add to Cart blocked. |
| AC-CU-04 | BR-14 / FR-05 | Open Classic Blend. | Defaults preselected and visible; unlisted options are labelled "Not offered" and are flagged if chosen. |
| AC-CU-05 | BR-15 / FR-07 | Change Amount from 250g to 500g and choose a chargeable Bean Type. | Base price and surcharge both scale by ×2. |
| AC-CU-06 | BR-14(b) / EC-15 | Send a configuration with a required field empty (the screen always preselects defaults, so this is checked by an automated API test). | Missing selection named ("Please choose a Roast Level." etc.); not added. |
| AC-CU-07 | BR-14(e) | Open Midnight Dark. | Roast Level Dark is shown as fixed. |
| AC-CU-08 | BR-14 | Open Highland Single Origin and choose 1kg. | 1kg is labelled "Not offered"; choosing it shows "1kg is not offered for Highland Single Origin." and blocks Add to Cart. |
| AC-CU-09 | BR-15 | Examples 4 and 5. | Rs. 6,400 and Rs. 10,800 line totals. |

### 9.4 Cart Checks
| ID | Rule | Verification case | Expected result |
|---|---|---|---|
| AC-CA-01 | BR-16 | Add Example 1 twice. | One line with Cart Quantity 2 (Rs. 2,400). |
| AC-CA-02 | BR-16 | Add Classic Blend with a different Roast Level. | A new, separate line. |
| AC-CA-03 | BR-16 / EC-20 | Set Cart Quantity to 11, or add a 21st line. | Blocked with the limit message. |
| AC-CA-04 | BR-19 / EC-12 | Add items, then reload the page. | The same Cart is shown. |
| AC-CA-05 | BR-19 / EC-18 | Damage the saved Cart data, then reload. | Empty Cart and the "could not be restored" message. |
| AC-CA-06 | BR-17 / EC-19 | Example 8. | Updated price with the notice. |

### 9.5 Demonstration Cases for the TA Feedback
| TA change | Normal case | Failure / boundary case |
|---|---|---|
| 1. Availability handling | AC-AV-01 | AC-AV-02 (and Example 7) |
| 2. Customization and pricing rules | AC-CU-01, AC-CU-02 (Examples 1, 2) | AC-CU-03 (Example 3) |

### 9.6 Accessory Checks (Version 1.2)
| ID | Rule | Check | Expected |
|---|---|---|---|
| AC-AC-01 | FR-11, BR-23 | Open the Accessories page. | All 12 accessories; "Mugs & Cups" shows 4, "Brewing Tools" 4, the other categories 1 each. |
| AC-AC-02 | FR-12, BR-24 | Add Premium Ceramic Mug twice. | One accessory line, Cart Quantity 2. |
| AC-AC-03 | BR-25 | Cart: Example 1 (Classic Blend, Rs. 1,200) and Premium Ceramic Mug × 2. | Mug line total Rs. 2,100; only the coffee line is checked; subtotal Rs. 3,300. |
| AC-AC-04 | EC-23 | The accessories cannot be loaded. | "Accessories could not be loaded." with Retry. |

### 9.7 Demo Checkout Checks (Version 1.4)
| ID | Rule | Check | Expected |
|---|---|---|---|
| AC-CO-01 | FR-14, BR-26 | Cart: Example 1 (Classic Blend, Rs. 1,200) and Premium Ceramic Mug × 2; the Cart is "Ready for confirmation"; press "Proceed to Checkout". | Checkout lists both lines; total Rs. 3,300; the form asks for full name, phone number, email address and delivery address; no card field. |
| AC-CO-02 | BR-26 | Continue AC-CO-01 with valid details; press "Place demo order". | "Thank you, {name}!", "Your demo order has been placed.", order total Rs. 3,300 and the demo note; the Cart is empty; the navigation bar count is gone; Local Storage holds no contact detail. |
| AC-CO-03 | BR-27, EC-27 | Press "Place demo order" with every field empty. | The four "Please enter …" messages; not placed. |
| AC-CO-04 | BR-27, EC-27 | Phone "12345" or email "ayesha@example". | "Please enter a valid phone number (10 to 15 digits)." / "Please enter a valid email address."; not placed. |
| AC-CO-05 | BR-26, EC-26 | Example 7 (Arabica–Robusta unavailable for Classic Blend). | The Cart shows "Needs attention" and no "Proceed to Checkout"; `/checkout` shows "Needs attention" and no form. |

---

## 10. Decision Register — Former Open Questions, All Closed

### 10.1 Questions from Draft 0.4

| ID | Question | Decision | Where |
|---|---|---|---|
| OQ-01 | Which filter criteria? | Bean Type, Roast Level, Strength, and "Available only". | FR-02, BR-21 |
| OQ-02 | Who owns and verifies Product information? | Client is accountable; the catalogue maintainer (the project team for this project) enters and corrects it. | BR-08, BR-22 |
| OQ-03 | How are taste and strength shown? | Taste tags from a fixed list (Nutty, Caramel, Chocolatey, Smoky, Fruity, Floral) and a 1–5 strength scale with labels. | 6.5 |
| OQ-04 | Does the Cart persist after reload? | Yes, in Local Storage, same browser only. | BR-19, EC-12 |
| OQ-05 | Acceptance and sign-off procedure? | Section 15. | 15 |
| OQ-AV-01 | Who updates availability? | The catalogue maintainer, in the catalogue data, outside the app. | BR-08, BR-09 |
| OQ-AV-02 | What if an item becomes unavailable after Cart addition? | Flag, exclude from the available subtotal, show "Needs attention", keep for edit/removal, no substitution. | BR-12, EC-13 |
| OQ-CU-01 | Are products, options, defaults, invalid combinations correct? | Final sample catalogue of six Products. | 6.3, 6.5 |
| OQ-CU-02 | Are prices, multipliers, surcharges correct? | Final values and formula. | BR-15 |
| OQ-CU-03 | Taxes, fees, discounts? | Not included. | NG-13 |
| EC-04 | Incorrect or outdated information? | Maintainer corrects data; users see the fix at the next load/recheck. | BR-22 |
| EC-12 | Reload behaviour? | Cart restored; unsaved selections reset. | BR-19 |

### 10.2 Questions from Deliverable 2 (Draft 0.3), prefixed D2-OQ

| ID | Decision |
|---|---|
| D2-OQ-01 Deliverable format | Working web application, run locally for the demo (3.3). |
| D2-OQ-02 Product information source and sample catalogue | Client provides; maintainer verifies; six-Product sample catalogue (6.5). |
| D2-OQ-03 Options per Product | Section 6.5. |
| D2-OQ-04 Mandatory attributes and missing data | Mandatory fields in BR-18; optional fields show "Not available". |
| D2-OQ-05 Filters; browse without filters | FR-02; yes, users can browse without filters (4.2). |
| D2-OQ-06 Cart Quantity, edit, remove, prices | Yes to all (BR-16). |
| D2-OQ-07 Verification and approval | Section 15. |
| D2-OQ-08 Pricing | BR-15. |
| D2-OQ-09 Unavailability | BR-08 to BR-13. |
| D2-OQ-10 Navigation, loading, filter, Cart failures | 4.2, EC-08, EC-09, EC-11, EC-17, EC-21; texts in Appendix A. |
| D2-OQ-11 Taste and strength | 6.5, OQ-03. |
| D2-OQ-12 No-match and broad filtering | EC-01, EC-02 (count shown). |
| D2-OQ-13 Free navigation and kept selections | 4.2, EC-10. |
| D2-OQ-14 Data collected and persistence | BR-19, BR-20. |
| D2-OQ-15 Accounts, admin, roles | None (NG-03, NG-07). |
| D2-OQ-16 Accessibility, usability, test procedure | NFR-01, NFR-06, Section 15. |
| D2-OQ-17 Language, region, units | CON-09. |
| D2-OQ-18 Devices and browsers | NFR-05. |
| D2-OQ-19 Response time, catalogue size, concurrency | NFR-02 (up to 50 Products, up to 5 simultaneous users). |
| D2-OQ-20 Reliability, privacy, security, retention, recovery | NFR-03, NFR-07, BR-19, BR-20. No server-side retention of user data. |
| D2-OQ-21 Formal acceptance criteria | Sections 5.1 and 9. |
| D2-OQ-22 Who corrects wrong information | BR-22. |
| D2-OQ-23 Deadline, budget, resources, technology, hosting | CON-06, CON-08. |
| D2-OQ-24 Other groups | None besides the maintainer (1.4). |
| D2-OQ-25 Recommendations | Out of scope (NG-08). |
| D2-OQ-26 Extra Product Details | Origin and brewing suggestion are included; aroma, acidity, body and caffeine content are not (Section 13). |
| D2-OQ-27 Product comparison | Out of scope (NG-10). |
| D2-OQ-28 Sign-off responsibilities | Section 15. |
| D2-OQ-29 "Available Option" vs "Supported Option" | Defined in BR-14(a). |
| D2-OQ-30 Stage 7 acceptance criteria | Sections 5.1 and 9. |
| D2-OQ-31 Availability source and owner | BR-08, BR-09; availability is a status in the catalogue (CON-04). |

### 10.3 Questions found during the build (plan.md 2.2), prefixed D3-OI

Decided by Rabbia Akhtar on 21 November 2026. Confirmation by Bismah Chaudhry and Hafza Naz is done.

| ID | Question | Decision | Where |
|---|---|---|---|
| D3-OI-1 | Which text when a Cart change cannot be saved, or "Save changes" fails? | "Your Cart could not be saved. Please try again.", with "Retry" when saving an edit. | Appendix A |
| D3-OI-2 | What if a Customization address has a `lineId` that is not in the Cart or belongs to another Product? | "Page not found". | EC-17 |
| D3-OI-3 | What if an edited line's saved option name is no longer listed? | The field opens with no selection; the missing-selection message names it; no substitution. | BR-17, EC-15 |
| D3-OI-4 | Should "Edit" show on a line whose Product is no longer in the catalogue? | No; such a line shows only "Remove". | BR-17 |

### 10.4 Accessories (Version 1.2), prefixed D4-AC

Decided by the project team on 21 November 2026, after the instructor asked for an Accessories page. Confirmed by all three members (Rabbia Akhtar, Bismah Chaudhry, Hafza Naz) on 21 November 2026 (Section 15, change control).

| ID | Question | Decision | Where |
|---|---|---|---|
| D4-AC-1 | Are accessories in scope? | Yes: browse by category and add to the same Cart; no customization. | 3.1, FR-11, FR-12 |
| D4-AC-2 | Which accessories and prices? | The twelve accessories in 6.8. | BR-23 |
| D4-AC-3 | Are accessory lines checked by the server? | No: they are not sent to the Cart check and have no readiness status. | BR-24 |
| D4-AC-4 | How are accessory totals calculated? | Price × Cart Quantity in the browser, added to the server's coffee subtotal. | BR-25 |

### 10.5 Demo Checkout (Version 1.4), prefixed D5-CO

Decided by Rabbia Akhtar on 27 November 2026, after the instructor asked for a payment page that takes the user's details. Confirmed by Bismah Chaudhry and Hafza Naz (reported 27 November 2026), so all three members agree (Section 15, change control).

| ID | Question | Decision | Where |
|---|---|---|---|
| D5-CO-1 | Real payment or demo? | Demo only: no payment gateway, no card details, no real order. | 6.9, NG-01, NG-02 |
| D5-CO-2 | Which user details? | Full name, phone number, email address, delivery address. No card. | BR-27 |
| D5-CO-3 | Where are the details kept? | Nowhere: only in the page's memory; not sent to the server, not saved. Placing the demo order empties the Cart. | BR-20, BR-26 |
| D5-CO-4 | Which total? | The Cart subtotal (coffee lines from the Cart check plus accessory lines). | BR-26 |

---

## 11. Non-Functional Requirements (final)

| ID | Category | Requirement | Verification |
|---|---|---|---|
| NFR-01 | Usability | At least 4 of 5 first-time users (not team members) complete the main task — find a Product, view its information, configure it, add it to the Cart — without help. | Test with five users; count unaided completions. |
| NFR-02 | Performance | Product listing and filter results appear within 2 seconds for at least 95% of 20 test actions. **Test environment:** a team laptop, latest Chrome, application and database running locally, seeded six-Product catalogue. Capacity target: up to 50 Products and up to 5 simultaneous users. | Time 20 actions from user action to results shown. |
| NFR-03 | Reliability | A failed filter or Add-to-Cart action shows an error and never shows success. A failed action does not remove or change existing Cart items. | Simulate each failure; check the screen and the Cart. |
| NFR-04 | Compatibility (layout) | The main flow is readable and usable without horizontal scrolling at 360px and 1280px widths. | Test at both widths. |
| NFR-05 | Compatibility (browsers) | The main flow works in the latest versions of Chrome, Edge, and Firefox on desktop. | Run the main flow in each. |
| NFR-06 | Accessibility | Every control can be used with the keyboard, has a visible focus, and has a text label; information is never shown by colour alone; images have alternative text. | Manual checklist on the main flow. |
| NFR-07 | Privacy and security | No personal data is stored or sent (the demo Checkout details stay in page memory, BR-20); Local Storage holds only the Cart; no secrets are stored in the code repository; incoming data is validated on the server. | Inspection of storage and repository; invalid-input tests. |

---

## 12. Ubiquitous Language

| Term | Meaning |
|---|---|
| Product | An individual coffee item in the store. |
| Coffee Selection | The stage where the user chooses a Product. |
| Bean Type | Coffee bean category (Arabica, Robusta, Arabica–Robusta). Never "Bean Variety". |
| Roast Level | Light, Medium, or Dark. |
| Taste Information | Taste tags and strength of a Product. |
| Product Details | Broader information about a Product (Section 13). |
| Customization | Selecting supported Bean Type, Roast Level, grind, and Amount. |
| Amount | Package size: 250g, 500g, or 1kg. |
| Cart Quantity | Number of configured packages in a Cart line. |
| Supported option | An option listed for the Product in the catalogue. |
| Available option | A supported option currently marked Available. |
| Unavailable | A Product or option that must not be newly selected or confirmed. |
| Invalid | A selection that is not supported for the Product. |
| Default option | The option preselected for a Product. |
| Cart line | One Product with one exact configuration. |
| Configured package price | Price of one package with the chosen configuration (BR-15). |
| Line total | Configured package price × Cart Quantity. |
| Subtotal | Sum of line totals of available items. |
| Catalogue maintainer | The person who updates catalogue data (1.4). |
| Accessory | A cup, mug, brewing tool or gift set sold as it is, without customization (6.8). Not a Product. |
| Accessory line | A Cart line for one accessory, with its price and Cart Quantity (BR-24). |
| Ready for confirmation / Needs attention | The Cart readiness status shown after an availability recheck. |
| Demo Checkout | The page where the user enters contact details and places a demo order; no payment, nothing sent or saved (6.9). |
| Demo order | What "Place demo order" produces: a confirmation on the screen only. Not a real order. |

---

## 13. Data and Content

### 13.1 Product record (what the catalogue holds)
Product identifier (`productId`: P1 to P6 as in the table in 6.5); Name; short description (optional); origin (optional); brewing suggestion (optional); base price for 250g; strength (1–5); taste tags; supported Bean Type options with surcharge; supported Roast Level options; supported grind options; supported Amount options; default option for each field (or "fixed" if only one); availability status of the Product and of each option; last-updated date. The last-updated date of the seed catalogue is 2026-11-19. The strength label ("Medium" etc.) is derived from the strength number by the server. The "fixed" status of a field is derived from having only one option. Taste tags and the explanation texts in 6.5 are fixed display text. The sample catalogue has no product images.

### 13.2 Product Details view shows
Name, short description, origin, brewing suggestion, options offered, starting price ("From Rs. X for 250g"), availability, last-updated date. Aroma, acidity, body, and caffeine content are not part of this project.

### 13.3 Data decisions
- The catalogue is the only source of Product, price, and availability data.
- Availability is a status, not a stock count (CON-04).
- No other attributes, data sources, or integrations are assumed.

### 13.4 Accessory record (Version 1.2)
Accessory identifier (`accessoryId`: A1 to A12); name; description; price in whole rupees; category (`mugs`, `brewing`, `grinders`, `kettles`, `scales`, `gift-sets`); availability status; decorative photo address (`imageUrl`). Accessories are kept in their own collection, apart from the Product catalogue.

---

## 14. Risks and Dependencies

| ID | Risk / dependency | Handling |
|---|---|---|
| RISK-01 | Availability data is not updated promptly, so users may see stale status. | The Cart recheck always reads the current catalogue (BR-11); the maintainer owns updates (BR-09). |
| RISK-02 | Items become unfulfillable after Cart addition. | FR-10 and BR-12. |
| RISK-03 | Wrong option lists or prices in the catalogue cause wrong configurations or totals. | Final catalogue and worked examples (6.5, 9.1); validation on the server. |
| RISK-04 | Confusing the Cart recheck with checkout. | CON-02, CON-07. |
| RISK-05 | Cart data in Local Storage is lost, damaged, or edited by the user. | EC-12, EC-18; Cart data is validated before use. |
| RISK-06 | Short build schedule. | CON-08; scope is limited by Section 2.2. |

---

## 15. Acceptance and Approval

**Verification method:** each acceptance criterion in Sections 5.1 and 9 is run on the finished application with the seeded catalogue (6.5). Pricing, validation, and availability rules are also checked by automated tests. Non-functional requirements are checked as described in Section 11.

**Approval:**
| Item | Status |
|---|---|
| Requirements discovery | Concluded (Deliverable 2) |
| TA feedback on availability and on customization/pricing | Incorporated (Section 16) |
| Open questions | All closed (Section 10) |
| PRD approval | Approved by the project team (Rabbia Akhtar, Bismah Chaudhry, Hafza Naz) as the final baseline |
| Acceptance by the clients (TAs) | Done at the demo by running Section 9 checks; the result is recorded in the demo notes |
| Change control | Any change to this PRD needs agreement of all three members and a new version number. |

---

## 16. Revision Record

### 16.1 TA feedback after the Deliverable 2 demo
| TA feedback | Where handled | Status |
|---|---|---|
| Define who updates availability and what happens if an item becomes unavailable after Cart addition and before order confirmation. | BR-08 to BR-13, FR-10, EC-13, EC-14, AC-AV-01 to AC-AV-05, Examples 7 and 8 | Done |
| Finalize each Product's options, required/default selections, extra charges, and invalid combinations. | BR-14, BR-15, Section 6.5 | Done |
| Add acceptance criteria with worked examples giving the correct total for customized orders. | Section 9.1 (Examples 1 to 8), AC-CU-01 to AC-CU-09 | Done |
| Show a normal case and a failure/boundary case for each change. | Section 9.5 | Done |
| Update requirements, business rules, user flows, and acceptance criteria consistently. | Sections 4, 5, 6, 8, 9 | Done |

### 16.2 Changes from Draft 0.4 to Version 1.0
| Area | Draft 0.4 | Version 1.0 |
|---|---|---|
| Status | Draft; client confirmation pending | Final; all decisions recorded |
| Catalogue | 2 sample Products | 6 Products, seed availability, taste data (6.5) |
| Bean Type name | "100% Arabica" and "Arabica" | One name: "Arabica" (Espresso Blend surcharge stays Rs. 200) |
| Filters | Open | Bean Type, Roast Level, Strength, Available only |
| Cart | Review only; editing open | Edit, remove, Cart Quantity 1–10, merge rule, max 20 lines |
| Persistence | Open | Local Storage, same browser |
| Availability maintenance | Maintainer unknown | Maintainer updates catalogue data outside the app |
| FR-10 | Future checkpoint only | Recheck when the Cart is opened or on "Recheck availability"; readiness status |
| Constraints | CON-01 to CON-05 | CON-01 to CON-09 (aligned with the architecture documents) |
| Business rules | BR-01 to BR-13 | BR-01 to BR-22 |
| Edge cases | EC-01 to EC-16 | EC-01 to EC-22 |
| NFRs | 4 candidates | 7 final NFRs with a defined test environment |
| Stale text | "Do not work on Deliverable 3 yet"; wrong "Section 7" references | Removed and corrected |

### 16.3 Changes from Version 1.0 to Version 1.1
| Area | Version 1.0 | Version 1.1 |
|---|---|---|
| Cart save failure text | No text | "Your Cart could not be saved. Please try again." (Appendix A, D3-OI-1) |
| Unknown `lineId` | Not covered | "Page not found" (EC-17, D3-OI-2) |
| Saved option no longer listed | Not covered | Field opens empty with the EC-15 message (BR-17, D3-OI-3) |
| Edit on a line whose Product is gone | Not covered | No "Edit"; only "Remove" (BR-17, D3-OI-4) |

### 16.4 Changes from Version 1.1 to Version 1.2
| Area | Version 1.1 | Version 1.2 |
|---|---|---|
| Scope | Coffee Products only | Accessories added (3.1, instructor-directed) |
| Requirements | FR-01 to FR-10 | FR-11 (Accessories page), FR-12 (accessories in the Cart) |
| Business rules | BR-01 to BR-22 | BR-23 to BR-25 (6.8) |
| Edge cases | EC-01 to EC-22 | EC-23, EC-24 |
| Acceptance checks | 9.1 to 9.5 | 9.6 (AC-AC-01 to AC-AC-04) |
| Messages | Appendix A | Three accessory texts added |

### 16.5 Changes from Version 1.2 to Version 1.3
| Area | Version 1.2 | Version 1.3 |
|---|---|---|
| Scope | Coffee and accessories | About Us page added (3.1) |
| Requirements | FR-01 to FR-12 | FR-13 (About Us page) |

### 16.6 Changes from Version 1.3 to Version 1.4
| Area | Version 1.3 | Version 1.4 |
|---|---|---|
| Scope | Ends at the Cart | Demo Checkout page added (3.1, 6.9; instructor-directed) |
| Non-goals and constraints | Checkout, payment and orders excluded | Real checkout, payment and orders still excluded; demo only (NG-01, NG-02, NG-04, CON-01, CON-02, CON-07) |
| Requirements | FR-01 to FR-13 | FR-14 (demo Checkout) |
| Business rules | BR-01 to BR-25 | BR-26, BR-27; BR-07 and BR-20 clarified |
| Edge cases | EC-01 to EC-24 | EC-25 to EC-28 |
| Acceptance checks | 9.1 to 9.6 | 9.7 (AC-CO-01 to AC-CO-05) |
| Messages | Appendix A | Checkout texts added |
| NFR-07 | No personal data collected | No personal data stored or sent |

Versions 1.2 and 1.3 were confirmed by all three members (Rabbia Akhtar, Bismah Chaudhry, Hafza Naz) on 21 November 2026, and Version 1.4 by all three on 27 November 2026 (Section 15, change control).

---

## 17. Source and Traceability Notes

This PRD is built from the Deliverable 1 prototype, the Deliverable 2 PRD (Draft 0.3) and its human validation log, the revised Draft 0.4, and the TA feedback after the Deliverable 2 demo. Where earlier drafts left a question open, the project team recorded a decision in Section 10. The catalogue content (products, prices, taste data) is the team's sample catalogue for this project and is final for the build.

---

## 18. Appendix A — Message Texts (exact)

The application shows these texts exactly. `{Option}`, `{Product}`, `{field}`, `X`, `Y` are replaced by the real values.

| When | Text |
|---|---|
| Products cannot be loaded (EC-08) | "Products could not be loaded." with a "Retry" button |
| Filtering fails (EC-09) | "Filtering failed. Please try again." with a "Retry" button |
| No Products match (EC-01) | "No products found" with a "Clear filters" button |
| Add to Cart fails (EC-11) | "The item was not added to your Cart. Please try again." with a "Retry" button |
| Selections lost (EC-10) | "Your selections were lost. Please choose your options again." |
| Required selection missing (EC-15) | "Please choose a Bean Type." / "Please choose a Roast Level." / "Please choose a grind option." / "Please choose an Amount." |
| Price cannot be calculated (Customization screen) | "The price could not be calculated. Please try again." with a "Retry" button; Add to Cart stays blocked until a price is shown |
| Number of Products found (BR-21) | "{n} products found" ("1 product found" when n is 1) |
| Saved prices while the check fails (EC-21) | "Saved price" label next to the stored package price |
| Unsupported option (EC-07) | "{Option} is not offered for {Product}." |
| Unavailable option (EC-06) | "{Option} is currently unavailable for {Product}." |
| Unavailable Product (EC-05) | "{Product} is currently unavailable." |
| Product no longer in catalogue (BR-17) | "{Product} is no longer offered." |
| Cart Quantity out of range (EC-20) | "Cart Quantity must be between 1 and 10." |
| More than 20 lines (EC-20) | "Your Cart can hold at most 20 different items." |
| Edit would merge above 10 (BR-16) | "An identical item is already in your Cart. Together they would exceed Cart Quantity 10." |
| Price changed (BR-17, EC-19) | "Price updated from Rs. X to Rs. Y" |
| Saved Cart unreadable (EC-18) | "Your saved Cart could not be restored." |
| A Cart change cannot be saved to Local Storage, or "Save changes" fails (D3-OI-1) | "Your Cart could not be saved. Please try again." (with a "Retry" button when saving an edit) |
| Recheck fails (EC-21) | "Availability could not be checked." with a "Retry" button |
| Cart is empty (EC-22) | "Your Cart is empty." with a link to Home |
| Unknown page (EC-17) | "Page not found" with a "Go to Home" link |
| Cart readiness (FR-10) | "Ready for confirmation" or "Needs attention" |
| Optional information missing (EC-03) | "Not available" |
| Product label in the list | "Unavailable" |
| Accessories cannot be loaded (EC-23) | "Accessories could not be loaded." with a "Retry" button |
| No accessories in the chosen category | "No accessories found" |
| An accessory was added (FR-12) | "Added to your Cart." |
| Cart link to the Checkout (BR-26) | "Proceed to Checkout" |
| Checkout: Cart not ready (EC-26) | "Your Cart needs attention. Please review it in the Cart before placing the order." with a "Back to Cart" link |
| Checkout: full name missing (BR-27) | "Please enter your full name." |
| Checkout: phone missing / invalid (BR-27) | "Please enter your phone number." / "Please enter a valid phone number (10 to 15 digits)." |
| Checkout: email missing / invalid (BR-27) | "Please enter your email address." / "Please enter a valid email address." |
| Checkout: address missing (BR-27) | "Please enter your delivery address." |
| Checkout button (BR-26) | "Place demo order" |
| Demo order placed (BR-26) | "Thank you, {name}!", "Your demo order has been placed.", "Order total Rs. X", "This is a demo: no payment was taken, and your details were not sent or saved." |
| Demo order cannot be placed (EC-28) | "Your demo order could not be placed. Please try again." |

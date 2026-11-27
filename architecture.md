# Coffee Craft — Architecture

**Document:** `architecture.md`  
**Project:** Coffee Craft  
**Architecture status:** Consolidated from the six Accepted ADRs and their amendments (ADR-002 Amendments 1 to 9, ADR-003 and ADR-004 Amendments 1 to 3, ADR-005 Amendments 1 to 5, ADR-006 Amendments 1 and 2; see section 12)  
**Source requirements:** `PRD.md` — Final validated PRD, Version 1.4  
**Scope:** Customer browsing-to-Cart review flow, plus Accessories (PRD v1.2, section 6.8), an About Us page (PRD v1.3, FR-13) and a demo Checkout page (PRD v1.4, section 6.9)

> **Source note:** This architecture is based on the final validated PRD v1.4. All business rules in that PRD (customization validation, pricing, availability, Cart behaviour, NFR targets) are final and are implemented as written. Earlier statements in the ADRs that call a rule "proposed" or "pending" are superseded by PRD v1.0 and by the ADR amendments.

## 1. System Overview

Coffee Craft is an online coffee store intended to help coffee drinkers understand coffee products and select products that match their preferences. The primary user is a coffee drinker who may be unfamiliar with coffee terminology.

The current customer journey supports:

- Browsing coffee Products and applying supported filters.
- Viewing coffee profile information and Product Details.
- Selecting supported customization options: Bean Type, Roast Level, grind, and Amount.
- Seeing the configured package price and line total.
- Adding a valid, available configured item to the Cart, then reviewing it, changing Cart Quantity, editing, and removing items.
- Rechecking Cart availability and prices, with a "Ready for confirmation" or "Needs attention" status.
- A demo Checkout (PRD v1.4, section 6.9): from a ready Cart, the user enters name, phone, email and address and places a demo order. No payment; nothing is sent or saved.

The approved prototype reference sequence is:

**Home → Filters → Coffee Selection → Customization → Taste Information → Product Details → Cart**

This is a reference flow, not a mandatory linear-navigation rule.

**The current system scope ends at Cart addition and review, followed only by the demo Checkout.** A Cart item is not an order, payment, or confirmation of purchase. The Cart availability recheck (FR-10) shows readiness for confirmation; the demo Checkout uses it but brings no real checkout, payment or order placement into the scope (CON-02, CON-07).

The application is a single Modular Monolith with five internal functional modules. The modules are logical boundaries within one application, not independently deployed services.

## 2. Architectural Goals

The architecture is intended to:

1. **Preserve Product information integrity.** Product information should have a clear owner and be presented consistently.
2. **Preserve customization selections.** Selections should remain available as the user moves between Customization and Product information screens, consistent with accepted EC-10.
3. **Handle failures honestly.** Product loading, filtering, and Cart-add failures must be communicated clearly; the interface must not show false success.
4. **Separate business responsibilities.** Product Catalog, Filtering, Customization, Pricing, and Cart each have a defined responsibility.
5. **Keep the architecture proportionate.** Use one application and avoid microservice deployment and coordination complexity that is not justified by the current scope.
6. **Respect data ownership and persistence decisions.** MongoDB stores Product/catalogue information; Browser Local Storage persists Cart contents in the same browser.
7. **Maintain the Cart-level boundary.** Do not introduce real checkout, payment, order placement, delivery, login, or admin-panel functionality. The demo Checkout (PRD 6.9) takes no payment and sends or saves nothing.
8. **Apply the final business rules in one place.** Validation, pricing, and availability rules (PRD BR-14, BR-15, BR-08 to BR-13) are applied only by the backend, so the browser can never show a price or validity that the system does not enforce (ADR-006).

## 3. Architectural Drivers

### 3.1 Functional requirements influencing architecture

| PRD requirement | Architectural influence |
|---|---|
| FR-01 — Browse Products | Product information must reach the frontend through the REST boundary. |
| FR-02 — Filter Products (Bean Type, Roast Level, Strength, available-only) | Filtering is a distinct responsibility that uses catalogue data (BR-21). |
| FR-03 — Coffee profile information | Consistent Taste Information from one owner (Product Catalog). |
| FR-04 — Product Details | Access to broader Product information (PRD 13.2). |
| FR-05 — Configure a Product | Customization selection state kept across screens (EC-10). |
| FR-06 — Validate selections | One server-side rule set (BR-14). |
| FR-07 — Calculate and display price | One server-side price calculator (BR-15). |
| FR-08 — Add a valid, available item to the Cart | Server check at add time; Cart item stored in the browser. |
| FR-09 — Review and manage Cart; keep after reload | Cart state and Local Storage in the browser; limits (BR-16). |
| FR-10 — Recheck availability and price | Stateless Cart check on the server for a browser-held Cart (ADR-006). |
| FR-14 — Demo Checkout | Reuses the Cart check for readiness; contact details stay in page memory and are checked in the browser (ADR-003 Amendment 3, ADR-006 Amendment 2). |

### 3.2 Architecture Significant Requirements (ASRs)

All ASRs below are **final** (PRD v1.2). Not every requirement is an ASR: simple display requirements (for example FR-01, FR-04) and usability (NFR-01) do not change the structure and are not listed.

| ASR | Source requirement | Why it is architecturally significant | Architectural concern created | Architectural response |
|---|---|---|---|---|
| **ASR-01 — Product information integrity** | FR-03, FR-04, BR-18, EC-03 | Several screens show the same Product facts; they must never disagree or be invented. | A single owner for catalogue data. | Product Catalog owns Product/catalogue information in MongoDB; the frontend gets it only through the API (ADR-003, ADR-004). |
| **ASR-02 — Customization state preservation** | FR-05, EC-10, BR-19 | Selections must survive moving between screens but not a reload. | Where selection state lives and for how long. | Customization selections are held in browser memory and shared across screens (ADR-006). |
| **ASR-03 — Error handling and reliability** | EC-08, EC-09, EC-11, EC-21, NFR-03 | A failed action must never look like success, and must not damage the Cart. | A consistent way to report outcomes across browser and server. | Cross-cutting error handling; API never returns success on failure (ADR-005 Amendment 1). |
| **ASR-04 — Configuration validation** | FR-06, BR-14, EC-07, EC-15 | Validity must be decided the same way wherever it is needed (Customization screen, add to Cart, Cart recheck), and browser data can be changed by the user. | Where the rules live and who is authoritative. | Customization module on the server owns the rules; the browser only displays the result (ADR-006). |
| **ASR-05 — Price consistency** | FR-07, BR-15, EC-16 | One wrong formula copy gives a wrong total in the Cart. | One calculation place. | Pricing module on the server is the only calculator; the frontend never computes prices (ADR-006). |
| **ASR-06 — Availability check and recheck** | FR-08, FR-10, BR-08 to BR-13, EC-05, EC-06, EC-13, EC-14, CON-04, CON-05 | Availability lives in the database but the Cart lives in the browser, so Cart items must be rechecked against current data; no inventory system or admin panel is allowed. | How a browser-held Cart is rechecked; who owns availability data. | Availability status is part of the catalogue record (Product Catalog); a stateless Cart check on the server rechecks all lines when the Cart opens or on request (ADR-006). |
| **ASR-07 — Cart consistency and persistence** | FR-09, BR-16, BR-17, BR-19, EC-12, EC-18, EC-19, EC-20 | The Cart is browser data: it can be missing, damaged, or out of date compared with the catalogue. | Persistence, validation of stored data, and reconciliation with the catalogue. | Cart in Local Storage as a snapshot; validated on read; refreshed by the server check (ADR-003 Amendment 1, ADR-006). |
| **ASR-08 — Performance** | NFR-02 | Listing, filtering, and price quotes must answer within 2 seconds (95% of 20 actions). | Keep each user action to one server request; keep queries simple. | Filtering and quotes are single requests; catalogue is small (up to 50 Products). |
| **ASR-09 — Responsive and accessible interface** | NFR-04, NFR-05, NFR-06 | Layout and accessibility rules affect how the frontend is built. | Frontend structure must support 360px to 1280px and keyboard use. | Plain responsive CSS; no information by colour alone; testable manual checklist. |
| **ASR-10 — Security and privacy of data** | NFR-07, BR-20 | Browser data is untrusted; the application must not store or send personal data or expose secrets. | Where input is validated; what is stored in the browser. | The server validates all incoming data; Local Storage holds only the Cart; the demo Checkout details stay in page memory only (ADR-003 Amendment 3); no secrets in code (AGENTS.md section 12). |

### 3.3 Technical and business constraints

| ID | Constraint | Architectural implication |
|---|---|---|
| **CON-01** | Scope ends at adding to and reviewing the Cart, followed only by the demo Checkout. | Architecture stops at Cart review plus one browser-only demo page. |
| **CON-02** | Real checkout, payment, order placement/confirmation, and delivery are excluded. | No modules, data, or services for these; the demo Checkout stores and sends nothing. |
| **CON-03** | Accounts, login, order tracking, and delivery management are excluded. | No authentication or account data. |
| **CON-04** | Inventory software, stock counts, and external inventory integration are excluded. | Availability is a status in the catalogue only. |
| **CON-05** | No administrative panel. | The maintainer edits catalogue data outside the application. |
| **CON-06** | Technology is set by the architecture decisions, not by the PRD; local demo, no cloud hosting required. | MERN (ADR-002) with the supporting tools in ADR-002 Amendment 1. |
| **CON-07** | The availability recheck shows readiness only; it is not checkout. | No real "confirm order" function; the demo order is a screen message only. |
| **CON-08** | Three students; build due 27 November 2026; no budget; Git mandatory. | Keep the structure small and simple. |
| **CON-09** | English; Pakistani rupees; grams and kilograms. | Whole-rupee prices; currency formatting in one shared place. |

Additional architectural constraints from the ADRs:

- The five modules are internal parts of one Modular Monolith, not microservices.
- MongoDB holds Product/catalogue data including availability status; Browser Local Storage holds Cart contents.
- Cart Local Storage is browser-local: same-browser reload persistence only; no cross-device synchronization.
- React communicates with Express through REST APIs using JSON.
- Backend modules communicate through internal service/function calls.
- No external services are integrated, apart from the read-only display services in ADR-005 Amendment 3 (Google Fonts and decorative Unsplash photos), which the browser loads for display only.
- The frontend must not connect directly to MongoDB.
- The server is the only place where validation, pricing, and availability rules run (ADR-006).

## 4. Architecture Style

### Selected style: Modular Monolith

**ADR-001 is Accepted.** Coffee Craft will be one application organized into well-defined logical modules.

A Modular Monolith is appropriate because the current application is a cohesive browsing-to-Cart experience. The team needs clear separation of Product Catalog, Filtering, Customization, Pricing, and Cart responsibilities, but the PRD does not require independently deployed services, independent scaling, or external service integration.

The selected style provides:

- One application and deployment unit for the current project.
- Clear internal business responsibility boundaries.
- Direct in-process communication between backend modules.
- Less deployment and operational complexity than microservices.
- A structure proportionate to the current Cart-level scope.

**Alternatives recorded in ADR-001:**
- A simple monolithic structure without explicit module boundaries was not selected because responsibilities could become mixed.
- Microservices were not selected because independent deployment/scaling is not required and would add network, deployment, and service-coordination complexity.

**Trade-offs:** Modules share one application lifecycle and cannot be deployed independently. Boundaries must be respected in implementation; the style does not automatically prevent coupling.

## 5. Technology Stack

**ADR-002 is Accepted.** The approved stack is MERN:

| Technology | Approved responsibility | Architectural role |
|---|---|---|
| **React.js** | Frontend user interface | Displays browsing, filtering, coffee information, customization, Product Details, and Cart review screens; collects user interactions and presents backend outcomes. |
| **Node.js** | Backend JavaScript runtime | Runs the backend application. |
| **Express.js** | Backend framework and API handling | Provides the backend REST API boundary and coordinates backend functionality. |
| **MongoDB** | Product and catalogue database | Stores Product/catalogue information used by Product Catalog and the browsing experience. |

**Important data distinction:** Browser Local Storage, approved in ADR-003, stores Cart contents. It is not replaced by MongoDB and does not introduce a backend Cart synchronization feature.

**Supporting tools (ADR-002 Amendment 1):** Vite (build), React Router (routes), React Context with `useReducer` (frontend state), Mongoose (database access), Vitest and Supertest (tests), plain JavaScript, plain CSS, `dotenv` and `cors`. Hosting and deployment are not needed beyond running locally. Any other tool or dependency needs human approval.

## 6. Component and Module Responsibilities

The following five modules are the accepted logical functional modules in ADR-004. They are internal modules of the Modular Monolith—not separate microservices.

### 6.1 Product Catalog

- **Main responsibility:** Own Product information, Product Details, and **availability status** (Product and per-option); provide accurate and consistent catalogue information.
- **Inputs:** Product/catalogue records stored in MongoDB; requests for Product information.
- **Outputs:** Product information and Product Details for the application to present.
- **Owns:** Logical responsibility for Product/catalogue information.
- **Does not own:** Filtering criteria/results as a separate responsibility, user customization state, Cart Quantity, Cart line totals, checkout, or inventory management.
- **Interactions:** Supplies catalogue information to the frontend through the backend API. Filtering uses catalogue information to apply supported criteria. Customization and Cart may refer to Product information, but do not become owners of the catalogue source.

The Product record fields are listed in PRD 13.1; the sample catalogue is in PRD 6.5. Missing optional fields are shown as "Not available"; values are never invented.

### 6.2 Filtering

- **Main responsibility:** Filter coffee Products using supported criteria.
- **Inputs:** Product/catalogue information and user-selected filter criteria.
- **Outputs:** The matching Product set for display.
- **Owns:** Applying the supported filter criteria to catalogue information.
- **Does not own:** Product source data, Product Details, customization state, pricing rules, or Cart data.
- **Interactions:** Uses Product Catalog information; results are presented by React through the application’s frontend/backend communication boundary.

The filter criteria are final (PRD BR-21): Bean Type, Roast Level, Strength (Mild 1–2, Medium 3, Strong 4–5), and available-only. Filters combine with AND; values inside one filter combine with OR. Do not add other filters.

### 6.3 Customization

- **Main responsibility:** Own the option rules (required, supported, available: PRD BR-14) on the server, and hold the user's Bean Type, Roast Level, grind, and Amount selections in the browser, preserved across screens.
- **Inputs:** Selected Product and the options supported for that Product; user selection changes.
- **Outputs:** Current customization selections for display and use by other relevant responsibilities.
- **Owns:** User customization selection state and its preservation across relevant screens.
- **Does not own:** Product catalogue source information, authoritative pricing rules, Cart Quantity, Cart line totals, or order/payment processing.
- **Interactions:** Uses Product-specific option information; the browser sends the selected configuration to the server; the API layer and the Cart check call Customization (validation) and then Pricing in order. Customization and Pricing do not call each other.

The accepted preservation behaviour is EC-10: selections are preserved between Customization and Product information screens; if selections are lost, the user is informed and may select them again.

Validation (ASR-04) is final: the server validates a configuration and returns the problems found; the browser only shows them. Selections are kept in memory only and return to defaults after a reload (BR-19).

### 6.4 Pricing

- **Main responsibility:** Centralize customized Product price calculation using the final PRD pricing rules (BR-15).
- **Inputs:** Product/base-price information, customization selections, Amount, and the Product's prices and surcharges from the catalogue.
- **Outputs:** Configured package price for presentation and Cart review.
- **Owns:** The logical responsibility for configured price calculation.
- **Does not own:** Product catalogue maintenance, user interface presentation, customization selection state, Cart contents, or payment processing. Pricing does the arithmetic for line total and subtotal when the Cart check gives it the lines and quantities; the Cart check decides which lines count.
- **Interactions:** Receives configuration and relevant pricing data; supplies calculated configured-price information to the frontend and Cart as needed.

The formula, Amount multipliers (1, 2, 4), and surcharges are final (PRD BR-15 and 6.5). Pricing is the only place that calculates prices; the browser displays the values it receives.

### 6.5 Cart

- **Main responsibility:** Add and review configured Products. In the browser: Cart state, screens, and Local Storage. On the server: a stateless Cart check (ADR-006).
- **Inputs:** Product reference/details needed for review, customization selections, Amount, Cart Quantity, and configured price information as applicable.
- **Outputs:** Cart contents for review, including the information required to distinguish configured packages and their quantity.
- **Owns:** Cart representation, Cart items, and the Cart review responsibility.
- **Does not own:** Product catalogue maintenance, customization selection ownership, pricing rules/calculation, checkout, order placement, payment, delivery, or stock reservation.
- **Interactions:** Receives valid configured-item information from the customer flow; uses Pricing results for displayed configured prices/line totals as applicable; persists Cart contents using Browser Local Storage under ADR-003.

Terminology must remain consistent:
- **Amount:** package size/quantity selected during customization.
- **Cart Quantity:** number of configured packages in the Cart.
- Adding an item to Cart does not place an order or confirm payment.

Cart rules are final (PRD BR-16, BR-17, BR-19): a line is one Product with one exact configuration; Cart Quantity 1–10 per line; at most 20 lines; the same configuration merges into one line. The server check returns each line's status (ok, unavailable, invalid, or no longer offered), its current price, the available subtotal, and the readiness status.

### 6.6 Cross-cutting error handling

Error handling is an architectural concern driven by ASR-03, not a sixth approved functional module.

- Product load failures must show a clear error and retry option (EC-08).
- Filter failures must show an error and allow retry without false success (EC-09).
- Cart-add failures must inform the user, avoid false success, and offer retry (EC-11).
- Frontend and backend responsibilities must communicate operation outcomes accurately.

### 6.6a Accessories (PRD v1.2, ADR-004 Amendment 2)

A separate server module, outside the coffee flow. It lists the twelve accessories (PRD 6.8) and holds no coffee rule. It depends on no other module and no module depends on it. In the browser there is no new module: the Accessories page sits in `app/pages/`, and the Cart module owns accessory lines (add, Cart Quantity, removal, display). Accessory lines are not sent to the Cart check; their line totals are calculated in the browser and added to the server's coffee subtotal (ADR-006 Amendment 1).

### 6.6b Demo Checkout (PRD v1.4, ADR-004 Amendment 3)

No new module. The page `app/pages/CheckoutPage.jsx` (route `/checkout`) composes the `cart` module and `services/api/`. When it opens it sends the coffee lines to `POST /api/cart/check`; the form is shown only when the Cart is ready (or holds only accessory lines). The total is the server's coffee subtotal plus the accessory line totals. The contact details (name, phone, email, address) are checked in the browser (`checkoutForm.js`, ADR-006 Amendment 2), kept only in page state, and never sent or saved (ADR-003 Amendment 3). "Place demo order" empties the Cart and shows a demo confirmation. No server change.

### 6.7 Where each module runs

| Module | Server (Node.js / Express) | Browser (React) |
|---|---|---|
| Product Catalog | Reads and serves Product data and availability from MongoDB. | Shows Product, Taste Information, and Product Details. |
| Filtering | Applies filters to catalogue data. | Collects filter choices; shows results and count. |
| Customization | Option rules and validation. | Selection state across screens; shows messages. |
| Pricing | The only price calculator. | Displays prices. |
| Cart | Stateless check of Cart lines. | Cart state, screens, Local Storage. |
| Accessories (S-12, ADR-004 Amendment 2) | Lists the accessories from MongoDB (`GET /api/accessories`). | The Accessories page (`app/pages/`); accessory lines are held by the Cart module. |

Allowed backend dependencies: Cart → Customization, Pricing, Product Catalog; Customization → Product Catalog; Pricing → Product Catalog; Filtering → Product Catalog. Product Catalog depends on no other module. No module depends on Cart. Customization and Pricing do not depend on each other; the API layer calls them in order.

## 7. Component Communication

### 7.1 React frontend to Express backend

- React.js communicates with Express.js through **REST APIs**.
- **JSON** is the approved data exchange format for these API interactions.
- Frontend API communication services (for example, the `services/api/` folder) are limited to making requests to and handling responses from the backend REST APIs. They must not contain backend business logic, access MongoDB, or bypass the Express API boundary.
- Express handles the backend API boundary and coordinates the application’s backend responsibilities.
- The frontend must not connect directly to MongoDB.
- The frontend must present failures clearly and must not report false success for failed operations.

**Required API operations (ADR-005 Amendments 1, 2 and 4; Amendment 2 holds the exact request and response fields of the first four):**

| Operation | Purpose |
|---|---|
| `GET /api/products` (filter query values) | Browse and filter. |
| `GET /api/products/:productId` | Product information, Taste Information, Product Details, option lists. |
| `POST /api/configurations/quote` | Validate one configuration, check availability, return the package price. |
| `POST /api/cart/check` | Check Cart lines (the whole Cart on recheck; the one new line before adding); return line statuses, current prices, available subtotal, and readiness. Coffee lines only. |
| `GET /api/accessories` | The twelve accessories (ADR-005 Amendment 4); 500 with `ACCESSORIES_LOAD_FAILED` on a server failure. |

An invalid or unavailable configuration is a normal answer (200) listing the problems. Malformed request: 400; unknown Product: 404; server failure: 500, with a JSON error body. No other endpoints, payload fields, or versioning rules may be added without human approval.

### 7.2 Internal backend module communication

- Backend modules communicate through **internal service/function calls** within the same application.
- Module-to-module calls are in-process; they are not REST calls between separately deployed services.
- Module interfaces should respect the ownership boundaries in ADR-004.
- The architecture does not introduce an event broker, message queue, service discovery, or microservice network.

### 7.3 High-level interaction examples

- Product Catalog provides Product information; Filtering applies supported criteria to that information.
- Customization manages user selections and provides configuration information when Pricing or Cart needs it.
- Pricing calculates the configured price under BR-15 and makes the result available to the relevant UI/Cart flow.
- Cart (browser) manages configured items; Cart (server check) asks Customization, Pricing, and Product Catalog for each line's status and price, rather than owning those rules.
- React presents the information and operation outcomes returned through the Express API boundary.

These are responsibility-level interactions, not a specification of API endpoints or concrete function names.

## 8. Data Architecture

**ADR-003 is Accepted.** Data storage is separated by responsibility.

| Data | Owner / responsibility | Approved storage | Persistence behaviour |
|---|---|---|---|
| Product and catalogue information, including price, taste data, option lists, and availability status | Product Catalog | MongoDB | Stored in the application database; changed by the maintainer outside the application. |
| Customization selections | Customization (browser) | Browser memory (React state) | Preserved between screens (EC-10); not kept after a reload (BR-19). |
| Cart contents | Cart | Browser Local Storage | Retained after page reload in the same browser if stored browser data has not been cleared. |
| Accessories (name, description, price, category, availability, photo address) | Accessories (server module) | MongoDB, collection `accessories` (ADR-003 Amendment 2) | Seeded by `npm run seed:accessories`. |
| Cart on another device/browser | Cart persistence boundary | Not supported | No cross-device or cross-browser synchronization. |
| Demo Checkout contact details (name, phone, email, address) | Checkout page (browser) | Page memory only (React state) | Not saved and not sent; gone after the demo order, leaving the page, or a reload (ADR-003 Amendment 3). |

Accessory lines in the same Local Storage key hold `{ lineId, accessoryId, name, price, cartQuantity, type: "accessory", imageUrl }` (ADR-003 Amendment 2). Cart Local Storage holds, per coffee line: a line identifier, the Product identifier and name, the selected Bean Type, Roast Level, grind, Amount, Cart Quantity, and the price shown when the line was added (a snapshot). Because Local Storage is browser-side, the React frontend reads and writes this persisted Cart state; the backend Cart module remains the logical Cart responsibility and does not directly access browser storage.

### Persistence limitations

- Cart data may be lost if the user clears browser storage or uses another browser/device.
- Local Storage does not prove current Product availability, reserve stock, or confirm an order.
- Missing, malformed, or unavailable stored Cart data must not be treated as a successful restoration.
- No account, authentication, order, or payment data model is introduced (the demo Checkout creates no order record).
- Reconciliation is defined (ADR-003 Amendment 1, ADR-006): the Cart check replaces the stored price with the current price and shows "Price updated from Rs. X to Rs. Y"; a Product or option that is no longer offered is flagged and kept for edit or removal, except that a line whose Product is no longer in the catalogue can only be removed (PRD v1.1 BR-17, D3-OI-4).
- If the Cart check cannot be completed, the Cart is shown with "Availability could not be checked" and is not shown as "Ready for confirmation" (EC-21).

## 9. External Systems and Integrations

**No external business services or integrations are included in the current scope.** The only exception is the read-only display services in ADR-005 Amendment 3, which the browser loads for display only:

| Service | Used for | Where | If it cannot be reached |
|---|---|---|---|
| Google Fonts | Playfair Display (headings), Inter (body text) | One `<link>` in `client/index.html` (`display=swap`, `referrerpolicy="no-referrer"`) | Fallback fonts named in the CSS; every screen stays readable |
| Unsplash | Decorative coffee photos on the browse cards, the Product Details image column, the Cart line thumbnails and the Taste Information hero background. (The Home hero uses a bundled team image, ADR-002 Amendment 6.) They are not Product information: PRD 13.1 has no product images. | Fixed URLs in `client/src/modules/catalog/cardImages.js` (`referrerpolicy="no-referrer"`, `loading="lazy"`) | The card keeps its image area; nothing else changes |

Accessory photos (ADR-005 Amendment 4) are either free Unsplash photos, whose addresses are stored in MongoDB and sent by `GET /api/accessories`, or team images served from `client/public/images/`, as is the Accessories hero. These services receive only the ordinary request for a font or image file. No Cart contents, selections, filter values or identifiers are sent, and the server does not use them. The application stores and sends no personal data (BR-20). Lucide React icons are an npm package bundled into the client (ADR-002 Amendment 5), not an external service.

Apart from that exception, the application uses its approved internal stack and data storage arrangement. In particular:

- No external inventory service or inventory-management integration is included.
- No external catalogue service is selected.
- No payment gateway, checkout provider, delivery service, or order-processing integration is included (the demo Checkout uses none).
- No customer account/login service is included.
- No external service is required for the approved Cart persistence decision.

Availability is a status stored in the catalogue and maintained by the catalogue maintainer outside the application (PRD BR-08, BR-09). This is not an inventory integration and not an admin panel.

Any future external integration, any other external service (including another font, image or CDN source), or any change to the communication model requires a new human/team architectural decision and corresponding ADR update.

## 10. System Constraints and Scope Boundaries

### 10.1 In-scope system capabilities

- Browse and filter Products.
- View coffee profile information and Product Details.
- Configure supported Product options.
- Preserve customization selections during relevant navigation.
- Display the configured price.
- Add configured items to Cart and review them.
- Persist Cart contents after reload in the same browser.
- Browse accessories by category and add them to the same Cart (PRD v1.2, FR-11, FR-12).
- Read the About Us page (PRD v1.3, FR-13): static, in `app/pages/`, no API call.
- Use the demo Checkout (PRD v1.4, FR-14): contact details, demo confirmation, no payment, nothing saved.

### 10.2 Explicit exclusions

Do not add architecture or implementation for:

- Real checkout (only the demo Checkout of PRD 6.9 exists).
- Payment processing.
- Real order placement or order confirmation.
- Order tracking.
- Delivery management.
- Customer accounts or login.
- Admin panel.
- Inventory-management software or external inventory integration.
- Reviews, ratings, recommendations, product comparison, saved taste preferences, taxes, fees, and discounts.

The Cart availability recheck (FR-10) must not be interpreted as implementing any of the excluded checkout/order capabilities (CON-07).

### 10.3 Business decisions

There are no open or pending business decisions. Every question in the earlier PRD drafts was closed in PRD v1.4, Section 10 (10.4 covers the accessories, 10.5 the demo Checkout). The architecture applies those decisions: filters (BR-21), validation (BR-14), pricing (BR-15), availability (BR-08 to BR-13), Cart (BR-16, BR-17, BR-19), and data rules (BR-18, BR-20, BR-22).

## 11. Architecture Diagram

The diagram shows one Modular Monolith. The browser holds state (Customization selections and the Cart). The server holds the five modules and applies all rules. React and Express communicate across the REST/JSON boundary; backend modules call each other in-process.

```mermaid
flowchart TB
    User["Coffee drinker"]

    subgraph Browser["Browser: React.js frontend"]
        UI["Screens: Browse, Filters, Product, Customization, Cart"]
        CustState["Customization selections (in memory)"]
        CartState["Cart state"]
        Local[("Local Storage: Cart contents")]
    end

    subgraph Server["Node.js and Express backend: one application"]
        API["Express REST API (JSON), thin routes"]
        Catalog["Product Catalog (incl. availability)"]
        Filtering["Filtering"]
        Customization["Customization (rules and validation)"]
        Pricing["Pricing"]
        CartCheck["Cart (stateless check)"]
    end

    Mongo[("MongoDB: catalogue data and availability")]

    User --> UI
    UI --- CustState
    UI --- CartState
    CartState --- Local
    UI <-->|"REST / JSON"| API

    API --> Filtering
    API --> Catalog
    API --> Customization
    API --> Pricing
    API --> CartCheck

    Filtering -->|"uses"| Catalog
    Customization -->|"option rules"| Catalog
    Pricing -->|"base price, surcharges"| Catalog
    CartCheck -->|"validate lines"| Customization
    CartCheck -->|"current prices"| Pricing
    CartCheck -->|"availability"| Catalog
    Catalog -->|"data access"| Mongo
```

**Diagram interpretation:**

- The frontend is React.js; it talks to the Express backend only through REST/JSON.
- The five modules are logical modules inside one Node.js/Express application. Their folders on the client mirror the module names, but rules run only on the server.
- Customization selections and the Cart live in the browser; the Cart is saved in Local Storage.
- Product/catalogue data and availability status are in MongoDB.
- The Cart check on the server stores nothing.
- No external services, microservices, real checkout, payment, admin panel, or order-placement components exist. The demo Checkout is one browser page that reuses the Cart check.

## 12. ADR References

The six accepted ADRs are the authority for the architectural decisions consolidated here. Relative links assume `architecture.md` is located at the project root alongside the `ADR/` directory.

1. [ADR-001 — Architecture Style](ADR/ADR-001-architecture-style.md) — Accepted Modular Monolith.
2. [ADR-002 — Technology Stack](ADR/ADR-002-technology-stack.md) — Accepted MERN stack; Amendment 5 adds Lucide React icons (client); Amendment 6 adds the bundled Home hero image; Amendment 7 adds the accessory files; Amendment 8 adds the About Us page files; Amendment 9 adds the demo Checkout files.
3. [ADR-003 — Data Persistence](ADR/ADR-003-data-persistence.md) — MongoDB catalogue data and Browser Local Storage Cart persistence; Amendment 2 adds the `accessories` collection and accessory Cart lines; Amendment 3: demo Checkout details are not persisted.
4. [ADR-004 — Component Boundaries](ADR/ADR-004-component-boundaries.md) — Accepted five functional modules and their responsibilities; Amendment 2 adds the separate `accessories` server module; Amendment 3 places the demo Checkout in `app/pages/` (no new module).
5. [ADR-005 — Communication and Integration](ADR/ADR-005-communication-and-integration.md) — REST/JSON frontend-backend communication, internal function calls, no external integration; Amendment 1 lists the API operations; Amendment 2 is the full API contract; Amendment 3 allows read-only display services (Google Fonts, Unsplash) for the UI; Amendment 4 adds `GET /api/accessories` and the accessory photos; Amendment 5: the demo Checkout adds no operation.
6. [ADR-006 — Responsibility Split and Cart Revalidation](ADR/ADR-006-responsibility-split-and-cart-revalidation.md) — the server applies all business rules; the browser holds state; a stateless Cart check rechecks availability and prices; Amendment 1 lets the browser total the accessory lines; Amendment 2 puts the demo Checkout form checks in the browser.

ADR-002, ADR-003, ADR-004, and ADR-005 each end with an **Amendment 1** that records supporting tools, final PRD effects, module placement, and API operations. ADR-002 and ADR-005 also have an **Amendment 2** (project set-up details; full API contract) that came out of the validation run described in the process evidence. ADR-002 Amendments 3 to 6 record default values, the D4 project documents, Lucide React icons and the bundled Home hero image; ADR-005 Amendment 3 records the read-only display services for the UI.

---

## Architecture Consistency Notes

- This document does not change any Accepted ADR decision. It adds ADR-006 and the amendments listed in section 12.
- Constraint IDs CON-01 to CON-09 and requirement IDs (FR, BR, EC, NFR) follow PRD v1.4.
- The five coffee modules remain internal modules of one Modular Monolith; the only other module is the separate `accessories` module (ADR-004 Amendment 2).
- The MERN stack is selected by ADR-002, not by the PRD.
- All ASRs (ASR-01 to ASR-10) are final; there are no pending or candidate ASRs.
- The architecture applies the final catalogue, pricing, availability, and Cart rules from PRD v1.4.
- The scope ends at Cart review plus the demo Checkout (PRD v1.4); Accessories (PRD v1.2) are browse-and-add only; no real payment or order feature has been added.

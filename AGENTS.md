# Coffee Craft — `AGENTS.md`

## Purpose

This file gives future AI coding agents practical instructions for working on Coffee Craft without changing the team's approved architecture or changing the final business rules in the PRD.

**Before making any code change, read:**

1. `PRD.md` — the final validated PRD (Version 1.4): requirements, business rules, sample catalogue, worked examples, edge cases, and acceptance criteria.
2. `architecture.md` — the consolidated architecture.
3. All six Accepted ADRs in `ADR/` (ADR-002 to ADR-005 each have an Amendment 1, and several ADRs have later amendments; read them all):
   - `ADR-001-architecture-style.md`
   - `ADR-002-technology-stack.md`
   - `ADR-003-data-persistence.md`
   - `ADR-004-component-boundaries.md`
   - `ADR-005-communication-and-integration.md`
   - `ADR-006-responsibility-split-and-cart-revalidation.md`

These documents are the project context. Do not rely on this file alone when making a significant change.

---

## 1. Project Overview

Coffee Craft is an online coffee store that helps coffee drinkers understand coffee products and choose products according to their preferences.

The current customer journey covers:

- Browsing coffee Products.
- Filtering Products by Bean Type, Roast Level, Strength, and available-only.
- Viewing coffee profile information and Product Details.
- Configuring supported Product options.
- Viewing the configured price.
- Adding valid, available configured items to the Cart, managing the Cart, and rechecking availability and prices.
- Browsing accessories (cups, brewing tools, grinders, kettles, scales, gift sets) and adding them to the same Cart (PRD v1.2, section 6.8).
- A demo Checkout: from a ready Cart, entering name, phone, email and address and placing a demo order, with no payment and nothing sent or saved (PRD v1.4, section 6.9).

The approved prototype reference flow is:

**Home → Filters → Coffee Selection → Customization → Taste Information → Product Details → Cart**

This is a reference flow, **not** a requirement to force users through a single linear sequence.

The current product boundary ends at **Cart addition and review**, followed only by the **demo Checkout** (PRD 6.9). Adding an item to the Cart is not an order, purchase, payment, or confirmation of purchase, and a demo order is a screen message only.

---

## 2. Source-of-Truth and Decision Rules

### 2.1 Follow the approved architecture

The architecture is governed by the six Accepted ADRs (with their amendments). `architecture.md` consolidates those decisions.

- Follow Accepted ADRs for architecture, technology, persistence, module boundaries, and communication.
- Use `architecture.md` for the overall system structure and interactions.
- Use the PRD for product requirements, terminology, edge cases, and business rules, while respecting its approval status.
- Do not reinterpret an architectural decision based on personal preference or convenience.

### 2.2 PRD status

The PRD is **final (Version 1.4)**. Every business rule in it is decided and must be implemented exactly as written:

- Filters (BR-21), option validation (BR-14), pricing (BR-15), availability (BR-08 to BR-13), Cart rules (BR-16, BR-17, BR-19), product data rules (BR-18, BR-22), the demo Checkout (BR-26, BR-27), and the NFR targets (NFR-01 to NFR-07).
- The sample catalogue in PRD section 6.5 is the catalogue to seed into MongoDB. The worked examples in PRD section 9.1 are the expected values for tests.
- Do not change a rule, a number, a product, a price, or a message text because you prefer something else.
- If something you need is **not** in the PRD, do not guess. Stop and ask the human team. If useful, explain the alternatives and what each would affect.

### 2.3 Resolve conflicts safely

If the PRD, architecture, ADRs, existing code, or a user request appear to conflict:

1. Identify the exact conflict and the affected requirement/ADR.
2. Do not silently choose one interpretation.
3. Ask the human team to resolve it before implementing a consequential change.
4. If the team approves an architectural change, update the relevant ADR and `architecture.md` as part of that approved change. Update this file if the agent instructions also need to change.

A coding request does not automatically authorize changing an Accepted ADR.

---

## 3. Technology Stack and Architecture Style

### Approved architecture

Coffee Craft is a **Modular Monolith**:

- One application.
- One application-level architecture and lifecycle.
- Five well-defined internal functional modules.
- No independently deployed business services.

### Approved MERN stack

| Technology | Role |
|---|---|
| **React.js** | Frontend user interface |
| **Node.js** | Backend JavaScript runtime |
| **Express.js** | Backend framework and REST API handling |
| **MongoDB** | Product and catalogue data storage |

**Browser Local Storage** is separately approved for Cart persistence by ADR-003. It is not a replacement for MongoDB's catalogue role.

### Approved supporting tools (ADR-002 Amendment 1)

| Need | Tool |
|---|---|
| Frontend build and dev server | Vite (with `@vitejs/plugin-react`) |
| Frontend routing | React Router |
| Frontend state | React state with Context and `useReducer` |
| Database access (backend only) | Mongoose |
| Tests | Vitest (frontend and backend); Supertest for API tests |
| Language | Plain JavaScript (no TypeScript) |
| Styling | Plain CSS or CSS Modules (no CSS framework, no UI component library) |
| Configuration | `dotenv`; `cors` for local development |
| Icons (client only) | Lucide React (`lucide-react`), decorative next to text, `aria-hidden` (ADR-002 Amendment 5) |

Do not introduce or replace frameworks, databases, runtimes, state libraries, API styles, build tools, or any other dependency that is not in this table without human approval. No hosting platform is needed beyond running locally.

### Project structure (follow this; do not invent another)

```
coffee-craft/
  PRD.md  architecture.md  AGENTS.md  ADR/
  Architecture_Process_Evidence.md   Deliverable 3 record: ASRs, alternatives, AI validation rounds (read-only history)
  plan.md                      Living plan: slices, order, dependencies, criteria, status (ADR-002 Amendment 4)
  docs/                        Process documents only: workflow-evidence.md, contribution-log.md, final-report.md
  client/                      React app (Vite)
    src/
      app/                     App shell and routes (React Router), "Page not found"
        pages/                 Composed screens, including AccessoriesPage.jsx/.css and accessorySort.js (S-12), AboutPage.jsx/.css (S-13), CheckoutPage.jsx/.css and checkoutForm.js (S-14)
      modules/
        catalog/               Browse, Product, Taste Information, Product Details screens
        filtering/             Filter panel
        customization/         Customization screen and selection state (context)
        pricing/               Price display components (display only)
        cart/                  Cart screens, Cart state, Local Storage service
      services/api/            REST calls only (no business logic)
      shared/                  Shared UI components and currency formatting (Rs.)
    public/images/             Team images served as they are (Accessories hero, accessory photos) (ADR-002 Amendment 7)
  server/
    seedAccessories.js         Seeds and exports the twelve accessories (npm run seed:accessories)
    src/
      app.js  server.js
      api/                     Routes and controllers (thin)
      routes/accessories.js    GET /api/accessories (ADR-005 Amendment 4)
      models/Accessory.js      Accessory model, collection "accessories" (ADR-003 Amendment 2)
      modules/
        catalog/  filtering/  customization/  pricing/  cart/     (each module: service file(s))
        accessories/           Separate accessories module (ADR-004 Amendment 2)
      db/                      Mongoose connection, Product model, seed script (six-Product catalogue)
      config/
    tests/
```

Rules for this structure:
- Client module folders and server module folders use the same five names. The server also has the separate `accessories` module (ADR-004 Amendment 2); the client has no accessories module (the page is in `app/pages/`, accessory lines belong to `cart`).
- Business rules (validation, pricing, availability) exist **only** in `server/src/modules/`. Client `pricing/` and `customization/` folders display results and hold state; they do not decide validity or calculate prices. The one browser-side check is the demo Checkout contact form (`app/pages/checkoutForm.js`, PRD BR-27, ADR-006 Amendment 2), because those details never reach the server.
- `api/` routes and controllers only parse the request, call module services, and return the response. They contain no business rules.
- Server module dependencies: Cart may use Customization, Pricing, and Catalog; Customization, Pricing, and Filtering may use Catalog; Catalog uses no other module; no module uses Cart; Customization and Pricing do not use each other.
- Allowed extra files (ADR-002 Amendment 2): `.gitignore`, `README.md`, `MANUAL_TESTS.md` at the root; also `Architecture_Process_Evidence.md` at the root (the Deliverable 3 process record, approved by the team on 21 Nov 2026; `architecture.md` and ADR-005 Amendment 2 refer to it); `package.json` in `client/` and `server/`; `vite.config.js`, `index.html`, `src/main.jsx`, `vitest.config.js`, `server/.env.example`; per-module `index.js`, `catalogRepository.js`, `amountMultipliers.js`, `requestValidation.js`, `errorHandler.js`, `routes.js`, `seedProducts.js`, `seed.js`; small components, hooks, and `shared/` subfolders (`components`, `hooks`, `format`, `styles`). Also `client/src/modules/catalog/cardImages.js` for the decorative Unsplash photo URLs (ADR-005 Amendment 3), and `client/src/app/pages/home-hero.jpeg`, the bundled Home hero image (ADR-002 Amendment 6).
- Project documents (ADR-002 Amendment 4): `plan.md` at the root; `docs/workflow-evidence.md`, `docs/contribution-log.md` and `docs/final-report.md`. Commit each meaningful change to `plan.md` on its own, with its version number at the top, because the Git history is the plan history. These documents record the plan and the process and never override `PRD.md`, `architecture.md` or the ADRs. Put no code, tests, data or configuration in `docs/`.
- The workspace itself is the project root; do not create a nested `coffee-craft/` folder. The fixed explanation text lives in `client/src/modules/catalog/optionExplanations.js`. `routes.js`, `requestValidation.js`, `errorHandler.js`, and controllers sit in `server/src/api/`. File names are `<module>Service.js` (server), `db/connection.js`, `db/productModel.js`, `db/seedProducts.js`, `db/seed.js`, `config/index.js` (see ADR-002 Amendment 2).
- Do not add new top-level folders (other than `docs/`, ADR-002 Amendment 4) or new modules beyond `accessories` (ADR-004 Amendment 2).
- Client modules may import only from `shared/`, `services/api/`, and their own folder, with one exception: `cart` may import `customization` and `pricing` display components (editing a line opens Customization). `app/` is the only place that composes everything: screens that need parts from several modules live in `app/pages/` and pass data as props (for example the Customization screen shows the price from `pricing` and the Cart Quantity control and Add to Cart button from `cart`). The Cart Quantity control belongs to the `cart` module; the quote hook belongs to `customization`. Client code never imports from the server.
- Each server module is used by other modules only through its `index.js`; only `catalogRepository.js` imports the Product model, and only `accessoryRepository.js` imports the Accessory model.
- Routes: `/` Home and Coffee Selection (Product list with filters), `/accessories` (S-12), `/about` (S-13, static), `/checkout` (S-14, demo Checkout), `/products/:productId`, `/products/:productId/customize` (with `?lineId=` to edit a Cart line), `/products/:productId/taste`, `/products/:productId/details`, `/cart`, and `*` for "Page not found".

---

## 4. Project Scope

### 4.1 Current in-scope capabilities

Work only on the requested part of the current browsing-to-Cart flow:

- Product browsing and approved filtering.
- Coffee profile information and Product Details.
- Product customization using supported options.
- Preservation of customization selections during relevant navigation.
- Configured-price display.
- Cart addition and review.
- Same-browser Cart persistence after reload.
- Accessories: browse by category, sort, and add to the Cart (PRD v1.2, FR-11, FR-12).
- About Us page (PRD v1.3, FR-13): static facts from the PRD only; do not invent history, claims or people.
- Demo Checkout (PRD v1.4, FR-14, BR-26, BR-27): full name, phone, email and address, checked in the browser and kept in page memory only; "Place demo order" empties the Cart and shows the demo confirmation (ADR-002 Amendment 9, ADR-003 Amendment 3, ADR-004 Amendment 3, ADR-005 Amendment 5, ADR-006 Amendment 2).

### 4.2 Explicitly out of scope

Do **not** implement or introduce:

- Real checkout (only the demo Checkout of PRD 6.9 is allowed).
- Payment processing or payment gateway integration, and any card or payment field.
- Real order placement, order confirmation, or order processing; sending or saving the demo Checkout details (server, MongoDB, Local Storage).
- Delivery management or delivery tracking.
- Customer accounts, login, or authentication.
- Admin panel.
- Inventory-management software.
- External inventory integration.
- Cross-device or cross-browser Cart synchronization.
- Reviews, ratings, recommendations, or product comparison unless separately approved.

The Cart availability recheck (FR-10) only shows whether the Cart is ready for confirmation. The demo Checkout uses that status; it does **not** authorize implementing real checkout, payment, or order placement (CON-02, CON-07).

---

## 5. Module Responsibilities and Boundaries

Keep these five modules distinct. They are **logical modules inside the same application**, not microservices. Rules run on the server; the browser holds state and shows results (ADR-006).

### 5.1 Product Catalog

**Owns:**
- Product and catalogue information.
- Product Details.
- Availability status of each Product and each option (set by the maintainer in the catalogue data; there is no admin panel).
- The logical source of consistent Product information.

**Must not take ownership of:**
- Filtering logic as a separate responsibility.
- User customization state.
- Cart representation or Cart Quantity.
- Pricing rules/calculation.
- Checkout or inventory management.

Do not invent missing Product information. Present only approved or available values.

### 5.2 Filtering

**Owns:**
- Applying the filter criteria (PRD BR-21) to Product catalogue information.
- Producing matching Products for presentation.

**Must not take ownership of:**
- Product catalogue source data.
- Product Details.
- Customization state.
- Pricing.
- Cart data.

The filters are final: Bean Type, Roast Level, Strength (Mild 1–2, Medium 3, Strong 4–5), and available-only (PRD BR-21). Do not add other filters.

### 5.3 Customization

**Owns:**
- The option rules and validation of a configuration (server): required, supported, available (PRD BR-14).
- The user's selections for Bean Type, Roast Level, grind, and Amount, held in browser memory and kept across screens (client).
- Handing the current configuration to the API calls (quote and Cart check) when needed. Customization does not call Pricing or Cart.

**Must not take ownership of:**
- Product catalogue source data.
- Pricing rules or authoritative price calculation.
- Cart Quantity.
- Cart line-total responsibility.
- Order/payment processing.

**Accepted EC-10 behavior:** preserve selections when the user moves between Customization and Product information screens. If selections are lost, inform the user and allow reselection.

Do not assume that every temporary screen state must be stored in Local Storage. ADR-003 approves Local Storage for Cart contents; it does not prescribe a frontend state-management library.

### 5.4 Pricing

**Owns:**
- The logical responsibility for calculating configured Product prices using the PRD pricing rules (BR-15).

**Must not take ownership of:**
- Product catalogue maintenance.
- Customization selection state.
- Cart contents or Cart representation.
- Payment processing.

Pricing does the arithmetic for line total (package price × Cart Quantity) and subtotal when the Cart check passes it the lines; the Cart check decides which lines count. The browser never multiplies or adds prices.

The pricing formula, Amount multipliers, and surcharges are final (PRD BR-15 and 6.5). Pricing is the **only** place that calculates prices. Read prices and surcharges from catalogue data; do not hard-code product prices in code. Prices are whole rupees.

### 5.5 Cart

**Owns:**
- Cart item representation, adding, review, Cart Quantity changes, editing, and removal (client).
- Cart contents and their browser-side persistence in Local Storage (client).
- The stateless Cart check on the server: validate lines, recheck availability, recalculate prices, return line statuses, available subtotal, and readiness. It stores nothing.
- The rules in PRD BR-16 (line identity, merging, Cart Quantity 1–10, at most 20 lines) and BR-17.

**Must not take ownership of:**
- Product catalogue maintenance.
- Customization selection ownership.
- Pricing rules/calculation.
- Checkout, order placement, payment, delivery, or stock reservation.

Keep these terms distinct:

- **Amount:** package size/quantity selected during customization.
- **Cart Quantity:** number of configured packages in the Cart.

Do not treat Cart addition as an order or purchase confirmation.

### 5.6a Accessories (PRD v1.2, ADR-004 Amendment 2)

**Owns (server):** the accessory list from the `accessories` collection (`GET /api/accessories`). It uses no other module and no module uses it.

**Browser:** the Accessories page (`app/pages/AccessoriesPage.jsx`) shows the list, the category tabs and the sort. The `cart` module owns accessory lines: adding (the same accessory adds 1, at most 10), Cart Quantity, removal and display. Accessory lines are not sent to `POST /api/cart/check`; their line total is price × Cart Quantity, added to the server's coffee subtotal (PRD BR-24, BR-25; ADR-006 Amendment 1). Accessories are not Products: never give them Bean Type, Roast Level, grind, Amount or customization.

### 5.6 Error handling is cross-cutting

Error handling is **not** a sixth functional module. Handle operation outcomes clearly across the frontend, API boundary, and relevant modules while preserving the five approved module boundaries.

---

## 6. Dependency and Communication Rules

### 6.1 Frontend-to-backend boundary

- React communicates with Express through **REST APIs using JSON**.
- Frontend API communication services (for example, a `services/api/` folder) must only make requests to and handle responses from the backend REST APIs.
- Do not put backend business logic in frontend API services.
- Do not access MongoDB or any backend database directly from the frontend.
- Keep database access on the backend.
- Do not introduce GraphQL, WebSockets, message brokers, or another API style without a new human-approved architectural decision.
- **Read-only display services (ADR-005 Amendment 3):** the browser may load only these from outside the application, for display only:
  - **Google Fonts** (Playfair Display for headings, Inter for body text), through one `<link>` in `client/index.html` with `display=swap` and `referrerpolicy="no-referrer"`. The CSS names fallback fonts, so every screen stays readable without them.
  - **Unsplash** photos only on the browse cards, the Product Details image column, the Cart line thumbnails and the Taste Information hero background (same photo as the card; the Taste hero photo is decorative, `alt=""`, `alt="Roasted coffee beans"`; `app/` passes the photo function to the Cart screen as a prop, because `cart` does not import `catalog`). They are fixed `images.unsplash.com` URLs in `client/src/modules/catalog/cardImages.js`. Each URL sits next to its Unsplash page. Images use `referrerpolicy="no-referrer"` and `loading="lazy"`, inside a fixed image area that keeps the layout when an image fails.
- The photos are **decorative, not Product information** (PRD 13.1 has no product images). Do not store their URLs in MongoDB or send them through the API. Use generic `alt` text (for example "Roasted coffee beans"), never "a picture of {Product}".
- No request to these services carries application data (Cart, selections, filters, identifiers). No other external service, CDN script, analytics or tracking is allowed. The app must work completely when they cannot be reached; only the look may change.

### 6.2 Backend module communication

- Backend modules communicate through **internal service/function calls** within the same application.
- Do not call one backend module through a network API as if it were a separate service.
- Do not introduce microservices, service discovery, queues, or distributed infrastructure.
- Respect module ownership. A module may request information or behavior from another module, but should not silently take over its responsibility or directly modify another module's owned data.

### 6.3 API conventions

Follow existing API conventions when they are present. For new API work:

- Use REST resource-oriented routes and appropriate HTTP methods.
- Use JSON for request and response data.
- Use appropriate HTTP status codes for success, client errors, and server errors.
- Keep route/controller handling focused on the API boundary; delegate business responsibility to the relevant module.
- Keep request and response contracts consistent across related endpoints.
- Follow the full API contract in ADR-005 Amendment 2 (field names, values, problem codes, statuses) and use only the five operations in ADR-005 Amendments 1 and 4 (`GET /api/accessories` is the fifth; `GET /api/products`, `GET /api/products/:productId`, `POST /api/configurations/quote`, `POST /api/cart/check`). Invalid or unavailable configurations are a normal 200 answer with a list of problems; malformed requests return 400, unknown Products 404, server failures 500, with a JSON error body `{ "error": { "code", "message" } }`. Do not add other endpoints, an API version prefix, or a different response shape without approval.
- Do not return a success response when the underlying operation failed.
- Do not expose database credentials, internal stack traces, or sensitive server details in API responses.

---

## 7. Data Storage and Persistence Rules

### 7.1 MongoDB

MongoDB stores **Product and catalogue information**.

- Access MongoDB from the backend only.
- Keep catalogue ownership within Product Catalog.
- Do not move Cart contents into MongoDB.
- Do not use MongoDB to introduce account, order, payment, delivery, or inventory-management data models.
- Do not fabricate missing Product fields or catalogue values. The Product record fields are in PRD 13.1; mandatory fields are listed in PRD BR-18.
- Seed the six-Product catalogue from PRD 6.5, including the seed availability (Decaf Smooth unavailable; Highland Single Origin Dark Roast unavailable).
- MongoDB also holds the twelve accessories (PRD 6.8) in their own collection, `accessories` (ADR-003 Amendment 2), seeded with `npm run seed:accessories`. Their `imageUrl` is a free Unsplash photo (credited in `server/seedAccessories.js`) or a team image under `/images/` (ADR-005 Amendment 4).

### 7.2 Browser Local Storage

Browser Local Storage stores **Cart contents**.

- Cart contents must survive a page reload in the same browser when stored browser data has not been cleared.
- Cart contents are not synchronized across devices or browsers.
- The React frontend reads and writes browser Local Storage because it is browser-side storage.
- The backend Cart module remains the logical Cart responsibility; it does not directly access browser Local Storage.
- Accessory lines use the same key: `{ lineId, accessoryId, name, price, cartQuantity, type: "accessory", imageUrl }` (ADR-003 Amendment 2); a damaged accessory line makes the saved Cart unreadable, like a coffee line.
- Persist per coffee Cart line: line identifier, Product identifier and name, Bean Type, Roast Level, grind, Amount, Cart Quantity, and the configured package price shown when added (a snapshot only). The line identifier is `crypto.randomUUID()`; use one Local Storage key, `coffeeCraftCart`. Filter choices are kept in the page address, not in Local Storage.
- Do not store passwords, authentication tokens, payment details, the demo Checkout contact details, or other sensitive data in Local Storage.
- Treat Local Storage as user-controlled and potentially missing, malformed, stale, or cleared.
- Do not claim that restored Cart data proves current Product availability, reserves stock, or confirms an order.
- If stored Cart data cannot be read safely, do not report a successful restoration. Handle the issue clearly and avoid silently corrupting or inventing Cart contents.

Reconciliation is defined: on every Cart check the server returns the current price and status; replace the stored price, show "Price updated from Rs. X to Rs. Y" when it changed, and keep flagged lines for edit or removal (PRD BR-17), except that a line whose Product is no longer in the catalogue shows no "Edit" and can only be removed (PRD v1.1 BR-17, D3-OI-4). Customization selections that are not yet in the Cart are not stored in Local Storage.

---

## 8. Frontend Development Rules

- Use React.js and follow the existing project conventions.
- Keep UI components focused and understandable for a student team.
- Separate presentation concerns from business responsibilities where practical.
- Keep Product Catalog, Filtering, Customization, Pricing, and Cart responsibilities clear in the frontend as well as the backend.
- Do not put direct MongoDB access or database credentials in frontend code.
- Use only the approved tools (section 3). Do not add a state library, CSS framework, UI component library, or other dependency without approval.
- Never calculate a coffee price or decide whether a configuration is valid or available in the browser. Show what the server returns. The only exception is accessory lines: their line total and their part of the subtotal (ADR-006 Amendment 1).
- On the Customization screen, for a field with several supported options, show every option of that category; options missing from the Product's list are labelled "Not offered" and, if chosen, the server's message is shown and Add to Cart is blocked (PRD BR-14(i)). A field with one option is shown as fixed with no alternatives. The full category lists live in `optionExplanations.js` and are display text only.
- "Save changes" on an edited Cart line first checks that one line with `POST /api/cart/check` (same `lineId`); only if it is `ok` does the line replace or merge (ADR-005 Amendment 2, rule 9).
- Follow the default values in ADR-002 Amendment 3 (ports, collection name, saved-Cart format, test mocking).
- Follow NFR-04 (360px and 1280px, no horizontal scrolling) and NFR-06 (keyboard use, visible focus, text labels, no information by colour alone, alt text).
- Follow the approved prototype flow as a reference, while allowing the navigation behavior already supported by the requirements.
- Preserve customization selections across Customization and Product information navigation (accepted EC-10).
- Clearly distinguish loading, success, empty, and error states.
- Do not display false success after a failed request.
- Do not invent coffee taste, strength, Product Details, filter options, defaults, or availability values when the source data is missing.
- Use the exact Product names, prices, and message texts defined in the PRD, especially Appendix A (for example "Light Roast is not offered for Espresso Blend", "Price updated from Rs. X to Rs. Y"). Show money as "Rs. 1,200".

---

## 9. Backend Development Rules

- Use Node.js and Express.js.
- Keep the backend within the single Modular Monolith application.
- Keep the five approved functional modules separate by responsibility.
- Route/API handling should coordinate requests and delegate business work to the responsible module.
- Keep MongoDB access on the backend and within the Product Catalog data responsibility.
- Use internal function/service calls for backend module communication.
- Validate incoming API data sufficiently to prevent malformed requests and protect data integrity. Do not use basic technical input validation as an excuse to invent business rules.
- Implement validation, pricing, availability, and Cart-check rules exactly as in the PRD. All three of them live only on the server.
- Do not add Product options, rules, or fields that are not in the PRD.
- Keep errors understandable at the API boundary and avoid leaking internal implementation details.
- Do not add external integrations or separate services. The read-only display services in ADR-005 Amendment 3 (Google Fonts, Unsplash) are loaded by the browser only; the server uses no external service.

---

## 10. Naming and Coding Conventions

First inspect the repository and follow its established conventions. Do not perform a broad naming or formatting rewrite just to match personal preferences.

If the repository has no convention yet, use these simple defaults:

| Item | Convention |
|---|---|
| React component names | `PascalCase` |
| React component filenames | Match the component name, using the repository's existing file extension |
| Variables and functions | `camelCase` |
| Constants | `UPPER_SNAKE_CASE` for true shared constants; otherwise follow local conventions |
| Custom React hooks | `use` + descriptive `camelCase`, such as `useCart` |
| Module names in documentation | Use the exact approved names: Product Catalog, Filtering, Customization, Pricing, Cart |
| API resource paths | Lowercase, resource-oriented names; follow existing route conventions |

Additional rules:

- Choose descriptive names related to Coffee Craft's ubiquitous language.
- Use **Product**, **Bean Type**, **Roast Level**, **Taste Information**, **Product Details**, **Customization**, **Amount**, **Cart Quantity**, and **Cart** consistently.
- Do not use “Bean Variety” in place of “Bean Type.”
- Do not use “Amount” to mean Cart Quantity.
- Avoid abbreviations that make the code difficult for new team members to understand.
- Do not introduce TypeScript or convert JavaScript to TypeScript without human approval.
- Do not introduce a new formatting, linting, or naming tool without approval.

---

## 11. Error Handling and Validation

### 11.1 Failure behavior

Implement all edge cases EC-01 to EC-21 in the PRD. In particular:

| Case | Required behavior |
|---|---|
| **EC-08 — Product information load fails** | Show a clear error and a retry option. |
| **EC-09 — Filtering fails** | Show an error and allow retry; do not show false success. |
| **EC-11 — Cart-add action fails** | Inform the user, do not show false success, and offer retry. |
| **EC-10 — Customization state during navigation** | Preserve selections; if they are lost, inform the user and allow reselection. |
| **EC-12 / EC-18 — Reload; unreadable saved Cart** | Restore the Cart from Local Storage; if it cannot be read, start empty and tell the user. |
| **EC-13 / EC-19 / EC-21 — Cart recheck** | Flag unavailable lines with the reason, show price changes, show "Needs attention" or "Ready for confirmation"; if the check fails, show "Availability could not be checked" with retry. |

### 11.2 Validation rules

All validation, pricing, and availability rules are final (PRD BR-14, BR-15, BR-08 to BR-13) and are applied on the server.

- A selection that is not listed for the Product is **invalid**; name the option and the Product.
- A supported option that is currently unavailable is **unavailable**, not invalid.
- A missing required selection must be named; the configuration is not complete (EC-15).
- A Cart that cannot be checked must not be shown as "Ready for confirmation" (EC-21).
- For malformed technical input (wrong data types, missing `productId`, out-of-range numbers) reject the request with 400. An absent, null, or empty required **selection** (Bean Type, Roast Level, grind, Amount) is not malformed: answer 200 with a `MISSING_SELECTION` problem. Keep technical validation separate from the business rules above.
- Do not invent extra rules, taxes, fees, discounts, rounding, or substitutions.
- If you need a rule that is not in the PRD, ask the team.

### 11.3 General error principles

- Make errors understandable and actionable where possible.
- Preserve user selections and Cart data when safely possible.
- Avoid silent failure, silent substitution, or false success.
- Do not invent a recovery behavior that changes Product options or removes Cart items without approval.
- Log useful diagnostic information on the backend without exposing secrets or sensitive internals to users.

---

## 12. Security and Data Integrity

Apply basic secure coding practices while respecting the approved architecture:

- Never commit credentials, passwords, API keys, or database connection secrets.
- Keep secrets and environment-specific configuration out of source code; ask the team to approve configuration conventions if none exist.
- Do not expose MongoDB directly to the browser.
- Validate and safely handle incoming data on the backend.
- Avoid unsafe MongoDB query construction and injection-prone patterns.
- Render user-controlled text safely; do not bypass React's normal escaping without a reviewed reason.
- Do not store sensitive information in Local Storage.
- Treat Cart data in Local Storage as untrusted input; validate its shape before use.
- Do not add authentication or authorization flows: authentication/customer accounts are outside the approved scope and no authentication mechanism has been selected.
- Do not add payment, order, delivery, or inventory data. The demo Checkout contact details stay in page memory only.
- Do not claim that Local Storage data is secure, authoritative, or synchronized.

---

## 13. Testing Expectations

The approved test tools are Vitest (frontend and backend) and Supertest (API tests). Do not add other test tools without approval.

When working on code:

- Add or update tests for the behavior changed, using the project's existing test conventions.
- Test module responsibilities without collapsing the module boundaries.
- Test Product information handling so missing information is not fabricated.
- Test filtering against the PRD criteria (AC-02 gives exact expected results).
- Test accepted customization state preservation across relevant navigation.
- Test Cart persistence after reload in the same browser.
- Test malformed or unavailable Local Storage data does not produce a false successful restore.
- Test API failure paths for Product loading, filtering, and Cart addition, including the no-false-success behavior.
- Test REST/API behavior and backend module behavior at the appropriate level for the existing project.
- Test the NFR targets as written in the PRD: NFR-02 (timing of 20 actions) and NFR-04 (viewport widths) by the manual steps in `MANUAL_TESTS.md`.
- Write tests from the PRD worked examples (PRD 9.1: Examples 1 to 8) and the acceptance checks AC-AV, AC-CU, and AC-CA; expected values must match exactly.

If a test cannot be automated (components, layout, accessibility, usability), add the manual steps to `MANUAL_TESTS.md`. API tests use the seed data in place of MongoDB (ADR-002 Amendment 2); no DOM test library is used.

---

## 14. Handling Missing or Unclear Requirements

There are no proposed, pending, or open requirements in PRD v1.4. Section 10 of the PRD (including 10.3, the questions found during the build, 10.4, the accessories, and 10.5, the demo Checkout) records the decision for every earlier open question.

If a task needs something that is not in the PRD, the architecture, or the ADRs:

1. Say exactly which requirement or rule is missing.
2. Do not guess and do not invent business behaviour.
3. Ask the human team, and offer the alternatives with their effects.
4. When the team decides, the PRD (new version) and, if needed, the architecture and an ADR are updated before you implement it.

## 15. Before Modifying Existing Code

Before editing:

1. Read this file, `architecture.md`, the relevant ADRs (including their amendments), and the related PRD requirement, business rule, and edge case.
2. Inspect the existing code, module boundaries, package scripts, tests, and naming conventions.
3. Identify which approved module owns the change.
4. Check that the requested behavior matches the PRD.
5. Check whether the change requires a new dependency, API endpoint, data model, or architectural decision.
6. If the task is ambiguous or conflicts with an ADR, ask before making a consequential change.

While editing:

- Make the smallest coherent change that satisfies the requested behavior.
- Do not perform unrelated refactoring.
- Do not move responsibilities between modules for convenience.
- Do not add extra features, modules, services, integrations, or dependencies.
- Do not change existing API contracts or persisted data formats without checking their callers and obtaining approval when the change is consequential.
- Do not overwrite or remove user/team work unrelated to the task.

After editing:

1. Run the relevant existing tests and checks.
2. Report what changed and which module responsibilities were affected.
3. Report tests/checks run and their results.
4. Clearly identify assumptions, questions for the team, or tests that could not be run.
5. If the implementation revealed an architecture gap, recommend a documentation/ADR update rather than silently changing the architecture.

---

## 16. Architecture Change and Human Approval

A human team decision is required before:

- Changing the Modular Monolith architecture or splitting modules into services.
- Changing the MERN stack or adding another framework/database/runtime.
- Changing MongoDB or Local Storage responsibilities, or moving a business rule from the server to the browser.
- Moving Cart persistence to the backend or adding cross-device synchronization.
- Changing REST/JSON communication, or introducing external integrations or external services other than the read-only display services in ADR-005 Amendment 3. This includes adding another font, image or CDN source, or using those services for anything but display.
- Adding or changing the five approved module boundaries or the dependency directions in section 3.
- Adding real checkout, payment, orders, delivery, accounts/login, admin, or inventory-management features, or changing the demo Checkout so that it sends or saves the contact details.
- Changing any final PRD rule (pricing, availability, validation, Cart, filters), the sample catalogue, or a message text.
- Adding an API endpoint, a new module, or a new top-level folder.
- Adding a dependency or tool not already approved by the team.

For a proposed architecture change, explain the need, affected ASRs/modules, alternatives, and trade-offs. The team should record an approved decision in an ADR and update `architecture.md` before the implementation proceeds.

---

## 17. Final Agent Checklist

Before considering a task complete, verify:

- [ ] The change follows `architecture.md` and all relevant Accepted ADRs and their amendments.
- [ ] The change stays within the browsing-to-Cart scope (plus the demo Checkout of PRD 6.9).
- [ ] The five logical modules remain distinct, correctly responsible, and follow the allowed dependency directions.
- [ ] React uses REST/JSON to communicate with Express; frontend code does not access MongoDB.
- [ ] MongoDB is used for Product/catalogue data (including availability), and Local Storage is used for Cart contents only.
- [ ] Cart persistence remains same-browser only; no cross-device synchronization was added.
- [ ] Amount and Cart Quantity remain distinct.
- [ ] EC-10 customization state preservation is respected.
- [ ] EC-08, EC-09, and EC-11 failure behavior does not produce false success.
- [ ] Rules, prices, and messages match the final PRD exactly, and tests use the PRD worked examples.
- [ ] Validation, pricing, and availability are decided only on the server; the browser only shows results.
- [ ] Only the five approved API operations are used (ADR-005 Amendments 1 and 4); the project structure in section 3 is followed.
- [ ] No excluded feature, external integration, framework, or dependency was added (beyond ADR-005 Amendment 3 and ADR-002 Amendment 5).
- [ ] Tests/checks were run where available, and limitations are reported.
- [ ] Any unresolved decision is clearly raised to the human team.

**When uncertain, preserve the approved architecture, avoid inventing business behavior, and ask the team.**

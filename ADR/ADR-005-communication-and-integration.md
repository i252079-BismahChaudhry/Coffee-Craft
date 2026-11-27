# ADR-005: Communication and External Integration Boundaries

## 1. ADR Number and Title

**ADR-005 — Communication and External Integration Boundaries**

## 2. Status

**Status: Accepted**

> **Reading note:** Where the text of this ADR says a rule or tool is "pending", "proposed", "candidate", "open", or "not selected", it is superseded by the final PRD (Version 1.1) and by the Amendments at the end of this ADR. The Amendments and ADR-006 decide.

## 3. Date

**8 November 2026**

## 4. Context

Coffee Craft has a React.js frontend and an Express.js backend under the team-approved MERN technology stack. The application needs a defined communication approach between the browser-based user interface and backend capabilities. Its internal functional modules also need to coordinate while remaining logical modules of one Modular Monolith.

The confirmed ASRs create relevant communication concerns:

- ASR-01 requires accurate Product information to be presented consistently.
- ASR-02 requires customization selections to remain associated with the relevant Product during navigation.
- ASR-03 requires failures in Product information loading, filtering, and Cart addition to be reported accurately, without false success.

The team also needed to decide whether current-scope functionality requires external services. The validated PRD ends at Cart review and excludes checkout, payment, order placement, delivery management, inventory-management software, and external inventory integration.

## 5. Decision

The team has approved the following communication and integration approach:

1. **Frontend-to-backend communication:** The React frontend will communicate with the Express backend through REST APIs.
2. **Data exchange format:** JSON will be used as the data exchange format for these API interactions.
3. **Backend module communication:** Backend modules will communicate through internal service/function calls within the same application.
4. **External integrations:** No external services will be integrated within the current project scope.

The five functional modules remain logical modules of the Modular Monolith. REST APIs define the frontend/backend boundary; they do not make each backend module a separate service.

## 6. Alternatives Considered

| Alternative | Description | Reason not selected |
|---|---|---|
| Direct frontend-to-database access | Allow the React frontend to communicate directly with MongoDB. | Not selected. The team has approved an Express backend API boundary. Direct database access from the frontend would bypass that boundary and blur backend data responsibility. |
| REST APIs with JSON | The React frontend sends requests to the Express backend through REST APIs, with JSON data exchange. | **Selected.** This is the team's approved frontend/backend communication approach. |
| GraphQL or another API style | Use a different API interaction model between frontend and backend. | Not selected because the team explicitly approved REST APIs. No requirement in the current project scope calls for changing that decision. |
| Backend modules communicate over network APIs or messaging infrastructure | Treat internal modules as network-separated components or use a message broker. | Not selected. The modules are internal parts of one Modular Monolith, and the team approved internal service/function calls. |
| Backend modules communicate through internal service/function calls | Coordinate module responsibilities through calls within the same application. | **Selected** for communication between backend modules. |
| Integrate external catalogue, inventory, payment, or other services | Depend on third-party or separately operated services for current functionality. | Not selected. The current project scope does not require external integrations; inventory integration and payment are explicitly excluded. |

## 7. Rationale

REST APIs with JSON provide the agreed interface between the React frontend and Express backend. This keeps the frontend/backend boundary explicit and allows backend responsibilities to remain within the application rather than exposing database access to the browser.

Internal service/function calls are consistent with the Modular Monolith. The five approved functional modules can coordinate without introducing network calls, service discovery, message brokers, or independent deployment boundaries that the project does not require.

The no-external-services decision is consistent with the validated scope. Product/catalogue information is stored in the team's selected MongoDB database (ADR-002 and ADR-003), and the current PRD does not require an external inventory system. The proposed availability rules explicitly state that availability data does not require inventory-management software or an external integration.

The approach also provides a place to handle operation outcomes accurately. Backend responses and frontend handling must not report a failed Product load, filter action, or Cart-add operation as successful, consistent with ASR-03 and the accepted edge cases.

## 8. Trade-offs and Consequences

### Advantages

- The frontend/backend boundary is explicit.
- JSON provides the approved data exchange format for REST API interactions.
- Internal service/function calls keep backend module communication within the single application.
- The architecture avoids unnecessary network and operational complexity between internal modules.
- No external service dependency is introduced into the current project.
- The approach is consistent with the Cart-level project scope and the exclusion of checkout, payment, and inventory integration.

### Limitations and risks

- The frontend and backend must agree on API request and response structures; inconsistent contracts could cause integration defects.
- Internal function calls do not provide the deployment independence or failure isolation of separately deployed services.
- REST API errors must be handled clearly by the frontend to avoid false success, particularly for Product loading, filtering, and Cart addition.
- No API versioning policy, authentication mechanism, hosting platform, or deployment topology is selected by this ADR.
- The absence of external inventory integration means this ADR does not define an external source of live stock information. Proposed availability data ownership and behaviour remain subject to confirmation.
- No external service is approved for checkout, payment, delivery, or order processing because those capabilities are outside the current scope.

### Consequences for the project

- React communicates with Express through REST APIs using JSON.
- Backend modules call one another through internal service/function calls.
- The backend modules are not network-separated services.
- The frontend must not connect directly to MongoDB.
- No external services are integrated in the current project scope.
- Any future proposal to add an external integration or change the communication model requires a new team decision and an updated ADR.

## 9. Related Requirements and Decisions

**Confirmed ASRs**
- ASR-01 — Product information integrity and consistency.
- ASR-02 — Customization state management and preservation.
- ASR-03 — Error handling and operational reliability.

**Proposed/pending ASRs — not approved by this ADR**
- ASR-04 — Product-specific configuration validation.
- ASR-05 — Customized pricing consistency.
- ASR-06 — Availability verification and revalidation.
- ASR-07 — Cart data consistency and quantity modelling.

**Relevant PRD references**
- FR-01 — Browse Products.
- FR-02 — Filter Products.
- FR-03 and FR-04 — Product information and Product Details.
- FR-05 — Configure a Product.
- FR-08 and FR-09 — Add and review Cart items.
- EC-08 — Product information load failure; show a clear error and retry option.
- EC-09 — Filter failure; show an error and allow retry, without false success.
- EC-11 — Cart-add failure; inform the user, do not show false success, and offer retry.
- CON-01 — Current scope ends at Cart addition and review.
- CON-02 — Checkout, payment, order placement, delivery, and inventory-management software are excluded.
- CON-02 — Checkout and payment processing are outside the confirmed scope.
- CON-03 — Customer accounts, login, order tracking, and delivery management are outside the confirmed scope.
- CON-04 — Inventory-management software and external inventory integration are excluded.
- CON-05 — Administrative panel implementation is outside the confirmed scope.
- CON-06 — The PRD does not select technology, frameworks, hosting platforms, or external integrations; this ADR records the team's separate decision to use REST APIs with JSON and no external services in the current scope.
- CON-07 — The Cart availability recheck (FR-10, BR-11–BR-12) shows readiness only; it is not an implemented checkout/payment feature (final PRD v1.0).

**Related ADRs**
- ADR-001 — Modular Monolith Architecture Style.
- ADR-002 — MERN Technology Stack.
- ADR-003 — Product Catalogue and Cart Data Persistence.
- ADR-004 — Functional Module Boundaries and Responsibilities.

---

## Amendment 1 — Required API Operations

**Status of the original decision:** unchanged (REST with JSON; internal function calls; no external integration). The original text says endpoints are not defined; the four operations below are now required by the final PRD (see ADR-006). Other endpoints need human approval.

| Operation | Purpose | Module(s) used |
|---|---|---|
| `GET /api/products` with filter query values for Bean Type, Roast Level, Strength, and available-only | Browse and filter Products (FR-01, FR-02). | Filtering, Product Catalog |
| `GET /api/products/:productId` | Product information, Taste Information, Product Details, and the option lists (FR-03 to FR-05). | Product Catalog |
| `POST /api/configurations/quote` | Validate one configuration for the Customization screen, check availability, and return the configured package price (and line total if a Cart Quantity is sent) (FR-06, FR-07). | Customization, Pricing, Product Catalog |
| `POST /api/cart/check` | Check Cart lines; return per-line status, current price, available subtotal, and readiness. Used for the Cart recheck (FR-10) **and for the check before adding to the Cart (BR-10): the browser sends the one new line** (FR-08). | Cart, Customization, Pricing, Product Catalog |

**Response rules:**
- A configuration or Cart line that is invalid or unavailable is a normal answer (status 200) with `valid` / `status` and a list of problems (code, field, option, message). It is not a server error.
- A malformed request returns 400; an unknown Product returns 404; a server failure returns 500. Error bodies are JSON: `{ "error": { "code": "...", "message": "..." } }`.
- A response must never show success when the operation failed.
- The API layer (routes and controllers) may call several modules in order, but contains no business rules.
- Money values are whole rupees (numbers); the frontend formats them as "Rs. 1,200".

---

## Amendment 2 — Full API Contract

This amendment closes the questions found when the context was tested with a fresh AI agent (see the process evidence). Field names and values below are final. Anything not listed here needs human approval.

**General:** JSON; whole-rupee numbers; `null` when a value does not exist. Option names are exactly the PRD names: Bean Type `Arabica`, `Robusta`, `Arabica–Robusta`; Roast Level `Light`, `Medium`, `Dark`; grind `Whole Bean`, `Espresso`, `Filter`, `French Press`; Amount `250g`, `500g`, `1kg`.

**1. `GET /api/products`** — query values (all optional): `beanType`, `roastLevel` (option names), `strength` (`Mild`, `Medium`, `Strong`), `availableOnly` (`true`). Several values in one filter are comma-separated (OR); different filters combine with AND (PRD BR-21). Response: `{ "products": [ { "productId", "name", "basePrice", "strength": { "value", "label" }, "tasteTags": [], "origin", "available", "beanTypes": [], "roastLevels": [] } ] }`. The number of Products is the length of the list.

**2. `GET /api/products/:productId`** — the same fields plus `description`, `brewingSuggestion`, `lastUpdated`, and `options`: `{ "beanType": [ { "name", "surcharge", "isDefault", "available" } ], "roastLevel": [ { "name", "isDefault", "available" } ], "grind": [ ... ], "amount": [ ... ] }`. A field with one option is shown as fixed (derived). Unknown `productId`: 404.

**3. `POST /api/configurations/quote`** — request: `{ "productId", "beanType", "roastLevel", "grind", "amount", "cartQuantity" }` (`cartQuantity` optional). Response (200): `{ "valid", "available", "problems": [ { "code", "field", "option", "message" } ], "packagePrice", "lineTotal" }`.
- `valid` is true when all four selections are present and supported. `available` is true when the Product and every selected option are available. Add to Cart is allowed only when both are true.
- `packagePrice` is returned whenever `valid` is true (even if not `available`); otherwise `null`. `lineTotal` is returned only when `cartQuantity` is sent and `packagePrice` exists.
- Problem `code` values: `MISSING_SELECTION`, `UNSUPPORTED_OPTION`, `UNAVAILABLE_OPTION`, `UNAVAILABLE_PRODUCT`. `field` values: `product`, `beanType`, `roastLevel`, `grind`, `amount`. `message` is the exact text from PRD Appendix A.
- A selection that is absent, `null`, or empty gives `MISSING_SELECTION` (status 200). A wrong data type, or a missing/non-text `productId`, gives 400. An unknown `productId` gives 404. `cartQuantity` outside 1 to 10 gives 400.

**4. `POST /api/cart/check`** — request: `{ "lines": [ { "lineId", "productId", "beanType", "roastLevel", "grind", "amount", "cartQuantity" } ] }`. At most 20 lines; each `cartQuantity` 1 to 10; otherwise 400. Response (200): `{ "lines": [ { "lineId", "status", "problems": [], "packagePrice", "lineTotal" } ], "availableSubtotal", "readiness" }`.
- `status`: `ok`; `unavailable` (any `UNAVAILABLE_*` problem); `invalid` (any `MISSING_SELECTION` or `UNSUPPORTED_OPTION` problem); `no_longer_offered` (the `productId` is not in the catalogue; this is a line status, not a 404).
- `packagePrice` and `lineTotal` are returned when the configuration is valid (also for `unavailable` lines), otherwise `null`.
- `availableSubtotal` is the sum of `lineTotal` of lines with status `ok`. `readiness` is `ready` only when every line is `ok`, otherwise `needs_attention`. The browser shows "Ready for confirmation" or "Needs attention".

**5. Errors** — `{ "error": { "code", "message" } }` with `code` `BAD_REQUEST` (400), `NOT_FOUND` (404), or `SERVER_ERROR` (500). Details and stack traces are only logged on the server.

**6. Who limits what:** the browser stops Cart Quantity outside 1 to 10 and more than 20 lines before sending (BR-16); the server also rejects them with 400 as a technical check.

**7. Line total and Cart Quantity changes:** the browser never multiplies. The Customization screen sends the chosen `cartQuantity` with the quote; the Cart sends a `cart/check` after every Cart Quantity change.

**8. Additional rules (from the second validation round):**
- **Several problems on one line:** report all problems found. The line `status` is `invalid` if any `MISSING_SELECTION` or `UNSUPPORTED_OPTION` problem exists; otherwise `unavailable` if any `UNAVAILABLE_*` problem exists; otherwise `ok`. In the quote, `available` is `false` whenever `valid` is `false`.
- **`no_longer_offered`:** `problems` is an empty list. The browser builds the text "{Product} is no longer offered." from the Product name it stored with the line.
- **`lineId`:** every request line has a `lineId`. For the check before adding, the browser creates a new `crypto.randomUUID()`; it becomes the line's id if the item is added.
- **List fields:** `beanTypes` and `roastLevels` are lists of option-name text (all supported options, whether available or not). `origin` is one text. "Fixed" is derived by the browser from a field having exactly one option.
- **Bad filter input:** an unknown `beanType`, `roastLevel`, or `strength` value, or an `availableOnly` value other than `true`, gives 400.
- **Empty Cart check:** `lines: []` gives 200 with no lines, `availableSubtotal` 0, and `readiness` `ready`. The browser does not send it.
- **Arithmetic:** the Pricing module also does the line total (`packagePrice` × `cartQuantity`) and the subtotal addition when the Cart check passes it the lines; the Cart check decides which lines count (status `ok`). The browser never multiplies or adds prices.

**9. Additional rules (from the third validation round):**
- **Showing options:** the Product response lists only supported options. The browser knows the full category lists (PRD 6.5, in `optionExplanations.js`) and shows the ones missing from the Product's list as "Not offered". This is display only; validity is still decided by the server through the quote.
- **Save changes (edit of a Cart line):** the browser sends the one edited line (same `lineId`) to `POST /api/cart/check`. Only if its status is `ok` does the browser replace or merge the line, and then it sends a check of the whole Cart.
- **Unknown paths and bad bodies:** an unknown `/api/...` path returns 404 `NOT_FOUND`; a malformed JSON body returns 400 `BAD_REQUEST` (both through `errorHandler.js`; they are not new endpoints).
- **Controllers:** the quote controller may contain one line of orchestration: call Pricing only when `valid` is true. All rules stay in the modules.

---

## Amendment 3 — Read-Only External Services for the User Interface

**Status:** Accepted for the Deliverable 4 UI work; agreed by all three team members (Bismah Chaudhry, Rabbia Akhtar, Hafza Naz), as AGENTS.md section 16 requires.

**Status of the original decision:** unchanged for everything that carries application data. REST with JSON between React and Express; internal function calls between modules; no external catalogue, inventory, payment or other business service. This amendment narrows the original rule "no external services" for **presentation only**.

**Context:** For the D4 submission the team wants a more finished look: proper typography, pictures on the browse cards, and icons. The original decision allows no external service at all, so loading fonts or pictures from outside the application had no approved place.

**Decision:** the browser may load the following, for display only.

| # | What | Kind | Allowed use | Rules |
|---|---|---|---|---|
| 1 | **Google Fonts**: Playfair Display (headings) and Inter (body text) | External, read-only (font CSS from `fonts.googleapis.com`, font files from `fonts.gstatic.com`) | One `<link>` in `client/index.html` | Use `display=swap` and `referrerpolicy="no-referrer"`. The CSS must name fallback fonts (a serif for headings, the system sans-serif for body text), so every screen stays readable when the fonts cannot be loaded. |
| 2 | **Unsplash** coffee photographs (decorative) | External, read-only (fixed image URLs on `images.unsplash.com`) | `<img>` elements in five places only: the Product cards on the browse page, the hero background of the Home page, the image column of the Product Details page, the thumbnail of each Cart line, and the hero background of the Taste Information page (extended; see the notes at the end of this amendment) | Fixed URLs kept as display data in `client/src/modules/catalog/cardImages.js` (like `optionExplanations.js`), not in MongoDB and not in the API. Use `referrerpolicy="no-referrer"` and `loading="lazy"`. The card keeps a fixed image area with a background colour, so the layout does not change and no information is lost when an image fails. Use photos under the Unsplash License and record each photo's Unsplash page next to its URL. |
| 3 | **Lucide React** icons | **Not an external service.** An npm package bundled into the client by Vite; it makes no network request at runtime. | Icons next to existing text, e.g. in the navigation bar and on buttons | It is a new client dependency, approved in ADR-002 Amendment 5, installed at exact version 1.77.0. Icons are `aria-hidden="true"` and never replace a text label (NFR-06). |

**Limits:**
- Nothing is sent to these services except the ordinary request for the file. No Cart contents, selections, filter values, identifiers or other application data are added to any request. With `referrerpolicy="no-referrer"`, the page address (which holds the filter choices, PRD 4.2) is not sent either.
- No other external service, CDN script, analytics, tracking or advertising is allowed by this amendment.
- The application must still work completely without these services: offline at the demo, blocked by the network, or slow. Only the look changes (fallback fonts, empty image areas). Every flow, message and status stays as specified in the PRD.
- The server is not changed. MongoDB, the Product record (PRD 13.1) and the four API operations (Amendments 1 and 2) stay exactly as they are.

**Privacy (BR-20, NFR-07):** the application itself still collects no personal data, keeps no accounts and adds no tracking, and Local Storage holds only the Cart. The visitor's browser does contact Google and Unsplash, and those requests carry what every web request carries (IP address and browser details), which those services may log under their own policies. The team accepts this for the demo. If it is not acceptable later, the fonts can be self-hosted and the photos removed, with no change to the application's behaviour.

**Relation to the PRD:** PRD 13.1 says "The sample catalogue has no product images", and the PRD forbids inventing Product information (BR-18, EC-03). This amendment does **not** change that. The Unsplash photos are **decorative illustrations, not Product information**. The same kind of photo may appear for several Products, and it never claims to show the actual Product. The `alt` text describes the photo generically (for example "Roasted coffee beans"), never as "a picture of {Product}". If the team wants real Product images as Product data, that needs a new PRD version (PRD 15 change control), then a change to the Product record.

**Alternatives considered:**

| Alternative | Reason not selected |
|---|---|
| Keep no external services (system fonts, no photos) | Fully within the original decision, but does not meet the team's D4 presentation goal. It remains the fallback whenever the services cannot be reached. |
| Self-host the font files and photos in `client/` | No third-party requests, but adds binary asset files that ADR-002 Amendment 2 does not list. Can be chosen later without changing behaviour. |
| Store image URLs in the Product records in MongoDB | Rejected: that would make them Product data, which PRD 13.1 excludes. |

**Consequences:**
- `client/index.html` gets the Google Fonts `<link>`, the browse cards get decorative `<img>` elements, and the CSS gets fallback fonts and a fixed image area.
- `architecture.md` (section 3 constraints, section 9 and the ADR index) and AGENTS.md (sections 3, 6.1, 9, 16 and 17) point to this amendment.
- ADR-002 Amendment 5 lists Lucide React as an approved client dependency.
- Manual tests need a step that runs the main flow with the network blocked (DevTools → Network → Offline, apart from the local server), to show that the app still works without the services.

**Extension (hero and Product Details images):** for the D4 redesign the team extends row 2 to two more places. Everything else in this amendment applies unchanged.
- **Home hero background:** one decorative photo behind the hero text. It is purely decorative, so it has empty `alt=""`; the hero text carries all the meaning. A dark overlay keeps the text readable (NFR-06), and the hero is readable without the photo.
- **Product Details image column:** the same decorative bean photo as that Product's card, with `alt="Roasted coffee beans"`. It sits beside the PRD 13.2 fields and does not replace any of them; every field in PRD 13.2 is still shown as text.
- The URLs stay in `client/src/modules/catalog/cardImages.js`. No other screen may use Unsplash without a further team decision. Like the original amendment, this extension was agreed by all three members.

**Second extension (Cart line thumbnails):** each Cart line shows the same decorative bean photo as that Product's card, with `alt="Roasted coffee beans"`. It is not Product information and is not stored in the saved Cart (Local Storage keeps the same line fields as before). The `cart` module does not import `catalog` (AGENTS.md section 3): `app/` passes the photo function to the Cart screen as a prop. The line keeps a fixed tile with a background colour, so nothing changes when the photo cannot load.

**Change (Home hero):** the Home hero no longer uses an Unsplash photo; it uses a bundled team image (ADR-002 Amendment 6). Unsplash is now used in four places: the browse cards, the Product Details image column, the Cart line thumbnails and the Taste Information hero.

**Third extension (Taste Information hero):** the Taste Information page has a hero with the same decorative bean photo as that Product's card behind the Product name. It is purely decorative (`alt=""`); a dark overlay keeps the text readable and the hero is readable without the photo. Taste notes are shown with icons, not photos.

---

## Amendment 4 — Accessories Operation and Photos (S-12)

**Status:** Accepted; decided by the project team (Bismah Chaudhry, Rabbia Akhtar, Hafza Naz) after the instructor asked for an Accessories page (PRD v1.2, Section 10.4).

**Decision:**
1. **Fifth operation:** `GET /api/accessories` returns a JSON array of accessories with `accessoryId`, `name`, `description`, `price`, `category`, `available` and `imageUrl`. On a server failure it returns 500 with `{ "error": { "code": "ACCESSORIES_LOAD_FAILED", "message": "Accessories could not be loaded." } }`. The other four operations are unchanged; accessory lines are never sent to `POST /api/cart/check`.
2. **Photos:** an accessory's `imageUrl` is stored in MongoDB and sent through this operation. It is either a free Unsplash photo on `images.unsplash.com` (credited with its photographer and page in `server/seedAccessories.js`) or a team image path under `/images/` (served from `client/public/images/`). This is the one exception to Amendment 3's rule that photo URLs are not stored in MongoDB or sent through the API.
3. **Accessories hero:** the Accessories page hero uses the bundled team image `/images/accessories-hero.jpg`.

**Consequences:** the photos stay decorative; the page works without them (an icon shows in the empty image area). No other external service is added.


---

## Amendment 5 — Demo Checkout Uses No New Operation (S-14)

**Status:** Accepted; decided by Rabbia Akhtar on 27 November 2026 after the instructor asked for a payment page that takes the user's details (PRD v1.4, Section 10.5). Confirmed by Bismah Chaudhry and Hafza Naz (reported 27 November 2026), so all three members agree (AGENTS.md section 16).

**Decision:** the demo Checkout uses only the existing `POST /api/cart/check` (operation 4), unchanged, to check the coffee lines again when the page opens (PRD BR-26). No endpoint is added: the contact details are never sent to the server, and no payment or order service is integrated. The five operations stay as listed in Amendments 1 and 4.

**Consequences:** no change to the API contract (Amendment 2) or to the external services (Amendment 3).

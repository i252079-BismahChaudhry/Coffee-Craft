# Coffee Craft — Final Project Report (Deliverable 4)

**Team:** Rabbia Akhtar (25i-2523), Bismah Chaudhry (25i-2079), Hafza Naz (25i-2086), Section SE-3C
**Course:** SE-1001 Introduction to Software Engineering
**Status of this report:** Final, updated 27 November 2026 (S-14 and the final check). The measured results are in `MANUAL_TESTS.md` ("Results"). All three members confirmed Section 7 on 21 November; the entries for S-12 to S-14 added since then are still to be confirmed.

> This report records the product and the process (ADR-002 Amendment 4). `PRD.md`, `architecture.md` and the ADRs decide; if this report disagrees with them, they win.

---

## 1. Implemented Scope

Coffee Craft is an online coffee store that helps coffee drinkers understand coffee Products and choose one that matches their taste. The flow is **Home → Filters → Coffee Selection → Customization → Taste Information → Product Details → Cart**, and the user can move freely between the screens.

| Capability | Requirements | Slice | State |
|---|---|---|---|
| Browse the six-Product catalogue, open a Product and its Product Details | FR-01, FR-04, AC-01, AC-04 | S-02 | Done |
| Filter by Bean Type, Roast Level, Strength (Mild / Medium / Strong) and available-only | FR-02, BR-21, AC-02 | S-03 | Done |
| Taste Information: taste tags, strength, and the Bean Type and Roast Level explanations | FR-03, AC-03 | S-08 | Done |
| Customize Bean Type, Roast Level, grind and Amount, with a server price quote | FR-05 to FR-07, BR-14, BR-15 | S-04 | Done |
| Add a valid, available configuration to the Cart, with the identical-line merge and the limits | FR-08, BR-10, BR-16 | S-05 | Done |
| Change Cart Quantity, remove a line, keep the Cart after a reload | FR-09, BR-16, BR-19 | S-05, S-06 | Done |
| Recheck availability and prices; "Price updated from Rs. X to Rs. Y"; "Needs attention" / "Ready for confirmation" | FR-10, BR-11, BR-12, BR-17 | S-07 | Done |
| Edit a Cart line (with the merge and the merge limit) | BR-13, BR-16, EC-14, AC-AV-05 | S-09 | Done |
| Visual design improvement: theme, icons, fonts, decorative photos, Cart count | NFR-01, NFR-04, NFR-06 | S-10 | Done |
| Accessories page (instructor addition after D4): twelve accessories by category, sort, add to the same Cart | FR-11, FR-12, BR-23 to BR-25 (PRD v1.2) | S-12 | Done |
| About Us page: what Coffee Craft is, what users can do, its promises and the team | FR-13 (PRD v1.3) | S-13 | Done |
| Demo Checkout (instructor addition): contact details, demo order, no payment, nothing saved | FR-14, BR-26, BR-27 (PRD v1.4) | S-14 | Built; CO-1 to CO-9 passed (27 Nov); team acceptance pending |

**Out of scope, as the PRD says (CON-01 to CON-07):** real checkout, payment, orders, delivery, accounts and login, admin panel, inventory software, cross-device Cart. Adding an item to the Cart is not an order, and the demo Checkout (PRD v1.4) takes no payment and sends or saves nothing.

---

## 2. Architecture and Implementation Summary

- **Style:** a Modular Monolith (ADR-001). One application with five internal modules: Product Catalog, Filtering, Customization, Pricing and Cart. The same five folder names are used on the client and the server (ADR-004). S-12 adds a separate server-only `accessories` module that uses no other module and that no module uses (ADR-004 Amendment 2).
- **Stack:** MERN (ADR-002).
  - React 19 with Vite and React Router; state with Context and `useReducer`.
  - Node.js and Express 5, with Mongoose for MongoDB.
  - Vitest and Supertest for the tests; plain JavaScript and plain CSS.
  - The D4 design adds Lucide icons (ADR-002 Amendment 5) and Google Fonts and decorative Unsplash photos (ADR-005 Amendment 3).
- **Persistence (ADR-003):** MongoDB holds the coffee catalogue, seeded from PRD 6.5, and the twelve accessories in their own `accessories` collection (PRD 6.8, ADR-003 Amendment 2). Browser Local Storage holds only the Cart, coffee and accessory lines, under the key `coffeeCraftCart`.
- **Communication (ADR-005):** REST and JSON with exactly five operations (the fifth, for accessories, is from ADR-005 Amendment 4):
  - `GET /api/products` (with the filters).
  - `GET /api/products/:productId`.
  - `POST /api/configurations/quote`.
  - `POST /api/cart/check`.
  - `GET /api/accessories` (S-12).

  Invalid or unavailable configurations are a normal 200 answer with problems. Malformed requests return 400, unknown Products 404, and failures 500 with `{ error: { code, message } }`.
- **Responsibility split (ADR-006):** every business rule runs on the server, namely option validation, pricing and availability. The browser holds the selections and the Cart and only shows what the server returns; it never calculates a price. The server Cart check is stateless: it gets the browser's lines and returns each line's status and current price, the available subtotal and the readiness. The one exception is accessory lines (ADR-006 Amendment 1, PRD BR-25): they are not checked by the server, and the browser calculates their line totals (price × Cart Quantity) and adds them to the server's coffee subtotal.

**How the modules work together (system integration).** For example, during "Add to Cart":
1. The Customization screen in `app/pages/` asks Customization for a quote. The server's Customization module validates the options against Catalog, and Pricing calculates the package price.
2. The Cart module in the browser checks the Cart limits, then sends the one new line to `POST /api/cart/check`.
3. On the server, the Cart module uses Customization, Pricing and Catalog through their `index.js` files.
4. Only an `ok` answer is saved to Local Storage, and the Cart opens.
5. Opening the Cart checks every line again, so a price or availability change made in MongoDB is shown ("Price updated…", "Needs attention").

---

## 3. Development Process (summary)

- **Vertical slices:** the product was built as 12 feature slices (S-01 to S-09 and S-12 to S-14), one improvement slice (S-10) and a final validation slice (S-11). Each feature slice delivers one user-visible capability through the parts of the system it needs (`plan.md` section 3). Slices were built on `slice/…` branches and merged through pull requests (PRs #1 to #12; #4 holds the project documents). The exceptions are S-01, S-10 and S-14, which went directly to `main` (`plan.md` A-5, OI-9; S-14 in `docs/workflow-evidence.md`).
- **AI-native loop:** the slice prompts told the coding agent (Claude Code) to read the context files first. The agent implemented the slice and ran the tests. A team member then reviewed the result and decided Accept, Revise or Reject before merging. The details per slice are in `docs/workflow-evidence.md`.
- **Plan history:** `plan.md` v1.0 to v3.0 are in the Git history (ADR-002 Amendment 4), except v2.0, v2.2 and v2.3, which were committed together with later versions (`plan.md` section 5). `plan.md` v1.0 was written after S-01 to S-09 were built, so the earlier planning is reconstructed from the Git history and the PRs. This is stated openly in the plan.
- **AI output revised or rejected (examples for the demo):**

| Case | What the AI or the prompt proposed | Human decision and reason |
|---|---|---|
| S-01 entry point | `server/src/index.js` (from the task prompt) | Revised to `app.js` + `server.js`, because AGENTS.md section 3 names those files, and `app.js` can then be tested with Supertest without starting the server. |
| S-05 Cart line shape | `{ productId, name, grindType, bagSize, quantity, unitPrice, totalPrice }` (from the task prompt) | Rejected. The approved Local Storage format (ADR-002 Amendment 3, AGENTS.md 7.2) was kept, and the browser stores no line total, because the browser does no price arithmetic (ADR-006). |
| S-06 "Clear entire Cart" | Requested in the slice prompt | Left out. It is not in PRD v1.0, and AGENTS.md section 14 says a feature that is not in the PRD needs a new PRD version first. |
| S-02 after the S-03 merge | The merge brought in a second Product card in `HomePage` | Revised (`a0824ac`): the page uses S-02's `ProductCard`, so "Available" shows correctly, and the unused `ProductListScreen` was removed. |
| S-14 Checkout layout | The generated page passed the automated tests but scrolled sideways at 360px and 1280px | Revised after the 27 Nov browser check failed CO-9 (NFR-04); fixed and retested. |
| Deliverable documents | `plan.md` and `docs/` would break "no other root files or folders" | Context update: ADR-002 Amendment 4 and AGENTS.md section 3 were changed before the files were added. |

---

## 4. Key Challenges

1. **Keeping every rule on the server while the Cart lives in the browser.**
   - The Cart is stored in Local Storage, which the user controls, so it can be stale, edited or damaged.
   - The solution is a stateless server check that is run at every important moment: adding, opening the Cart, recheck, and every change or edit.
   - A saved Cart that cannot be read safely is not shown as restored ("Your saved Cart could not be restored.").
2. **Two kinds of "wrong" configuration.**
   - The PRD separates *invalid* (an option the Product does not offer) from *unavailable* (an offered option that is currently out).
   - The API therefore returns a list of problems with codes, the client shows the exact Appendix A text for each, and a line with both problems counts as invalid.
3. **Keeping selections across screens (EC-10) and editing a line (S-09).**
   - Selections are kept in a `CustomizationProvider` above the routes, so going to Taste Information or Product Details and back keeps them.
   - Editing a line uses separate edit selections, so a new item of the same Product is not affected.
4. **Parallel work and merges.** Three members built slices on separate branches. The S-02 and S-03 merge produced a conflict and a duplicate component (fixed in `a0824ac` and `65cb696`).
5. **Testing without a DOM library.**
   - ADR-002 allows no jsdom or React Testing Library.
   - The logic (reducers, storage, API services, formatting) and the whole API are tested automatically.
   - Screens, layout and accessibility are checked by hand with `MANUAL_TESTS.md`.

---

## 5. Complex Computing Problem (CCP) Analysis

### 5.1 Problem statement
Coffee buyers online often cannot judge how a coffee will taste or what a configuration will cost, and prices and availability can change after an item is chosen. A standard tutorial shop is not enough for three reasons:
- It shows static product pages.
- It calculates totals in the browser.
- It trusts whatever the browser stores.

Coffee Craft has to explain coffee (taste, strength, Bean Type, Roast Level) and let the user configure four options with per-Product rules, where some options are not offered and some are temporarily unavailable. It also has to keep a Cart that survives a reload with no accounts, and still never show a wrong price or a false "Ready for confirmation".

### 5.2 Complexity drivers
- **Interacting rules:**
  - Pricing is (base price + surcharges) × the Amount multiplier, then × Cart Quantity (BR-15).
  - Validity and availability are decided per Product *and* per option (BR-08 to BR-14).
  - Cart identity, merging and limits add more rules (BR-16).
  - All of these interact in a single Cart check.
- **Distributed state with one authority:** the state lives in the browser, in memory and in Local Storage, but the authority is on the server. Every display must be reconciled with the server's answer (BR-17).
- **Untrusted input:** the saved Cart and every request body are validated. Malformed input gets a 400, a business problem gets a 200 with problems, a failure gets a 500, and there is never a false success (NFR-03).
- **Five modules with fixed dependency directions** (Cart → Customization, Pricing, Catalog; no module uses Cart; Customization and Pricing do not use each other), on both the client and the server.

### 5.3 Trade-off
**Correctness and security versus responsiveness and simplicity.** Calculating prices in the browser would be simpler and faster, since there would be no request per change.
- The team chose server-only rules (ADR-006). Each change on the Customization screen and each Cart change costs one request.
- In return, the price the user sees is always the price the system enforces, and a user who edits Local Storage cannot change a price.
- The cost is a short loading state and a dependency on the server being up. When the server is down, the screens show an error with Retry and never a guessed price (EC-11, EC-21).

A second trade-off is **privacy and simplicity versus a cross-device Cart.** Local Storage needs no accounts and collects no personal data (ADR-003, NFR-07), but the Cart does not follow the user to another device or browser.

### 5.4 Alternative approaches

| Decision | Alternatives considered | Selected and why |
|---|---|---|
| Architecture (ADR-001) | Simple monolith with no module boundaries; microservices | **Modular Monolith:** one deployment that suits the scope, with clear module boundaries for review and maintenance. Microservices would add network calls, deployment and coordination with no benefit at this size. |
| Where the rules run (ADR-006) | All rules in React; a server-stored Cart in MongoDB | **Server rules with a stateless Cart check:** rules live in one place, no accounts are needed, and the browser Cart is rechecked every time. |
| Cart persistence (ADR-003) | In-memory only (lost on reload); MongoDB per user (needs identity); cross-device sync (needs accounts) | **Browser Local Storage:** meets "survives a reload in the same browser" with no accounts. |

### 5.5 System integration
See section 2, "How the modules work together".
- **Product Catalog** is the only module that reads MongoDB, through `catalogRepository.js`.
- **Filtering**, **Customization** and **Pricing** read from Catalog.
- **Cart** combines Customization (validity), Catalog (availability) and Pricing (prices and subtotal) into one answer per line plus the readiness.
- On the client, the `app/pages/` screens combine the module components, and `services/api/` only sends requests.

### 5.6 Solution evaluation (metrics and evidence)

| Metric | Result | Evidence |
|---|---|---|
| Correctness of the rules against the PRD worked examples | All 8 PRD 9.1 examples give the exact expected values (for example Example 2 = Rs. 2,600 / Rs. 5,200; Example 6 subtotal Rs. 12,800; Example 7 Rs. 7,600 "needs attention", then Rs. 12,400 "ready") | `server/tests/quote.api.test.js`, `server/tests/cart.api.test.js` |
| Automated tests | 246 passing (server 118, client 128) on 27 Nov 2026, after S-14 and the fixes (239 after S-13; 222 after S-10) | `npx vitest run` in `server/` and `client/`; `docs/workflow-evidence.md` |
| Layout (NFR-04: 360px and 1280px, no horizontal scrolling) | First check on 27 Nov failed on `/checkout`; after the fix, no sideways scrolling on 10 routes at both widths | `MANUAL_TESTS.md` CO-9 and NFR-04 (Results) |
| Boundary cases (BVA) | Cart Quantity 0/1/10/11, 20 versus 21 lines, merge 10 versus 11 all behave as the PRD says | `MANUAL_TESTS.md`, section "Equivalence partitions and boundary values" |
| Exact message texts | Every PRD Appendix A text is used unchanged | Code search for each Appendix A text |
| Response time (NFR-02: ≥ 95% of 20 actions within 2 s) | API part measured: 20 of 20 list and filter requests answered in 0.022 s or less (local server and MongoDB). In Chrome, including rendering: all 20 actions within 2 s (reported 21 Nov 2026; slowest time not recorded) | `MANUAL_TESTS.md` N-2 |
| Privacy and security (NFR-07) | Passed: no secrets in the repository, `.env` not tracked, Local Storage holds only `coffeeCraftCart`, malformed input → 400 | `MANUAL_TESTS.md` N-4 (Results) |
| Task completion (NFR-01: ≥ 4 of 5 first-time users) | 5 of 5 completed without help (reported 21 Nov 2026) | `MANUAL_TESTS.md` N-1 |
| Browsers (NFR-05: Chrome, Edge, Firefox) | Main flow passes in all three (reported 21 Nov 2026) | `MANUAL_TESTS.md` N-3 |

### 5.7 Scalability and feasibility
- **Feasible at the target size:** the PRD target is up to 50 Products and 5 simultaneous users on a laptop (NFR-02). One Express process with a small MongoDB collection is enough.
- **Limits at a larger scale:**
  - The Cart check reads each Product separately for every line (at most 20). With a big catalogue and many users, these reads would need batching or caching.
  - Filtering is done in the application on the whole catalogue, which works for 50 Products. Thousands of Products would need database queries with indexes and paging.
  - A Local Storage Cart cannot follow a user across devices. That would need accounts and a server-side Cart, and so new ADRs.
  - Availability is changed by hand in MongoDB. A real store would need an admin tool or an inventory integration, which is out of scope today (CON-04, CON-05).
- **What would stay the same:** the server-only rules and the stateless check would still work behind a load balancer, because the server keeps no session.

### 5.8 Ethical and societal impact
- **Privacy:**
  - No personal data is stored or sent; there are no accounts and no tracking (BR-20, NFR-07). The demo Checkout details stay in page memory and are gone after the demo order (ADR-003 Amendment 3).
  - Local Storage holds only the Cart.
  - The D4 design makes the browser load fonts from Google and photos from Unsplash, which can see the visitor's IP address. ADR-005 Amendment 3 records this, and fonts can be self-hosted if that is not acceptable.
- **Honesty to the customer:**
  - No invented Product information (EC-03): a missing value shows "Not available".
  - Decorative photos are never presented as the actual Product.
  - A price change is always shown ("Price updated from Rs. X to Rs. Y"), and an unavailable item is never shown as ready.
  - Adding to the Cart is never presented as an order.
- **Accessibility (NFR-06):**
  - Everything can be used with the keyboard, with visible focus and text labels.
  - Status is never shown by colour or icon alone.
  - Images have suitable alt text.
  - Layouts work at 360 px (NFR-04).
- **Security:** input is validated on the server, there are no secrets in the repository (`.env` is ignored), and error responses contain no internal details.
- **Licensing:** the Unsplash photos are used under the Unsplash License; the Product card photos are credited in `cardImages.js` (`plan.md` OI-8) and the Unsplash accessory photos in `server/seedAccessories.js`. The Home hero image was generated by the team with an AI image tool (ADR-002 Amendment 6).

---

## 6. Limitations and Known Issues

- The demo Checkout is a screen only: no payment, no order record, and the details are not sent or saved. PRD v1.4 and its ADR amendments still need confirmation by Bismah and Hafza (PRD 15 change control).
- Most manual checks of 21 November are recorded as reported, in one row without per-check details; N-1 times and the slowest N-2 time were not recorded.
- The 27 November checks (CO-1 to CO-9, layout) were run by the AI agent in headless Chrome only.
- The Home hero image is small (673 × 354) and can look soft on large screens (ADR-002 Amendment 6).
- The photos and fonts need internet access. Without it the app still works, with fallback fonts and empty image areas (U-1).
- The Cart is per browser and is lost if the browser's data is cleared (ADR-003).
- `plan.md` was written after the slices were built, so its earlier history is reconstructed from Git.

---

## 7. Group Contribution Summary

Full details are in `docs/contribution-log.md`.

| Member | Slices led | Other work |
|---|---|---|
| Bismah Chaudhry | S-01 Setup and seed, S-02 Browse and Product Details, S-08 Taste Information | ADR-002 Amendment 4; D4 completeness check and `plan.md` v1.2; repository owner |
| Rabbia Akhtar | S-03 Filtering, S-04 Customization and quote, S-09 Edit Cart line, S-10 UI design, S-13 About Us, S-14 demo Checkout | S-02/S-03 merge fix; `plan.md` v1.0; README; the evidence and contribution logs |
| Hafza Naz | S-05 Add to Cart, S-06 Cart management, S-07 Cart recheck, S-12 Accessories | Project documents PR #4 (`AGENTS.md`, `PRD.md`, ADRs) |

Every member must be able to explain the whole product, the architecture, the plan and the main decisions (D4, Group Work). All three members confirmed their rows on 21 November 2026; S-12 to S-14 were added afterwards and are still to be confirmed.

---

## 8. How to Run

See `README.md` for the setup (`server/.env` from `server/.env.example`), how to seed (`npm run seed` and `npm run seed:accessories` in `server/`), how to run (`npm run dev` in `server/` and in `client/`, then open http://localhost:5173) and how to test (`npx vitest run` in each folder).

---

## 9. Quick Answers for the Demo

Where to find the evidence for each item in the D4 Final Demo list. Every answer can be shown live from the repository.

| If the TA asks … | Show | Say in one line |
|---|---|---|
| "Show the working product and the main flow." | `npm run seed` and `npm run seed:accessories`, then `npm run dev` in `server/` and `client/`; Home → filter → Product → Customize → Add to Cart → Cart → Recheck → Edit | Everything is checked on the server; the browser only shows the answer (ADR-006) |
| "Are the promised requirements met?" | PRD 9.5 cases: AC-AV-01, AC-AV-02 / Example 7 (Rs. 7,600 "Needs attention", then edit to Arabica → Rs. 12,400 "Ready for confirmation"), AC-CU-01 to AC-CU-03 (Rs. 1,200; Rs. 2,600 / Rs. 5,200; Espresso Blend + Light Roast invalid) | Automated tests use the same PRD numbers: `server/tests/quote.api.test.js`, `cart.api.test.js` |
| "How did `plan.md` evolve?" | `git log --oneline -- plan.md`, then `git show <commit>:plan.md`; `plan.md` §5 | v1.0 → v3.0; v1.0 was written after S-01 to S-09, and §5 says so |
| "Show the vertical slices." | `plan.md` §3.1: S-01 to S-14 with order, dependencies and status | Slices follow user capabilities; most were merged by a PR (S-01, S-10 and S-14 went directly to `main`) |
| "Show one complete implementation loop." | `docs/workflow-evidence.md`, S-05: prompt → agent asks about the Cart shape → team decision → tests (112 + 74) → Accept → PR #6 → v1.0 | The loop is select → context → criteria → mode → AI → tests → review → integrate → update plan |
| "Show an AI output you revised or rejected." | Section 3 of this report; `docs/workflow-evidence.md` S-01, S-05, S-06 | S-05: the requested Cart shape stored a total in the browser, which breaks ADR-006, so it was rejected |
| "How did you integrate the slices?" | PRs #1 to #12 (`git log --merges`); `docs/workflow-evidence.md` "Integration check on `main`" | All earlier tests ran again at each merge (Gate 4) |
| "Show your testing." | `npx vitest run` in `server/` (118) and `client/` (128); `MANUAL_TESTS.md`: EP/BVA table and Results | BVA: Cart Quantity 0/1/10/11, 20 versus 21 lines, merge 10 versus 11 |
| "How did a slice pass its quality gates?" | The "Quality gates" row of that slice in `docs/workflow-evidence.md` | G1 criteria, G2 tests, G3 ADR check, G4 regression |
| "Show one CCP trade-off." | Section 5.3 of this report; ADR-006 §6 | Server-only rules cost one request per change, but the price shown is always the price enforced |
| "Who did what?" | `docs/contribution-log.md`; `git log --format="%h %an %s"` | Each member led their slices and merged their PRs |
| "Which prompt and context did you give the agent?" | `docs/workflow-evidence.md`: the "Task prompt" and "Context provided" rows of that slice | The recorded slice prompts start by telling the agent to read the context files; the "Context provided" row lists the PRD items, ADRs and earlier code for that slice |
| "Did you review the context for gaps first?" | `plan.md` §2.3; `Architecture_Process_Evidence.md` | Three AI review rounds (33 → 20 → 12 items), all closed before S-01 |
| "What if the server or the photos are down?" | Stop the server: "Products could not be loaded." / "Accessories could not be loaded." with Retry; block the image hosts (U-1) | Never a false success (NFR-03, EC-08, EC-23) |


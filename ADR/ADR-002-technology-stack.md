# ADR-002: MERN Technology Stack

## 1. ADR Number and Title

**ADR-002 — MERN Technology Stack**

## 2. Status

**Status: Accepted**

> **Reading note:** Where the text of this ADR says a rule or tool is "pending", "proposed", "candidate", "open", or "not selected", it is superseded by the final PRD (Version 1.1) and by the Amendments at the end of this ADR. The Amendments and ADR-006 decide.

## 3. Date

**8 November 2026**

## 4. Context

Coffee Craft requires a web frontend for browsing Products, applying filters, viewing Product information, configuring coffee options, and reviewing the Cart. It also requires backend handling for Product catalogue information and application operations. The team needed to agree on a consistent technology stack for the frontend, backend runtime and framework, and database.

The validated PRD identifies the required product capabilities and scope, but CON-06 explicitly records that the PRD does not itself select a technology, framework, hosting platform, or external integration. The MERN stack in this ADR is therefore documented as a separate, explicit team-approved architectural decision rather than attributed to the PRD.

The selected stack must provide a practical foundation for the approved Modular Monolith and its logical modules. The confirmed ASRs concern Product information integrity, customization state preservation, and reliable operation.

## 5. Decision

The team has selected the **MERN technology stack**:

| Technology | Approved role |
|---|---|
| React.js | Frontend user interface. |
| Node.js | JavaScript runtime for the backend. |
| Express.js | Backend framework and API handling. |
| MongoDB | Database for Product and catalogue information. |

The stack supports the single-application Modular Monolith decision in ADR-001. The five functional modules remain logical modules of the application; the technology selection does not turn them into independent services.

## 6. Alternatives Considered

| Alternative | Description | Reason not selected |
|---|---|---|
| A different frontend framework | Use a frontend framework other than React.js. | The team explicitly selected React.js. No alternative framework was approved for this project. |
| A different backend runtime or framework | Use a runtime or backend framework other than Node.js and Express.js. | The team explicitly selected Node.js and Express.js for backend execution and API handling. |
| A relational database | Store catalogue information in a relational database. | MongoDB was the team's approved database choice. The project does not record a requirement that would justify replacing that decision. |
| MERN | Use React.js, Node.js, Express.js, and MongoDB in their approved roles. | **Selected** by the team as the project technology stack. |

The alternatives above document the principal technology categories considered. This ADR does not claim that the team conducted a benchmark or formally evaluated every available framework or database product.

## 7. Rationale

The MERN stack is the team's selected technology foundation for the Coffee Craft web application. It gives the project one approved frontend technology, one backend runtime and framework, and one database choice.

The roles are explicit:

- React.js provides the user-facing screens and interactions needed for the browsing-to-Cart journey.
- Node.js and Express.js provide the backend runtime and API handling.
- MongoDB stores Product and catalogue information.
- Browser Local Storage is used for Cart persistence as specified separately in ADR-003; it is not a replacement for MongoDB's Product/catalogue role.

The decision is consistent with the Modular Monolith because these technologies form one application stack. It does not imply a microservices deployment or introduce any external service.

The choice supports the architectural concerns in ASR-01 to ASR-03 through the application's organization and interfaces. It does not, by itself, guarantee data accuracy, state preservation, or reliability; those concerns still depend on the responsibilities and behaviour documented in the other ADRs.

## 8. Trade-offs and Consequences

### Advantages

- The project has one agreed technology stack for frontend, backend, and catalogue storage.
- React.js has a defined role in the user interface, while Express.js has a defined role in backend API handling.
- Node.js provides the runtime for the Express backend.
- MongoDB provides the selected persistent store for Product and catalogue information.
- The decision reduces uncertainty about technology selection during subsequent architecture documentation and project setup.

### Limitations and risks

- The team must ensure that Product/catalogue data responsibilities remain clear between the frontend and backend.
- The technology choice does not automatically enforce module boundaries or prevent tightly coupled code.
- The ADR does not select hosting, deployment infrastructure, build tools, testing libraries, or additional dependencies.
- No performance target is approved by this ADR. Candidate NFR-02 remains subject to its own approval and agreed test environment.
- MongoDB is selected for Product/catalogue information; this decision does not authorize storing Cart contents in MongoDB, because the approved Cart persistence decision is Browser Local Storage.

### Consequences for the project

- React.js is the approved frontend technology.
- Node.js and Express.js are the approved backend runtime and framework.
- MongoDB is the approved database for Product and catalogue information.
- Browser Local Storage handles Cart persistence under ADR-003.
- Any proposal to replace or add a framework, database, runtime, or external platform requires a new team decision and corresponding architecture documentation.

## 9. Related Requirements and Decisions

**Confirmed ASRs**
- ASR-01 — Product information integrity and consistency.
- ASR-02 — Customization state management and preservation.
- ASR-03 — Error handling and operational reliability.

**Relevant PRD references**
- FR-01 — Browse Products.
- FR-03 — Present understandable coffee profile information when approved information is available.
- FR-04 — View Product Details.
- FR-05 — Configure a Product using supported options.
- CON-06 — No technology, framework, hosting platform, or external integration is selected by the PRD itself; this ADR records the team's separate technology decision.

**Status qualifications**
- ASR-04 to ASR-07 remain proposed/pending and are not converted into approved business requirements by selecting this stack.
- NFR-02 and NFR-04 remain candidate NFR-based drivers and are not treated as approved quality targets here.

**Related ADRs**
- ADR-001 — Modular Monolith Architecture Style.
- ADR-003 — Data Persistence.
- ADR-005 — Communication and Integration.

---

## Amendment 1 — Supporting Tools for the MERN Stack

**Status of the original decision:** unchanged (MERN, Accepted). This amendment records supporting tools that the original ADR left unselected. Earlier text in this ADR that says tools or PRD rules are "not selected" or "pending" is superseded by this amendment and by PRD v1.0.

**Why:** A React application cannot be started without a build tool and routing, and the final build needs agreed tools so the AI agent does not choose its own (see AGENTS.md).

**Decision:**

| Need | Selected | Alternatives considered | Reason |
|---|---|---|---|
| Frontend build and dev server | Vite | Create React App; Next.js | Create React App is no longer maintained; Next.js is a separate framework with server rendering, which goes beyond MERN and ADR-001. |
| Frontend routing | React Router | Manual screen switching with state | Free navigation between screens (PRD 4.2) and "Page not found" (EC-17) need real routes. |
| Frontend state | React state with Context and `useReducer` | Redux or another state library | The state is small (Customization selections, Cart); a library adds complexity. |
| Database access | Mongoose | Native MongoDB driver | Mongoose gives a schema for the Product record (PRD 13.1). |
| Tests | Vitest (frontend and backend); Supertest for API tests | Jest | One tool for both sides; Supertest is the standard way to test Express routes. |
| Language | Plain JavaScript | TypeScript | Team time and familiarity; no type tooling to learn during the build. |
| Styling | Plain CSS (or CSS Modules) | CSS framework, UI component library | No extra dependency; layouts needed are small (NFR-04). |
| Configuration | `dotenv` for environment values; `cors` for local development | — | Keeps secrets and connection strings out of code (NFR-07). |

**Consequences:** Any tool not in this table still needs human approval before it is added.

---

## Amendment 2 — Project Set-up Details

Closes the set-up questions found when the context was tested with a fresh AI agent.

| Topic | Decision |
|---|---|
| Vite and JSX | `@vitejs/plugin-react` is part of "Vite" and is approved. |
| Package manager and modules | npm; ES modules (`"type": "module"`) on both sides; current Node.js LTS; current stable versions of the approved packages. |
| Packages and processes | One `package.json` in `client/` and one in `server/`; no root `package.json`. Run as two processes (Vite dev server with an `/api` proxy, and Express). Express does not serve the built client. |
| Root files | `.gitignore` (node_modules, `.env`, build output), `README.md` (how to run and seed), `MANUAL_TESTS.md` (manual checklist for NFR-01, NFR-02 timing of 20 actions, NFR-04, NFR-05, NFR-06). `server/.env.example` lists `PORT`, `MONGODB_URI`, `CLIENT_ORIGIN` without secrets. No other new files at the root and no new folders. |
| Test locations | Server tests in `server/tests/` (Vitest and Supertest). Client tests sit next to the file they test as `*.test.js`. |
| Component tests | No DOM test library (no jsdom, no React Testing Library). Component, layout, and accessibility checks are manual (`MANUAL_TESTS.md`). Logic (reducers, storage, API services, formatting) is tested with Vitest in the node environment. |
| API tests without a database | The `catalogRepository` file is replaced in tests by the seed data (`seedProducts.js`); no real MongoDB is needed for tests. |
| Seed data | `server/src/db/seedProducts.js` (data) and `seed.js` (script); tests use the same data. |
| Client IDs | `crypto.randomUUID()` for Cart line identifiers; Local Storage key `coffeeCraftCart`. |
| Amount multipliers | Constants 1, 2, 4 in the Pricing module (`amountMultipliers.js`). Product prices and surcharges are never hard-coded. |
| Folder layout inside the structure | The workspace itself is the project root (no nested `coffee-craft/` folder). `app/pages/` holds the screens that combine parts from several modules. Fixed explanation text lives in `client/src/modules/catalog/optionExplanations.js`. `routes.js`, `requestValidation.js`, `errorHandler.js` and the controllers sit in `server/src/api/`. Service files are named `<module>Service.js`; `db/` holds `connection.js`, `productModel.js`, `seedProducts.js`, `seed.js`; `config/index.js` reads the environment. |
| Module public surface | Each server module has an `index.js`; other modules import it only through that file. Only `catalogRepository.js` imports the Mongoose model. |

---

## Amendment 3 — Default Values

Closes the last minor questions from the third validation round.

| Topic | Decision |
|---|---|
| Ports and proxy | Express on port 5000; Vite on port 5173; Vite proxies `/api` to `http://localhost:5000`. `server/.env.example`: `PORT=5000`, `CLIENT_ORIGIN=http://localhost:5173`, `MONGODB_URI=` (to be filled locally; database name `coffeecraft`). |
| MongoDB | Collection `products`; one document per Product with the fields of PRD 13.1; `seed.js` upserts by `productId`, so it can be run again. |
| Filter parameters in the page address | Same names as the API: `beanType`, `roastLevel`, `strength`, `availableOnly`. |
| Last-updated date | Stored as text `YYYY-MM-DD` and shown as stored (seed value `2026-11-19`). |
| Saved Cart format | A plain list of line objects under `coffeeCraftCart`. "Unreadable" means: not valid JSON; not a list; a line missing a field or with a wrong data type; Cart Quantity not a whole number from 1 to 10; more than 20 lines; or duplicate `lineId`. Option names the catalogue no longer knows are not "damaged"; the server flags them (`invalid`). |
| Mocking the catalogue in tests | A Vitest module mock of `catalogRepository` returns a changeable copy of `seedProducts.js`, so tests can change availability or a price (PRD Examples 7 and 8). Production code is not changed for tests. |

---

## Amendment 4 — Deliverable 4 Project Documents

**Status:** Accepted; agreed by all three team members (Bismah Chaudhry, Rabbia Akhtar, Hafza Naz).

**Context:** Deliverable 4 requires a living `plan.md` with a retrievable history, a Workflow Evidence Log, a Group Contribution Log, and a Final Project Report. Amendment 2 allows only `.gitignore`, `README.md` and `MANUAL_TESTS.md` at the root and no new folders, so these documents had no approved place in the repository.

**Decision:**

| Topic | Decision |
|---|---|
| Plan | `plan.md` at the root: product objective, assumptions and open issues, vertical slices with priority and order, dependencies, acceptance criteria (or references to PRD criteria), and current slice status. |
| Plan history | The Git history of `plan.md` is the record of its versions. Each meaningful change is committed on its own, with the version number written at the top of the file. |
| `docs/` folder | One new top-level folder, `docs/`, holding only `workflow-evidence.md` (Workflow Evidence Log, one entry per slice), `contribution-log.md` (Group Contribution Log) and `final-report.md` (Final Project Report with the CCP Analysis). |
| Authority | These documents record the plan and the process. They do not add or change requirements, rules, or architecture. If any of them disagrees with `PRD.md`, `architecture.md` or an Accepted ADR, those decide, and the difference is raised with the team. |
| Code | No source code, tests, data, or configuration goes in `docs/`. The application does not read these files. |

**Alternatives considered:**
- Put all the documents at the root. Rejected because the root would get crowded alongside the code and the context files.
- Keep the documents outside the repository. Rejected because their history could not then be retrieved from Git, and D4 requires that history for `plan.md`.

**Consequences:** No change to the stack, the modules, the API, or the persistence. Any other new root file or folder still needs human approval.

---

## Amendment 5 — Lucide React Icons (Client)

**Status:** Accepted for the Deliverable 4 UI work; agreed by all three team members (Bismah Chaudhry, Rabbia Akhtar, Hafza Naz), as AGENTS.md section 16 requires.

**Context:** The D4 UI work adds icons, for example in the navigation bar and on buttons. Amendment 1 approves no icon tool, and any tool not in its table needs human approval. ADR-005 Amendment 3 records the related read-only display services (Google Fonts, Unsplash) and refers here for the icon package.

**Decision:** add one row to the Amendment 1 table.

| Need | Selected | Alternatives considered | Reason |
|---|---|---|---|
| Icons (client only) | Lucide React (`lucide-react`), installed in `client/` with an exact version | Inline SVG written by hand; an icon font from a CDN | Small icons imported one by one and bundled by Vite, with no network request at runtime. A CDN icon font would be another external service; hand-written SVG takes more team time. |

**Rules:**
- Icons are decoration next to existing text. They use `aria-hidden="true"` and never replace a text label, a status text or a PRD message (NFR-06: text labels; no information by colour or icon alone).
- Lucide React is an icon set, not a UI component library or CSS framework, so the Styling row of Amendment 1 is unchanged: plain CSS or CSS Modules only.
- Client only. The server gets no new dependency.
- Installed in `client/` at the exact version `1.77.0` (no `^` range) and first used in the D4 UI redesign. Change the version only on purpose, and commit `package.json` and `package-lock.json` together.

**Consequences:** AGENTS.md section 3 lists the tool. Any other icon, UI or styling package still needs human approval.

---

## Amendment 6 — Home Hero Image File

**Status:** Accepted for the D4 UI work; agreed by all three team members (Bismah Chaudhry, Rabbia Akhtar, Hafza Naz), as AGENTS.md section 16 requires.

**Decision:** one image file is added to the client: `client/src/app/pages/home-hero.jpeg`, the Home hero photo supplied by the team (a Coffee Craft cup with coffee beans). Vite bundles it with the app, so it makes no external request. It is decorative (`alt=""`) and is not Product information (PRD 13.1).

**Size (accepted by the team):** the file is 673 × 354 pixels, so it can look soft on large or high-density screens. The team accepts this size for the demo; a larger version (at least 1800 pixels wide) would be an optional later improvement. **Source (confirmed by the team):** the team generated the image with an AI image tool, so no third-party licence applies. The `refrence image/` folder that held the design reference has been removed from Git and added to `.gitignore`.

---

## Amendment 7 — Accessories Files (S-12)

**Status:** Accepted; decided by the project team (Bismah Chaudhry, Rabbia Akhtar, Hafza Naz) after the instructor asked for an Accessories page (PRD v1.2, Section 10.4).

**Context:** PRD v1.2 adds Accessories (FR-11, FR-12). The project structure in AGENTS.md section 3 had no place for their files, and the accessory photos supplied by the team need to be served by the client.

**Decision:** these files and folders are added. No new dependency, tool or framework.

| Where | Files |
|---|---|
| `server/` | `seedAccessories.js` (seeds and exports the twelve accessories; `npm run seed:accessories`) |
| `server/src/models/` | `Accessory.js` (Mongoose model, collection `accessories`) |
| `server/src/routes/` | `accessories.js` (`GET /api/accessories`, registered in `app.js`) |
| `server/src/modules/accessories/` | `accessoryRepository.js` (the only file that imports the Accessory model), `accessoriesService.js` |
| `server/tests/` | `accessories.api.test.js` |
| `client/src/app/pages/` | `AccessoriesPage.jsx`, `AccessoriesPage.css`, `accessorySort.js` (category filter and sort, display only) and its test |
| `client/src/services/api/` | `accessoriesApi.js`, `accessoriesApi.test.js` |
| `client/public/images/` | Team images served as they are: `accessories-hero.jpg` (Accessories hero) and the accessory photos of A2, A3, A4, A7, A8, A10 and A12 |

**Consequences:** `client/public/` is the only folder Vite serves as it is; it holds images only. The new server folders hold only the accessory files. AGENTS.md section 3 lists them.

---

## Amendment 8 — About Us Page Files (S-13)

**Status:** Accepted; decided by the project team (PRD v1.3, FR-13).

**Decision:** two files are added in `client/src/app/pages/`: `AboutPage.jsx` and `AboutPage.css`, with the route `/about` and an "About" link in the navigation bar. The page is static: no API call, no new module, no new dependency. It reuses the bundled Home hero image (Amendment 6) and the Lucide icons (Amendment 5).

**Consequences:** none for the server, the modules, the API or the data.


---

## Amendment 9 — Demo Checkout Page Files (S-14)

**Status:** Accepted; decided by Rabbia Akhtar on 27 November 2026 after the instructor asked for a payment page that takes the user's details (PRD v1.4, Section 10.5). Confirmed by Bismah Chaudhry and Hafza Naz (reported 27 November 2026), so all three members agree (AGENTS.md section 16).

**Decision:** these files are added. No new dependency, tool or framework.

| Where | Files |
|---|---|
| `client/src/app/pages/` | `CheckoutPage.jsx`, `CheckoutPage.css`, `checkoutForm.js` (the contact-details checks, BR-27) and `checkoutForm.test.js` |

The route `/checkout` is added in `App.jsx`. The Cart screen gets a "Proceed to Checkout" link and the Cart context a `clearCart` action (both in the `cart` module).

**Consequences:** none for the server, the API or MongoDB.

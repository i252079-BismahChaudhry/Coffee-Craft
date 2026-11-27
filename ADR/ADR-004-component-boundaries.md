# ADR-004: Functional Module Boundaries and Responsibilities

## 1. ADR Number and Title

**ADR-004 — Functional Module Boundaries and Responsibilities**

## 2. Status

**Status: Accepted**

> **Reading note:** Where the text of this ADR says a rule or tool is "pending", "proposed", "candidate", "open", or "not selected", it is superseded by the final PRD (Version 1.1) and by the Amendments at the end of this ADR. The Amendments and ADR-006 decide.

## 3. Date

**8 November 2026**

## 4. Context

Coffee Craft includes several related capabilities: browsing and presenting Product information, filtering the catalogue, selecting customization options, calculating configured prices, and adding/reviewing Cart items.

These capabilities have different responsibilities and data concerns. Without defined boundaries, Product information, filtering criteria, customization state, pricing calculations, and Cart representation could become mixed together. This could make it harder to preserve customization selections, maintain consistent Product information, and communicate operation failures correctly.

The team has approved five logical functional modules within the single-application Modular Monolith. The modules are not separate deployable services.

The boundaries must also preserve the distinction between confirmed and proposed business behaviour. In particular, detailed configuration validation, customized pricing rules, availability management, and expanded Cart consistency are represented by proposed/pending ASR-04 to ASR-07. The module structure may provide places for these responsibilities, but it does not approve the underlying business rules or sample catalogue values.

## 5. Decision

The team has approved the following five logical functional modules:

| Module | Approved responsibility | Boundary |
|---|---|---|
| **Product Catalog** | Responsible for Product information and Product Details; provides accurate and consistent Product information. | Owns the logical responsibility for Product and catalogue information. Filtering and Cart presentation do not become owners of the Product source information. |
| **Filtering** | Responsible for filtering coffee Products using supported criteria. | Applies supported filtering criteria to Product catalogue information. The exact filter criteria remain open in the PRD. |
| **Customization** | Responsible for Bean Type, Roast Level, grind, and Amount selections; preserves user selections during relevant navigation. | Manages the user's selected Product options and the related customization state. Product-specific option rules remain subject to the status of the relevant requirements. |
| **Pricing** | Responsible for customized Product price calculations, using approved pricing rules when those rules are confirmed. | Centralizes the responsibility for configured price calculation. It must not treat proposed sample prices or surcharges as client-approved. |
| **Cart** | Responsible for adding and reviewing configured Products; maintains customization information and keeps Cart Quantity separate from Amount. | Manages the Cart representation and review of configured items. Cart addition is not order placement or payment confirmation. |

These modules are logical parts of the Modular Monolith. Their internal implementation and exact class/file structure are not prescribed by this ADR.

## 6. Alternatives Considered

| Alternative | Description | Reason not selected |
|---|---|---|
| One combined business module | Put Product information, filtering, customization, pricing, and Cart behaviour into one undifferentiated module. | This would provide fewer boundaries but would combine responsibilities with different purposes and data concerns. It would make ownership and change impact less clear. |
| More numerous, narrowly divided modules | Create separate modules for every small operation, such as individual modules for Bean Type, Roast Level, grind, Amount, each Cart calculation, and each Product information field. | This would introduce unnecessary fragmentation for the current project scope and could make coordination more complex without a documented need for those additional module boundaries. |
| Five approved functional modules | Separate Product Catalog, Filtering, Customization, Pricing, and Cart as logical modules within one application. | **Selected.** It provides the team-approved responsibility separation while keeping the architecture proportionate to the current scope. |
| Five separately deployed services | Deploy each functional module as its own service. | Not selected because the team approved a Modular Monolith, not a microservices architecture. |

## 7. Rationale

The five-module arrangement follows the principal user and business capabilities in the validated PRD while making responsibility ownership explicit.

- **Product Catalog** provides a clear home for Product information and Product Details, supporting ASR-01.
- **Filtering** isolates the responsibility for applying supported criteria to the catalogue without assuming that filter criteria have already been finalized.
- **Customization** provides a clear owner for Bean Type, Roast Level, grind, and Amount selections and supports preservation of selections, as required by ASR-02.
- **Pricing** gives customized price calculation a single logical responsibility. This is an appropriate structural provision for proposed ASR-05, but the actual formula and values remain subject to confirmation.
- **Cart** owns the add/review capability and preserves the distinction between Amount and Cart Quantity. This is structurally aligned with proposed ASR-07, without representing all detailed Cart rules as approved.

The five modules also fit the Modular Monolith selected in ADR-001. They are internal boundaries, not separate deployment units.

## 8. Trade-offs and Consequences

### Advantages

- Each major user-facing capability has an identifiable logical responsibility.
- Product information has a clear owner, supporting consistency across screens.
- Customization state is not treated as incidental presentation-only data.
- Pricing responsibility is separated from the Cart's responsibility to review configured items.
- The Cart's role is distinct from checkout, order placement, and payment.
- The module count remains limited to five meaningful functional areas.

### Limitations and risks

- The five-module structure does not by itself guarantee that dependencies remain controlled; the team must preserve the boundaries in implementation.
- Some user journeys require information from more than one module. The architecture must coordinate these interactions without transferring ownership of another module's responsibility.
- Exact filter criteria, Product detail fields, and some customization and Cart behaviours remain open or proposed in the PRD.
- The Pricing module must not hard-code the proposed sample catalogue and surcharges as approved policy before confirmation.
- The module list does not add a separate Availability module. Proposed availability behaviour must not be interpreted as an approved sixth module or external inventory integration.
- Error handling is an architectural concern from ASR-03, but the team-approved list of five functional modules does not define a sixth Error Handling module.

### Consequences for the project

- Product Catalog, Filtering, Customization, Pricing, and Cart are the approved logical module boundaries.
- These modules remain within one application and are not separately deployable.
- Product Catalog is responsible for Product information; Filtering consumes catalogue information to apply supported criteria.
- Customization manages selections; Pricing calculates configured prices under confirmed rules; Cart manages adding and reviewing configured items.
- Detailed validation, pricing, availability, and Cart rules must retain their proposed/pending status until the required client/team confirmation is recorded.
- The approved responsibilities and interfaces must be reflected consistently in architecture documentation and subsequent implementation planning.

## 9. Related Requirements and Decisions

**Confirmed ASRs**
- ASR-01 — Product information integrity and consistency (FR-03, FR-04, EC-03).
- ASR-02 — Customization state management and preservation (FR-05, EC-10).
- ASR-03 — Error handling and operational reliability (EC-08, EC-09, EC-11).

**Proposed/pending ASRs — structural support only**
- ASR-04 — Product-specific configuration validation (FR-06, BR-14, EC-07, EC-15).
- ASR-05 — Customized pricing consistency (FR-07, BR-15, EC-16).
- ASR-06 — Availability verification and revalidation (FR-08, FR-10, BR-08–BR-13, EC-05, EC-06, EC-13, EC-14).
- ASR-07 — Cart data consistency and quantity modelling (FR-09, BR-06, BR-07).

**Relevant PRD references**
- FR-01 — Browse Products.
- FR-02 — Filter Products; exact criteria remain open.
- FR-03 and FR-04 — Product profile information and Product Details.
- FR-05 — Product customization.
- FR-06 and FR-07 — Proposed detailed validation and customized pricing behaviour.
- FR-08 and FR-09 — Cart addition and review; detailed availability and Cart review rules remain pending as specified in the PRD.
- BR-01 to BR-07 — Approved terminology, including Amount and Cart Quantity distinction and the Cart/order boundary.
- CON-01 and CON-02 — Cart-level scope and exclusions.

**Related ADRs**
- ADR-001 — Modular Monolith Architecture Style.
- ADR-002 — MERN Technology Stack.
- ADR-003 — Product Catalogue and Cart Data Persistence.
- ADR-005 — Communication and Integration.

---

## Amendment 1 — Module Placement (client and server)

**Status of the original decision:** unchanged (five logical modules, Accepted). Where this ADR says validation, pricing, availability, or Cart rules are "proposed/pending" or that no Availability module exists, PRD v1.0 has finalised the rules and ADR-006 explains where each module runs. **No sixth module is added.**

| Module | Server (Node.js / Express) | Browser (React) |
|---|---|---|
| **Product Catalog** | Reads Product records from MongoDB, including availability status; serves Product information and Product Details. **Owns availability status.** | Shows Product, Taste Information, and Product Details screens. |
| **Filtering** | Applies the filters in PRD BR-21 to catalogue data. | Collects filter choices and shows results and the count. |
| **Customization** | Owns the option rules: validates a configuration (required, supported, available) and returns problems (BR-14). | Owns the current selections (in memory, kept across screens: EC-10) and shows messages. |
| **Pricing** | Only place that calculates prices (BR-15). | Displays prices; never calculates. |
| **Cart** | Stateless check: validates Cart lines, rechecks availability, recalculates prices, returns line statuses, subtotal, and readiness (FR-10). Stores nothing. | Owns Cart state, the Cart screens, and Local Storage persistence (BR-16, BR-19). |

**Allowed dependencies (backend):** Cart → Customization, Pricing, Product Catalog. Customization → Product Catalog. Pricing → Product Catalog. Filtering → Product Catalog. Product Catalog depends on no other module. Customization, Pricing, Filtering and Product Catalog must not depend on Cart. Customization and Pricing must not depend on each other (the API layer calls Customization, then Pricing).

**Cross-cutting:** error handling is still not a sixth module (ASR-03).

---

## Amendment 2 — Accessories (S-12)

**Status:** Accepted; decided by the project team (Bismah Chaudhry, Rabbia Akhtar, Hafza Naz) after the instructor asked for an Accessories page (PRD v1.2, Section 10.4).

**Context:** the Original decision allows five modules and no sixth. Accessories have no options, customization or pricing formula, so they do not fit inside Product Catalog, Customization or Pricing without mixing their responsibilities.

**Decision:**
- **Server:** a separate `accessories` module (`server/src/modules/accessories/`) lists the accessories. It depends on no other module, and no module depends on it. It holds no coffee rule.
- **Client:** no new module. The Accessories page is in `app/pages/` (it composes `services/api/` and the `cart` module). The `cart` module owns accessory lines in the Cart (adding, Cart Quantity, removal, display).
- **Allowed dependencies (backend):** unchanged for the five coffee modules; `accessories` stands alone.

**Consequences:** the five coffee modules and their boundaries are unchanged. "No sixth module" in the Original decision now reads "no sixth module for the coffee flow".


---

## Amendment 3 — Demo Checkout (S-14)

**Status:** Accepted; decided by Rabbia Akhtar on 27 November 2026 after the instructor asked for a payment page that takes the user's details (PRD v1.4, Section 10.5). Confirmed by Bismah Chaudhry and Hafza Naz (reported 27 November 2026), so all three members agree (AGENTS.md section 16).

**Decision:** no new module, on the client or the server. The Checkout page is in `app/pages/` and composes the `cart` module (Cart lines, totals, `clearCart`) and `services/api/` (the Cart check). The `cart` module only links to `/checkout`; it does not import the page. The contact-details checks are form checks of that page (`checkoutForm.js`), not a coffee rule.

**Consequences:** the five coffee modules, the `accessories` module and the dependency directions are unchanged.

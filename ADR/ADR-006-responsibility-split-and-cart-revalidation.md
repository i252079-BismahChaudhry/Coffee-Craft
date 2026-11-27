# ADR-006: Client–Server Responsibility Split and Cart Revalidation

## 1. ADR Number and Title

**ADR-006 — Client–Server Responsibility Split and Cart Revalidation**

## 2. Status

**Status: Accepted**

## 3. Date

**19 November 2026**

## 4. Context

The final validated PRD (v1.0) closes the rules that earlier ADRs left open: customization validation (BR-14), pricing (BR-15), availability (BR-08 to BR-13), and Cart behaviour (BR-16, BR-17, BR-19).

ADR-003 put Cart contents in Browser Local Storage. ADR-004 defined five logical modules. But two questions stayed unclear:

1. Customization and Cart are described as "backend modules", yet their data (selections, Cart) lives in the browser. What does each module do on the server and what does it do in the browser?
2. Availability and prices live in MongoDB, but the Cart lives in the browser. How does a Cart item get its availability and price rechecked (FR-10) without a backend Cart store?

Drivers: ASR-04 (validation), ASR-05 (pricing consistency), ASR-06 (availability recheck), ASR-07 (Cart consistency), ASR-10 (security: browser data is untrusted).

## 5. Decision

**The server is the single authority for business rules. The browser holds state and shows results.**

1. **Rules run on the server.** Option validation (BR-14), price calculation (BR-15), and availability checks (BR-10, BR-11) are done only by the backend modules Customization, Pricing, and Product Catalog. The frontend never calculates prices or decides validity; it displays what the backend returns.
2. **State lives in the browser.** The frontend holds the current Customization selections (in memory, kept across screens: EC-10) and the Cart (in memory and in Local Storage: BR-19).
3. **The backend Cart module is a stateless checker** (exact fields: ADR-005 Amendment 2). It stores nothing. It receives Cart lines, checks each one (Customization validation, availability, Pricing), and returns the status and current price for every line, the available subtotal, and the readiness status ("ready" or "needs attention"). This is the implementation of FR-10 and of the check before Cart addition (BR-10).
4. **Availability is a status in the catalogue record** (Product and each option), owned by Product Catalog. The maintainer changes it in the catalogue data outside the application (BR-09). No admin panel and no inventory system is built (CON-04, CON-05).
5. **Revalidation moments:** (a) when a configuration is quoted on the Customization screen, (b) when it is added to the Cart (the browser sends the one new line to the Cart check), (c) whenever the Cart is opened, and (d) when the user selects "Recheck availability".
6. **Stored prices are snapshots.** A Cart line's stored price is only what was shown when it was added. The recheck replaces it with the current price and the client shows "Price updated from Rs. X to Rs. Y" if it changed (BR-17).

## 6. Alternatives Considered

| Alternative | Description | Reason not selected |
|---|---|---|
| All rules in the frontend | Validation, pricing, and availability calculated in React using catalogue data sent to the browser. | Rules would be copied into the browser, where users can change them; a changed price or option could reach the Cart. It also makes the catalogue owner of rules in two places. Violates ASR-05 and ASR-10. |
| Server-stored Cart (session or database) | Store each Cart in MongoDB and let the backend Cart module own it. | Needs a user identity or session, which adds accounts-like behaviour outside scope (CON-03) and conflicts with ADR-003. |
| Server-authoritative rules with stateless Cart check | Server applies all rules; the browser keeps state; the server rechecks Cart lines on request. | **Selected.** Rules live in one place, no new storage, no accounts, and the recheck works with the browser-held Cart. |

## 7. Rationale

- One place for each rule means the price and validity a user sees are always the ones the system enforces (ASR-04, ASR-05).
- The browser-held Cart can be damaged or edited by the user, so it is never trusted: it is revalidated by the server on every recheck (ASR-07, ASR-10).
- A stateless check keeps ADR-003's decision (Local Storage) and ADR-001's single-application shape, and needs no new component.
- The recheck shows the "Needs attention" status that a future order-confirmation stage can use, without building that stage (CON-07).

## 8. Trade-offs and Consequences

### Advantages
- One implementation of validation, pricing, and availability.
- No server-side Cart storage, no accounts, no session handling.
- Failure of the server check is visible and handled (EC-21); the Cart is never shown as "ready" without a check.

### Limitations and risks
- The Cart screen needs the server for the recheck; offline use shows saved items but cannot confirm readiness (EC-21).
- Every Customization change that needs a price makes one request; this must stay inside NFR-02 (2 seconds).
- Frontend module folders may look like they could hold rules; the boundary must be enforced in code review (AGENTS.md).

### Consequences for the project
- ADR-004 module placement is clarified by its Amendment 1.
- The required API operations are listed in ADR-005 Amendment 1.
- A Cart item is identified by Product and exact configuration (BR-16).

## 9. Related Requirements and Decisions

- **PRD:** FR-05 to FR-10; BR-09 to BR-17, BR-19; EC-13, EC-14, EC-18, EC-19, EC-21; CON-04, CON-05, CON-07.
- **ASRs:** ASR-04, ASR-05, ASR-06, ASR-07, ASR-10.
- **Related ADRs:** ADR-001, ADR-003, ADR-004, ADR-005.

---

## Amendment 1 — Accessory Lines (S-12)

**Status:** Accepted; decided by the project team (Bismah Chaudhry, Rabbia Akhtar, Hafza Naz) after the instructor asked for an Accessories page (PRD v1.2, Section 10.4).

**Decision:** accessories have no business rule beyond their fixed price (PRD BR-23 to BR-25), so the browser handles accessory lines on its own:
- they are added without a server check and are never sent to `POST /api/cart/check`;
- their line total is price × Cart Quantity, and the Cart subtotal is the server's coffee subtotal plus the accessory line totals; these are the only price calculations in the browser;
- a Cart with only accessory lines does not call the server and shows no readiness status.

**Consequences:** every coffee rule (validation, pricing, availability, the Cart check) stays on the server exactly as before.


---

## Amendment 2 — Demo Checkout Form Checks in the Browser (S-14)

**Status:** Accepted; decided by Rabbia Akhtar on 27 November 2026 after the instructor asked for a payment page that takes the user's details (PRD v1.4, Section 10.5). Confirmed by Bismah Chaudhry and Hafza Naz (reported 27 November 2026), so all three members agree (AGENTS.md section 16).

**Context:** the Original decision puts every business rule on the server. The demo Checkout (PRD 6.9) asks for contact details that, by PRD BR-20 and ADR-003 Amendment 3, never leave the browser, so the server cannot check them.

**Decision:**
- The required-field, phone and email checks of PRD BR-27 run in the browser (`client/src/app/pages/checkoutForm.js`). They are form checks only; they decide nothing about Products, options, prices or availability.
- Readiness stays on the server: the Checkout page sends the coffee lines to `POST /api/cart/check` when it opens and shows the form only when `readiness` is `ready` (or there is no coffee line). The total is the server's `availableSubtotal` plus the accessory line totals (Amendment 1); the browser does no other price arithmetic.
- "Place demo order" empties the Cart in the browser and shows a demo confirmation. Nothing is sent to the server.

**Consequences:** every coffee rule (validation, pricing, availability, the Cart check) stays on the server exactly as before.

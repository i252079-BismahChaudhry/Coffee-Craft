# ADR-003: Product Catalogue and Cart Data Persistence

## 1. ADR Number and Title

**ADR-003 — Product Catalogue and Cart Data Persistence**

## 2. Status

**Status: Accepted**

> **Reading note:** Where the text of this ADR says a rule or tool is "pending", "proposed", "candidate", "open", or "not selected", it is superseded by the final PRD (Version 1.1) and by the Amendments at the end of this ADR. The Amendments and ADR-006 decide.

## 3. Date

**8 November 2026**

## 4. Context

Coffee Craft handles two distinct categories of information with different persistence decisions:

1. Product and catalogue information used to browse Products and display approved coffee profile information and Product Details.
2. A user's Cart contents, including configured Product selections, which the team wants to retain after a page reload in the same browser.

The confirmed ASRs make data handling important. ASR-01 requires Product information to remain accurate and missing information not to be fabricated. ASR-02 requires customization selections to be preserved while the user moves between Customization and Product Information screens. ASR-03 requires failed operations to be reported accurately.

The PRD identifies Cart persistence after reload/return visit as an open question (EC-12 and OQ-04). The team has now made an explicit architectural decision for this project: Cart contents will be stored in Browser Local Storage and remain available after page reloads in the same browser, provided browser storage has not been cleared. Cross-device Cart synchronization is excluded.

This decision is limited to persistence. It does not add customer accounts, authentication, checkout, payment, or order placement.

## 5. Decision

The team has approved the following data persistence arrangement:

| Data | Approved storage | Persistence behaviour |
|---|---|---|
| Product information and catalogue information | MongoDB | Stored in the application's database. |
| Cart contents | Browser Local Storage | Retained after page reloads in the same browser, provided the browser's stored data has not been cleared. |
| Cross-device Cart synchronization | Not included | Cart contents are not synchronized between different devices or browsers. |

Cart contents stored in Local Storage must preserve the information required to review the configured Cart items, including the Product reference/details needed by the Cart, customization selections, Amount, Cart Quantity, and displayed price information as applicable to the approved Cart behaviour.

This ADR does not approve the proposed pricing catalogue, surcharge values, availability rules, or other pending business rules.

## 6. Alternatives Considered

| Alternative | Description | Reason not selected |
|---|---|---|
| Keep Cart contents only in temporary frontend memory | Store Cart state only while the application page remains active. | This would not satisfy the team's approved requirement to retain Cart contents after a page reload. |
| Store Cart contents in MongoDB on the backend | Persist each user's Cart in the application database. | The team selected Browser Local Storage for the current project. Backend Cart persistence would also raise additional identity and association questions that are outside the approved scope. |
| Store Cart contents in Browser Local Storage | Store Cart state in the user's browser and restore it after a reload. | **Selected.** This meets the approved same-browser reload persistence behaviour without introducing customer accounts or cross-device synchronization. |
| Synchronize Cart contents across devices | Store Cart centrally and associate it with a user identity or another synchronization mechanism. | Not selected because cross-device synchronization and customer accounts/authentication are outside the current project scope. |

## 7. Rationale

The selected arrangement distinguishes catalogue data from user-specific Cart state.

MongoDB is the team's approved persistent store for Product and catalogue information. This supports a defined source for Product information used by Product Catalog and the browsing experience.

Browser Local Storage is selected for Cart contents because the team requires the Cart to survive page reloads in the same browser. This provides the approved persistence behaviour without adding a customer-account or cross-device synchronization capability.

The decision also respects the project boundary:

- The Cart remains a review capability, not an order.
- Cart persistence does not imply that an item is reserved or guaranteed to remain available.
- Local Storage persistence is conditional on the browser data not being cleared.
- Cart state is not synchronized across browsers or devices.
- Customization state preservation during navigation (ASR-02) remains required; Local Storage is the approved persistence mechanism for Cart contents, not a claim that every transient screen interaction must be persisted there.

## 8. Trade-offs and Consequences

### Advantages

- Product and catalogue information have an approved database location.
- Cart contents survive page reloads in the same browser when Local Storage remains intact.
- The current project does not need customer accounts or a backend Cart synchronization mechanism to meet the approved persistence decision.
- The storage arrangement is consistent with the current Cart-level scope.

### Limitations and risks

- Cart contents can be lost if the user clears browser storage or uses a different browser/device.
- Local Storage is browser-local and does not provide cross-device synchronization.
- The application must handle missing, malformed, or unavailable stored Cart data without falsely reporting that a Cart was restored successfully.
- Browser-stored Cart data must not be treated as authoritative proof of current Product availability or as an order confirmation.
- If the Product catalogue changes, the Cart review experience may need to handle references or displayed information that no longer match current catalogue information. The precise refresh/reconciliation behaviour is not newly defined by this ADR.
- The PRD's proposed availability revalidation rules remain pending confirmation; Local Storage does not implement or approve those rules.

### Consequences for the project

- Product and catalogue information are stored in MongoDB.
- Cart contents are stored in Browser Local Storage.
- The Cart is restored after reload in the same browser when the stored data is available and has not been cleared.
- Cross-device Cart synchronization is not implemented.
- No account, authentication, order, or payment data model is introduced by this decision.
- The Cart must distinguish **Amount** (package size selected during customization) from **Cart Quantity** (number of configured packages), consistent with PRD terminology. The detailed Cart consistency behaviour in ASR-07 remains proposed/pending.

## 9. Related Requirements and Decisions

**Confirmed ASRs**
- ASR-01 — Product information integrity and consistency (FR-03, FR-04, EC-03).
- ASR-02 — Customization state management and preservation (FR-05, EC-10).
- ASR-03 — Error handling and operational reliability (EC-08, EC-09, EC-11).

**Relevant PRD references**
- FR-03 — Coffee profile information.
- FR-04 — Product Details.
- FR-05 — Product customization.
- FR-08 — Add configured Product to Cart.
- FR-09 — Cart review details; detailed behaviour remains proposed/pending confirmation in the PRD.
- EC-10 — Preserve customization selections between Customization and Product Information screens; accepted.
- EC-12 and OQ-04 — Cart persistence was open in the PRD; the team's approved decision in this ADR resolves the persistence choice for the architecture.
- BR-05 — Amount means package size/quantity selected during customization.
- BR-06 — Cart Quantity means number of configured packages and is distinct from Amount.
- BR-07 — Adding an item to Cart does not place an order or confirm payment.
- CON-01 and CON-02 — Current scope ends at Cart review; checkout, payment, order placement, delivery, and inventory-management software are excluded.

**Related ADRs**
- ADR-001 — Modular Monolith Architecture Style.
- ADR-002 — MERN Technology Stack.
- ADR-004 — Component Boundaries.

---

## Amendment 1 — Effects of the Final PRD

**Status of the original decision:** unchanged. Where this ADR says a PRD item is "open", "proposed" or "pending" (for example OQ-04, EC-12, ASR-07, availability, pricing), PRD v1.0 has closed it. The points below complete the decision.

1. **Availability is stored in MongoDB** inside the catalogue record: a status for the Product and a status for each option (PRD BR-09, 13.1). Product Catalog owns it. The maintainer changes it in the catalogue data outside the application.
2. **Cart line stored in Local Storage** holds: a line identifier, the Product identifier and name, the selected Bean Type, Roast Level, grind, Amount, Cart Quantity, and the price shown when the line was added. The stored price is a snapshot only.
3. **Reconciliation is defined:** the snapshot is replaced by the current catalogue price whenever the Cart is rechecked (ADR-006). A changed price shows "Price updated from Rs. X to Rs. Y" (BR-17).
4. **Reading the Cart:** data from Local Storage is untrusted. If it is missing, damaged, or unreadable, the Cart starts empty and the user is told (EC-18).
5. **Not persisted:** Customization selections that are not yet in the Cart are kept in memory only (PRD 4.2 and BR-19); they return to defaults after a reload.
6. **Limits:** Cart Quantity 1 to 10 per line, at most 20 lines (BR-16, EC-20).

---

## Amendment 2 — Accessories Data and Accessory Cart Lines (S-12)

**Status:** Accepted; decided by the project team (Bismah Chaudhry, Rabbia Akhtar, Hafza Naz) after the instructor asked for an Accessories page (PRD v1.2, Section 10.4).

**Decision:**
1. **MongoDB:** a second collection, `accessories`, holds the twelve accessories (PRD 6.8, 13.4). It is separate from `products`; the Product catalogue is unchanged.
2. **Local Storage:** the same key `coffeeCraftCart` also holds accessory lines: `{ lineId, accessoryId, name, price, cartQuantity, type: "accessory", imageUrl }`. Coffee lines keep their format (no `type`, or `type: "coffee"`). `imageUrl` may be missing or null in older lines; the Cart then shows an icon.
3. **Reading the Cart:** an accessory line is checked like a coffee line (EC-18): a damaged accessory line makes the whole saved Cart unreadable.
4. **Price snapshot:** an accessory line keeps the price shown when it was added; it is not rechecked (PRD BR-25).

**Consequences:** the Cart limits (Cart Quantity 1 to 10, at most 20 lines) count coffee and accessory lines together.


---

## Amendment 3 — Demo Checkout Contact Details (S-14)

**Status:** Accepted; decided by Rabbia Akhtar on 27 November 2026 after the instructor asked for a payment page that takes the user's details (PRD v1.4, Section 10.5). Confirmed by Bismah Chaudhry and Hafza Naz (reported 27 November 2026), so all three members agree (AGENTS.md section 16).

**Decision:**
1. **Contact details are not persisted.** The full name, phone number, email address and delivery address typed on the demo Checkout (PRD BR-27) live only in React state on that page. They are not saved in Local Storage, not sent to the server, and not stored in MongoDB. They are gone when the demo order is placed, the page is left or the page is reloaded.
2. **Placing the demo order empties the Cart:** the empty Cart is saved under `coffeeCraftCart` like any other Cart change. If saving fails, the demo order is not placed (PRD EC-28).
3. **No order data:** no order, payment or customer record is created anywhere. No new collection and no new Local Storage key.

**Consequences:** ADR-003's split is unchanged: MongoDB holds the catalogue and accessories, Local Storage holds only the Cart (PRD BR-19, BR-20).

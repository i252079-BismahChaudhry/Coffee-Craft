# ADR-001: Modular Monolith Architecture Style

## 1. ADR Number and Title

**ADR-001 — Modular Monolith Architecture Style**

## 2. Status

**Status: Accepted**

> **Reading note:** Where the text of this ADR says a requirement or rule "remains open", is "pending confirmation", or is "candidate evidence" (for example FR-02, FR-08, NFR-03), it is superseded by the final PRD (Version 1.1), where every one of those rules is decided. The architecture decision itself (Modular Monolith) is unchanged.

## 3. Date

**8 November 2026**

## 4. Context

Coffee Craft is an online coffee store intended to help users understand coffee products and select products according to their preferences. The validated product scope covers browsing and filtering Products, viewing coffee information and Product Details, configuring a Product, and adding and reviewing configured items in the Cart. The current scope ends at Cart review.

The architecture must organize these capabilities while supporting the confirmed need for accurate Product information, preservation of customization selections during relevant navigation, and reliable handling of failed operations. These concerns are reflected in ASR-01, ASR-02, and ASR-03.

The project is a bounded university exercise. The PRD excludes checkout, payment processing, order placement, delivery management, inventory-management software, and external inventory integration. The project does not establish a need for independently deployed services.

The team therefore needed to select an architectural style that provides clear internal responsibility boundaries without introducing deployment and coordination complexity that is not justified by the current scope.

## 5. Decision

The team has selected a **Modular Monolith**.

Coffee Craft will be developed and deployed as one application. Its internal responsibilities will be organized into well-defined logical modules. The modules will remain part of the same application; they will not be implemented as separately deployable microservices.

## 6. Alternatives Considered

| Alternative | Description | Reason not selected |
|---|---|---|
| Simple monolithic structure without explicit module boundaries | Implement the application as one application with limited separation of business responsibilities. | It would provide a single deployment, but weak internal boundaries could make Product Catalog, Filtering, Customization, Pricing, and Cart responsibilities harder to maintain and review. |
| Microservices architecture | Split business capabilities into independently deployable services communicating over service interfaces. | The current project does not require independent deployment, separate scaling, or external service integration. Microservices would add deployment, network communication, service coordination, and operational complexity beyond the validated scope. |
| Modular Monolith | Keep one application while separating internal responsibilities into defined modules. | **Selected.** It provides internal organization without requiring separately deployed services. |

## 7. Rationale

The Modular Monolith is suitable because the current Coffee Craft capabilities form one cohesive browsing-to-Cart application. The team can define clear responsibilities for the five functional modules while retaining a single application boundary.

This approach supports:

- **ASR-01 — Product information integrity:** Product information can have a clear internal responsibility within Product Catalog.
- **ASR-02 — Customization state preservation:** Customization can be managed by a dedicated module and coordinated with the relevant screens.
- **ASR-03 — Error handling and operational reliability:** Operations can use consistent internal handling and communicate accurate success or failure outcomes.
- **Maintainable responsibility boundaries:** The five approved functional modules can be organized without treating them as separate services.
- **Scope control:** A single application is proportionate to a project whose current outcome is Cart review and which excludes checkout and external inventory integration.

The team selected this style as an architectural structure, not as a claim that all proposed business rules have been approved.

## 8. Trade-offs and Consequences

### Advantages

- One application simplifies the development and deployment model for the current project.
- Logical modules make responsibilities easier to understand, test, and maintain.
- Internal module boundaries can reduce unnecessary coupling when they are respected.
- The design avoids the network, deployment, and operational concerns introduced by microservices.
- The style can support the current Cart-level scope without requiring a distributed architecture.

### Limitations and risks

- Modules share one application lifecycle and deployment unit; they cannot be deployed independently.
- Poorly enforced boundaries could allow modules to become tightly coupled despite the intended modular structure.
- A defect or resource problem in the application may affect the application as a whole.
- Future requirements for independent deployment or scaling would require a new architectural evaluation; they are not assumed by this ADR.

### Consequences for the project

- Product Catalog, Filtering, Customization, Pricing, and Cart are logical modules within one application.
- They must not be documented or implemented as separate deployable microservices under this decision.
- Module responsibilities and communication are documented further in ADR-004 and ADR-005.
- The selected technology stack is recorded separately in ADR-002.

## 9. Related Requirements and Decisions

**Confirmed ASRs**
- ASR-01 — Product information integrity and consistency (FR-03, FR-04, EC-03).
- ASR-02 — Customization state management and preservation (FR-05, EC-10).
- ASR-03 — Error handling and operational reliability (EC-08, EC-09, EC-11; NFR-03 is supporting candidate evidence, not an approved NFR target).

**Other relevant PRD references**
- FR-01 — Browse Products.
- FR-02 — Filter Products; exact filter criteria remain open.
- FR-05 — Configure a Product.
- FR-08 — Add a valid and currently available configured Product to Cart; detailed availability rules remain pending confirmation.
- CON-01 — Current scope ends at adding and reviewing Cart items.
- CON-02 — Checkout, payment, order placement, delivery, and inventory-management software are excluded.
- CON-06 — The PRD itself does not select technology, framework, hosting platform, or external integration; the MERN stack is selected by the separate team decision recorded in ADR-002.

**Related ADRs**
- ADR-002 — Technology Stack.
- ADR-004 — Component Boundaries.
- ADR-005 — Communication and Integration.

# Coffee Craft — Manual Tests

Checks that are not automated (components, layout, accessibility). Run with the seeded catalogue:
`npm run seed` and `npm run dev` in `server/`, then `npm run dev` in `client/`, and open http://localhost:5173.

## S-02 Browse Products and Product Details

| ID | Steps | Expected |
|---|---|---|
| M-01 (AC-01) | Open `/`. | "6 products found"; six cards in order Classic Blend … Decaf Smooth; Decaf Smooth shows "Unavailable", the others "Available"; each card shows "From Rs. X for 250g", strength (for example "3 — Medium"), and taste tags. |
| M-02 | Click "Classic Blend". | Product page at `/products/P1` with name, "Available", "From Rs. 1,200 for 250g", and the description. |
| M-03 (AC-04) | Click "Product Details". | Description, origin, brewing suggestion, Bean Type / Roast Level / Grind / Amount options, starting price, availability, and "Last updated 2026-11-19". |
| M-04 | Open `/products/P5/details`. | Roast Level options show "Dark (Unavailable)"; Amount options are 250g and 500g only. |
| M-05 (EC-17) | Open `/products/P99` and `/nowhere`. | "Page not found" with a "Go to Home" link. |
| M-06 (EC-08) | Stop the server, then open `/`. | "Loading products…", then "Products could not be loaded." with "Retry"; no Products shown. Start the server and press Retry: the list appears. Repeat on `/products/P1`. |
| M-07 (EC-03) | In MongoDB set `origin` of P1 to `""`, open `/products/P1/details`. Re-seed afterwards. | Origin shows "Not available". |
| M-08 (NFR-04) | At 360px and at 1280px window width, view `/`, `/products/P1`, `/products/P1/details`. | Everything is readable; no horizontal scrolling. |
| M-09 (NFR-06) | Use only the keyboard (Tab, Enter) on the same pages. | Every link and the Retry button can be reached and used; focus is visible; availability is shown as text, not by colour alone. |

## S-03 Filter Products (FR-02, BR-21, EC-01, EC-09)

| # | Steps | Expected |
|---|---|---|
| F-1 | Open `/` with no filters. | "6 products found"; Decaf Smooth shows the "Unavailable" label (AC-01). |
| F-2 | Tick Roast Level = Dark. | Address shows `?roastLevel=Dark`; exactly Classic Blend, Espresso Blend, Midnight Dark, Highland Single Origin; "4 products found" (AC-02). |
| F-3 | Also tick Strength = Strong. | Exactly Espresso Blend and Midnight Dark (AC-02). |
| F-4 | Clear filters, tick Bean Type = Robusta. | Only Midnight Dark; "1 product found" (AC-02). |
| F-5 | Clear filters, tick Available only. | Decaf Smooth is hidden; "5 products found" (AC-02). |
| F-6 | Tick Bean Type = Robusta and Strength = Mild. | "No products found" with a "Clear filters" button; the button shows all six again (EC-01). |
| F-7 | Apply a filter, open a Product, press Back. | The same filters are still ticked and the same results are shown (PRD 4.2 rule 6). |
| F-8 | Reload the page with filters in the address. | The filters and results are kept (they come from the address). |
| F-9 | Stop the server, change a filter. | "Filtering failed. Please try again." with "Retry"; no Product list is shown. Start the server and press Retry: results appear (EC-09). |
| F-10 | Stop the server, open `/` with no filters. | "Products could not be loaded." with "Retry" (EC-08). |
| F-11 | Use only the keyboard (Tab, Space). | Every checkbox and button can be reached and used; focus is clearly visible (NFR-06). |
| F-12 | View at 360px and 1280px widths. | No horizontal scrolling; at 360px the filter panel sits above the list (NFR-04). |

## S-04 Customization and Price Quote (FR-05 to FR-07, BR-14, BR-15, EC-06, EC-07, EC-10)

Prices and messages come from `POST /api/configurations/quote`; the automated checks are in `server/tests/quote.api.test.js`.

| # | Steps | Expected |
|---|---|---|
| C-1 (AC-05) | Open Classic Blend, click "Customize". | `/products/P1/customize`; Arabica, Medium, Whole Bean, 250g are selected; Robusta is shown with "Not offered"; Package price Rs. 1,200; Line total (1 package) Rs. 1,200; "Add to Cart" is enabled. |
| C-2 (AC-CU-02) | Choose Arabica–Robusta, Dark, Espresso, 500g; set Cart Quantity 2. | "Calculating price…" briefly, then Package price Rs. 2,600 and Line total (2 packages) Rs. 5,200. |
| C-3 (AC-06) | Open Espresso Blend's Customize screen, choose Light. | Light shows "Not offered"; "Light Roast is not offered for Espresso Blend." under Roast Level; no price; "Add to Cart" disabled. Choose Medium: Rs. 1,400 appears and the button is enabled. |
| C-4 (AC-CU-03) | Espresso Blend: choose French Press grind. | "French Press is not offered for Espresso Blend."; "Add to Cart" disabled. |
| C-5 (AC-CU-07) | Open Midnight Dark's Customize screen. | Roast Level shows "Dark" with "Fixed" and no other Roast Level choices. |
| C-6 (AC-CU-08) | Highland Single Origin: choose 1kg. | 1kg carries "Not offered"; "1kg is not offered for Highland Single Origin."; "Add to Cart" disabled. |
| C-7 (AC-AV-04) | Highland Single Origin: choose Dark. | Dark carries "Unavailable"; "Dark Roast is currently unavailable for Highland Single Origin."; the price is shown (Rs. 1,800) but "Add to Cart" stays disabled until Light or Medium is chosen. |
| C-8 (AC-AV-03) | Open Decaf Smooth's Customize screen. | "Decaf Smooth is currently unavailable." in the summary; "Add to Cart" disabled. |
| C-9 (EC-10) | On Classic Blend choose Dark and 500g, open "Product Details", then press Back (and also return through the Product page's "Customize" link). | Dark and 500g are still selected and the same price is shown. Selections are kept per Product: Espresso Blend still shows its own choices. |
| C-10 (BR-19) | Change selections, then reload the page. | Selections quietly return to the defaults; no "selections were lost" message. |
| C-11 | Stop the server, change an option. | "The price could not be calculated. Please try again." with "Retry"; no price; "Add to Cart" disabled. Start the server, press Retry: the price appears. |
| C-12 (EC-17) | Open `/products/P99/customize`. | "Page not found" with "Go to Home". |
| C-13 (NFR-06) | Use only the keyboard (Tab, arrow keys, Space). | Every option, Cart Quantity, Retry and "Add to Cart" can be reached and used; focus is visible; "Not offered", "Unavailable" and "Fixed" are text, not colour only. |
| C-14 (NFR-04) | View the Customize screen at 360px and 1280px. | No horizontal scrolling; at 360px the summary sits below the options. |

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

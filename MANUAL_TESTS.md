# Manual Tests

Checks that are not automated (components, layout, accessibility). Run with the seeded catalogue:
`cd server && npm run seed && npm run dev`, then `cd client && npm run dev`, open http://localhost:5173.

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

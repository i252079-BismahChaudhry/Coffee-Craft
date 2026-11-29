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

## S-05 Add to Cart (FR-08, FR-09, FR-10, BR-16, BR-17, BR-19)

| # | Steps | Expected |
|---|---|---|
| A-1 (AC-CU-01, AC-08) | Open `/products/P1/customize`, keep the defaults, Cart Quantity 1, press "Add to Cart". | You go to `/cart`; one line Classic Blend, Arabica, Medium, Whole Bean, 250g, Cart Quantity 1, Package price Rs. 1,200, Line total Rs. 1,200; Subtotal Rs. 1,200; "Ready for confirmation". No order or payment wording. |
| A-2 (AC-CA-01) | Add the same configuration again. | Still one line, Cart Quantity 2, Line total Rs. 2,400. |
| A-3 (AC-CA-02) | Add Classic Blend with Roast Level Dark. | A second, separate line. |
| A-4 (Example 6) | Empty the Cart (DevTools → Application → Local Storage → delete `coffeeCraftCart`, reload), then add Examples 1, 2 and 4 (PRD 9.1). | Line totals Rs. 1,200, Rs. 5,200, Rs. 6,400; Subtotal Rs. 12,800. |
| A-5 (AC-CA-04, EC-12) | Reload `/cart`. | The same Cart is shown. |
| A-6 (AC-CA-05, EC-18) | In DevTools set `coffeeCraftCart` to `{broken`, reload. | "Your saved Cart could not be restored." and "Your Cart is empty." with a link to Home. |
| A-7 (AC-AV-02, Example 7) | With the Example 6 Cart, set Arabica–Robusta of P1 to unavailable in MongoDB, open `/cart`. Re-seed afterwards. | Line 2 shows "Unavailable" and "Arabica–Robusta is currently unavailable for Classic Blend."; no line total for it; Subtotal Rs. 7,600; "Needs attention"; the line stays. |
| A-8 (AC-CA-06, Example 8) | With Example 1 in the Cart, set P1 `basePrice` to 1300 in MongoDB, open `/cart`. Re-seed afterwards. | Rs. 1,300 with "Price updated from Rs. 1,200 to Rs. 1,300". |
| A-9 (AC-CA-03, EC-20) | Add Example 1 with Cart Quantity 10 when the Cart already has it with Cart Quantity 1. | "Cart Quantity must be between 1 and 10."; the Cart is unchanged. |
| A-10 (EC-11) | Open a Customization screen, stop the server, press "Add to Cart". | "The item was not added to your Cart. Please try again." with "Retry"; you stay on the screen; the Cart is unchanged. Start the server, press Retry: you go to the Cart. |
| A-11 (EC-21) | With items in the Cart, stop the server, open `/cart`. | "Availability could not be checked." with "Retry"; each line shows "Saved price" and Cart Quantity; no line total, no subtotal, no "Ready for confirmation". |
| A-12 (EC-22) | With an empty Cart open `/cart` (DevTools → Network). | "Your Cart is empty." with a link to Home; no request to `/api/cart/check`. |
| A-13 (NFR-04, NFR-06) | At 360px and 1280px, and with the keyboard only, add an item and view the Cart. | No horizontal scrolling; every control reachable with a visible focus; "Unavailable" and the readiness are text, not colour alone. |

## S-06 Cart Management (FR-09, BR-16, EC-20, EC-22)

| # | Steps | Expected |
|---|---|---|
| G-1 (Example 2) | Add Example 2 (PRD 9.1) with Cart Quantity 1, then in the Cart set its Cart Quantity to 2. | DevTools → Network shows a new `POST /api/cart/check`; Line total Rs. 5,200; the Subtotal updates. |
| G-2 (AC-CA-04) | Reload `/cart`. | The changed Cart Quantity is kept (`coffeeCraftCart` in DevTools → Local Storage shows it). |
| G-3 | On a Cart line and on the Customization screen, press − at Cart Quantity 1 and + at Cart Quantity 10. | The − button is disabled at 1 and the + button at 10: only 1 to 10 can be chosen (EC-20). |
| G-4 (Example 6) | With the Example 6 Cart (Rs. 12,800), remove the Example 4 line. | A new Cart check; Subtotal Rs. 6,400; the other lines are unchanged; focus moves to "Your Cart". |
| G-5 (EC-22) | Remove every line. | "Your Cart is empty." with a link to Home; no further `POST /api/cart/check`; no readiness status; after a reload the Cart is still empty. |
| G-6 (AC-AV-02) | With an unavailable line in the Cart (see A-7), remove it. | The Cart shows "Ready for confirmation" when every remaining line is ok. |
| G-7 (NFR-03) | In DevTools → Console run `Storage.prototype.setItem = () => { throw new Error('full'); }`, then change a Cart Quantity and try Remove. Reload afterwards. | "Your Cart could not be saved. Please try again." at that line; the Cart Quantity and lines stay as they were. |
| G-8 (NFR-06) | With two lines of the same Product, use only the keyboard; with a screen reader, listen to the Remove buttons. | Cart Quantity and Remove are reachable with visible focus; each Remove button names the Product and its configuration. |
| G-9 (NFR-04) | View the Cart at 360px and 1280px. | Cart Quantity and Remove wrap without horizontal scrolling. |

## S-07 Cart Availability Recheck (FR-10, BR-11, BR-12, BR-17, EC-13, EC-19, EC-21)

| # | Steps | Expected |
|---|---|---|
| R-1 | Open `/cart` with items, wait for the check, press "Recheck availability" (DevTools → Network open). | A new `POST /api/cart/check` with every Cart line; "Checking availability…" and the button is disabled while it runs; line totals, Subtotal and readiness are shown again. |
| R-2 (Example 8, AC-CA-06) | With Example 1 in the Cart and the Cart open, set P1 `basePrice` to 1300 in MongoDB, press "Recheck availability". Re-seed afterwards. | That line shows Rs. 1,300 with "Price updated from Rs. 1,200 to Rs. 1,300"; other lines have no notice; `coffeeCraftCart` in Local Storage now holds 1300 for that line. |
| R-3 (Example 7, AC-AV-02) | With the Example 6 Cart open (Rs. 12,800, "Ready for confirmation"), set Arabica–Robusta of P1 to unavailable in MongoDB, press "Recheck availability". Re-seed afterwards. | Line 2 shows "Unavailable" and "Arabica–Robusta is currently unavailable for Classic Blend."; Subtotal Rs. 7,600; "Needs attention"; the line stays in the Cart. |
| R-4 (EC-13) | Set P6 `available` to true in MongoDB, add Decaf Smooth to the Cart, then set P6 `available` back to false and press "Recheck availability". Re-seed afterwards. | "Unavailable" and "Decaf Smooth is currently unavailable." on that line; not counted in the Subtotal. |
| R-5 (BR-12) | After R-3, set Arabica–Robusta back to available and press "Recheck availability". | The flag clears; Subtotal Rs. 12,800; "Ready for confirmation". |
| R-6 (EC-21) | Stop the server, press "Recheck availability". | "Availability could not be checked." with "Retry"; lines show "Saved price", no line total, no Subtotal, no "Ready for confirmation". Start the server, press "Retry" or "Recheck availability": the results appear. |
| R-7 (NFR-06) | Use only the keyboard. | "Recheck availability" is reachable with a visible focus; the readiness text is announced as a status. |

## S-08 Taste Information (FR-03, AC-03, EC-03, EC-10, EC-17)

| # | Steps | Expected |
|---|---|---|
| T-1 (AC-03) | Open `/products/P1`, click "Taste Information". | `/products/P1/taste`: Taste "Nutty, Caramel"; Strength "3 — Medium"; the strength scale text; Bean Type Arabica and Arabica–Robusta with their PRD 6.5 explanations; Roast Level Medium, Light, Dark with their explanations. |
| T-2 | Open `/products/P4/taste`. | Strength "5 — Very Strong"; Bean Types Arabica–Robusta, Robusta, Arabica; Roast Level only Dark. |
| T-3 | Open `/products/P5/taste`. | Roast Level "Dark (Unavailable)"; Bean Type only Arabica. |
| T-4 (EC-10) | On `/products/P1/customize` choose Arabica–Robusta, Dark, Espresso, 500g. Click "Taste Information", then "Back". | Back on Customization with Arabica–Robusta, Dark, Espresso, 500g still selected; price Rs. 2,600; no "selections were lost" message. |
| T-5 (EC-10) | Repeat T-4 but go Customization → Taste Information → Customize link. | Same selections kept. |
| T-6 | Open `/products/P2/taste` directly in a new tab, press "Back". | Goes to the Espresso Blend Product page (not out of the app). |
| T-7 (EC-17) | Open `/products/P99/taste`. | "Page not found" with "Go to Home". |
| T-8 (EC-08) | Stop the server, open `/products/P1/taste`. | "Products could not be loaded." with "Retry". |
| T-9 (NFR-04, NFR-06) | At 360px and 1280px, keyboard only. | No horizontal scrolling; Back and the links are reachable with visible focus. |

## S-09 Edit Cart Line (BR-13, BR-16, EC-14, AC-AV-05, Example 7)

| # | Steps | Expected |
|---|---|---|
| E-1 (BR-16) | With Example 2 (PRD 9.1) in the Cart, press "Edit" on that line. | `/products/P1/customize?lineId=…`; Arabica–Robusta, Dark, Espresso, 500g and Cart Quantity 2 are selected; the button reads "Save changes"; "Back to Cart" is shown. |
| E-2 (Example 7, AC-AV-02 → AC-AV-05) | With the Example 6 Cart, set Arabica–Robusta of P1 to unavailable in MongoDB, open `/cart` (Subtotal Rs. 7,600, "Needs attention"). Press "Edit" on line 2, choose Arabica, keep Dark, Espresso, 500g, Cart Quantity 2, press "Save changes" (DevTools → Network open). Re-seed afterwards. | One `POST /api/cart/check` with only that line and the same `lineId`; then the Cart opens and checks the whole Cart; line 2 shows Arabica, package Rs. 2,400, line total Rs. 4,800, no "Unavailable"; Subtotal Rs. 12,400; "Ready for confirmation". |
| E-3 (BR-13) | As E-2, but in the edit keep Arabica–Robusta. | "Arabica–Robusta is currently unavailable for Classic Blend." on the Customization screen; "Save changes" is disabled; the Cart line is unchanged. |
| E-4 (BR-16 merge) | Cart: Example 1 with Cart Quantity 3, and Classic Blend Arabica, Dark, Whole Bean, 250g with Cart Quantity 2. Edit the second line to Medium Roast, press "Save changes". | One line remains: Example 1 with Cart Quantity 5 (Rs. 6,000 line total); the edited line is gone; `coffeeCraftCart` holds one line. |
| E-5 (BR-16 merge limit) | As E-4, but with Example 1 at Cart Quantity 9. | "An identical item is already in your Cart. Together they would exceed Cart Quantity 10."; no request is sent; both lines stay unchanged. |
| E-6 (EC-10) | Press "Edit" on a line, change Roast Level, open "Taste Information", press "Customize"; then open "Product Details" and press "Back". | Both times the edit screen returns with the changed Roast Level and "Save changes". |
| E-7 (BR-16) | After E-6 press "Back to Cart" without saving, then press "Edit" on the same line again. | The line's saved values are shown again (the unsaved change is not). |
| E-8 (EC-11, NFR-03) | On the edit screen stop the server, press "Save changes". | "Your Cart could not be saved. Please try again." with "Retry"; you stay on the screen; the Cart line is unchanged. Start the server, press "Retry": the Cart opens with the change. |
| E-9 (EC-17) | Open `/products/P1/customize?lineId=unknown`, and an existing line's `lineId` under a different Product. | "Page not found" with "Go to Home". |
| E-10 (selections for new items) | On `/products/P1/customize` choose Dark (not added), then edit a Classic Blend Cart line and save; open `/products/P1/customize` again. | Dark is still selected: the edit did not change the selections for a new item. |
| E-11 (NFR-04, NFR-06) | At 360px and 1280px, keyboard only; with a screen reader, listen to the Edit links. | Edit, Cart Quantity and Remove wrap without horizontal scrolling and have a visible focus; each Edit link names the Product and its configuration. |
| E-12 (BR-17, D3-OI-4) | Add Example 1 (Classic Blend) to the Cart. In DevTools → Application → Local Storage, change that line's `productId` in `coffeeCraftCart` to `P99`, then open `/cart`. | The line shows "Classic Blend is no longer offered.", no line total and "Needs attention"; it shows Remove but no Edit. Remove empties the Cart. |

## UI design (D4) and read-only display services (ADR-005 Amendment 3, ADR-002 Amendment 5)

| # | Steps | Expected |
|---|---|---|
| U-1 (Amendment 3) | DevTools → Network → block the request URLs `fonts.googleapis.com`, `fonts.gstatic.com` and `images.unsplash.com` (right-click → Block request domain), reload, then run the main flow: filter, open a Product, customize, add to the Cart, recheck. | Everything works. Text uses the fallback fonts; each card keeps its brown image area without a photo; no message, price or status changes. |
| U-2 (Amendment 3) | DevTools → Network: inspect the font and image requests. | Only `fonts.googleapis.com`, `fonts.gstatic.com` and `images.unsplash.com` besides `localhost`; no `Referer` header is sent; no request contains Cart, selection or filter data. |
| U-3 (NFR-06) | On the browse page, use a screen reader on a card. | The photo is read as "Roasted coffee beans" (never as the Product); the Product name, "Available"/"Unavailable", price and facts are read as text. Icons are not announced. |
| U-6 (Amendment 3 extension) | Open `/` and `/products/P1/details` with a screen reader. | The hero photo is not announced (`alt=""`); the hero heading "Every Cup Tells a Story." and its text are. The Product Details photo is read as "Roasted coffee beans"; every PRD 13.2 field is still shown as text beside it. |
| U-7 (Cart count) | Add Examples 1 and 2 (PRD 9.1), then change Example 2's Cart Quantity to 3, then remove every line. | The navigation bar shows the plain "Cart" link (same style as Home, Accessories, About) with the cart icon to its right and a small badge on the icon: 3, then 4 (sum of Cart Quantity), then no badge. A screen reader reads "Cart, 4 packages". |
| U-8 (hero buttons) | On `/`, press "Explore Coffee", then "Discover Our Blends". | The page scrolls to the Product list and to the filters; the address keeps the filter values; no new page opens. |
| U-9 (Cart design) | Open `/cart` with the Example 6 Cart, with Arabica–Robusta of P1 set unavailable (see R-3). | Each line shows the option chips, "Rs. X per package", the − / + stepper with the "Cart Quantity" label, Edit and Remove, and "Line total" on the right (none for the flagged line). The Cart Summary shows Total Packages 4, Subtotal Rs. 7,600, "Needs attention" (the exact text) and "Continue Shopping", which opens Home. A screen reader names every chip ("Bean Type", "Roast Level", …) and each stepper button with the Product and configuration. |
| U-4 (NFR-06) | Keyboard only: Tab through the navigation bar, the cards, the Customization chips and the Cart buttons. | Every control has a visible focus ring (a cream ring on the dark bar; a ring around the whole card on the browse page). |
| U-5 (NFR-04) | View `/`, a Product page, Customization, the Cart (with items and empty) and "Page not found" at 360px and 1280px. | No horizontal scrolling; prices stay on one line; the Cart summary is beside the lines at 1280px and below them at 360px. |

## Non-functional checks (PRD 11, NFR-01, NFR-02, NFR-05, NFR-07)

| # | Steps | Expected |
|---|---|---|
| N-1 (NFR-01) | Ask 5 first-time users who are not team members to do the main task without help: "Find a coffee you like, read about it, choose your options and add it to the Cart." Start them on `/`, give no hints, and note for each user: completed (yes/no), time taken, where they hesitated. | At least 4 of 5 complete the task unaided. |
| N-2 (NFR-02) | Laptop, latest Chrome, server and MongoDB running locally, seeded catalogue. In DevTools → Network, do 20 actions: 5 × load `/`, then 15 filter changes (each Bean Type, each Roast Level, each Strength band, "Available only" on and off). For each action, note the time from the click to the list being shown (the `/api/products` request time plus rendering; use the Performance panel, or a stopwatch for the rendering). | At least 19 of the 20 actions (≥ 95%) show results within 2 seconds. |
| N-3 (NFR-05) | Run the main flow in the latest desktop Chrome, Edge and Firefox: browse and filter, open Taste Information and Product Details, customize Example 2 (PRD 9.1), add it to the Cart, change Cart Quantity, edit and remove a line, recheck, reload. | The flow works the same way in all three browsers; prices and messages are identical. |
| N-4 (NFR-07) | DevTools → Application → Local Storage: inspect `http://localhost:5173`. Search the repository for secrets (`git grep -iE "mongodb(\+srv)?://|password|secret"`). Check that `server/.env` is not tracked (`git ls-files server/.env` prints nothing). Send a malformed request (for example `POST /api/cart/check` with `{"lines":"x"}`). | Local Storage holds only `coffeeCraftCart`; no secret is in the repository; `.env` is not tracked; the malformed request returns 400 `BAD_REQUEST`. No form asks for personal data. |

## Equivalence partitions and boundary values (Testing guide: EP / BVA)

Only where a real range or set of classes exists. The automated tests that already cover the cases are named, so the result can be shown by running `npx vitest run`.

| Input | Technique | Classes or values tested | Expected | Where |
|---|---|---|---|---|
| Cart Quantity (1 to 10) | BVA | 0, 1, 10, 11 (and 2.5, "3", null as invalid types) | 1 and 10 accepted; 0, 11 and non-whole values blocked with "Cart Quantity must be between 1 and 10." (client) and 400 (server) | `client/src/modules/cart/cartLines.test.js`, `server/tests/cart.api.test.js` |
| Number of Cart lines (at most 20) | BVA | 20, 21 | 20 accepted; 21 rejected (400) and blocked in the browser with "Your Cart can hold at most 20 different items."; a saved Cart with 21 lines is unreadable | `server/tests/cart.api.test.js`, `client/src/modules/cart/cartStorage.test.js`, `cartLines.test.js` |
| Merge of identical lines (total ≤ 10) | BVA | 9 + 1 = 10, 9 + 2 = 11, 10 + 10 | 10 merges; 11 or more is blocked with "An identical item is already in your Cart. Together they would exceed Cart Quantity 10." | `client/src/modules/cart/cartLines.test.js` |
| Strength (1 to 5) → filter band | EP | Mild 1–2, Medium 3, Strong 4–5 | Each Product appears in its band only | `server/tests/filtering.test.js` |
| Amount | EP | 250g (×1), 500g (×2), 1kg (×4); a value not offered | Examples 1, 2 and 4 prices; not offered → invalid, no price | `server/tests/quote.api.test.js` |
| Selection value | EP | offered and available; offered but unavailable; not offered; missing | `ok`; `unavailable`; `invalid` with the Appendix A text; `MISSING_SELECTION` with "Please choose a …" (200) | `server/tests/quote.api.test.js`, `cart.api.test.js` |
| Saved Cart in Local Storage | EP | valid list; not JSON; not a list; missing field; wrong type; duplicate `lineId` | valid → restored; every other class → empty Cart with "Your saved Cart could not be restored." | `client/src/modules/cart/cartStorage.test.js` |

## S-12 Accessories page (instructor addition)

Seed first: `npm run seed:accessories` in `server/`.

| # | Steps | Expected |
|---|---|---|
| AC-1 | Click "Accessories" in the navigation bar. | `/accessories` shows the hero "Everything for a Better Coffee Experience", seven category tabs, "Accessories Collection" with "Sort by", and 12 cards (A1 Premium Ceramic Mug to A12 Coffee Lover Gift Set), each with photo, "Available", name, description, "Rs. X" and "Add to Cart". Two columns at 360px, four at 1280px, no horizontal scrolling. |
| AC-1b | Press each category tab, then each sort option. | Mugs & Cups shows 4 cards, Brewing Tools 4, Grinders, Kettles, Scales and Gift Sets 1 each; the pressed tab is highlighted. "Price: Low to High" starts with Reusable Coffee Filter (Rs. 650); "Price: High to Low" starts with Coffee Lover Gift Set (Rs. 5,900). |
| AC-2 | Stop the server, open `/accessories`. | "Accessories could not be loaded." with "Retry"; no cards. Start the server, press Retry: the cards appear. |
| AC-3 | Press "Add to Cart" on Premium Ceramic Mug twice. | "Added to your Cart." each time; the Cart count in the navigation bar goes up by 1 each time; `coffeeCraftCart` holds one line `{ accessoryId: "A1", price: 1050, cartQuantity: 2, type: "accessory" }`. |
| AC-4 | Open `/cart` with Example 1 (Classic Blend) and the Premium Ceramic Mug line (Cart Quantity 2), DevTools → Network open. | The mug line shows the mug photo, "Rs. 1,050 per item", Cart Quantity 2, line total Rs. 2,100 and Remove, but no chips or Edit. `POST /api/cart/check` contains only the coffee line. Subtotal Rs. 3,300 (1,200 + 2,100). |
| AC-5 | With only accessory lines in the Cart, open `/cart`. | No `POST /api/cart/check`; no "Recheck availability" and no readiness status; the subtotal is the sum of the accessory line totals. |
| AC-6 | Set the Premium Ceramic Mug line to Cart Quantity 10, then press "Add to Cart" on it again. | "Cart Quantity must be between 1 and 10."; the Cart is unchanged. |

## S-13 About Us page (PRD v1.3, FR-13)

| # | Steps | Expected |
|---|---|---|
| AB-1 | Click "About" in the navigation bar. | `/about` shows the hero "Coffee, made easy to choose.", "Our Story", "What You Can Do" (4 cards), "Our Promise" (4 cards) and "Our Team" with Rabbia Akhtar, Bismah Chaudhry and Hafza Naz. "Explore Coffee" opens Home; "Shop Accessories" opens `/accessories`. |
| AB-2 | At 360px and 1280px. | No horizontal scrolling; cards stack on phones and sit side by side on desktop. |
| AB-3 | Keyboard only: Tab through the page. | Every link has a visible focus; the "About" link is shown as active. |

## S-14 Demo Checkout (PRD v1.4, FR-14, BR-26, BR-27, EC-25 to EC-28)

The contact-details checks are automated in `client/src/app/pages/checkoutForm.test.js`; the steps below check the screens.

| # | Steps | Expected |
|---|---|---|
| CO-1 (AC-CO-01) | Add Classic Blend (defaults, 250g) and Premium Ceramic Mug × 2. Open the Cart. | "Ready for confirmation" and a "Proceed to Checkout" button above "Continue Shopping". Press it: `/checkout` lists both lines (Rs. 1,200 and Rs. 2,100), "Total Rs. 3,300", "Ready for confirmation", and a form with Full name, Phone number, Email address and Delivery address. No card field. |
| CO-2 (AC-CO-03) | On `/checkout`, press "Place demo order" with every field empty. | "Please enter your full name.", "Please enter your phone number.", "Please enter your email address.", "Please enter your delivery address." under the fields; focus moves to Full name; the Cart is not changed. |
| CO-3 (AC-CO-04) | Enter phone "12345" and email "ayesha@example"; press "Place demo order". | "Please enter a valid phone number (10 to 15 digits)." and "Please enter a valid email address."; not placed. Typing in a field removes its message. |
| CO-4 (AC-CO-02) | Enter valid details (for example "Ayesha Khan", "0300 1234567", "ayesha@example.com", an address); press "Place demo order". | "Thank you, Ayesha Khan!", "Your demo order has been placed.", "Order total Rs. 3,300" and "This is a demo: no payment was taken, and your details were not sent or saved." The navigation-bar count is gone; the Cart shows "Your Cart is empty." DevTools → Application → Local Storage: `coffeeCraftCart` is `[]` and no contact detail is stored anywhere. DevTools → Network: no request carried the details. |
| CO-5 (EC-25) | Reload `/checkout` after CO-4, or open it with an empty Cart. | "Your Cart is empty." with "Go to Home"; no form. |
| CO-6 (AC-CO-05, EC-26) | Set up Example 7 (Arabica–Robusta unavailable for Classic Blend, Cart with that line). Open the Cart, then open `/checkout` directly. | The Cart shows "Needs attention" and no "Proceed to Checkout". `/checkout` shows "Needs attention" and "Your Cart needs attention. Please review it in the Cart before placing the order." with "Back to Cart"; no form. Re-seed afterwards. |
| CO-7 (EC-26) | With a coffee line in the Cart, stop the server and open `/checkout`. | "Availability could not be checked." with "Retry"; no form. Start the server, press Retry: the form appears. |
| CO-8 | Cart with only accessory lines: open the Cart. | "Proceed to Checkout" is shown (no readiness status, no server call); `/checkout` shows the form and the total. |
| CO-9 (NFR-04, NFR-06) | At 360px and 1280px; then keyboard only. | No horizontal scrolling; form and summary stack at 360px and sit side by side at 1280px. Every field and button can be reached with Tab and has a visible focus; each field has a text label; an invalid field shows a text message and a thicker border, not colour alone. |

## Results

Fill in one row per check when it is run (Testing guide: Actual result and Pass/Fail). Copy the ID from the tables above. A check that has not been run is not a Pass.

| ID | Date | Tester | Browser / width | Actual result | Pass / Fail | Notes (bug, fix commit, retest) |
|---|---|---|---|---|---|---|
| N-4 (NFR-07) | 21 Nov 2026 | Bismah (with Claude Code) | — (repository and API) | `git grep` found no secret in the repository; `server/.env` is not tracked (ignored by `.gitignore`); only `cartStorage.js` uses Local Storage, and only under `coffeeCraftCart`; `POST /api/cart/check` with `{"lines":"x"}` returned 400 `BAD_REQUEST`. No screen asks for personal data. | Pass | The Local Storage view in DevTools is still to be checked in a browser |
| N-2 (NFR-02), API part only | 21 Nov 2026 | Bismah (with Claude Code) | — (curl to the local server with MongoDB) | 20 `GET /api/products` actions (5 without filters, 15 with filters) all answered 200, in 0.005 s to 0.022 s each | Pass for the API part | The full check (from click to list shown in Chrome, including rendering) is still to be run |
| N-1 (NFR-01) | 21 Nov 2026 | Rabbia (reported in the Claude Code session) | Not recorded | 5 of 5 first-time users completed the main task without help (as reported; times not recorded) | Pass | — |
| N-2 (NFR-02), in Chrome | 21 Nov 2026 | Rabbia (reported in the Claude Code session) | Chrome (latest) | All 20 actions within 2 s including rendering (as reported; the slowest time was not recorded) | Pass | — |
| N-3 (NFR-05) | 21 Nov 2026 | Rabbia (reported in the Claude Code session) | Chrome, Edge, Firefox (desktop) | The main flow works in all three browsers (as reported) | Pass | — |
| M-01 to U-9 (every other check above: M, F, C, A, G, R, T, E, U, incl. E-12) | 21 Nov 2026 | Rabbia (reported in the Claude Code session) | Not recorded per check | All run on the S-10 design with the seeded catalogue (as reported) | Pass | Per-check details not recorded |
| AC-1 / AC-AC-01 | 21 Nov 2026 | Claude Code (headless Chrome via the DevTools Protocol), run for Bismah | Chrome (headless), 1280 px and 360 px | Clicked "Accessories" in the top bar: `/accessories`; the hero "Everything for a Better Coffee Experience"; 7 tabs; "Accessories Collection" with "Sort by"; 12 cards, each with photo, "Available", name, price and "Add to Cart"; 2 columns at 360 px and 4 at 1280 px; no sideways scrolling at either width | Pass | Screenshots kept (AC-1 at 360 and 1280 px, AC-2, AC-3, AC-4 at Rs. 3,300, AC-5, AC-6, AB-1, AB-2 at 360 px) |
| AC-1b | 21 Nov 2026 | Claude Code (headless Chrome via the DevTools Protocol), run for Bismah | Chrome (headless), 1280 px and 360 px | Tabs: Mugs & Cups 4, Brewing Tools 4, Grinders 1, Kettles 1, Scales 1, Gift Sets 1, with the pressed tab marked each time. "Price: Low to High" starts with Reusable Coffee Filter Rs. 650; "Price: High to Low" starts with Coffee Lover Gift Set Rs. 5,900 | Pass | Screenshots kept (AC-1 at 360 and 1280 px, AC-2, AC-3, AC-4 at Rs. 3,300, AC-5, AC-6, AB-1, AB-2 at 360 px) |
| AC-2 / AC-AC-04 / EC-23 | 21 Nov 2026 | Claude Code (headless Chrome via the DevTools Protocol), run for Bismah | Chrome (headless), 1280 px and 360 px | Server stopped, page reloaded: "Accessories could not be loaded." with "Retry" and no cards. Server started, "Retry" pressed: the 12 cards came back | Pass | Screenshots kept (AC-1 at 360 and 1280 px, AC-2, AC-3, AC-4 at Rs. 3,300, AC-5, AC-6, AB-1, AB-2 at 360 px) |
| AC-3 / AC-AC-02 | 21 Nov 2026 | Claude Code (headless Chrome via the DevTools Protocol), run for Bismah | Chrome (headless), 1280 px and 360 px | Premium Ceramic Mug added twice: "Added to your Cart." shown; the Cart link showed 1, then 2; `coffeeCraftCart` held one line `{ accessoryId: "A1", price: 1050, cartQuantity: 2, type: "accessory" }` | Pass | Screenshots kept (AC-1 at 360 and 1280 px, AC-2, AC-3, AC-4 at Rs. 3,300, AC-5, AC-6, AB-1, AB-2 at 360 px) |
| AC-4 / AC-AC-03 | 21 Nov 2026 | Claude Code (headless Chrome via the DevTools Protocol), run for Bismah | Chrome (headless), 1280 px and 360 px | Classic Blend (defaults, 250g) added from Customize, then the Cart opened: the mug line has a photo, "Rs. 1,050 per item", Rs. 2,100, and no chips and no Edit. The `POST /api/cart/check` body held only 1 line (P1). Subtotal **Rs. 3,300** | Pass | Screenshots kept (AC-1 at 360 and 1280 px, AC-2, AC-3, AC-4 at Rs. 3,300, AC-5, AC-6, AB-1, AB-2 at 360 px) |
| AC-5 | 21 Nov 2026 | Claude Code (headless Chrome via the DevTools Protocol), run for Bismah | Chrome (headless), 1280 px and 360 px | Classic Blend removed (only the mug left), Cart reloaded: 0 `POST /api/cart/check` requests; no "Recheck availability"; no readiness; Subtotal Rs. 2,100 | Pass | Screenshots kept (AC-1 at 360 and 1280 px, AC-2, AC-3, AC-4 at Rs. 3,300, AC-5, AC-6, AB-1, AB-2 at 360 px) |
| AC-6 | 21 Nov 2026 | Claude Code (headless Chrome via the DevTools Protocol), run for Bismah | Chrome (headless), 1280 px and 360 px | "+" pressed up to Cart Quantity 10 (then "+" is disabled); "Add to Cart" on the mug again: "Cart Quantity must be between 1 and 10."; the Cart is unchanged (1 line, Cart Quantity 10) | Pass | Screenshots kept (AC-1 at 360 and 1280 px, AC-2, AC-3, AC-4 at Rs. 3,300, AC-5, AC-6, AB-1, AB-2 at 360 px) |
| AB-1 | 21 Nov 2026 | Claude Code (headless Chrome via the DevTools Protocol), run for Bismah | Chrome (headless), 1280 px and 360 px | Clicked "About": the hero "Coffee, made easy to choose.", "Our Story", "What You Can Do" (4 cards), "Our Promise" (4 cards), "Our Team" with Rabbia Akhtar, Bismah Chaudhry and Hafza Naz. "Explore Coffee" → `/`; "Shop Accessories" → `/accessories`. The first text check failed because it read the page before it had loaded and the headings are shown in capitals; the screenshot confirms the text | Pass | Screenshots kept (AC-1 at 360 and 1280 px, AC-2, AC-3, AC-4 at Rs. 3,300, AC-5, AC-6, AB-1, AB-2 at 360 px) |
| AB-2 | 21 Nov 2026 | Claude Code (headless Chrome via the DevTools Protocol), run for Bismah | Chrome (headless), 1280 px and 360 px | No sideways scrolling at 360 px or 1280 px; the 4 cards are stacked (4 rows) at 360 px and side by side (1 row) at 1280 px | Pass | Screenshots kept (AC-1 at 360 and 1280 px, AC-2, AC-3, AC-4 at Rs. 3,300, AC-5, AC-6, AB-1, AB-2 at 360 px) |
| AB-3 | 21 Nov 2026 | Claude Code (headless Chrome via the DevTools Protocol), run for Bismah | Chrome (headless), 1280 px and 360 px | Tab only: every stop (logo, Home, Accessories, About, Cart, Explore Coffee, Shop Accessories) has a visible focus style; "About" is marked active (`aria-current="page"`) | Pass | Screenshots kept (AC-1 at 360 and 1280 px, AC-2, AC-3, AC-4 at Rs. 3,300, AC-5, AC-6, AB-1, AB-2 at 360 px) |
| CO-9, first run | 27 Nov 2026 | Claude Code (headless Chrome via the DevTools Protocol) | Chrome (headless), 1280 px and 360 px | `/checkout` scrolled sideways: 91 px at 1280 and 22 to 24 px at 360. Line totals broke over two lines at 360. In a 360 px desktop window the Cart badge also added 8 px | **Fail** | Fixed in `CheckoutPage.css` and `global.css`; retest below |
| CO-1 / AC-CO-01 | 27 Nov 2026 | Claude Code (headless Chrome via the DevTools Protocol) | Chrome (headless), 1280 px | "Ready for confirmation"; "Proceed to Checkout" above "Continue Shopping"; `/checkout` listed Rs. 1,200 and Rs. 2,100, Total Rs. 3,300; the four fields and no card field | Pass | — |
| CO-2 / AC-CO-03 | 27 Nov 2026 | Claude Code (headless Chrome via the DevTools Protocol) | Chrome (headless), 1280 px | The four "Please enter …" messages; focus on Full name; the saved Cart unchanged | Pass | — |
| CO-3 / AC-CO-04 | 27 Nov 2026 | Claude Code (headless Chrome via the DevTools Protocol) | Chrome (headless), 1280 px | Typing removed that field's message; both "Please enter a valid …" messages; not placed | Pass | — |
| CO-4 / AC-CO-02 | 27 Nov 2026 | Claude Code (headless Chrome via the DevTools Protocol) | Chrome (headless), 1280 px | The confirmation texts and "Order total Rs. 3,300"; `coffeeCraftCart` was `[]`; no contact detail in Local Storage, session storage, cookies or the address; 0 requests after the press; Cart count gone; "Your Cart is empty." | Pass | — |
| CO-5 / EC-25 | 27 Nov 2026 | Claude Code (headless Chrome via the DevTools Protocol) | Chrome (headless), 1280 px | Reload with an empty Cart: "Your Cart is empty.", "Go to Home", no form | Pass | — |
| CO-6 / AC-CO-05 | 27 Nov 2026 | Claude Code (headless Chrome via the DevTools Protocol) | Chrome (headless), 1280 px | Arabica–Robusta set unavailable in MongoDB (line written to Local Storage): Cart "Needs attention" with no "Proceed to Checkout"; `/checkout` showed the attention text and "Back to Cart", no form | Pass | Re-seeded afterwards |
| CO-7 / EC-26 | 27 Nov 2026 | Claude Code (headless Chrome via the DevTools Protocol) | Chrome (headless), 1280 px | Server process stopped: "Availability could not be checked." with "Retry", no form; server started, "Retry": the form appeared | Pass | — |
| CO-8 | 27 Nov 2026 | Claude Code (headless Chrome via the DevTools Protocol) | Chrome (headless), 1280 px | Accessory line only: "Proceed to Checkout" with no readiness; form and Total Rs. 1,050; no `/api` request | Pass | — |
| CO-9, retest | 27 Nov 2026 | Claude Code (headless Chrome via the DevTools Protocol) | Chrome (headless), 360 px and 1280 px, desktop and phone emulation | No sideways scrolling; stacked at 360, side by side at 1280; line totals on one line; Tab reached every field and "Place demo order" with a visible focus; an invalid field had a text message, a 2 px border and its label | Pass | After the fix |
| NFR-04, all screens | 27 Nov 2026 | Claude Code (headless Chrome via the DevTools Protocol) | Chrome (headless), 360 px and 1280 px, desktop and phone emulation | No sideways scrolling on 10 routes (Home, Accessories, About, Checkout, Cart, Product, Customize, Taste, Details, Page not found) with items in the Cart | Pass | After the fix; the two photos made `loading="lazy"` still load |

## Automated test evidence (expected, actual, pass/fail)

The automated tests check the PRD worked examples (PRD 9.1) and the acceptance criteria with exact expected values. A Vitest test passes only when every actual value equals the expected value; when one differs, Vitest prints "expected … received …" and the test fails. So for a passing test the actual result is the expected result.

**How to reproduce:** `npx vitest run --reporter=verbose` in `server/` and in `client/`. The output lists every test with ✓ (pass) or × (fail).

### Test runs

| Date | Commit | Server | Client | Who |
|---|---|---|---|---|
| 29 Nov 2026 | `e78722c` | 6 files, **118/118 passed**, 0 failed | 14 files, **128/128 passed**, 0 failed | Claude Code, run for the team (Node 26.13.1, Vitest 5) |

Earlier runs are listed in `docs/workflow-evidence.md` (test run log).

### Important tests

All rows below: run 29 Nov 2026 at `e78722c`.

| Req. | Test (file › name) | Expected | Actual | Pass / Fail |
|---|---|---|---|---|
| Example 1, AC-CU-01 | `server/tests/quote.api.test.js` › Example 1 / AC-CU-01 | Classic Blend defaults, 250g, Cart Quantity 1 → package Rs. 1,200, line total Rs. 1,200 | Rs. 1,200 / Rs. 1,200 | Pass |
| Example 2, AC-CU-02 | `quote.api.test.js` › Example 2 / AC-CU-02 | Arabica–Robusta, Dark, Espresso, 500g, Cart Quantity 2 → Rs. 2,600 / Rs. 5,200 | Rs. 2,600 / Rs. 5,200 | Pass |
| Example 3, AC-06 | `quote.api.test.js` › Example 3 / AC-06 | Espresso Blend + Light → invalid, "Light Roast is not offered for Espresso Blend.", no price; after Medium → Rs. 1,400 | Invalid, same text, no price; then Rs. 1,400 | Pass |
| Example 4 | `quote.api.test.js` › Example 4 | Espresso Blend, Arabica, Dark, Espresso, 1kg → Rs. 6,400 | Rs. 6,400 | Pass |
| Example 5 | `quote.api.test.js` › Example 5 | Highland Single Origin, Light, Filter, 500g, Cart Quantity 3 → Rs. 3,600 / Rs. 10,800 | Rs. 3,600 / Rs. 10,800 | Pass |
| Example 6 | `server/tests/cart.api.test.js` › Example 6 | Examples 1, 2, 4 in the Cart → subtotal Rs. 12,800, "ready" | Rs. 12,800, ready | Pass |
| Example 7, AC-AV-02 | `cart.api.test.js` › Example 7 / AC-AV-02 | Arabica–Robusta unavailable for Classic Blend → line unavailable, subtotal Rs. 7,600, needs attention | Unavailable, Rs. 7,600, needs attention | Pass |
| Example 7, AC-AV-05 | `cart.api.test.js` › Example 7 continued / AC-AV-05 | Line edited to Arabica → Rs. 4,800, subtotal Rs. 12,400, ready | Rs. 4,800, Rs. 12,400, ready | Pass |
| Example 8, AC-CA-06 | `cart.api.test.js` › Example 8; `client/src/modules/cart/cartLines.test.js` › findPriceChanges › Example 8 | Base price 1300 → Rs. 1,300; "Price updated from Rs. 1,200 to Rs. 1,300" for that line only | Rs. 1,300; change reported for that line only | Pass |
| AC-CU-05, EC-16 | `quote.api.test.js` › AC-CU-05; Pricing module › multipliers 1, 2 and 4 | Base price and surcharge both × 1 / 2 / 4 for 250g / 500g / 1kg | × 1 / 2 / 4 | Pass |
| AC-CU-03 | `quote.api.test.js` › AC-CU-03 | Espresso Blend + French Press → invalid, "French Press is not offered for Espresso Blend." | Invalid, same text | Pass |
| AC-CU-08 | `quote.api.test.js` › AC-CU-08 | Highland Single Origin + 1kg → "1kg is not offered for Highland Single Origin." | Same text | Pass |
| AC-AV-03 | `quote.api.test.js` › AC-AV-03; `cart.api.test.js` › AC-AV-03 | Decaf Smooth valid but unavailable; excluded from the subtotal | Unavailable; not in the subtotal | Pass |
| AC-AV-04 | `quote.api.test.js` › AC-AV-04 | Highland + Dark → valid but unavailable, "Dark Roast is currently unavailable for Highland Single Origin.", price Rs. 1,800 | Unavailable, same text, Rs. 1,800 | Pass |
| AC-CU-06, EC-15 | `quote.api.test.js` › missing selections (16 tests); `cart.api.test.js` › a missing selection is invalid | Absent / null / empty / blank selection → 200 with `MISSING_SELECTION`, field named; not 400 | 200, `MISSING_SELECTION`, field named | Pass |
| AC-01 | `server/tests/filtering.test.js` › AC-01; `products.api.test.js` › AC-01 | No filter → 6 Products in catalogue order; Decaf Smooth unavailable | 6 Products, same order; Decaf Smooth unavailable | Pass |
| AC-02 | `filtering.test.js` › AC-02 (4 tests) | Dark → 4 (Classic, Espresso, Midnight Dark, Highland); Dark + Strong → Espresso, Midnight Dark; Robusta → Midnight Dark; Available only → 5 (no Decaf Smooth) | Same Products | Pass |
| EC-01 | `filtering.test.js` › EC-01 | Nothing matches → empty list | Empty list | Pass |
| BR-21 | `filtering.test.js` › groups strength | Mild 1–2, Medium 3, Strong 4–5 | Same bands | Pass |
| EC-03 | `products.api.test.js` › EC-03; `client/src/shared/format/displayText.test.js` › orNotAvailable | Empty optional field → `null` from the API, "Not available" on screen, never an invented value | `null`; "Not available" | Pass |
| AC-05 | `seedProducts.test.js` › AC-05; `client/src/modules/customization/selectionState.test.js` › defaultSelections | Classic Blend defaults Arabica, Medium, Whole Bean, 250g; no invented default | Same defaults; empty field left empty | Pass |
| PRD 6.5 | `seedProducts.test.js` (7 tests) | Six Products P1–P6 with the PRD names, prices, surcharges, strengths; only Decaf Smooth and Highland Dark unavailable | Same data | Pass |
| AC-CA-01 | `cartLines.test.js` › AC-CA-01 | Example 1 added twice → one line, Cart Quantity 2 | One line, Cart Quantity 2 | Pass |
| AC-CA-02 | `cartLines.test.js` › AC-CA-02 | Different Roast Level → a new line | New line | Pass |
| AC-CA-03, EC-20 | `cartLines.test.js` › AC-CA-03 and changeCartQuantity (BVA 0, 1, 10, 11, 2.5, "3", null); `cart.api.test.js` › cartQuantity 0 / 11 / not whole | 1 and 10 accepted; others blocked with "Cart Quantity must be between 1 and 10." (client) and 400 (server) | Same | Pass |
| BR-16 (20 lines) | `cart.api.test.js` › 21 lines / exactly 20 lines; `cartLines.test.js` › 21st line | 20 accepted; 21 → 400 and "Your Cart can hold at most 20 different items." | Same | Pass |
| BR-16 (merge) | `cartLines.test.js` › editLine (10 tests) | Identical lines merge; merge to 10 allowed; above 10 blocked with the exact message, Cart unchanged | Same | Pass |
| AC-CA-04 | `cartStorage.test.js` › a valid saved Cart is restored | Saved Cart restored as it was | Restored unchanged | Pass |
| AC-CA-05, EC-18 | `cartStorage.test.js` › parseSavedCart (11 tests) and damaged accessory line | Not JSON, not a list, missing field, wrong type, empty / duplicate `lineId`, Cart Quantity 0 / 11 / 2.5, > 20 lines → whole Cart unreadable, no false restore | Unreadable in every case | Pass |
| EC-10 | `selectionState.test.js` › areUsableSelections, selectionsReducer (9 tests) | Kept selections accepted; damaged ones detected; an edit kept apart from a new configuration | Same | Pass |
| EC-08, EC-09, EC-11, EC-21 (server) | `products.api.test.js` › 500; `cart.api.test.js` › 500 SERVER_ERROR; `accessories.api.test.js` › 500 | Failure → 500 with `{ error: { code, message } }`, no internal details | Same | Pass |
| EC-08, EC-09, EC-11 (client) | `client/src/services/api/*.test.js` | A failed or 400/500 answer throws; no success value returned | Throws | Pass |
| Malformed input | `quote.api.test.js` (11 tests), `cart.api.test.js` (10 tests), `filtering.test.js` (7 tests) | Wrong types, missing `productId`, bad filter values → 400 `BAD_REQUEST` | 400 `BAD_REQUEST` | Pass |
| FR-11, FR-12 | `accessories.api.test.js`; `cartLines.test.js` › S-12; `accessorySort.test.js` | 12 accessories A1–A12; line total = price × Cart Quantity; subtotal adds accessory lines | Same | Pass |
| BR-27, AC-CO-03, AC-CO-04 | `client/src/app/pages/checkoutForm.test.js` (7 tests) | Every missing field named; phone 10 and 15 digits accepted, 9 and 16 rejected; invalid email rejected | Same | Pass |

### Gaps in the evidence

- The manual checks M-01 to U-9 are recorded only as one summary row in Results ("Per-check details not recorded"). For full evidence, each check needs its own row with the actual result.
- The screenshots named in Results are not in the repository.

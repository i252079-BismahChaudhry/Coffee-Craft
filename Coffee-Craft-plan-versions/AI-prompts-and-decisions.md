# Coffee Craft — AI Prompts and Team Decisions (Claude Code session `38e956fe-380e-4d60-bfe3-4319af647f3c`)

Extracted from the Claude Code session history on the laptop used to build S-01, S-02, S-05 to S-08 and to run the D4 checks. Prompts are the exact words typed (pasted course text is included where it was the prompt). "Decision" rows are the team's answers when the agent stopped and asked. Times are Pakistan time (UTC+5). Model: Claude Opus 5.5.

Other sessions: S-09 was built in Claude Code session `6cbe528f-6619-4e1f-87be-4c9e24caa06d` (Rabbia); S-03, S-04, S-10, S-12 and S-13 were built in the other members' sessions (see `docs/workflow-evidence.md`).

## 1. 20 Nov 2026 17:07 — Prompt

```text
Read all 3 uploaded files carefully before doing anything.

I am building "Coffee Craft" - an online coffee store using MERN stack.

Implement Slice S-01: Project Setup + Seed Data.

Follow AGENTS.md folder structure EXACTLY. Do not create any files or folders not mentioned in AGENTS.md.

Tasks:
1. Create client/ folder: Vite + React setup, React Router, folder structure as per AGENTS.md section 3
2. Create server/ folder: Express, dotenv, cors, mongoose, folder structure as per AGENTS.md
3. Create server/.env.example with: PORT=5000, CLIENT_ORIGIN=http://localhost:5173, MONGODB_URI=
4. Create server/src/db/productModel.js: Mongoose schema with all fields from PRD section 6.5
5. Create server/src/db/seedProducts.js: All 6 products P1-P6 with exact data from PRD (correct defaults, surcharges, availability)
6. Create server/src/db/seed.js: script to run seeding
7. Set up Vite proxy: /api → http://localhost:5000
8. Create server/src/index.js: basic Express server on port 5000

Do NOT implement any features yet. Just setup and seed data.
```

## 2. 20 Nov 2026 21:07 — Prompt

```text
Read AGENTS.md and PRD.md carefully first.

Implement S-02: Browse Products + Product Details.

What to build:
1. Backend: GET /api/products - return all products from MongoDB
2. Backend: GET /api/products/:productId - return one product by ID
3. Frontend: Product list page at route / showing all 6 products
4. Frontend: Product detail page at route /products/:productId

Rules:
- Follow AGENTS.md strictly
- Controllers go in server/src/api/
- Catalog service goes in server/src/modules/catalog/
- UI components go in client/src/modules/catalog/
- No business logic in frontend
- Show loading, error, and empty states
- Display product name, description, price, availability
```

## 3. 20 Nov 2026 22:15 — Prompt

```text
Two issues to fix from S-03 merge:

1. Route / now shows S-03's HomePage instead of S-02's ProductListScreen. 
   Update HomePage to use S-02's ProductCard component so "Available" 
   status shows correctly on product cards.

2. ProductListScreen is now unused - either connect it or remove it cleanly.

Fix both issues, run tests, then commit to slice/s02-catalog with message 
"S-02: Fix product card after S-03 merge"
```

## 4. 20 Nov 2026 23:26 — Prompt

```text
Read AGENTS.md and PRD.md carefully before writing any code.

Implement S-05: Add to Cart.

Requirements:
- Cart persists in browser Local Storage, key: "coffeeCraftCart"
- POST /api/cart/check endpoint — validates product availability
- Cart item shape: { productId, name, grindType, bagSize, quantity, unitPrice, totalPrice }
- "Add to Cart" button on Customize screen (/products/:productId/customize)
- After adding: redirect to /cart
- CartScreen at /cart showing all items, total price
- Format prices as "Rs. X,XXX"

Branch: slice/s05-cart-add
```

**Team decision (20 Nov 2026 23:29):**

- Q: The Cart item shape in the S-05 request ({ productId, name, grindType, bagSize, quantity, unitPrice, totalPrice }) conflicts with the approved saved-Cart format in AGENTS.md 7.2 / ADR-003 Amendment 1 / ADR-005 Amendment 2. The approved format is { lineId, productId, name, beanType, roastLevel, grind, amount, cartQuantity, packagePrice }. The requested shape has no lineId, beanType or roastLevel, so it can't tell apart lines that differ only by Bean Type or Roast Level (BR-16 line identity). It also stores totalPrice, but the rules say the browser never multiplies prices; line totals come from POST /api/cart/check. It uses 'bagSize' and 'quantity' where the PRD uses 'Amount' and 'Cart Quantity'. Which shape should S-05 use?
  - **A: Approved format (Recommended)**

## 5. 20 Nov 2026 23:55 — Prompt

```text
Yes, commit S-05 to slice/s05-cart-add.
```

## 6. 20 Nov 2026 23:55 — Prompt

```text
Yes, push it.
```

## 7. 20 Nov 2026 23:56 — Prompt

```text
Yes, create the PR with gh CLI.
```

## 8. 21 Nov 2026 00:04 — Prompt

```text
Read AGENTS.md and PRD.md carefully before writing any code.

Implement S-06: Cart Management.

Requirements:
- Change Cart Quantity for a line (1–10)
- Remove a line from the Cart
- Clear entire Cart
- After any change: re-run POST /api/cart/check and update the display
- All changes persist to Local Storage under "coffeeCraftCart"
- Empty Cart shows "Your Cart is empty."

Branch: slice/s06-cart-mgmt
```

**Team decision (21 Nov 2026 00:05):**

- Q: S-06 asks for a 'Clear entire Cart' action, but the final PRD v1.0 doesn't include one. FR-09 and BR-16 only list changing Cart Quantity, editing a line, and removing a line, and Appendix A has no message or button text for clearing. AGENTS.md (2.2, 14) says not to add behaviour that isn't in the PRD without a team decision. How should I handle 'Clear entire Cart'?
  - **A: Leave it out (Recommended)**

## 9. 21 Nov 2026 00:24 — Prompt

```text
Yes, commit S-06 to slice/s06-cart-mgmt.
```

## 10. 21 Nov 2026 00:32 — Prompt

```text
Read AGENTS.md and PRD.md carefully before writing any code.

Implement S-07: Cart Availability Recheck.

Requirements:
- "Recheck availability" button on the Cart screen
- When clicked: re-run POST /api/cart/check for all current Cart lines
- Show updated statuses, prices, and line totals
- If a price changed: show "Price updated" on that line
- If a product became unavailable: show warning on that line
- Update Local Storage with new prices after recheck
- Loading state while check is running

Branch: slice/s07-recheck
```

## 11. 21 Nov 2026 00:40 — Prompt

```text
read the files carefully at C:\Users\Public\FALL_2026\Intro_to_SE\Project\Cluade_CheckIt and check is everything done in the project !!
```

## 12. 21 Nov 2026 00:49 — Prompt

```text
Read AGENTS.md and PRD.md carefully before writing any code.

Implement S-08: Taste Information screen.

Requirements:
- Route: /products/:productId/taste
- Show taste tags, strength (e.g. "3 — Medium"), Bean Type explanations, Roast Level explanations
- Link from Product screen to this Taste Information screen
- When coming from Customization screen, selections must be preserved (EC-10)
- Back button returns to previous screen

Branch: slice/s08-taste-info
```

## 13. 21 Nov 2026 00:55 — Prompt

```text
is our prd being followed ??
```

## 14. 21 Nov 2026 01:04 — Prompt

```text
after S-09 what will be left !!
```

## 15. 21 Nov 2026 10:36 — Prompt

```text
go to C:\Users\Public\FALL_2026\Intro_to_SE\Project\Cluade_CheckIt and check in the folder check all the files there 3 are three files that conatin the deliverable 4 pdfs like it tells what we have to do read them and our other files the ADR the PRD etc and check if something is misssing tell me
```

## 16. 21 Nov 2026 10:44 — Prompt

```text
Read ADR-002 and AGENTS.md carefully.

Write ADR-002 Amendment 4 that allows these D4 deliverable files at the repo root:
- plan.md
- docs/workflow-evidence.md (or similar)
- docs/contribution-log.md
- docs/final-report.md

Also update AGENTS.md §3 to reflect this change.

Commit to a new branch: docs/adr-amendment-4
```

## 17. 21 Nov 2026 10:47 — Prompt

```text
is necessary to write the amnedment dates ?? in the ADR
```

## 18. 21 Nov 2026 10:47 — Prompt

```text
remove the dates !! just write what you did
```

## 19. 21 Nov 2026 10:48 — Prompt

```text
sari dates hato !!
```

## 20. 21 Nov 2026 10:53 — Prompt

```text
Edit ADR/ADR-002-technology-stack.md to add Amendment 4 that allows these files at the repo root:
- plan.md
- docs/workflow-evidence.md
- docs/contribution-log.md
- docs/final-report.md

Also update AGENTS.md §3 to allow these same files.

Do NOT create a new branch. Make changes directly and I will commit manually.
```

## 21. 21 Nov 2026 16:08 — Prompt

```text
acha now check k kiya kiya ho gya h ab btao kiya missing h us ko cpmeelte krain
```

## 22. 21 Nov 2026 16:52 — Prompt

```text
acha abhi main ne aur xhanges pull ki hain now ab D4 ki requirnemtns se btao k aur kiya rehta hh
```

## 23. 21 Nov 2026 17:03 — Prompt

```text
aur kuch rehta h ?? main ne kuch open h to btao changes ki hain aur kuch changes open qns kuch missing ya
```

## 24. 21 Nov 2026 17:12 — Prompt

```text
plan.md main puch bhi open ya pneding h ya unconfirmend hain unslove hain sara check kro aur solve kro
```

**Team decision (21 Nov 2026 17:14):**

- Q: Rabbia decided D3-OI-1 to D3-OI-4 (PRD v1.1, Section 10.3), and assumptions A-1 to A-6 in plan.md. The PRD says confirmation by Bismah and Hafza is pending. Who has confirmed them?
  - **A: Bismah and Hafza both**
- Q: Where does the Home hero image (client/src/app/pages/home-hero.jpeg) come from? ADR-002 Amendment 6 asks the team to record its source and licence.
  - **A: AI-generated**

## 25. 21 Nov 2026 17:37 — Prompt

```text
aur kiya rehta h
```

## 26. 21 Nov 2026 17:56 — Prompt

```text
ab meri sari ADR khol k dekho kuch opne ya pending to nhi h ?
```

**Team decision (21 Nov 2026 17:58):**

- Q: . Have Bismah, Rabbia and Hafza all agreed to them?
  - **A: Yes, all three agreed**
- Q:  with one at least 1800 px wide. What should happen?
  - **A: Keep it as is**
- Q: ). Earlier you asked to remove all dates, but that change was only on the deleted branch. Remove them again on main?
  - **A: Remove them**

## 27. 21 Nov 2026 18:00 — Prompt

```text
ab check kro dubara i pulled new hcnges aur PLan.md bhi check kro k vo complete h ya nhi ??
```

## 28. 21 Nov 2026 18:08 — Prompt

```text
ab tum dekho architechre agents plan PRD architecture_process_eviedence  .md
```

## 29. 21 Nov 2026 18:11 — Prompt

```text
date vhagria sari remve kr do
```

## 30. 21 Nov 2026 18:24 — Prompt

```text
ab dekho i just pulled new things is everything done !!
```

## 31. 21 Nov 2026 21:16 — Prompt

```text
i have pulled the recent changes look at it if the documentation is done according to the new changes !!
```

## 32. 21 Nov 2026 21:19 — Prompt

```text
things which are missing add them
```

## 33. 21 Nov 2026 21:25 — Prompt

```text
commits done now
```

## 34. 21 Nov 2026 21:27 — Prompt

```text
ok now i give you the access to the folder C:\Users\Public\FALL_2026\Intro_to_SE\Project\Cluade_CheckIt and you have to go and check that if according to the techaer all the instructions are fullfilled for the submission ??
```

## 35. 21 Nov 2026 21:32 — Prompt

```text
fix the problems make the changes such that if the TA asks us about something we should easily be able to tell him fix all the problems
```

## 36. 21 Nov 2026 21:39 — Prompt

```text
how do i chakck the browser checks ?
```

## 37. 21 Nov 2026 21:47 — Prompt

```text
test cases chal to rhy hain !! tum aisa kro agr khud test nhi kr pa rhy to jo expacected outptut h vohi utha h likh do
```

## 38. 21 Nov 2026 21:56 — Prompt

```text
ab kiya krna h !! done
```

## 39. 21 Nov 2026 21:58 — Prompt

```text
is my project fully odne ??
```

## 40. 21 Nov 2026 22:02 — Prompt

```text
now what what i have to submit for my final submission ?
```

## 41. 21 Nov 2026 22:04 — Prompt

```text
5. Keep plan.md and Other Artefacts Current
 plan.md is a living artefact. Update it throughout the project as scope, priorities, dependencies, slice
status, decisions, and implementation realities change.  Preserve every meaningful version of plan.md for demo/evidence purposes. You may keep numbered
copies (e.g., plan-v01.md, plan-v02.md) or use version history that can be retrieved reliably.  Failure to preserve the evolution of plan.md will result in marks deduction.  When requirements, architecture, agent instructions, or significant decisions change, update the relevant
artefact(s), such as PRD.md, architecture.md, AGENTS.md, ADRs, README.md, or plan.md.  The actual implementation and the documented project context must not silently diverge.


give me all the versions of our plan.md
```

## 42. 21 Nov 2026 22:08 — Prompt

```text
6. Evidence Required for the Demo
 Keep evidence continuously; do not reconstruct it at the end.  Evidence should include, where applicable:  plan.md versions and slice backlog evolution;  AI prompts/tasks and relevant context provided;  implementation iterations and correction loops;  HITL/AFK choices;  tests/checks and their outcomes;  Accept / Revise / Reject decisions;  failed attempts or rejected approaches where meaningful;  integration of completed slices;  artefact/ADR/context updates;  group-member contributions.
```

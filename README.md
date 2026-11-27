# Coffee Craft

Coffee Craft is an online coffee store. It helps coffee drinkers understand coffee Products and choose one that matches their taste. In the application you can:

- browse the coffee Products and filter them by Bean Type, Roast Level, Strength, or available only;
- read a Product's Taste Information and Product Details;
- configure Bean Type, Roast Level, grind and Amount, and see the configured price;
- add a valid, available configuration to the Cart, then change, edit, remove and recheck the items;
- browse accessories (cups, brewing tools, grinders, kettles, scales, gift sets) and add them to the same Cart;
- read the About Us page.

The Cart is kept in the browser's Local Storage. The flow ends at the Cart, followed only by a demo Checkout (PRD v1.4, section 6.9): the user enters name, phone, email and address and places a demo order. There is no real payment or order placement, and the details are not sent or saved.

It is a Modular Monolith on the MERN stack: a React (Vite) client and a Node.js / Express server, with MongoDB holding the Product catalogue. See `PRD.md`, `architecture.md`, `ADR/` and `plan.md` for the requirements, the architecture and the build plan.

## Prerequisites

- **Node.js** 22.12 or later (20.19 or later also works). Vite 8 needs one of these versions.
- **npm**, which is installed with Node.js.
- **MongoDB**: a local MongoDB Community Server, or a MongoDB Atlas cluster you can connect to.
- **Git**.

## Clone and install

```bash
git clone https://github.com/i252079-BismahChaudhry/Coffee-Craft.git
cd Coffee-Craft

cd server
npm install

cd ../client
npm install
```

## Environment setup (`server/.env`)

Copy the example file and fill it in:

```bash
cd server
cp .env.example .env
```

On Windows Command Prompt, use `copy .env.example .env` instead.

`server/.env`:

```
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
MONGODB_URI=mongodb://localhost:27017/coffeecraft
```

| Variable | Meaning |
|---|---|
| `PORT` | Port of the Express server. Keep `5000`: the client's development server sends `/api` requests to port 5000. |
| `CLIENT_ORIGIN` | Address of the client, allowed by CORS during development. |
| `MONGODB_URI` | MongoDB connection string. The database name is `coffeecraft`. For Atlas, use your cluster's connection string with `/coffeecraft` as the database. |

The variable is named `MONGODB_URI`, not `MONGO_URI`. If it is missing, the server stops with "MONGODB_URI is not set".

`.env` is ignored by Git. Never commit it or any connection string with a password.

## Seed the database

The seed loads the six-Product sample catalogue from `PRD.md` section 6.5 into the `products` collection. In that data Decaf Smooth is unavailable, and so is the Dark Roast of Highland Single Origin. The seed updates Products by `productId`, so you can run it again at any time, for example to undo a manual change to a price or to availability.

```bash
cd server
npm run seed
```

The twelve accessories (PRD v1.2, section 6.8) have their own seed, into the `accessories` collection. It updates them by `accessoryId` and removes accessories that are no longer in the list:

```bash
cd server
npm run seed:accessories
```

## Run the application

Use two terminals.

```bash
# Terminal 1: Express API on http://localhost:5000
cd server
npm run dev        # or: npm start (no restart on file changes)
```

```bash
# Terminal 2: React client on http://localhost:5173
cd client
npm run dev
```

Open **http://localhost:5173**. The client's development server forwards `/api` requests to the server on port 5000, so start the server first.

## Run the tests

The tests use Vitest; the API tests also use Supertest. The server tests use a copy of the seed data instead of MongoDB, so they run without a database.

```bash
cd server
npm test
```

```bash
cd client
npm test
```

Screen, layout and accessibility checks that cannot be automated are listed in `MANUAL_TESTS.md`. Run them with the seeded database and both servers running.

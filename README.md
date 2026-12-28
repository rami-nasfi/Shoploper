# Shoploper

Shoploper is a web application to create and manage online stores without programming. An admin can manage several stores, with their products, categories, customers and orders, and invite staff members with limited rights. Visitors can order from the public shop of each store, with cash on delivery or mobile money.

**Live app:** https://shoploper.onrender.com (the first visit can take about a minute, because the free server needs to wake up)

![Dashboard](docs/dashboard.png)

| Public shop | Cart and order form |
| --- | --- |
| ![Shop](docs/shop.png) | ![Cart](docs/cart.png) |

| Orders | Themes |
| --- | --- |
| ![Orders](docs/orders.png) | ![Theme](docs/theme.png) |

The screenshots use demo data.

## Features

- **Several stores** for one account, each with its own categories, products, customers, orders, menu and team
- **Public shop** for each store, with its own link: `/store/my-shop`. Visitors see only the active products, without an account
- **Cart and orders** from the public shop, without an account: cash on delivery, or mobile money that the merchant checks by hand
- **11 African countries** with their currency, phone format and mobile money operators
- **WhatsApp** to ask a question about a product, send an order, or answer a customer
- **Three themes** for the public shop: classic, elegant and bold
- **Products and categories** with images, search, status filter and pagination
- **Customers and orders:** the total is calculated by the server, and an old order keeps the prices of its day
- **Dashboard** with the earnings, the visitors and orders of each day, the conversion and the best products
- **Shop menu** that can be reordered with drag and drop
- **Team:** the owner invites people with a link and chooses what each one can manage

## Tech stack

- **Frontend:** React, React Router, Axios, Bootstrap, Sass, Framer Motion
- **Backend:** Node.js, Express, MongoDB with Mongoose
- **Security:** JSON Web Tokens, bcrypt
- **Services:** Cloudinary for the images, Render for the hosting
- **Tests:** Jest and Supertest

## Security choices

- Every private route finds its store with `getStoreFor(user, storeID, right)`. It checks the access and the right, and a route that forgets to name a right fails instead of being open to everybody.
- The public shop sends only what a visitor needs, never the customers or orders of the store.
- The API never returns a password, even hashed.
- A public signup always creates an admin of his own stores. A staff account can only be created with an invitation. The link works once, for 7 days, and the database keeps only its hash.
- For an order, the browser sends only the products and quantities. The prices come from the database, so they cannot be changed by the client. If the price changed since the visitor opened his cart, the order is refused and he sees the new total first.
- Only the owner can change the mobile money account that receives the payments.
- The number of orders per phone and per store is limited each hour, against false orders.
- For the statistics, only a number per day is saved, nothing about the visitor.

## Project structure

```
backend/
  controllers/   what each route does
  middlewares/   token, admin role, uploads, errors
  models/        Mongoose schemas
  routers/       routes of the API
  tests/         API tests
  utils/         store access and rights, prices, phones, countries, pagination
client/src/
  components/    pages and shared components, shop/ has the public shop
  contexts/      store and rights, role, theme
  hooks/         useList, shared by the four lists
  utils/         API client, price and date format
```

## Run it on your computer

You need Node.js 16 or newer and a MongoDB database.

```sh
git clone https://github.com/rami-nasfi/Shoploper.git
cd Shoploper

# API, on http://localhost:8080
cd backend
npm install
cp .env.example .env   # then fill in the values
npm run dev

# Client, on http://localhost:3000, in another terminal
cd client
npm install
cp .env.example .env
npm start
```

## Hosting

The client is a single page application, so the static host must send every address to `index.html`. On Render: Redirects/Rewrites, source `/*`, destination `/index.html`, action Rewrite.

## Tests

The tests need a MongoDB database. They delete its data, so use an empty one.

```sh
cd backend
MONGODB_TEST_URI=mongodb://127.0.0.1:27017/shoploper-test npm test
```

## Next steps

- Reset of a forgotten password by email
- Automatic check of the mobile money payments
- Delivery fees
- A message to the merchant when an order arrives
- Stock of the products

## Contact

Mohamed Rami Nasfi, med.rami.nasfi@gmail.com

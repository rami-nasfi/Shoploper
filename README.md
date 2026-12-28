# Shoploper

Shoploper is a web application to open an online store without programming, made for African sellers: cash on delivery, mobile money and WhatsApp. Each merchant can have several stores, and each store has its own public page, `/store/my-shop`, where visitors order without an account.

**Live app:** https://shoploper.onrender.com (the first visit can take about a minute, because the free server needs to wake up)

![Overview of a store](docs/overview.png)

| Orders | Offers |
| --- | --- |
| ![Orders](docs/orders.png) | ![Offers](docs/offers.png) |

| Design with live preview | Product page of the public shop |
| --- | --- |
| ![Design](docs/design.png) | ![Product page](docs/product.png) |

The screenshots use demo data.

## Features

**For the customers**
- Product page with photos, choices (size, color), packs, reviews and questions
- Short order form, without an account: cash on delivery or mobile money, delivery areas, discount codes
- Three themes: Marché, Éclat and Volt

**For the merchant**
- **Orders** that follow steps: to confirm, confirmed, out for delivery, delivered, or cancelled and returned. One click to confirm on WhatsApp.
- **Products** with stock, cost and margin, photos that can be reordered with drag and drop, and categories
- **Offers:** quantity packs, buy X get Y, flash sales, free delivery above an amount, and discount codes
- **Reviews** that only a customer with a delivered order can write
- **Analytics:** visitors per day, where they come from, and how many of them order
- **Design** page with a live preview: nothing changes for the customers before "Publish"
- **Team:** invitations by link, and nine rights to choose for each person
- 12 countries, with their currency, phone format and mobile money operators

**For the admin of the platform**
- All the users and stores, and the possibility to suspend an account

## Tech stack

- **Frontend:** React, React Router, Axios, Sass, Framer Motion, React Dropzone
- **Backend:** Node.js, Express, MongoDB with Mongoose
- **Security:** JSON Web Tokens, bcrypt
- **Services:** Cloudinary for the images, Render for the hosting
- **Tests:** Jest and Supertest

## Choices worth explaining

- **One place for the rights.** Every private route of a store finds it with `getStoreFor(user, storeID, right)`. A route that names no right fails, instead of being open to everybody.
- **One place for the prices.** `utils/pricing.js` calculates the prices, and the product page, the cart and the order all use it. The browser sends only products and quantities, never a price. If the total changed since the visitor opened the page, the order is refused and he sees the new total first.
- **The last piece can be sold only once.** Checking the stock and taking it is one operation in MongoDB (`updateOne` with `stock: { $gte: quantity }`), so two customers at the same time cannot both get it. The uses of a discount code work the same way.
- **An old order never changes.** It keeps a copy of the names, prices, currency and delivery fee of its day.
- **Invitations are like passwords.** The link works once, for 7 days, and the database keeps only its hash.
- **Statistics without following people.** The browser makes a random number that changes every day. No name, phone or IP address is kept with a visit.
- **The money account is protected.** Only the owner can change the mobile money numbers, not his team.

## Project structure

```
backend/
  controllers/   what each route does
  middlewares/   token, admin, uploads, errors
  models/        Mongoose schemas
  routers/       routes of the API
  scripts/       give the admin rights
  tests/         tests of the API and of the prices
  utils/         prices, stock, rights, phones, countries
client/src/
  hooks/         useLoad and useList, used by all the pages
  layout/        menus, and useStore() for the open store and its rights
  pages/         home, login, dashboard/ and admin/
  shop/          the public shop
  styles/        app.scss for the merchant, shop.scss for the shop and its themes
  ui/            shared pieces: form, field, chart, buttons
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

To open the admin area, create an account, then run this in `backend`:

```sh
npm run admin -- name@example.com            # give the rights
npm run admin -- name@example.com --remove   # take them back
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

- French version
- Reset of a forgotten password by email, and login in two steps
- A message to the merchant when an order arrives
- Automatic check of the mobile money payments

## Contact

Mohamed Rami Nasfi, med.rami.nasfi@gmail.com

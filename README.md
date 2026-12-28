# Shoploper

Shoploper is a web application to create and manage online stores without programming. An admin can manage several stores, with their products, categories, customers and orders, and add staff members with limited rights.

**Live app:** https://shoploper.onrender.com (the first visit can take about a minute, because the free server needs to wake up)

![Dashboard](docs/dashboard.png)

| Orders | Shop menu with drag and drop |
| --- | --- |
| ![Orders](docs/orders.png) | ![Theme](docs/theme.png) |

The screenshots use demo data.

## Features

- **Several stores** for one account, each with its own data
- **Products and categories** with images, search, status filter and pagination
- **Customers and orders:** the total is calculated by the server, and an old order keeps the prices of its day
- **Dashboard** with the earnings, the number of orders, customers and products, and the last orders
- **Shop menu** that can be reordered with drag and drop
- **Two roles:** the admin manages everything, the staff can follow the orders and customers

## Tech stack

- **Frontend:** React, React Router, Axios, Bootstrap, Sass, Framer Motion
- **Backend:** Node.js, Express, MongoDB with Mongoose
- **Security:** JSON Web Tokens, bcrypt
- **Services:** Cloudinary for the images, EmailJS to send the password of a new staff member, Render for the hosting
- **Tests:** Jest and Supertest

## Security choices

- Every request checks the token, and then that the user has access to the store.
- The API never returns a password, even hashed.
- A public signup always creates an admin of his own stores. Only an admin can create a staff account.
- For an order, the browser sends only the products and quantities. The prices come from the database, so they cannot be changed by the client.

## Project structure

```
backend/
  controllers/   what each route does
  middlewares/   token, admin role, uploads, errors
  models/        Mongoose schemas
  routers/       routes of the API
  tests/         API tests
  utils/         store access, pagination, Cloudinary
client/src/
  components/    pages and shared components
  contexts/      role and theme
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

## Tests

The tests need a MongoDB database. They delete its data, so use an empty one.

```sh
cd backend
MONGODB_TEST_URI=mongodb://127.0.0.1:27017/shoploper-test npm test
```

## Next steps

- Reset of a forgotten password by email
- Public page of each store, where customers can order
- Stock of the products

## Contact

Mohamed Rami Nasfi, med.rami.nasfi@gmail.com

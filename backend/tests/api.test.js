const mongoose = require("mongoose");
const request = require("supertest");

process.env.SECRET_KEY = "test-secret";
process.env.SALT_ROUND = "4";
jest.mock("../utils/cloudinary", () => ({
  uploader: { upload: jest.fn().mockResolvedValue({ secure_url: "https://images.test/photo.png" }) },
}));

const app = require("../app");

const URI = process.env.MONGODB_TEST_URI || "mongodb://127.0.0.1:27017/shoploper-test";

// Creates an admin with a store and returns helpers that send his token
async function createAdmin(name) {
  const account = { name, email: `${name}@shop.test`, password: "secret123" };
  await request(app).post("/user/signup").send(account).expect(201);
  const { body } = await request(app).post("/user/login").send(account).expect(200);
  const api = as(body.token);
  const store = (await api("post", "/store/create", { name: `${name}-store` }).expect(201)).body;
  return { api, storeID: store._id };
}

const as = (token) => (method, url, data) => request(app)[method](url).set("Authorization", `Bearer ${token}`).send(data);

async function addProduct({ api, storeID }, name = "Linen shirt", price = 39.9) {
  const category = (await api("post", "/category/create", { name: "Shirts", status: "Active", storeID }).expect(201)).body;
  const { body } = await api("post", "/product/create", { name, price, status: "Active", categoryID: category._id, storeID }).expect(201);
  return { category, product: body.product };
}

// The owner invites somebody, who opens the link and chooses his password
async function addStaff({ api, storeID }, rights, email = "lina@shop.test") {
  const { body } = await api("post", "/user/invite", { email, rights, storeID }).expect(201);
  await request(app).post(`/user/invitation/${body.token}`).send({ name: "Lina", password: "secret123" }).expect(201);
  const { body: login } = await request(app).post("/user/login").send({ email, password: "secret123" }).expect(200);
  return { api: as(login.token), id: login.id, store: login.store[0] };
}

const settings = (country, change = {}) => ({ country, policy: "", whatsapp: "", cashOnDelivery: true, ...change });

const addCustomer = async ({ api, storeID }) =>
  (await api("post", "/customer/create", { name: "Sara", email: "sara@mail.test", storeID }).expect(201)).body;

beforeAll(() => mongoose.connect(URI));
beforeEach(() => mongoose.connection.dropDatabase());
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe("accounts", () => {
  test("signup never returns the password and refuses a used email", async () => {
    const account = { name: "Rami", email: "Rami@shop.test", password: "secret123" };
    const { body } = await request(app).post("/user/signup").send(account).expect(201);
    expect(body.password).toBeUndefined();
    expect(body.role).toBe("admin");
    await request(app).post("/user/signup").send(account).expect(409);
  });

  test("login refuses a wrong password and an object instead of an email", async () => {
    await createAdmin("rami");
    await request(app).post("/user/login").send({ email: "rami@shop.test", password: "wrong-one" }).expect(401);
    await request(app).post("/user/login").send({ email: { $ne: null }, password: "secret123" }).expect(401);
  });

  test("private routes need a valid token", async () => {
    await request(app).get("/store").expect(401);
    await as("not-a-token")("get", "/store").expect(401);
    await request(app).delete(`/user/staff/${new mongoose.Types.ObjectId()}`).expect(401);
  });
});

describe("stores", () => {
  test("an admin cannot read or change the store of another admin", async () => {
    const rami = await createAdmin("rami");
    const other = await createAdmin("other");
    const { category, product } = await addProduct(rami);

    await other.api("get", `/product?storeID=${rami.storeID}`).expect(403);
    await other.api("get", `/product/${product._id}`).expect(403);
    await other.api("delete", `/product/${product._id}`).expect(403);
    await other.api("put", `/category/${category._id}`, { name: "Hacked" }).expect(403);
    await other.api("get", `/analytics/${rami.storeID}/overview`).expect(403);
  });

  test("staff can work on orders but cannot manage the catalogue or the team", async () => {
    const admin = await createAdmin("rami");
    const { api, id, store } = await addStaff(admin, ["orders"]);
    expect(store._id).toBe(admin.storeID);

    const { product } = await addProduct(admin);
    await api("get", `/product?storeID=${admin.storeID}`).expect(200);
    await api("delete", `/product/${product._id}`).expect(403);
    await api("get", `/user/store/${admin.storeID}`).expect(403);

    await admin.api("delete", `/user/staff/${id}`).expect(200);
    await api("get", "/store").expect(401);
  });
});

describe("catalogue", () => {
  test("a new store has an empty product list", async () => {
    const { api, storeID } = await createAdmin("rami");
    const { body } = await api("get", `/product?storeID=${storeID}`).expect(200);
    expect(body).toEqual({ products: [], totalPages: 1 });
  });

  test("categories and products are saved and listed for their store only", async () => {
    const rami = await createAdmin("rami");
    const other = await createAdmin("other");
    await addProduct(rami);
    await addProduct(other, "Other shirt");

    const { body } = await rami.api("get", `/product?storeID=${rami.storeID}`).expect(200);
    expect(body.products.map(({ name }) => name)).toEqual(["Linen shirt"]);
    expect(body.products[0].categoryID.name).toBe("Shirts");
    const categories = await rami.api("get", `/category?storeID=${rami.storeID}`).expect(200);
    expect(categories.body.categories).toHaveLength(1);
  });

  test("search accepts special characters", async () => {
    const admin = await createAdmin("rami");
    await addProduct(admin, "Shirt (XL)");
    const { body } = await admin.api("get", `/product?storeID=${admin.storeID}&filter=${encodeURIComponent("(XL")}`).expect(200);
    expect(body.products).toHaveLength(1);
  });

  test("a category that has products cannot be deleted", async () => {
    const admin = await createAdmin("rami");
    const { category, product } = await addProduct(admin);
    await admin.api("delete", `/category/${category._id}`).expect(409);
    await admin.api("delete", `/product/${product._id}`).expect(200);
    await admin.api("delete", `/category/${category._id}`).expect(200);
  });

  test("a negative price is refused with a clear message", async () => {
    const admin = await createAdmin("rami");
    const { category } = await addProduct(admin);
    const { body } = await admin.api("post", "/product/create", { name: "X", price: -1, categoryID: category._id, storeID: admin.storeID }).expect(400);
    expect(body.message).toBe("Price cannot be negative");
  });
});

describe("orders", () => {
  test("the total uses the prices of the database, not the ones sent by the client", async () => {
    const admin = await createAdmin("rami");
    const { product } = await addProduct(admin);
    const customer = await addCustomer(admin);
    const items = [{ productID: product._id, quantity: 3, price: 0.01 }];
    const { body } = await admin.api("post", "/order/create", { storeID: admin.storeID, customerID: customer._id, items }).expect(201);
    expect(body.total).toBe(119.7);
    expect(body.status).toBe("Pending");
  });

  test("an order refuses a product or a customer from another store", async () => {
    const rami = await createAdmin("rami");
    const other = await createAdmin("other");
    const foreign = await addProduct(other);
    const customer = await addCustomer(rami);
    const items = [{ productID: foreign.product._id, quantity: 1 }];
    await rami.api("post", "/order/create", { storeID: rami.storeID, customerID: customer._id, items }).expect(400);

    const foreignCustomer = await addCustomer(other);
    await rami.api("post", "/order/create", { storeID: rami.storeID, customerID: foreignCustomer._id, items }).expect(400);
  });

  test("an order follows its steps, and a cancelled one gives the stock back", async () => {
    const admin = await createAdmin("rami");
    const { category, product } = await addProduct(admin);
    const stock = async () => (await admin.api("get", `/product/${product._id}`).expect(200)).body.stock;
    await admin.api("put", `/product/${product._id}`, { name: "Linen shirt", price: 39.9, stock: 3, status: "Active", categoryID: category._id }).expect(200);
    const customer = await addCustomer(admin);
    const order = (quantity) => ({ storeID: admin.storeID, customerID: customer._id, items: [{ productID: product._id, quantity }] });

    const { body: first } = await admin.api("post", "/order/create", order(2)).expect(201);
    expect(first.number).toBe(1001);
    expect(await stock()).toBe(1);
    await admin.api("post", "/order/create", order(2)).expect(409);

    const change = (body) => admin.api("put", `/order/${first._id}`, body);
    await change({ status: "Delivered" }).expect(400);
    await change({ status: "Unknown" }).expect(400);
    expect((await change({ status: "Confirmed" }).expect(200)).body.nextStatus).toEqual(["Shipped", "Cancelled"]);
    expect((await change({ paid: true }).expect(200)).body).toMatchObject({ paid: true, status: "Confirmed" });
    await change({ status: "Cancelled" }).expect(200);
    await change({ status: "Confirmed" }).expect(400);
    expect(await stock()).toBe(3);
  });

  test("the file of the orders needs its own right and cannot hide a formula", async () => {
    const admin = await createAdmin("rami");
    const { product } = await addProduct(admin);
    const customer = (await admin.api("post", "/customer/create", { name: "=HYPERLINK(1)", email: "x@mail.test", storeID: admin.storeID })).body;
    const items = [{ productID: product._id, quantity: 1 }];
    await admin.api("post", "/order/create", { storeID: admin.storeID, customerID: customer._id, items }).expect(201);
    const { text } = await admin.api("get", `/order/export?storeID=${admin.storeID}`).expect(200);
    expect(text).toContain(`"'=HYPERLINK(1)"`);
    const { api } = await addStaff(admin, ["orders"]);
    await api("get", `/order/export?storeID=${admin.storeID}`).expect(403);
  });
});

test("the store menu is saved", async () => {
  const { api, storeID } = await createAdmin("rami");
  expect((await api("get", `/theme/${storeID}`).expect(200)).body.nav).toEqual([]);
  await api("put", `/theme/${storeID}`, { nav: [{ index: 1, text: "Home", link: "/" }] }).expect(200);
  expect((await api("get", `/theme/${storeID}`).expect(200)).body.nav).toHaveLength(1);
});

describe("one user, several stores", () => {
  test("each store has its own catalogue, customers, orders, menu and team", async () => {
    const first = await createAdmin("rami");
    const { api } = first;
    const second = { api, storeID: (await api("post", "/store/create", { name: "second-store" }).expect(201)).body._id };
    const { product } = await addProduct(first);
    const customer = await addCustomer(first);
    const items = [{ productID: product._id, quantity: 1 }];
    await api("post", "/order/create", { storeID: first.storeID, customerID: customer._id, items }).expect(201);
    await api("put", `/theme/${first.storeID}`, { nav: [{ index: 1, text: "Home", link: "/" }] }).expect(200);
    await addStaff(first, ["orders"]);

    const query = `?storeID=${second.storeID}`;
    expect((await api("get", `/category${query}`)).body.categories).toEqual([]);
    expect((await api("get", `/product${query}`)).body.products).toEqual([]);
    expect((await api("get", `/customer${query}`)).body.customers).toEqual([]);
    expect((await api("get", `/order${query}`)).body.orders).toEqual([]);
    expect((await api("get", `/theme/${second.storeID}`)).body.nav).toEqual([]);
    expect((await api("get", `/user/store/${second.storeID}`)).body.users).toEqual([]);
    expect((await api("get", `/analytics/${second.storeID}/overview`)).body).toMatchObject({ hasProduct: false, lastOrders: [], month: { open: 0 } });

    // The same user still cannot mix his two stores
    await api("post", "/order/create", { storeID: second.storeID, customerID: customer._id, items }).expect(400);
    const mixed = { name: "Mixed", price: 5, categoryID: product.categoryID, storeID: second.storeID };
    await api("post", "/product/create", mixed).expect(400);
  });

  test("two stores cannot have the same address, even with capital letters", async () => {
    const { api } = await createAdmin("rami");
    await api("post", "/store/create", { name: "RAMI-Store" }).expect(409);
  });
});

describe("public shop", () => {
  test("anyone can see the active products of one store, and nothing private", async () => {
    const rami = await createAdmin("rami");
    const other = await createAdmin("other");
    const { category, product } = await addProduct(rami);
    const foreign = await addProduct(other, "Other shirt");
    const hidden = { name: "Hidden", price: 5, status: "Inactive", categoryID: category._id, storeID: rami.storeID };
    await rami.api("post", "/product/create", hidden).expect(201);

    const shop = (await request(app).get("/shop/RAMI-store").expect(200)).body;
    const publicKeys = ["accounts", "cashOnDelivery", "categories", "currency", "design", "dial", "isOpen", "name", "policy", "whatsapp", "zones"];
    expect(Object.keys(shop).sort()).toEqual(publicKeys);
    expect(shop.categories).toHaveLength(1);
    const { body } = await request(app).get("/shop/rami-store/product").expect(200);
    expect(body.products.map(({ name }) => name)).toEqual(["Linen shirt"]);

    await request(app).get(`/shop/rami-store/product/${product._id}`).expect(200);
    await request(app).get(`/shop/rami-store/product/${foreign.product._id}`).expect(404);
    await request(app).get(`/shop/rami-store/product?category=${foreign.category._id}`).expect(200, { products: [], totalPages: 1 });
    await request(app).get("/shop/unknown").expect(404);
  });

  test("hiding a category hides its products", async () => {
    const rami = await createAdmin("rami");
    const { category, product } = await addProduct(rami);
    await rami.api("put", `/category/${category._id}`, { name: "Shirts", status: "Inactive" }).expect(200);
    await request(app).get(`/shop/rami-store/product/${product._id}`).expect(404);
  });
});

test("an old product without a store gets the one of its category", async () => {
  const rami = await createAdmin("rami");
  const { product } = await addProduct(rami);
  const products = mongoose.connection.collection("products");
  await products.updateOne({}, { $unset: { storeID: "" } });
  await require("../utils/addStoreToProducts")();
  expect(String((await products.findOne({ name: product.name })).storeID)).toBe(rami.storeID);
});

describe("orders from the public shop", () => {
  const visitor = { name: "Awa", phone: "07 07 12 34 56", address: "Cocody, Abidjan", paymentMethod: "cash" };

  // A store in Ivory Coast, with one product at 5000 francs
  async function openShop() {
    const admin = await createAdmin("rami");
    await admin.api("put", `/store/${admin.storeID}`, settings("CI")).expect(200);
    const { category, product } = await addProduct(admin, "Wax dress", 5000);
    const order = (change) =>
      request(app)
        .post("/shop/rami-store/order")
        .send({ ...visitor, items: [{ productID: product._id, quantity: 2 }], expectedTotal: 10000, ...change });
    return { admin, category, product, order };
  }

  test("a visitor orders without an account and the merchant receives it", async () => {
    const { admin, order } = await openShop();
    const { body } = await order().expect(201);
    expect(body).toMatchObject({ number: 1001, total: 10000, currency: "XOF", paymentMethod: "cash" });

    const { orders } = (await admin.api("get", `/order?storeID=${admin.storeID}&filter=%23${body.number}`).expect(200)).body;
    expect(orders).toHaveLength(1);
    expect(orders[0]).toMatchObject({ customerName: "Awa", phone: "+2250707123456", address: "Cocody, Abidjan", fromShop: true, status: "Pending" });
  });

  test("the price of the browser is never used, and the visitor is told if it changed", async () => {
    const { admin, category, product, order } = await openShop();
    await order({ expectedTotal: 2 }).expect(409);
    await admin.api("put", `/product/${product._id}`, { name: "Wax dress", price: 6000, status: "Active", categoryID: category._id }).expect(200);
    await order().expect(409);

    const items = [{ productID: product._id, quantity: 2, price: 1 }, { productID: "unknown", quantity: 1 }];
    const { body: cart } = await request(app).post("/shop/rami-store/cart").send({ items }).expect(200);
    expect(cart).toMatchObject({ total: 12000, missing: [{ productID: "unknown" }] });
    await order({ expectedTotal: 12000 }).expect(201);
  });

  test("products of another store, hidden products and bad quantities are refused", async () => {
    const { admin, category, product, order } = await openShop();
    const foreign = await addProduct(await createAdmin("other"), "Other", 5000);
    await order({ items: [{ productID: foreign.product._id, quantity: 2 }] }).expect(409);
    for (const quantity of [0, -1, 1.5, 100000]) await order({ items: [{ productID: product._id, quantity }] }).expect(400);
    await order({ items: [{ productID: { $ne: null }, quantity: 2 }] }).expect(409);
    await order({ items: [] }).expect(400);
    await admin.api("put", `/category/${category._id}`, { name: "Shirts", status: "Inactive" }).expect(200);
    await order().expect(409);
  });

  test("name, address and phone are checked", async () => {
    const { order } = await openShop();
    await order({ name: " " }).expect(400);
    await order({ address: "" }).expect(400);
    await order({ phone: "0707" }).expect(400);
    await order({ phone: "+216 20 123 456" }).expect(201);
  });

  test("the same phone is the same customer, and an order cannot rename him", async () => {
    const { admin, order } = await openShop();
    await order().expect(201);
    await order({ name: "Somebody else", phone: "+225 0707123456" }).expect(201);
    const { customers } = (await admin.api("get", `/customer?storeID=${admin.storeID}`).expect(200)).body;
    expect(customers.map(({ name }) => name)).toEqual(["Awa"]);
  });

  test("one phone cannot send many orders in an hour", async () => {
    const { order } = await openShop();
    for (let i = 0; i < 5; i++) await order().expect(201);
    await order().expect(429);
  });

  test("mobile money needs a complete account and a transaction number", async () => {
    const { admin, order } = await openShop();
    const url = `/store/${admin.storeID}`;
    const paid = { paymentMethod: "mobile_money", paymentOperator: "Wave", paymentReference: "TX-123" };
    await order(paid).expect(400);
    await admin.api("put", url, settings("CI", { accounts: [{ operator: "Wave", number: "0505050505" }] })).expect(400);
    const accounts = [{ operator: "Wave", number: "0505050505", holder: "Rami" }, { operator: "Orange Money", number: "" }];
    await admin.api("put", url, settings("CI", { accounts, cashOnDelivery: false })).expect(200);

    const shop = (await request(app).get("/shop/rami-store").expect(200)).body;
    expect(shop.accounts).toEqual([{ operator: "Wave", number: "+2250505050505", holder: "Rami" }]);
    await order({ ...paid, paymentReference: "" }).expect(400);
    await order({ ...paid, paymentOperator: "Orange Money" }).expect(400);
    await order().expect(400);
    await order(paid).expect(201);
  });

  test("the overview counts only delivered orders as sales", async () => {
    const { admin, order } = await openShop();
    await order().expect(201);
    const [{ _id }] = (await admin.api("get", `/order?storeID=${admin.storeID}`)).body.orders;
    const month = async () => (await admin.api("get", `/analytics/${admin.storeID}/overview`).expect(200)).body.month;
    for (const status of ["Confirmed", "Shipped"]) await admin.api("put", `/order/${_id}`, { status }).expect(200);
    expect(await month()).toMatchObject({ deliveredSales: 0, openSales: 10000 });
    await admin.api("put", `/order/${_id}`, { status: "Delivered" }).expect(200);
    expect(await month()).toMatchObject({ deliveredSales: 10000, openSales: 0, finished: 1 });
  });

  test("a closed store takes no orders", async () => {
    const { admin, order } = await openShop();
    await admin.api("put", `/store/${admin.storeID}/open`, { isOpen: false }).expect(200);
    await order().expect(403);
    expect((await request(app).get("/shop/rami-store").expect(200)).body.isOpen).toBe(false);
  });

  test("the last piece can be ordered only once, and the number stays private", async () => {
    const { admin, category, product, order } = await openShop();
    const fields = { name: "Wax dress", price: 5000, cost: 2000, stock: 2, status: "Active", categoryID: category._id };
    await admin.api("put", `/product/${product._id}`, fields).expect(200);
    const results = await Promise.all([order(), order({ phone: "0101010101" }), order({ phone: "0505050505" })]);
    expect(results.map(({ status }) => status).sort()).toEqual([201, 409, 409]);

    const { body } = await request(app).get(`/shop/rami-store/product/${product._id}`).expect(200);
    expect(body.soldOut).toBe(true);
    expect(body.stock).toBeUndefined();
    expect(body.cost).toBeUndefined();
  });

  test("the choices of a product are checked and saved with the order", async () => {
    const { admin, category, product, order } = await openShop();
    const options = JSON.stringify([{ name: "Color", values: ["Red", "Blue"] }]);
    await admin.api("put", `/product/${product._id}`, { name: "Wax dress", price: 5000, status: "Active", categoryID: category._id, options }).expect(200);
    const line = { productID: product._id, quantity: 2 };
    await order({ items: [line] }).expect(409);
    await order({ items: [{ ...line, options: ["Green"] }] }).expect(409);
    const { body } = await order({ items: [{ ...line, options: ["Blue"] }] }).expect(201);
    expect(body.items[0].options).toEqual(["Blue"]);
  });

  test("packs, codes and free delivery give the same price in the shop, the cart and the order", async () => {
    const { admin, product, order } = await openShop();
    const { api, storeID } = admin;
    const tiers = [{ quantity: 1, percent: 0, label: "1 piece" }, { quantity: 2, percent: 10, label: "Duo" }];
    await api("post", "/offer/create", { storeID, type: "packs", tiers, popular: 1 }).expect(201);
    await api("post", "/offer/create", { storeID, type: "packs", tiers: [] }).expect(400);
    await api("post", "/offer/create", { storeID, type: "delivery", minimum: 9000 }).expect(201);
    await api("post", "/offer/code", { storeID, code: "welcome", kind: "percent", value: 10, maxUses: 1 }).expect(201);
    await api("post", "/offer/code", { storeID, code: "WELCOME", kind: "fixed", value: 10 }).expect(409);
    const { body: store } = await api("post", `/store/${storeID}/zone`, { name: "Abidjan", fee: 1500 }).expect(201);
    const zoneID = store.zones[0]._id;

    const { body: shown } = await request(app).get(`/shop/rami-store/product/${product._id}`).expect(200);
    expect(shown.packs[1]).toEqual({ quantity: 2, label: "Duo", total: 9000, saved: 1000, popular: true });
    const items = [{ productID: product._id, quantity: 2 }];
    const { body: cart } = await request(app).post("/shop/rami-store/cart").send({ items, zoneID, code: "Welcome" }).expect(200);
    expect(cart).toMatchObject({ subtotal: 10000, discount: 1000, codeDiscount: 900, deliveryFee: 0, freeDelivery: true, total: 8100 });

    await order({ zoneID, code: "WELCOME", expectedTotal: 8100 }).expect(201);
    // The code could be used only once
    await order({ zoneID, code: "WELCOME", expectedTotal: 8100 }).expect(409);
    const [saved] = (await api("get", `/order?storeID=${storeID}`)).body.orders;
    expect(saved).toMatchObject({ code: "WELCOME", codeDiscount: 900, zone: "Abidjan", deliveryFee: 0, total: 8100 });
  });

  test("only a customer who received the product can write a review, and it waits for the merchant", async () => {
    const { admin, product, order } = await openShop();
    const { number } = (await order().expect(201)).body;
    const review = (change) =>
      request(app)
        .post(`/shop/rami-store/product/${product._id}/review`)
        .send({ number, phone: "0707123456", name: "Awa", stars: 4, text: "Very good", ...change });
    await review().expect(400);
    const [{ _id }] = (await admin.api("get", `/order?storeID=${admin.storeID}`)).body.orders;
    for (const status of ["Confirmed", "Shipped", "Delivered"]) await admin.api("put", `/order/${_id}`, { status }).expect(200);
    await review({ phone: "0101010101" }).expect(400);
    await review({ stars: 9 }).expect(400);
    await review().expect(201);
    await review().expect(409);

    const shown = async () => (await request(app).get(`/shop/rami-store/product/${product._id}`)).body;
    expect((await shown()).reviews).toEqual([]);
    const { reviews, toRead } = (await admin.api("get", `/review?storeID=${admin.storeID}`).expect(200)).body;
    expect(toRead).toBe(1);
    const other = await createAdmin("other");
    await other.api("put", "/review", { storeID: other.storeID, ids: [reviews[0]._id], published: true }).expect(200, { count: 0 });
    await admin.api("put", "/review", { storeID: admin.storeID, ids: [reviews[0]._id], published: true }).expect(200);
    expect((await shown()).rating).toEqual({ average: 4, count: 1 });
  });

  test("the currency cannot change after the first order", async () => {
    const { admin, order } = await openShop();
    await order().expect(201);
    await admin.api("put", `/store/${admin.storeID}`, settings("TN")).expect(409);
    await admin.api("put", `/store/${admin.storeID}`, settings("SN")).expect(200);
  });
});

test("phone numbers get the same form", () => {
  const normalizePhone = require("../utils/phone");
  for (const text of ["0707123456", "07 07 12 34 56", "+225 07 07 12 34 56", "00225 0707123456", "2250707123456"]) {
    expect(normalizePhone(text, "CI")).toBe("+2250707123456");
  }
  for (const text of ["0241234567", "241234567", "+233 (0)24 123 4567", "+233241234567"]) expect(normalizePhone(text, "GH")).toBe("+233241234567");
  expect(normalizePhone("20 123 456", "TN")).toBe("+21620123456");
  expect(normalizePhone("+33 6 12 34 56 78", "TN")).toBe("+33612345678");
  for (const text of ["", "123", "call me", "20 123 45", { $ne: null }]) expect(normalizePhone(text, "TN")).toBeNull();
  expect(normalizePhone("20123456", "")).toBeNull();
});

describe("team", () => {
  test("each right opens only its own part", async () => {
    const admin = await createAdmin("rami");
    const { category } = await addProduct(admin);
    const customer = await addCustomer(admin);
    const { api, id } = await addStaff(admin, ["products"]);
    const { storeID } = admin;

    await api("post", "/product/create", { name: "Bag", price: 5, categoryID: category._id, storeID }).expect(201);
    await api("get", `/order?storeID=${storeID}`).expect(403);
    await api("get", `/customer/${customer._id}`).expect(403);
    await api("get", `/analytics/${storeID}`).expect(403);
    await api("get", `/theme/${storeID}`).expect(403);
    await api("put", `/store/${storeID}`, settings("TN")).expect(403);
    await api("put", `/user/staff/${id}`, { rights: ["orders"] }).expect(403);
    await api("post", "/user/invite", { email: "friend@shop.test", rights: ["orders"], storeID }).expect(403);

    await admin.api("put", `/user/staff/${id}`, { rights: ["everything"] }).expect(400);
    await admin.api("put", `/user/staff/${id}`, { rights: ["orders"] }).expect(200);
    await api("get", `/order?storeID=${storeID}`).expect(200);
    await api("post", "/product/create", { name: "Hat", price: 5, categoryID: category._id, storeID }).expect(403);
  });

  test("an invitation works once, and only for the invited email", async () => {
    const admin = await createAdmin("rami");
    const invite = async () => (await admin.api("post", "/user/invite", { email: "lina@shop.test", rights: ["orders"], storeID: admin.storeID }).expect(201)).body.token;
    const accept = (token, change) =>
      request(app).post(`/user/invitation/${token}`).send({ name: "Lina", password: "secret123", ...change });

    const old = await invite();
    const token = await invite();
    await accept(old).expect(404);
    await accept(token, { password: "123" }).expect(400);
    const forged = { email: "other@shop.test", role: "admin", rights: ["products"] };
    expect((await accept(token, forged).expect(201)).body.email).toBe("lina@shop.test");
    await accept(token).expect(404);

    const { users } = (await admin.api("get", `/user/store/${admin.storeID}`)).body;
    expect(users[0]).toMatchObject({ email: "lina@shop.test", role: "staff", rights: ["orders"] });
  });

  test("a cancelled or expired invitation is refused, and the token is never listed", async () => {
    const admin = await createAdmin("rami");
    const invite = (email) => admin.api("post", "/user/invite", { email, rights: [], storeID: admin.storeID }).expect(201);
    const first = (await invite("a@shop.test")).body.token;
    const list = async () => (await admin.api("get", `/user/store/${admin.storeID}/invitations`).expect(200)).body.invitations;
    const [invitation] = await list();
    expect(invitation.tokenHash).toBeUndefined();
    await admin.api("delete", `/user/invite/${invitation._id}`).expect(200);
    await request(app).get(`/user/invitation/${first}`).expect(404);

    const second = (await invite("b@shop.test")).body.token;
    await mongoose.connection.collection("invitations").updateOne({}, { $set: { expiresAt: new Date(0) } });
    await request(app).get(`/user/invitation/${second}`).expect(404);
  });

  test("only the owner can change the mobile money account", async () => {
    const admin = await createAdmin("rami");
    const { api } = await addStaff(admin, ["settings"]);
    const accounts = [{ operator: "D17", number: "20123456", holder: "Lina" }];
    const { body } = await api("put", `/store/${admin.storeID}`, settings("TN", { policy: "Hello", accounts })).expect(200);
    expect(body.policy).toBe("Hello");
    expect(body.accounts).toEqual([]);
    const { activity } = (await admin.api("get", `/user/store/${admin.storeID}`).expect(200)).body;
    expect(activity[0]).toMatchObject({ userName: "Lina", text: "Changed the settings" });
  });
});

test("the parts of the design are saved separately and checked", async () => {
  const { api, storeID } = await createAdmin("rami");
  const save = (body) => api("put", `/theme/${storeID}`, body);
  await save({ nav: [{ index: 1, text: "Home", link: "/" }] }).expect(200);
  await save({ style: "volt", accent: "#1d2a6d", announcement: "Free delivery" }).expect(200);
  await save({ style: "unknown" }).expect(400);
  await save({ accent: "red;}" }).expect(400);
  const foreign = await addProduct(await createAdmin("other"));
  await save({ homeProductID: foreign.product._id }).expect(400);
  const { design } = (await request(app).get("/shop/rami-store").expect(200)).body;
  expect(design).toMatchObject({ style: "volt", accent: "#1d2a6d", announcement: "Free delivery" });
  expect(design.nav).toHaveLength(1);
});

test("the statistics count visitors, sources and orders", async () => {
  const admin = await createAdmin("rami");
  const { product } = await addProduct(admin);
  const visit = (visitorID, change) => request(app).post("/shop/rami-store/visit").send({ visitorID, source: "facebook", device: "phone", ...change });
  await Promise.all(["visitor-1", "visitor-2", "visitor-3", "visitor-4"].map((id) => visit(id).expect(204)));
  await visit("visitor-1", { productID: product._id, source: "changed" }).expect(204);
  await visit({ $ne: null }).expect(400);
  const items = [{ productID: product._id, quantity: 2 }];
  const order = { name: "Awa", phone: "+22507071234", address: "Abidjan", paymentMethod: "cash", items, expectedTotal: 79.8, visitorID: "visitor-1" };
  await request(app).post("/shop/rami-store/order").send(order).expect(201);

  const { body } = await admin.api("get", `/analytics/${admin.storeID}?days=30`).expect(200);
  expect(body.totals).toMatchObject({ visitors: 4, views: 5, looked: 1, checkout: 1, ordered: 1, orders: 1, sales: 79.8 });
  expect(body.before.visitors).toBe(0);
  expect(body.days).toHaveLength(30);
  expect(body.days[29]).toMatchObject({ visitors: 4, ordered: 1 });
  expect(body.sources).toEqual([{ source: "facebook", visitors: 4, ordered: 1, orders: 1, sales: 79.8 }]);
  expect(body.products).toEqual([{ name: "Linen shirt", visitors: 1, quantity: 2 }]);
  expect(body.devices).toEqual({ phone: 4, computer: 0 });
  expect((await admin.api("get", "/store").expect(200)).body[0]).toMatchObject({ visitorsNow: 4, pendingOrders: 1 });
});

test("a staff member created before the rights keeps his work", async () => {
  const admin = await createAdmin("rami");
  const { api, id } = await addStaff(admin, []);
  await api("get", `/order?storeID=${admin.storeID}`).expect(403);
  await mongoose.connection.collection("users").updateOne({ _id: new mongoose.Types.ObjectId(id) }, { $unset: { rights: "" } });
  await api("get", `/order?storeID=${admin.storeID}`).expect(200);
});

test("the delivery fee comes from the zone of the store and is part of the total", async () => {
  const admin = await createAdmin("rami");
  const { product } = await addProduct(admin, "Wax dress", 5000);
  await admin.api("put", `/store/${admin.storeID}`, settings("CI")).expect(200);
  await admin.api("post", `/store/${admin.storeID}/zone`, { name: "Abidjan", fee: -5 }).expect(400);
  const { body: store } = await admin.api("post", `/store/${admin.storeID}/zone`, { name: "Abidjan", fee: 1500, delay: "24 h" }).expect(201);

  const send = (url, body) => request(app).post(`/shop/rami-store/${url}`).send(body);
  const items = [{ productID: product._id, quantity: 2 }];
  const zoneID = store.zones[0]._id;
  expect((await send("cart", { items }).expect(200)).body).toMatchObject({ subtotal: 10000, total: 10000, zone: null });
  expect((await send("cart", { items, zoneID }).expect(200)).body).toMatchObject({ subtotal: 10000, deliveryFee: 1500, total: 11500 });

  const order = { name: "Awa", phone: "0707123456", address: "Cocody", paymentMethod: "cash", items };
  await send("order", { ...order, expectedTotal: 10000 }).expect(400);
  await send("order", { ...order, zoneID, expectedTotal: 10000 }).expect(409);
  await send("order", { ...order, zoneID, expectedTotal: 11500, deliveryFee: 0 }).expect(201);

  const [{ _id }] = (await admin.api("get", `/order?storeID=${admin.storeID}`)).body.orders;
  expect((await admin.api("get", `/order/${_id}`).expect(200)).body).toMatchObject({ zone: "Abidjan", deliveryFee: 1500, total: 11500 });
  await (await createAdmin("other")).api("get", `/order/${_id}`).expect(403);
  expect((await admin.api("delete", `/store/${admin.storeID}/zone/${zoneID}`).expect(200)).body.zones).toEqual([]);
});

test("photos keep the order chosen by the merchant", async () => {
  const admin = await createAdmin("rami");
  const { category, product } = await addProduct(admin);
  const { uploader } = require("../utils/cloudinary");
  const save = (imageOrder, files = 0) => {
    const call = admin.api("put", `/product/${product._id}`);
    const fields = { name: "Shirt", price: 5, categoryID: category._id, imageOrder: JSON.stringify(imageOrder) };
    Object.entries(fields).forEach(([key, value]) => call.field(key, value));
    for (let i = 0; i < files; i++) call.attach("images", Buffer.from("photo"), { filename: `${i}.png`, contentType: "image/png" });
    return call.expect(200);
  };
  for (const name of ["a", "b"]) uploader.upload.mockResolvedValueOnce({ secure_url: name });
  expect((await save(["new", "new"], 2)).body.product.images).toEqual(["a", "b"]);
  uploader.upload.mockResolvedValueOnce({ secure_url: "c" });
  expect((await save(["b", "new", "a", "https://other.test/x.png"], 1)).body.product.images).toEqual(["b", "c", "a"]);
});

test("the password can be changed with the current one", async () => {
  const { api } = await createAdmin("rami");
  await api("put", "/user/password", { current: "wrong", password: "new-secret" }).expect(400);
  await api("put", "/user/password", { current: "secret123", password: "new-secret" }).expect(200);
  await request(app).post("/user/login").send({ email: "rami@shop.test", password: "new-secret" }).expect(200);
});

test("the admin area is closed to normal users, and a suspended account is stopped", async () => {
  const boss = await createAdmin("boss");
  const rami = await createAdmin("rami");
  await boss.api("get", "/admin").expect(404);
  await mongoose.connection.collection("users").updateOne({ email: "boss@shop.test" }, { $set: { platformAdmin: true } });
  expect((await boss.api("get", "/admin").expect(200)).body).toMatchObject({ users: 2, stores: 2, openStores: 2 });
  const { users } = (await boss.api("get", "/admin/user?filter=rami").expect(200)).body;
  expect(users[0].password).toBeUndefined();
  expect((await boss.api("get", "/admin/store").expect(200)).body.stores).toHaveLength(2);

  await boss.api("put", `/admin/user/${users[0]._id}`, { suspended: true }).expect(200);
  await rami.api("get", "/store").expect(403);
  await request(app).get("/shop/rami-store").expect(404);
  await boss.api("put", `/admin/user/${users[0]._id}`, { suspended: false }).expect(200);
  await rami.api("get", "/store").expect(200);
});

test("the data of an older version is changed when the server starts", async () => {
  const { api, storeID } = await createAdmin("rami");
  const id = new mongoose.Types.ObjectId(storeID);
  await mongoose.connection.collection("themes").insertOne({ storeID: id, style: "elegant", nav: [] });
  await mongoose.connection.collection("users").updateOne({}, { $set: { rights: ["orders", "statistics", "shop"] } });
  await require("../utils/updateOldData")();
  expect((await api("get", `/theme/${storeID}`).expect(200)).body.style).toBe("eclat");
  const { rights } = await mongoose.connection.collection("users").findOne({});
  expect(rights.sort()).toEqual(["analytics", "design", "orders", "settings"]);
});

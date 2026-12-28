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
    await other.api("get", `/dashboard/${rami.storeID}`).expect(403);
  });

  test("staff can work on orders but cannot manage the catalogue or the team", async () => {
    const admin = await createAdmin("rami");
    const staff = { name: "Lina", email: "lina@shop.test", password: "secret123" };
    const { body: created } = await admin.api("post", "/user/staff", { ...staff, storeID: admin.storeID }).expect(201);
    const { body: login } = await request(app).post("/user/login").send(staff).expect(200);
    expect(login.store[0]._id).toBe(admin.storeID);

    const api = as(login.token);
    const { product } = await addProduct(admin);
    await api("get", `/product?storeID=${admin.storeID}`).expect(200);
    await api("delete", `/product/${product._id}`).expect(403);
    await api("get", `/user/store/${admin.storeID}`).expect(403);

    await admin.api("delete", `/user/staff/${created.id}`).expect(200);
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
    await rami.api("post", "/order/create", { storeID: rami.storeID, customerID: foreignCustomer._id, items }).expect(403);
  });

  test("the dashboard counts only paid and shipped orders as earnings", async () => {
    const admin = await createAdmin("rami");
    const { product } = await addProduct(admin);
    const customer = await addCustomer(admin);
    const order = { storeID: admin.storeID, customerID: customer._id, items: [{ productID: product._id, quantity: 1 }] };
    const { body: paid } = await admin.api("post", "/order/create", order).expect(201);
    await admin.api("post", "/order/create", order).expect(201);
    await admin.api("put", `/order/${paid._id}`, { status: "Paid" }).expect(200);
    await admin.api("put", `/order/${paid._id}`, { status: "Unknown" }).expect(400);

    const { body } = await admin.api("get", `/dashboard/${admin.storeID}`).expect(200);
    expect(body).toMatchObject({ earnings: 39.9, orders: 2, customers: 1, products: 1 });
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
    await api("post", "/user/staff", { name: "Lina", email: "lina@shop.test", password: "secret123", storeID: first.storeID }).expect(201);

    const query = `?storeID=${second.storeID}`;
    expect((await api("get", `/category${query}`)).body.categories).toEqual([]);
    expect((await api("get", `/product${query}`)).body.products).toEqual([]);
    expect((await api("get", `/customer${query}`)).body.customers).toEqual([]);
    expect((await api("get", `/order${query}`)).body.orders).toEqual([]);
    expect((await api("get", `/theme/${second.storeID}`)).body.nav).toEqual([]);
    expect((await api("get", `/user/store/${second.storeID}`)).body.users).toEqual([]);
    expect((await api("get", `/dashboard/${second.storeID}`)).body).toMatchObject({ earnings: 0, orders: 0, customers: 0, products: 0 });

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
    expect(Object.keys(shop).sort()).toEqual(["categories", "menu", "name"]);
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

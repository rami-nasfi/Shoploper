const Customer = require("../models/customerModel");
const HttpError = require("../utils/httpError");
const { getStoreFor } = require("../utils/storeAccess");
const { OWNER } = require("../utils/rights");
const normalizePhone = require("../utils/phone");
const { readListQuery, countPages } = require("../utils/pagination");

// Finds a customer and checks that the user can use its store
const findCustomer = async (user, id, right) => {
  const customer = await Customer.findById(id);
  if (!customer) throw new HttpError(404, "Customer not found");
  await getStoreFor(user, customer.storeID, right);
  return customer;
};

// The team can write any number, but a valid one is saved like the ones of the shop
const cleanPhone = (phone, store) => normalizePhone(phone, store.country) || phone;

// Display the customers of a store, the search looks at the name, the email and the phone
const getAllCustomers = async (req, res) => {
  const store = await getStoreFor(req.user, req.query.storeID, "customers");
  const { perPage, skip, search } = readListQuery(req.query);

  const condition = { storeID: store.id, $or: [{ name: search }, { email: search }, { phone: search }] };
  const [total, customers] = await Promise.all([
    Customer.countDocuments(condition),
    Customer.find(condition).sort({ createdAt: -1 }).skip(skip).limit(perPage),
  ]);
  res.send({ customers, totalPages: countPages(total, perPage) });
};

//display one customer
const getOneCustomer = async (req, res) => {
  res.send(await findCustomer(req.user, req.params.id, "customers"));
};

//Create new customer
const createCustomer = async (req, res) => {
  const store = await getStoreFor(req.user, req.body.storeID, "customers");
  const { name, email, phone } = req.body;
  res.status(201).send(await Customer.create({ name, email: email || undefined, phone: cleanPhone(phone, store), storeID: store.id }));
};

//Update customer
const updateCustomer = async (req, res) => {
  const customer = await findCustomer(req.user, req.params.id, "customers");
  const store = await getStoreFor(req.user, customer.storeID, "customers");
  const { name, email, phone } = req.body;
  customer.set({ name, email: email || undefined, phone: cleanPhone(phone, store) });
  await customer.save();
  res.send(customer);
};

//Delete customer
const deleteCustomer = async (req, res) => {
  const customer = await findCustomer(req.user, req.params.id, OWNER);
  await customer.deleteOne();
  res.send({ message: "Customer deleted" });
};

module.exports = { getAllCustomers, getOneCustomer, createCustomer, updateCustomer, deleteCustomer, findCustomer };

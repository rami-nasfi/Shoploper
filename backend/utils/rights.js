// What the owner can allow to each staff member
const RIGHTS = ["products", "orders", "customers", "statistics", "shop"];

// The two other levels a route can ask for
const MEMBER = "member"; // everybody who works for the store
const OWNER = "owner"; // only the owner, it cannot be given

module.exports = { RIGHTS, MEMBER, OWNER };

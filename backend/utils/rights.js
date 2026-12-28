// What the owner can allow to each staff member
const RIGHTS = ["orders", "export", "customers", "analytics", "products", "offers", "reviews", "design", "settings"];

// The two other levels a route can ask for
const MEMBER = "member"; // everybody who works for the store
const OWNER = "owner"; // only the owner, it cannot be given

module.exports = { RIGHTS, MEMBER, OWNER };

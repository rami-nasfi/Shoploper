// How each status is shown, and the button that leads to it
export const ORDER_STATUS = {
  Pending: { label: "To confirm", tag: "warn" },
  Confirmed: { label: "Confirmed", tag: "info", action: "Mark confirmed" },
  Shipped: { label: "Out for delivery", tag: "info", action: "Mark out for delivery" },
  Delivered: { label: "Delivered", tag: "good", action: "Mark delivered" },
  Cancelled: { label: "Cancelled", tag: "bad", action: "Cancel order", danger: true },
  Returned: { label: "Returned", tag: "bad", action: "Mark returned", danger: true },
};

// The same names as in the backend: utils/rights.js
export const RIGHTS = [
  { name: "orders", label: "Orders", text: "See customers, phone numbers and addresses, and update orders." },
  { name: "export", label: "Download the orders", text: "A file with every name and phone number. Give this only to people you trust." },
  { name: "customers", label: "Customers", text: "See, add and change customers." },
  { name: "analytics", label: "Analytics and sales", text: "See visitors and how much the store sells." },
  { name: "products", label: "Products", text: "Add, change, hide and delete products and categories. Shows your cost." },
  { name: "offers", label: "Offers and codes", text: "Create and stop discounts." },
  { name: "reviews", label: "Reviews", text: "Publish and delete reviews." },
  { name: "design", label: "Design", text: "Change how the store looks and publish it." },
  { name: "settings", label: "Settings", text: "WhatsApp, delivery fees, policy, open or close the store. Mobile money stays with the owner." },
];

export const ROLES = [
  { label: "Order assistant", rights: ["orders", "customers"] },
  { label: "Product manager", rights: ["products", "reviews"] },
  { label: "Marketing", rights: ["analytics", "offers", "reviews", "design"] },
  { label: "Manager (everything)", rights: RIGHTS.map(({ name }) => name) },
];

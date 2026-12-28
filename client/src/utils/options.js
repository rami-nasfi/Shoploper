export const ORDER_STATUS = ["Pending", "Paid", "Shipped", "Delivered", "Cancelled"];

export const PAYMENT_LABELS = { cash: "Cash on delivery", mobile_money: "Mobile money" };

// The same names as in the backend: utils/rights.js
export const RIGHTS = [
  { name: "products", label: "Products and categories" },
  { name: "orders", label: "Orders" },
  { name: "customers", label: "Customers" },
  { name: "statistics", label: "Dashboard" },
  { name: "shop", label: "Theme and settings" },
];

export const THEMES = [
  { name: "classic", label: "Classic", text: "Clean and light, good for any shop" },
  { name: "elegant", label: "Elegant", text: "Warm colors and big photos, for fashion and beauty" },
  { name: "bold", label: "Bold", text: "Dark with strong colors, for sport and electronics" },
];

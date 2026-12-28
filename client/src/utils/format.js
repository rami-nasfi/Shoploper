// The number of decimals comes from the currency: none for XOF, three for TND.
// A whole price is shown without ".00".
export const formatPrice = (value, currency = "USD") => {
  const options = { style: "currency", currency };
  if (Number.isInteger(value)) options.minimumFractionDigits = 0;
  return new Intl.NumberFormat("en-US", options).format(value || 0);
};

export const formatPercent = (part, total) => `${total ? ((part / total) * 100).toFixed(part && part < total ? 1 : 0) : 0} %`;

// 1 order, 2 orders
export const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

export const formatDate = (value) => new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export const formatDateTime = (value) =>
  new Date(value).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

// The days of the statistics are in UTC: "2026-12-28" -> "28 Dec"
export const formatDay = (day) => new Date(day).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

// Opens WhatsApp with a message that is already written. Without a phone, WhatsApp asks who to send it to.
export const whatsappLink = (phone, text = "") => `https://wa.me/${(phone || "").replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

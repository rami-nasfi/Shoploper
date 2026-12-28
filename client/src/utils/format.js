// The number of decimals comes from the currency: none for XOF, three for TND
export const formatPrice = (value, currency = "USD") => new Intl.NumberFormat("en-US", { style: "currency", currency }).format(value || 0);

export const formatDate = (value) => new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

// Opens WhatsApp with a message that is already written. Without a phone, WhatsApp asks who to send it to.
export const whatsappLink = (phone, text = "") => `https://wa.me/${(phone || "").replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

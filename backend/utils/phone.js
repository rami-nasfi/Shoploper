const { getCountry } = require("./countries");

// Gives every phone number the same form, "+2250707070707", so that a customer
// who writes "07 07 07 07 07" one day and "+225 0707070707" the next is the same.
// Returns null if the number is not valid.
const normalizePhone = (input, countryCode) => {
  const text = String(input || "").trim();
  if (!/^\+?[\d\s().-]+$/.test(text)) return null;

  let digits = text.replace(/\D/g, "");
  const { dial, digits: length, trunk } = getCountry(countryCode);
  const isInternational = text.startsWith("+") || digits.startsWith("00");
  if (isInternational) {
    digits = digits.replace(/^00/, "");
    // Another country is allowed: a visitor can have a foreign number
    if (!dial || !digits.startsWith(dial)) return /^[1-9]\d{7,14}$/.test(digits) ? `+${digits}` : null;
    digits = digits.slice(dial.length);
  } else if (!dial) {
    return null;
  } else if (digits.length === dial.length + length && digits.startsWith(dial)) {
    digits = digits.slice(dial.length);
  }

  if (trunk && digits.length === length + 1) digits = digits.replace(/^0/, "");
  return digits.length === length ? `+${dial}${digits}` : null;
};

module.exports = normalizePhone;

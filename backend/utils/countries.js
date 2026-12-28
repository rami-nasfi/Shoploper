// digits: length of a phone number without the country code.
// trunk: the numbers are written with a 0 in front at home, but not with the country code.
// decimals: 0 for the CFA franc, which has no cents, and 3 for the Tunisian dinar.
const COUNTRIES = [
  { code: "BJ", name: "Benin", currency: "XOF", decimals: 0, dial: "229", digits: 10, mobileMoney: ["MTN MoMo", "Moov Money"] },
  { code: "BF", name: "Burkina Faso", currency: "XOF", decimals: 0, dial: "226", digits: 8, mobileMoney: ["Orange Money", "Moov Money"] },
  { code: "CM", name: "Cameroon", currency: "XAF", decimals: 0, dial: "237", digits: 9, mobileMoney: ["MTN MoMo", "Orange Money"] },
  { code: "CI", name: "Côte d'Ivoire", currency: "XOF", decimals: 0, dial: "225", digits: 10, mobileMoney: ["Orange Money", "MTN MoMo", "Moov Money", "Wave"] },
  { code: "GH", name: "Ghana", currency: "GHS", decimals: 2, dial: "233", digits: 9, trunk: true, mobileMoney: ["MTN MoMo", "Telecel Cash"] },
  { code: "KE", name: "Kenya", currency: "KES", decimals: 2, dial: "254", digits: 9, trunk: true, mobileMoney: ["M-Pesa", "Airtel Money"] },
  { code: "ML", name: "Mali", currency: "XOF", decimals: 0, dial: "223", digits: 8, mobileMoney: ["Orange Money", "Moov Money"] },
  { code: "MA", name: "Morocco", currency: "MAD", decimals: 2, dial: "212", digits: 9, trunk: true, mobileMoney: [] },
  { code: "NG", name: "Nigeria", currency: "NGN", decimals: 2, dial: "234", digits: 10, trunk: true, mobileMoney: ["OPay", "PalmPay"] },
  { code: "SN", name: "Senegal", currency: "XOF", decimals: 0, dial: "221", digits: 9, mobileMoney: ["Orange Money", "Wave"] },
  { code: "TG", name: "Togo", currency: "XOF", decimals: 0, dial: "228", digits: 8, mobileMoney: ["Mixx by Yas", "Moov Money"] },
  { code: "TN", name: "Tunisia", currency: "TND", decimals: 3, dial: "216", digits: 8, mobileMoney: ["D17", "Flouci"] },
];

// Used by a store that has not chosen its country yet
const DEFAULT_COUNTRY = { code: "", name: "", currency: "USD", decimals: 2, dial: "", digits: 0, mobileMoney: [] };

const getCountry = (code) => COUNTRIES.find((country) => country.code === code) || DEFAULT_COUNTRY;

module.exports = { COUNTRIES, getCountry };

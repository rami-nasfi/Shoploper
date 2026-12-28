// All the price calculations of an order. Nothing here reads the database or the browser,
// so the rules are easy to test.

// Prices are added in the smallest coin to avoid rounding errors like 0.1 + 0.2
const toCoins = (amount, decimals) => Math.round(amount * 10 ** decimals);
const fromCoins = (coins, decimals) => coins / 10 ** decimals;

const isRunning = (offer, now) => offer.active && (offer.type !== "flash" || offer.endsAt > now);
const isFor = (offer, productID) => !offer.productID || String(offer.productID) === String(productID);

// What one offer takes off one line, in coins
const discountOf = {
  packs: ({ tiers }, price, quantity) => {
    const reached = tiers.filter((tier) => tier.quantity <= quantity).sort((a, b) => b.quantity - a.quantity)[0];
    return reached ? Math.round((price * quantity * reached.percent) / 100) : 0;
  },
  bogo: ({ buy, free }, price, quantity) => Math.floor(quantity / (buy + free)) * free * price,
  flash: ({ percent }, price, quantity) => Math.round((price * quantity * percent) / 100),
  delivery: () => 0,
};

// If several offers fit one product, the customer gets the best one: they do not add up
const bestDiscount = (offers, item, price, now) =>
  offers
    .filter((offer) => isRunning(offer, now) && isFor(offer, item.productID))
    .reduce((best, offer) => Math.max(best, discountOf[offer.type](offer, price, item.quantity)), 0);

const codeDiscount = (code, amount, decimals) => {
  if (!code) return 0;
  const value = code.kind === "percent" ? Math.round((amount * code.value) / 100) : toCoins(code.value, decimals);
  return Math.min(value, amount);
};

const priceCart = ({ items, offers = [], code = null, zone = null, decimals, now = new Date() }) => {
  const lines = items.map((item) => {
    const price = toCoins(item.price, decimals);
    return { ...item, amount: price * item.quantity, discount: bestDiscount(offers, item, price, now) };
  });
  const subtotal = lines.reduce((sum, { amount }) => sum + amount, 0);
  const discount = lines.reduce((sum, line) => sum + line.discount, 0);
  const afterOffers = subtotal - discount;
  const codeValue = codeDiscount(code, afterOffers, decimals);

  // The amount for the free delivery is compared before the code
  const minimums = offers.filter((offer) => offer.type === "delivery" && offer.active).map(({ minimum }) => toCoins(minimum, decimals));
  const freeFrom = minimums.length ? Math.min(...minimums) : null;
  const isFree = freeFrom !== null && afterOffers >= freeFrom;
  const deliveryFee = zone && !isFree ? toCoins(zone.fee, decimals) : 0;

  const money = (coins) => fromCoins(coins, decimals);
  return {
    items: lines.map((line) => ({ ...line, amount: money(line.amount), discount: money(line.discount) })),
    subtotal: money(subtotal),
    discount: money(discount),
    codeDiscount: money(codeValue),
    deliveryFee: money(deliveryFee),
    freeDelivery: isFree,
    // How much is missing to get the free delivery
    missingForFree: freeFrom !== null && !isFree ? money(freeFrom - afterOffers) : null,
    total: money(afterOffers - codeValue + deliveryFee),
  };
};

module.exports = { priceCart, isRunning, isFor };

const { priceCart } = require("../utils/pricing");

const shirt = (quantity, price = 39.9) => ({ productID: "shirt", price, quantity });
const price = (cart) => priceCart({ decimals: 2, ...cart });
const offer = (data) => ({ active: true, productID: null, ...data });
const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);

test("three times 39.90 is 119.70, without a rounding error", () => {
  expect(price({ items: [shirt(3)] }).total).toBe(119.7);
  expect(price({ items: [shirt(3, 0.1)] }).total).toBe(0.3);
});

test("the biggest pack that is reached is used", () => {
  const packs = offer({ type: "packs", tiers: [{ quantity: 2, percent: 10 }, { quantity: 3, percent: 20 }] });
  const total = (quantity) => price({ items: [shirt(quantity, 100)], offers: [packs] }).total;
  expect([1, 2, 3, 5].map(total)).toEqual([100, 180, 240, 400]);
});

test("buy 2 get 1: the third one is free, the fourth is not", () => {
  const bogo = offer({ type: "bogo", buy: 2, free: 1 });
  const total = (quantity) => price({ items: [shirt(quantity, 100)], offers: [bogo] }).total;
  expect([2, 3, 4, 6].map(total)).toEqual([200, 200, 300, 400]);
});

test("offers do not add up: the customer gets the best one", () => {
  const offers = [offer({ type: "flash", percent: 30, endsAt: tomorrow }), offer({ type: "packs", tiers: [{ quantity: 1, percent: 20 }] })];
  expect(price({ items: [shirt(1, 100)], offers }).total).toBe(70);
});

test("a paused, finished or foreign offer does nothing", () => {
  const offers = [
    offer({ type: "flash", percent: 30, endsAt: yesterday }),
    offer({ type: "flash", percent: 30, endsAt: tomorrow, active: false }),
    offer({ type: "flash", percent: 30, endsAt: tomorrow, productID: "bag" }),
  ];
  expect(price({ items: [shirt(1, 100)], offers }).total).toBe(100);
});

test("a code is used after the offers and never makes the total negative", () => {
  const offers = [offer({ type: "flash", percent: 50, endsAt: tomorrow })];
  expect(price({ items: [shirt(1, 100)], offers, code: { kind: "percent", value: 10 } }).total).toBe(45);
  expect(price({ items: [shirt(1, 100)], offers, code: { kind: "fixed", value: 80 } }).total).toBe(0);
});

test("the delivery is free above the amount, and the shop can say how much is missing", () => {
  const cart = { items: [shirt(1, 100)], zone: { fee: 7 } };
  expect(price({ ...cart, offers: [offer({ type: "delivery", minimum: 150 })] })).toMatchObject({ total: 107, missingForFree: 50 });
  expect(price({ ...cart, offers: [offer({ type: "delivery", minimum: 100 })] })).toMatchObject({ total: 100, freeDelivery: true });
});

test("the CFA franc has no cents and the Tunisian dinar has three decimals", () => {
  const offers = [offer({ type: "packs", tiers: [{ quantity: 1, percent: 15 }] })];
  expect(priceCart({ items: [shirt(1, 4999)], offers, decimals: 0 }).total).toBe(4249);
  expect(priceCart({ items: [shirt(3, 1.111)], decimals: 3 }).total).toBe(3.333);
});

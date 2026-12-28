const DAY = 24 * 60 * 60 * 1000;

const toDay = (date) => date.toISOString().slice(0, 10);

// The last days, today included, from the oldest to the newest: ["2026-12-27", "2026-12-28"]
const lastDays = (count) => Array.from({ length: count }, (_, i) => toDay(new Date(Date.now() - (count - 1 - i) * DAY)));

module.exports = { toDay, lastDays };

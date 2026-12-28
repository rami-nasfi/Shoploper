const { randomInt } = require("crypto");

// Without 0, O, 1 and I, which are easy to confuse
const LETTERS = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

// A code like "K7QX-93MD", easy to read on the phone and impossible to guess from another one
const createReference = () => {
  const code = Array.from({ length: 8 }, () => LETTERS[randomInt(LETTERS.length)]).join("");
  return `${code.slice(0, 4)}-${code.slice(4)}`;
};

module.exports = createReference;

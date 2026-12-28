import api from "../utils/api";
import { getSession } from "../utils/session";

const today = () => new Date().toISOString().slice(0, 10);

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch (error) {
    return null;
  }
};

// The visitor of today. The number is random and changes every day, so nobody can be followed.
export const getVisitor = (shopName) => {
  const key = `visitor-${shopName}`;
  const old = read(key);
  if (old?.day === today()) return old;
  const id = Array.from(crypto.getRandomValues(new Uint8Array(12)), (byte) => byte.toString(16).padStart(2, "0")).join("");
  const visitor = { id, day: today(), returning: Boolean(old) };
  try {
    localStorage.setItem(key, JSON.stringify(visitor));
  } catch (error) {
    // Private mode: each page counts as a new visitor
  }
  return visitor;
};

// "facebook / december" from the link of an ad, or the website that sent the visitor
const getSource = () => {
  const params = new URLSearchParams(window.location.search);
  const campaign = [params.get("utm_source"), params.get("utm_campaign")].filter(Boolean).join(" / ");
  if (campaign) return campaign;
  try {
    const { host } = new URL(document.referrer);
    return host === window.location.host ? "" : host.replace(/^(www|m|l|lm)\./, "");
  } catch (error) {
    return "";
  }
};

// Counts a page. The shop works the same if this fails.
export const countVisit = (shopName, change = {}) => {
  // The team looking at its own shop is not a visitor
  if (getSession()) return;
  const { id, returning } = getVisitor(shopName);
  const device = window.matchMedia("(max-width: 768px)").matches ? "phone" : "computer";
  api.post(`/shop/${shopName}/visit`, { visitorID: id, returning, device, source: getSource(), ...change }).catch(() => {});
};

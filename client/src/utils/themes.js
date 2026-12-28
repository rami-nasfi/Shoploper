// The colors of each theme are in styles/shop.scss, here is only what the Design page needs
export const THEMES = {
  marche: { label: "Marché", text: "Bold. For everyday products.", accent: "#de2c1b" },
  eclat: { label: "Éclat", text: "Soft. For beauty and fashion.", accent: "#7a1f3d" },
  volt: { label: "Volt", text: "Dark. For gadgets.", accent: "#35e0c2" },
};

// White or black text, whichever is easier to read on this color.
// The formula is the relative luminance of the web accessibility rules (WCAG).
export const textOn = (color) => {
  const [r, g, b] = [1, 3, 5]
    .map((start) => parseInt(color.slice(start, start + 2), 16) / 255)
    .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return 1.05 / (luminance + 0.05) >= (luminance + 0.05) / 0.05 ? "#ffffff" : "#000000";
};

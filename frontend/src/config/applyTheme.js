// Turns "#C9A27E" into "201 162 126" so Tailwind can add transparency to it
const hexToRgb = (hex) => {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean.split("").map((c) => c + c).join("")
      : clean;
  const num = parseInt(full, 16);
  return `${(num >> 16) & 255} ${(num >> 8) & 255} ${num & 255}`;
};

// Copies the store's colours and text into the page (runs once at startup)
export default function applyTheme(config) {
  const root = document.documentElement;
  Object.entries(config.colors).forEach(([name, hex]) => {
    root.style.setProperty(`--color-${name}`, hexToRgb(hex));
  });

  document.title = `${config.name} | ${config.tagline}`;
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute("content", config.description);
}

import storeConfig from "./src/config/storeConfig.js";

// The public address of the site. Set VITE_SITE_URL in Vercel when you move to your own domain.
const siteUrl = (process.env.VITE_SITE_URL || "https://luxe-store-azure.vercel.app").replace(/\/+$/, "");

const escapeHtml = (text) =>
  String(text)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

// Writes the store's name, description, colour and address into index.html when the site is built.
// Link previews (WhatsApp, Instagram) read this file directly and do not run any JavaScript.
export default function storeHtml() {
  const values = {
    __STORE_NAME__: storeConfig.name,
    __STORE_TAGLINE__: storeConfig.tagline,
    __STORE_DESCRIPTION__: storeConfig.description,
    __THEME_COLOR__: storeConfig.colors.primary,
    __SITE_URL__: siteUrl,
  };

  return {
    name: "store-html",
    transformIndexHtml(html) {
      return Object.entries(values).reduce(
        (result, [token, value]) => result.replaceAll(token, escapeHtml(value)),
        html
      );
    },
  };
}

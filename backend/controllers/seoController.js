import Product from "../models/Product.js";
import Category from "../models/Category.js";
import asyncHandler from "../utils/asyncHandler.js";

// The public address of the website (set SITE_URL on Render when you move to your own domain)
const siteUrl = () =>
  (process.env.SITE_URL || "https://luxe-store-azure.vercel.app").replace(/\/+$/, "");

const escapeXml = (text) =>
  String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// GET /robots.txt - tells search engines what to skip
export const getRobots = (req, res) => {
  res
    .type("text/plain")
    .set("Cache-Control", "public, max-age=3600")
    .send(
      [
        "User-agent: *",
        "Allow: /",
        "Disallow: /admin",
        "Disallow: /cart",
        "Disallow: /order-confirmed",
        "",
        `Sitemap: ${siteUrl()}/sitemap.xml`,
        "",
      ].join("\n")
    );
};

// GET /sitemap.xml - lists every page worth showing in search results, updated automatically
export const getSitemap = asyncHandler(async (req, res) => {
  const [products, categories] = await Promise.all([
    Product.find().select("slug updatedAt").lean(),
    Category.find().select("slug").lean(),
  ]);

  const base = siteUrl();
  const entries = [
    { loc: `${base}/` },
    { loc: `${base}/shop` },
    ...categories.map((category) => ({ loc: `${base}/shop?category=${category.slug}` })),
    ...products.map((product) => ({
      loc: `${base}/product/${product.slug}`,
      lastmod: product.updatedAt,
    })),
    { loc: `${base}/privacy` },
  ];

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries.map(
      (entry) =>
        `  <url><loc>${escapeXml(entry.loc)}</loc>${
          entry.lastmod ? `<lastmod>${new Date(entry.lastmod).toISOString()}</lastmod>` : ""
        }</url>`
    ),
    "</urlset>",
    "",
  ].join("\n");

  res.type("application/xml").set("Cache-Control", "public, max-age=3600").send(xml);
});

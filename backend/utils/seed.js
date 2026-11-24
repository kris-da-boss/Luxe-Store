import Category from "../models/Category.js";
import Product from "../models/Product.js";
import slugify from "./slugify.js";

const categories = [
  { name: "Wigs", description: "Lace front and full lace wigs in premium human hair.", order: 1 },
  { name: "Hair Extensions", description: "Bundles and extensions that blend seamlessly.", order: 2 },
  { name: "Closures and Frontals", description: "Finish your install with a natural-looking hairline.", order: 3 },
  { name: "Braids", description: "Braiding hair and ready-made braided styles.", order: 4 },
  { name: "Hair Care Products", description: "Care essentials to keep your hair healthy and shining.", order: 5 },
  { name: "Hair Accessories", description: "Finishing touches: scarves, bonnets, clips and more.", order: 6 },
];

// [length, price in Naira]
const L = (pairs) => pairs.map(([label, price]) => ({ label, price }));

const colours = ["Natural Black", "Dark Brown", "Honey Blonde"];
const textures = ["Straight", "Body Wave", "Deep Wave"];

// Sample products. Edit or delete them later in the admin dashboard.
const sampleProducts = [
  { name: "Body Wave Lace Front Wig", category: "Wigs", featured: true, description: "A soft, bouncy body wave lace front wig made from premium human hair, with a natural hairline.", lengthPrices: L([["12 inches", 135000], ["14 inches", 150000], ["16 inches", 165000], ["18 inches", 185000], ["20 inches", 210000], ["22 inches", 235000]]), colours, textures },
  { name: "Straight Bone Straight Wig", category: "Wigs", featured: true, description: "Sleek, glossy and easy to style. A full-density straight wig for a polished look.", lengthPrices: L([["12 inches", 120000], ["14 inches", 135000], ["16 inches", 150000], ["18 inches", 165000], ["20 inches", 190000], ["22 inches", 215000]]), colours, textures: ["Straight"] },
  { name: "Deep Wave Human Hair Bundle", category: "Hair Extensions", featured: true, description: "Deep wave bundle with defined curls that hold their shape wash after wash.", lengthPrices: L([["12 inches", 45000], ["14 inches", 52000], ["16 inches", 60000], ["18 inches", 70000], ["20 inches", 80000], ["22 inches", 92000]]), colours: ["Natural Black"], textures: ["Deep Wave"] },
  { name: "Straight Hair Bundle", category: "Hair Extensions", description: "Silky straight bundle with full ends and minimal shedding.", lengthPrices: L([["12 inches", 40000], ["14 inches", 47000], ["16 inches", 55000], ["18 inches", 63000], ["20 inches", 72000], ["22 inches", 82000]]), colours, textures: ["Straight"] },
  { name: "HD Lace Closure", category: "Closures and Frontals", description: "Ultra-thin HD lace closure that melts into the skin for a seamless parting.", lengthPrices: L([["12 inches", 38000], ["14 inches", 45000], ["16 inches", 52000]]), colours: ["Natural Black", "Dark Brown"], textures },
  { name: "13x4 Lace Frontal", category: "Closures and Frontals", featured: true, description: "Ear-to-ear 13x4 lace frontal for a natural hairline and versatile styling.", lengthPrices: L([["12 inches", 60000], ["14 inches", 70000], ["16 inches", 80000]]), colours: ["Natural Black", "Dark Brown"], textures },
  { name: "Knotless Braids Hair Pack", category: "Braids", description: "Soft, lightweight braiding hair designed for knotless braids.", lengthPrices: L([["20 inches", 14000], ["24 inches", 18000], ["30 inches", 24000]]), colours: ["Black", "Dark Brown", "Burgundy"] },
  { name: "Silk Hydrating Hair Oil", category: "Hair Care Products", price: 12500, description: "A lightweight oil that adds shine and keeps wigs and natural hair soft." },
  { name: "Satin Sleep Bonnet", category: "Hair Accessories", price: 6500, description: "Protects your wig and hair overnight. Smooth satin that reduces tangles.", colours: ["Black", "Champagne", "Burgundy"] },
];

// Converts a sample into the shape stored in the database
const toDocument = (item) => {
  const lengthPrices = item.lengthPrices || [];
  const price = lengthPrices.length
    ? Math.min(...lengthPrices.map((entry) => entry.price))
    : item.price;

  return {
    name: item.name,
    description: item.description,
    featured: Boolean(item.featured),
    price,
    lengthPrices,
    options: { colours: item.colours || [], textures: item.textures || [] },
  };
};

// Safe to run on every start:
// 1. adds starter data only when the database is empty
// 2. upgrades older sample products (from Phase 2) to the per-length price format.
//    It only touches products that do not have lengthPrices yet, so anything
//    you edit later in the admin dashboard is never overwritten.
export default async function seedIfEmpty() {
  if ((await Category.countDocuments()) === 0) {
    await Category.create(categories);
    console.log(`Seeded ${categories.length} categories`);
  }

  if ((await Product.countDocuments()) === 0) {
    const saved = await Category.find().lean();
    const idByName = new Map(saved.map((c) => [c.name, c._id]));

    const products = sampleProducts.map((item) => ({
      ...toDocument(item),
      category: idByName.get(item.category),
    }));

    await Product.create(products);
    console.log(`Seeded ${products.length} sample products`);
    return;
  }

  let upgraded = 0;
  for (const item of sampleProducts) {
    const { name, ...fields } = toDocument(item);
    const result = await Product.updateOne(
      { slug: slugify(name), lengthPrices: { $exists: false } },
      { $set: fields }
    );
    upgraded += result.modifiedCount;
  }
  if (upgraded > 0) console.log(`Upgraded ${upgraded} sample products to per-length pricing`);
}

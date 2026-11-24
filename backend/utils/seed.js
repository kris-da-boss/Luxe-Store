import Category from "../models/Category.js";
import Product from "../models/Product.js";

const categories = [
  { name: "Wigs", description: "Lace front and full lace wigs in premium human hair.", order: 1 },
  { name: "Hair Extensions", description: "Bundles and extensions that blend seamlessly.", order: 2 },
  { name: "Closures and Frontals", description: "Finish your install with a natural-looking hairline.", order: 3 },
  { name: "Braids", description: "Braiding hair and ready-made braided styles.", order: 4 },
  { name: "Hair Care Products", description: "Care essentials to keep your hair healthy and shining.", order: 5 },
  { name: "Hair Accessories", description: "Finishing touches: scarves, bonnets, clips and more.", order: 6 },
];

const lengths = ["12 inches", "14 inches", "16 inches", "18 inches", "20 inches", "22 inches"];
const colours = ["Natural Black", "Dark Brown", "Honey Blonde"];
const textures = ["Straight", "Body Wave", "Deep Wave"];

// Sample products (prices in Naira). Edit or delete them later in the admin dashboard.
const sampleProducts = [
  { name: "Body Wave Lace Front Wig", category: "Wigs", price: 185000, featured: true, description: "A soft, bouncy body wave lace front wig made from premium human hair, with a natural hairline.", options: { lengths, colours, textures } },
  { name: "Straight Bone Straight Wig", category: "Wigs", price: 165000, featured: true, description: "Sleek, glossy and easy to style. A full-density straight wig for a polished look.", options: { lengths, colours, textures: ["Straight"] } },
  { name: "Deep Wave Human Hair Bundle", category: "Hair Extensions", price: 75000, featured: true, description: "Deep wave bundle with defined curls that hold their shape wash after wash.", options: { lengths, colours: ["Natural Black"], textures: ["Deep Wave"] } },
  { name: "Straight Hair Bundle", category: "Hair Extensions", price: 65000, description: "Silky straight bundle with full ends and minimal shedding.", options: { lengths, colours, textures: ["Straight"] } },
  { name: "HD Lace Closure", category: "Closures and Frontals", price: 55000, description: "Ultra-thin HD lace closure that melts into the skin for a seamless parting.", options: { lengths: ["12 inches", "14 inches", "16 inches"], colours: ["Natural Black", "Dark Brown"], textures } },
  { name: "13x4 Lace Frontal", category: "Closures and Frontals", price: 85000, featured: true, description: "Ear-to-ear 13x4 lace frontal for a natural hairline and versatile styling.", options: { lengths: ["12 inches", "14 inches", "16 inches"], colours: ["Natural Black", "Dark Brown"], textures } },
  { name: "Knotless Braids Hair Pack", category: "Braids", price: 18000, description: "Soft, lightweight braiding hair designed for knotless braids.", options: { lengths: ["20 inches", "24 inches", "30 inches"], colours: ["Black", "Dark Brown", "Burgundy"], textures: [] } },
  { name: "Silk Hydrating Hair Oil", category: "Hair Care Products", price: 12500, description: "A lightweight oil that adds shine and keeps wigs and natural hair soft.", options: {} },
  { name: "Satin Sleep Bonnet", category: "Hair Accessories", price: 6500, description: "Protects your wig and hair overnight. Smooth satin that reduces tangles.", options: { colours: ["Black", "Champagne", "Burgundy"] } },
];

// Adds the starter data only when the database has none, so running it
// twice can never create duplicates.
export default async function seedIfEmpty() {
  if ((await Category.countDocuments()) === 0) {
    await Category.create(categories);
    console.log(`Seeded ${categories.length} categories`);
  }

  if ((await Product.countDocuments()) === 0) {
    const saved = await Category.find().lean();
    const idByName = new Map(saved.map((c) => [c.name, c._id]));

    const products = sampleProducts.map((item) => ({
      ...item,
      category: idByName.get(item.category),
    }));

    await Product.create(products);
    console.log(`Seeded ${products.length} sample products`);
  }
}

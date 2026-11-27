// ============================================================
// STORE CONFIG - the one file to edit for a different business.
// Change the values below and the whole website updates.
// ============================================================

const storeConfig = {
  // Brand identity
  name: "Dbest Empire",
  tagline: "Luxury wigs, hair extensions and accessories",
  description:
    "Premium wigs, extensions, closures and hair accessories, selected for quality and made to last.",

  // Put your logo file in frontend/public (e.g. /logo.png) and set the path here.
  // Leave as null to show the shopping bag icon next to the name.
  logo: null,

  // Homepage headline
  hero: {
    title: "Wigs, extensions and accessories, chosen with care.",
    // Put a photo at frontend/public/hero.jpg to show it behind the headline.
    // If the file is missing, the homepage looks elegant without it.
    image: "/hero.jpg",
  },

  // Three short highlights shown under the homepage headline
  trustPoints: [
    "Premium quality hair",
    "Delivery across Nigeria",
    "Order easily on WhatsApp",
  ],

  // Brand colours (hex). They are applied across the whole site.
  colors: {
    primary: "#34121B", // deep oxblood: navbar text, footer, hero
    accent: "#C9A27E", // rose gold: icon, highlights, buttons on dark
    background: "#F5F0F1", // pearl: page background
    foreground: "#241519", // main text colour
  },

  // WhatsApp number: country code + number, digits only (no + or spaces)
  whatsappNumber: "2348134211169",

  // Contact information (leave a value as "" to hide it)
  contact: {
    phone: "0813 421 1169",
    email: "kriswilson00000@gmail.com",
    address: "Sky Memorial, Wuse, Abuja",
  },

  // Social media links (leave url as "" to hide one).
  // Instagram and Facebook point to the main sites until the real pages are set.
  social: [
    { name: "Instagram", url: "https://www.instagram.com/" },
    { name: "TikTok", url: "https://www.tiktok.com/@kingkris17" },
    { name: "Facebook", url: "https://www.facebook.com/" },
  ],

  // Flat delivery fee added to every order, in Naira
  deliveryFee: 4500,

  // Start of every order number, e.g. DBE-7K2M9Q (2 to 5 letters or numbers)
  orderPrefix: "DBE",

  // Card colours for "Shop by category". Each category takes the next pair, in order.
  categoryColors: [
    ["#34121B", "#6B1F33"], // burgundy
    ["#2E1A3A", "#5B2A6B"], // plum
    ["#10312A", "#1F5C4A"], // emerald
    ["#4A2511", "#8A4B22"], // copper
    ["#16233F", "#2B4C7E"], // midnight blue
    ["#6B4A3A", "#C9A27E"], // champagne
  ],

  // Quick price filters on the shop page (amounts in Naira)
  priceRanges: [
    { label: "Under ₦50,000", max: 50000 },
    { label: "₦50,000 to ₦100,000", min: 50000, max: 100000 },
    { label: "₦100,000 to ₦200,000", min: 100000, max: 200000 },
    { label: "Over ₦200,000", min: 200000 },
  ],

  // Navigation links. We add more here as new pages are built.
  navLinks: [
    { label: "Home", path: "/" },
    { label: "Shop", path: "/shop" },
  ],
};

export default storeConfig;

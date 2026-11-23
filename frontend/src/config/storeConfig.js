// ============================================================
// STORE CONFIG - the one file to edit for a different business.
// Change the values below and the whole website updates.
// ============================================================

const storeConfig = {
  // Brand identity
  name: "UDBest Empire",
  tagline: "Luxury wigs, hair extensions and accessories",
  description:
    "Premium wigs, extensions, closures and hair accessories, selected for quality and made to last.",

  // Put your logo file in frontend/public (e.g. /logo.png) and set the path here.
  // Leave as null to show the shopping bag icon next to the name.
  logo: null,

  // Homepage headline
  hero: {
    title: "Wigs, extensions and accessories, chosen with care.",
  },

  // Brand colours (hex). They are applied across the whole site.
  colors: {
    primary: "#34121B", // deep oxblood: navbar text, footer, hero
    accent: "#C9A27E", // rose gold: icon, highlights, buttons on dark
    background: "#F5F0F1", // pearl: page background
    foreground: "#241519", // main text colour
  },

  // WhatsApp number: country code + number, digits only (no + or spaces)
  whatsappNumber: "000000000000",

  // Contact information (leave a value as "" to hide it)
  contact: {
    phone: "+000 000 000 0000",
    email: "hello@example.com",
    address: "Your city, Your country",
  },

  // Social media links (leave url as "" to hide one)
  social: [
    { name: "Instagram", url: "https://instagram.com" },
    { name: "TikTok", url: "https://tiktok.com" },
    { name: "Facebook", url: "https://facebook.com" },
  ],

  // Navigation links. We add more here as new pages are built.
  navLinks: [{ label: "Home", path: "/" }],
};

export default storeConfig;

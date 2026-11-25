import bcrypt from "bcryptjs";
import Admin from "../models/Admin.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Creates the first admin from ADMIN_EMAIL and ADMIN_PASSWORD (environment settings).
// - Does nothing once an admin exists.
// - If RESET_ADMIN_PASSWORD=true, sets the password to ADMIN_PASSWORD (for a forgotten password).
export default async function ensureAdmin() {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  const adminCount = await Admin.countDocuments();

  if (adminCount === 0) {
    if (!email || !password) {
      console.warn("No admin account exists. Set ADMIN_EMAIL and ADMIN_PASSWORD to create one.");
      return;
    }
    if (!EMAIL_PATTERN.test(email) || password.length < 10) {
      console.error("Admin not created: ADMIN_EMAIL must be valid and ADMIN_PASSWORD at least 10 characters.");
      return;
    }
    await Admin.create({ email, passwordHash: await bcrypt.hash(password, 12) });
    console.log(`Admin account created for ${email}`);
    return;
  }

  if (process.env.RESET_ADMIN_PASSWORD === "true" && email && password) {
    if (password.length < 10) {
      console.error("Password not reset: ADMIN_PASSWORD must be at least 10 characters.");
      return;
    }
    const admin = await Admin.findOne({ email });
    if (!admin) {
      console.warn("Password not reset: no admin has that ADMIN_EMAIL.");
      return;
    }
    admin.passwordHash = await bcrypt.hash(password, 12);
    await admin.save();
    console.log(`Admin password reset for ${email}`);
  }
}

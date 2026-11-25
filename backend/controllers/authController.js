import bcrypt from "bcryptjs";
import Admin from "../models/Admin.js";
import generateToken from "../utils/generateToken.js";
import asyncHandler from "../utils/asyncHandler.js";

// Compared against when the email does not exist, so a wrong email takes
// as long to answer as a wrong password (nobody can tell which was wrong).
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};

  // Only plain text is accepted (blocks tricks like sending an object instead)
  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    res.status(400);
    throw new Error("Please enter your email and password.");
  }

  const admin = await Admin.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash");
  const passwordMatches = await bcrypt.compare(
    password.slice(0, 200),
    admin ? admin.passwordHash : DUMMY_HASH
  );

  if (!admin || !passwordMatches) {
    res.status(401);
    throw new Error("Invalid email or password.");
  }

  res.json({
    token: generateToken(admin._id),
    admin: { id: admin._id, email: admin.email },
  });
});

// GET /api/auth/me  (needs a valid token)
export const me = asyncHandler(async (req, res) => {
  res.json({ id: req.admin._id, email: req.admin.email });
});

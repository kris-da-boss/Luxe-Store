import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";
import asyncHandler from "../utils/asyncHandler.js";

// Put this in front of any route that only the admin may use
export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    res.status(401);
    throw new Error("Not authorized. Please log in.");
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch {
    res.status(401);
    throw new Error("Your session has expired. Please log in again.");
  }

  const admin = await Admin.findById(decoded.id).select("-passwordHash");
  if (!admin) {
    res.status(401);
    throw new Error("Not authorized. Please log in.");
  }

  req.admin = admin;
  next();
});

import jwt from "jsonwebtoken";

// The login token proves who the admin is. It expires after 8 hours.
export default function generateToken(adminId) {
  return jwt.sign({ id: adminId }, process.env.JWT_SECRET, {
    algorithm: "HS256",
    expiresIn: "8h",
  });
}

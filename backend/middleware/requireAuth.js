import jwt from "jsonwebtoken";
import User from "../models/userModel.js";
import { getPasswordHashFingerprint } from "../utils/authToken.js";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET must be configured in backend/.env");
}

// Verifies the "Authorization: Bearer <token>" header and attaches
// req.userId / req.userEmail for downstream handlers.
export async function requireAuth(req, res, next) {
  let payload;
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7).trim() : null;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    payload = jwt.verify(token, JWT_SECRET);
    if (!payload.sub || typeof payload.email !== "string") {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired session",
      });
    }
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired session",
    });
  }

  try {
    const user = await User.findById(payload.sub).lean();
    if (
      !user ||
      String(user._id) !== String(payload.sub) ||
      String(user.email).trim().toLowerCase() !==
        String(payload.email).trim().toLowerCase() ||
      Number(user.tokenVersion || 0) !== Number(payload.tokenVersion) ||
      getPasswordHashFingerprint(user.passwordHash) !==
        payload.passwordHashFingerprint
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired session",
      });
    }

    req.userId = payload.sub;
    req.userEmail = payload.email;
    req.userRole = user.role || "user";
    return next();
  } catch (err) {
    console.error("Authentication session lookup failed:", err);
    return res.status(500).json({
      success: false,
      message: "Unable to validate session",
    });
  }
}

export { JWT_SECRET };

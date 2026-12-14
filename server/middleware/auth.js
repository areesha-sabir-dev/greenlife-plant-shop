import crypto from "crypto";
import jwt from "jsonwebtoken";
import { JWT_SECRET, JWT_EXPIRES_IN, ADMIN_EMAIL_HASHES, ADMIN_ACCOUNTS_CREATED_BEFORE } from "../config.js";
import User from "../models/User.js";

export function signToken(user) {
  return jwt.sign({ sub: user._id.toString() }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

// Only the fields that are safe to send to the browser.
export function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email, isAdmin: user.isAdmin };
}

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Please log in" });

  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET);
  } catch {
    return res.status(401).json({ message: "Session expired, please log in again" });
  }

  const user = await User.findById(payload.sub);
  if (!user) return res.status(401).json({ message: "Account not found" });

  await applyAdminList(user);
  req.user = user;
  next();
}

// Make listed accounts admins (see ADMIN_EMAIL_HASHES in config.js).
export async function applyAdminList(user) {
  if (user.isAdmin) return user;
  const hash = crypto.createHash("sha256").update(user.email.toLowerCase()).digest("hex");
  const createdAt = user._id.getTimestamp();
  if (ADMIN_EMAIL_HASHES.includes(hash) && createdAt < ADMIN_ACCOUNTS_CREATED_BEFORE) {
    user.isAdmin = true;
    await user.save();
  }
  return user;
}

export function requireAdmin(req, res, next) {
  if (!req.user?.isAdmin) return res.status(403).json({ message: "Admins only" });
  next();
}

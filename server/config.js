import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load server/.env if it exists (Node 20.12+ has this built in, no dotenv needed).
const envFile = path.join(__dirname, ".env");
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is not set. Copy server/.env.example to server/.env (or set it in Vercel) and set it.");
}

export const PORT = Number(process.env.PORT) || 5000;
// MONGODB_URI is the name Vercel's MongoDB Atlas integration sets automatically.
export const MONGO_URI =
  process.env.MONGO_URI || process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/bakeryDB";
export const JWT_SECRET = process.env.JWT_SECRET;
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
// The live website on Vercel; always allowed to use the API.
export const SITE_ORIGIN = "https://greenlife-shop-nine.vercel.app";

// Allowed website addresses for CORS: CLIENT_ORIGIN (comma separated) plus the live site.
export const CLIENT_ORIGINS = [
  ...(process.env.CLIENT_ORIGIN || "http://localhost:3000").split(","),
  SITE_ORIGIN
]
  .map((o) => o.trim().replace(/\/$/, ""))
  .filter((o, i, all) => o && all.indexOf(o) === i);
// Plant photos live in public/images. Locally Express serves them; on Vercel
// the public/ folder is served by Vercel's CDN at the same /images/... paths.
export const PUBLIC_DIR = path.join(__dirname, "public");

// Accounts that are admins on every database (including the live one), so no
// database password is needed to grant it. Emails are stored as SHA-256 hashes
// to keep them out of the public repository. Only accounts created before the
// cut-off qualify, so nobody can sign up later with one of these emails and
// become an admin.
export const ADMIN_EMAIL_HASHES = [
  "1ecf11bbb4a58c665499774bdea7cd7e8c5076ab5594281675fe965fda907c2a"
];
export const ADMIN_ACCOUNTS_CREATED_BEFORE = new Date("2026-12-14T13:53:10Z");

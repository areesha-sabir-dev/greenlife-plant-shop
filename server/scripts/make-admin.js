// Give an existing user admin rights (lets them add plants with POST /api/plants).
// Usage: npm run make-admin -- someone@example.com
import mongoose from "mongoose";
import { MONGO_URI } from "../config.js";
import User from "../models/User.js";

const email = (process.argv[2] || "").trim().toLowerCase();
if (!email) {
  console.error("Usage: npm run make-admin -- someone@example.com");
  process.exit(1);
}

await mongoose.connect(MONGO_URI);
const user = await User.findOneAndUpdate({ email }, { isAdmin: true }, { returnDocument: "after" });
console.log(user ? `${user.email} is now an admin.` : `No user with email ${email}.`);
await mongoose.disconnect();

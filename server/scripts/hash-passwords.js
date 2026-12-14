// One-time migration: hash any passwords that were stored as plain text and
// lowercase emails. Safe to run more than once; users keep their passwords.
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { MONGO_URI } from "../config.js";
import User from "../models/User.js";

const isBcrypt = (s) => /^\$2[aby]\$\d{2}\$/.test(s);

await mongoose.connect(MONGO_URI);
const users = await User.find().select("+password");
let hashed = 0;
let lowered = 0;

for (const user of users) {
  // Read the raw stored email: the schema's lowercase setter would hide uppercase values.
  const rawEmail = user.get("email", null, { getters: false });
  const email = rawEmail.trim().toLowerCase();

  if (email !== rawEmail) {
    const clash = await User.exists({ email, _id: { $ne: user._id } });
    if (clash) {
      console.warn(`Skipping email change for ${rawEmail}: ${email} is already used`);
    } else {
      await User.updateOne({ _id: user._id }, { $set: { email } });
      lowered++;
    }
  }

  if (!isBcrypt(user.password)) {
    const hash = await bcrypt.hash(user.password, 10);
    await User.updateOne({ _id: user._id }, { $set: { password: hash } });
    hashed++;
  }
}

console.log(`Checked ${users.length} users: hashed ${hashed} passwords, lowercased ${lowered} emails.`);
await mongoose.disconnect();

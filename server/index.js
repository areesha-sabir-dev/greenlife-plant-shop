import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import bcrypt from "bcryptjs";
import { rateLimit } from "express-rate-limit";

import { PORT, MONGO_URI, CLIENT_ORIGINS, PUBLIC_DIR } from "./config.js";
import { requireAuth, requireAdmin, signToken, publicUser, applyAdminList } from "./middleware/auth.js";
import User from "./models/User.js";
import Plant from "./models/Plant.js";
import Cart from "./models/Cart.js";
import Order from "./models/Order.js";
import Message from "./models/Message.js";
import { plants as catalogue } from "./plantsData.js";

const app = express();
app.disable("x-powered-by");
// On Vercel requests arrive through one proxy; trust it so req.ip is the visitor's address.
if (process.env.VERCEL) app.set("trust proxy", 1);
app.use(cors({ origin: CLIENT_ORIGINS }));
app.use(express.json({ limit: "100kb" }));
app.use(express.static(PUBLIC_DIR));

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isId = (id) => mongoose.isValidObjectId(id);
const asText = (v) => (typeof v === "string" ? v.trim() : "");

/* ------------------- DATABASE ------------------- */
// Connect once and reuse the connection (on Vercel the app may be started
// many times, so the connection is made on the first request, not at startup).
let dbReady = null;
function connectDB() {
  dbReady ??= mongoose
    .connect(MONGO_URI, { serverSelectionTimeoutMS: 8000 })
    .then(fillEmptyCatalogue)
    .catch((err) => {
      dbReady = null; // try again on the next request
      throw err;
    });
  return dbReady;
}

// A brand-new database (e.g. a fresh Atlas cluster) gets the 45 plants automatically.
// Matching by image means running this twice never creates duplicates.
async function fillEmptyCatalogue() {
  if ((await Plant.estimatedDocumentCount()) > 0) return;
  await Plant.bulkWrite(
    catalogue.map((p) => ({ updateOne: { filter: { image: p.image }, update: { $setOnInsert: p }, upsert: true } }))
  );
  console.log(`Empty database: added ${catalogue.length} plants`);
}

app.use("/api", async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    res.status(503).json({ message: "Database is not available, please try again shortly" });
  }
});

/* ------------------- RATE LIMITS ------------------- */
// Stop password guessing and spam. Each limit answers with HTTP 429 and a message.
const limit = (minutes, max, message, extra = {}) =>
  rateLimit({
    windowMs: minutes * 60 * 1000,
    limit: max,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message },
    ...extra
  });

// Every API call: a generous cap per visitor.
app.use("/api", limit(15, 600, "Too many requests, please slow down."));

// Failed logins from one network (successful logins don't count).
const loginLimit = limit(15, 10, "Too many failed login attempts. Please try again in 15 minutes.", {
  skipSuccessfulRequests: true
});
// Failed logins on one account from anywhere, so one account can't be guessed slowly.
const accountLoginLimit = limit(60, 20, "Too many failed login attempts for this account. Please try again later.", {
  skipSuccessfulRequests: true,
  keyGenerator: (req) => "email:" + asText(req.body?.email).toLowerCase()
});
const signupLimit = limit(60, 5, "Too many accounts created from this network. Please try again later.");
const contactLimit = limit(60, 10, "Too many messages sent. Please try again later.");

/* ------------------- AUTH ------------------- */
// Why a new password is refused, or "" if it is fine. The signup page shows the same
// rules (client/client/src/passwordRules.js), so change both together.
function passwordProblem(password) {
  if (password.length < 6) return "Password must be at least 6 characters";
  if (!/\p{L}/u.test(password)) return "Password must include at least one letter";
  if (!/\d/.test(password)) return "Password must include at least one number";
  return "";
}

app.post("/api/signup", signupLimit, async (req, res) => {
  const name = asText(req.body.name);
  const email = asText(req.body.email).toLowerCase();
  const password = typeof req.body.password === "string" ? req.body.password : "";

  if (!name || !email || !password)
    return res.status(400).json({ message: "Please fill all fields" });
  if (!EMAIL_RE.test(email))
    return res.status(400).json({ message: "Please enter a valid email" });
  const problem = passwordProblem(password);
  if (problem) return res.status(400).json({ message: problem });

  if (await User.exists({ email }))
    return res.status(409).json({ message: "User already exists" });

  const hash = await bcrypt.hash(password, 10);
  await User.create({ name, email, password: hash });
  res.status(201).json({ message: "Signup successful" });
});

app.post("/api/login", loginLimit, accountLoginLimit, async (req, res) => {
  const email = asText(req.body.email).toLowerCase();
  const password = typeof req.body.password === "string" ? req.body.password : "";
  if (!email || !password)
    return res.status(400).json({ message: "Please fill all fields" });

  const user = await User.findOne({ email }).select("+password");
  const ok = user && (await bcrypt.compare(password, user.password));
  if (!ok) return res.status(400).json({ message: "Invalid email or password" });
  await applyAdminList(user);

  res.json({ message: "Login successful", token: signToken(user), user: publicUser(user) });
});

app.get("/api/me", requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

/* ------------------- PLANTS ------------------- */
// Number in the image name ("/images/plant12.jpg" -> 12), so plants list as 1, 2, 3 ... not 1, 10, 11.
const imageNumber = (plant) => Number(plant.image.match(/(\d+)\.\w+$/)?.[1] ?? Infinity);

app.get("/api/plants", async (req, res) => {
  const plants = await Plant.find();
  plants.sort((a, b) => imageNumber(a) - imageNumber(b) || a.name.localeCompare(b.name));
  res.json(plants);
});

app.get("/api/plants/:id", async (req, res) => {
  const plant = isId(req.params.id) ? await Plant.findById(req.params.id) : null;
  if (!plant) return res.status(404).json({ message: "Plant not found" });
  res.json(plant);
});

app.post("/api/plants", requireAuth, requireAdmin, async (req, res) => {
  const { name, price, image, description, care } = req.body;
  const plant = new Plant({ name, price, image, description, care });
  try {
    await plant.validate();
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
  await plant.save();
  res.status(201).json(plant);
});

/* ------------------- CART (per user) ------------------- */
// Cart rows joined with the current plant data. Rows whose plant no longer exists are skipped.
async function loadCart(userId) {
  const rows = await Cart.find({ userId }).populate("plantId");
  return rows
    .filter((row) => row.plantId)
    .map((row) => ({
      _id: row._id,
      plantId: row.plantId._id,
      name: row.plantId.name,
      price: row.plantId.price,
      image: row.plantId.image,
      quantity: row.quantity
    }));
}

const parseQty = (q, fallback) => {
  const n = q === undefined ? fallback : Number(q);
  return Number.isInteger(n) && n >= 1 && n <= 99 ? n : null;
};

app.get("/api/cart", requireAuth, async (req, res) => {
  res.json(await loadCart(req.user._id));
});

// Adding a plant that is already in the cart raises its quantity instead of adding a second row.
app.post("/api/cart", requireAuth, async (req, res) => {
  const { plantId } = req.body;
  const quantity = parseQty(req.body.quantity, 1);
  if (!isId(plantId) || !(await Plant.exists({ _id: plantId })))
    return res.status(404).json({ message: "Plant not found" });
  if (!quantity) return res.status(400).json({ message: "Quantity must be 1 to 99" });

  const existing = await Cart.findOne({ userId: req.user._id, plantId });
  if (existing) {
    existing.quantity = Math.min(existing.quantity + quantity, 99);
    await existing.save();
  } else {
    await Cart.create({ userId: req.user._id, plantId, quantity });
  }
  res.status(201).json(await loadCart(req.user._id));
});

app.patch("/api/cart/:id", requireAuth, async (req, res) => {
  const quantity = parseQty(req.body.quantity);
  if (!quantity) return res.status(400).json({ message: "Quantity must be 1 to 99" });
  if (!isId(req.params.id)) return res.status(404).json({ message: "Cart item not found" });

  const item = await Cart.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { quantity },
    { returnDocument: "after" }
  );
  if (!item) return res.status(404).json({ message: "Cart item not found" });
  res.json(await loadCart(req.user._id));
});

app.delete("/api/cart/:id", requireAuth, async (req, res) => {
  const deleted = isId(req.params.id)
    ? await Cart.findOneAndDelete({ _id: req.params.id, userId: req.user._id })
    : null;
  if (!deleted) return res.status(404).json({ message: "Cart item not found" });
  res.json(await loadCart(req.user._id));
});

/* ------------------- ORDERS ------------------- */
// The order is built from the user's saved cart and current prices; nothing the
// browser sends is trusted for items or totals.
app.post("/api/orders", requireAuth, async (req, res) => {
  const items = await loadCart(req.user._id);
  if (items.length === 0) return res.status(400).json({ message: "Cart is empty" });

  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const order = await Order.create({
    userId: req.user._id,
    items: items.map(({ plantId, name, price, image, quantity }) => ({ plantId, name, price, image, quantity })),
    totalPrice
  });
  await Cart.deleteMany({ userId: req.user._id });

  res.status(201).json({ message: "Order placed successfully", order });
});

app.get("/api/orders", requireAuth, async (req, res) => {
  res.json(await Order.find({ userId: req.user._id }).sort({ createdAt: -1 }));
});

/* ------------------- CONTACT ------------------- */
app.post("/api/contact", contactLimit, requireAuth, async (req, res) => {
  const name = asText(req.body.name);
  const email = asText(req.body.email);
  const message = asText(req.body.message);
  if (!name || !email || !message)
    return res.status(400).json({ message: "Please fill all fields" });
  if (!EMAIL_RE.test(email))
    return res.status(400).json({ message: "Please enter a valid email" });
  if (message.length > 5000)
    return res.status(400).json({ message: "Message is too long" });

  await Message.create({ userId: req.user._id, name, email, message });
  res.status(201).json({ message: "Thanks! We'll get back to you soon." });
});

// The logged-in customer's own messages with any replies, newest first.
app.get("/api/contact/mine", requireAuth, async (req, res) => {
  const messages = await Message.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .select("message reply repliedAt replySeen createdAt")
    .lean();
  const newReplies = messages.filter((m) => m.reply && !m.replySeen).length;
  res.json({ messages, newReplies });
});

// Called when the customer opens the Contact page: their replies are now seen.
app.post("/api/contact/mine/seen", requireAuth, async (req, res) => {
  await Message.updateMany(
    { userId: req.user._id, reply: { $exists: true, $ne: "" }, replySeen: { $ne: true } },
    { replySeen: true }
  );
  res.json({ newReplies: 0 });
});

/* ------------------- ADMIN: CONTACT MESSAGES ------------------- */
// All messages, newest first, plus how many are unread.
app.get("/api/admin/messages", requireAuth, requireAdmin, async (req, res) => {
  const messages = await Message.find().sort({ createdAt: -1 }).lean();
  // Older messages were saved before the read flag existed; treat them as unread.
  const list = messages.map((m) => ({ ...m, read: Boolean(m.read) }));
  res.json({ messages: list, unread: list.filter((m) => !m.read).length });
});

app.patch("/api/admin/messages/:id", requireAuth, requireAdmin, async (req, res) => {
  if (typeof req.body.read !== "boolean")
    return res.status(400).json({ message: "read must be true or false" });
  const msg = isId(req.params.id)
    ? await Message.findByIdAndUpdate(req.params.id, { read: req.body.read }, { returnDocument: "after" })
    : null;
  if (!msg) return res.status(404).json({ message: "Message not found" });
  res.json(msg);
});

// Save (or change) the reply to a message; it also counts as read.
app.post("/api/admin/messages/:id/reply", requireAuth, requireAdmin, async (req, res) => {
  const text = asText(req.body.text);
  if (!text) return res.status(400).json({ message: "Please write a reply" });
  if (text.length > 5000) return res.status(400).json({ message: "Reply is too long" });
  const msg = isId(req.params.id)
    ? await Message.findByIdAndUpdate(
        req.params.id,
        { reply: text, repliedAt: new Date(), read: true, replySeen: false },
        { returnDocument: "after" }
      )
    : null;
  if (!msg) return res.status(404).json({ message: "Message not found" });
  res.json(msg);
});

app.delete("/api/admin/messages/:id", requireAuth, requireAdmin, async (req, res) => {
  const msg = isId(req.params.id) ? await Message.findByIdAndDelete(req.params.id) : null;
  if (!msg) return res.status(404).json({ message: "Message not found" });
  res.json({ message: "Message deleted" });
});

/* ------------------- HOME ------------------- */
// This address is the API, not the website; say so instead of "Cannot GET /".
app.get("/", (req, res) => {
  res.json({ name: "GreenLife API", status: "running", plants: "/api/plants" });
});

/* ------------------- FALLBACKS ------------------- */
app.use("/api", (req, res) => res.status(404).json({ message: "Not found" }));

// Express 5 passes errors thrown in async handlers here.
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") return res.status(400).json({ message: "Invalid JSON" });
  console.error(err);
  res.status(500).json({ message: "Something went wrong" });
});

/* ------------------- START ------------------- */
// On Vercel the exported app is run for each request; locally we start a server.
if (!process.env.VERCEL) {
  connectDB()
    .then(() => {
      console.log("MongoDB connected");
      app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    })
    .catch((err) => {
      console.error("MongoDB connection failed:", err.message);
      process.exit(1);
    });
}

export default app;

import mongoose from "mongoose";

// One row per (user, plant). Name, price and image are read from the Plant
// when the cart is fetched, so they are always current.
const cartSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  plantId: { type: mongoose.Schema.Types.ObjectId, ref: "Plant", required: true },
  quantity: { type: Number, default: 1, min: 1, max: 99 }
});

// Partial so that old cart rows saved before carts had owners don't block the index.
cartSchema.index(
  { userId: 1, plantId: 1 },
  { unique: true, partialFilterExpression: { userId: { $exists: true } } }
);

export default mongoose.model("Cart", cartSchema);

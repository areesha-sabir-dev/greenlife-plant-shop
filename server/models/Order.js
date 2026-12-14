import mongoose from "mongoose";

// Items are a snapshot of name and price at the time of ordering.
const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  items: [
    {
      plantId: { type: mongoose.Schema.Types.ObjectId, ref: "Plant", required: true },
      name: String,
      price: Number,
      image: String,
      quantity: { type: Number, min: 1 }
    }
  ],
  totalPrice: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Order", orderSchema);

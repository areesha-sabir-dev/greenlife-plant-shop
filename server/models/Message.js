import mongoose from "mongoose";

// Messages sent from the Contact page.
const messageSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  message: { type: String, required: true, trim: true, maxlength: 5000 },
  // Set by an admin on the Messages page
  read: { type: Boolean, default: false },
  // Admin's reply, shown to the customer on their Contact page
  reply: { type: String, trim: true, maxlength: 5000 },
  repliedAt: Date,
  // Whether the customer has seen the latest reply
  replySeen: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Message", messageSchema);

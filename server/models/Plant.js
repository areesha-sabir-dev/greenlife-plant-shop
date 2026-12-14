import mongoose from "mongoose";

const plantSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  // Path served by this server, e.g. "/images/plant1.jpg"
  image: { type: String, required: true },
  description: { type: String, default: "" },
  care: { type: String, default: "" }
});

const Plant = mongoose.model("Plant", plantSchema);
export default Plant;

// Loads the plant catalogue. Plants are matched by image, so running this again
// updates names and prices without changing their ids (carts and orders keep working).
import mongoose from "mongoose";
import { MONGO_URI } from "./config.js";
import Plant from "./models/Plant.js";

const plants = [
  { name: "Calathea", price: 2200, description: "Lush, patterned leaves in a textured white pot.", care: "Bright indirect light; keep soil lightly moist." },
  { name: "Echeveria in Stoneware Pot", price: 2500, description: "A single pale-green rosette in a rustic stoneware pot.", care: "Bright light; water only when the soil is completely dry." },
  { name: "Succulent Trio", price: 1000, description: "Three small succulents in colourful patterned pots.", care: "Sunny windowsill; water sparingly every 2–3 weeks." },
  { name: "Haworthia", price: 3000, description: "A compact, spiky succulent in a minimal white planter.", care: "Bright indirect light; water every 2–3 weeks." },
  { name: "Blue Echeveria", price: 2000, description: "Powder-blue rosettes in a dark matte pot.", care: "Full sun to bright light; let soil dry between waterings." },
  { name: "Aloe in Pink Pot", price: 2500, description: "Tall, spiky aloe-style leaves in a pastel pink pot.", care: "Bright light; water when the top inch of soil is dry." },
  { name: "Desk Succulent", price: 2500, description: "A tiny succulent sized for a desk or bookshelf.", care: "Bright indirect light; water lightly every 2 weeks." },
  { name: "Succulent & Cactus Pair", price: 2200, description: "A rosette succulent and a cactus trio in matching white pots.", care: "Sunny window; water every 2–3 weeks." },
  { name: "Succulent Bonsai", price: 2500, description: "Small succulents arranged bonsai-style on a stone base.", care: "Bright light; mist lightly, water rarely." },
  { name: "Ficus Bonsai", price: 1000, description: "A small ficus bonsai with a sculpted trunk.", care: "Bright indirect light; keep soil evenly moist." },
  { name: "Starter Seedling", price: 3000, description: "A young plant in a terracotta pot, ready for repotting.", care: "Indirect light; water when the topsoil feels dry." },
  { name: "Juniper Bonsai", price: 2000, description: "A classic bonsai tree in a low ceramic tray.", care: "Lots of light; water when the surface feels dry." },
  { name: "Grass Pot Duo", price: 2200, description: "Fresh green grass and a mini succulent in copper and stone pots.", care: "Bright light; keep soil slightly moist." },
  { name: "Windowsill Fern", price: 2500, description: "A soft, bushy fern in a grey stone pot.", care: "Indirect light and high humidity; keep soil moist." },
  { name: "Mixed Green Planter", price: 1000, description: "A full planter of mixed leafy greens.", care: "Bright indirect light; water weekly." },
  { name: "Panda Plant", price: 3000, description: "Fuzzy silver-green leaves in a black pot.", care: "Bright light; water only when the soil is dry." },
  { name: "Microgreens Bowl", price: 2000, description: "A shallow white bowl of fresh microgreens.", care: "Sunny spot; keep soil moist, harvest often." },
  { name: "Jade Cutting", price: 2500, description: "Young jade stems in a concrete pot by the window.", care: "Bright light; water every 2–3 weeks." },
  { name: "Geometric Pot Succulent", price: 2500, description: "A bright green succulent in a faceted ceramic pot.", care: "Bright light; let soil dry fully between waterings." },
  { name: "Purple Blossom", price: 2200, description: "Clusters of small purple flowers for a shaded windowsill.", care: "Bright indirect light; keep soil lightly moist." },
  { name: "Ginseng Ficus", price: 2200, description: "A bonsai ficus with a thick, rounded trunk.", care: "Bright indirect light; water when the topsoil is dry." },
  { name: "Cactus & Jade Set", price: 2500, description: "A windowsill set of jade and small cacti in terracotta.", care: "Full sun; water sparingly." },
  { name: "Flowering Cactus", price: 1000, description: "A small cactus topped with an orange bloom.", care: "Full sun; water every 3 weeks." },
  { name: "Window Sapling", price: 3000, description: "A slender young tree in a terracotta pot.", care: "Bright indirect light; water weekly." },
  { name: "Daffodils", price: 2000, description: "Bright yellow daffodils in a mint-green pot.", care: "Cool, sunny spot; keep soil moist while flowering." },
  { name: "Tulips", price: 2500, description: "Deep magenta tulips in a terracotta pot.", care: "Bright light, cool room; keep soil moist." },
  { name: "Terracotta Shrub", price: 2500, description: "A small leafy shrub in a classic clay pot.", care: "Sunny spot; water when the topsoil is dry." },
  { name: "African Violet", price: 2200, description: "Soft purple flowers over velvety leaves.", care: "Bright indirect light; water from below." },
  { name: "Echeveria Bowl", price: 2500, description: "A neat green rosette in a white bowl.", care: "Bright light; water every 2–3 weeks." },
  { name: "Windowsill Duo", price: 1000, description: "Two small succulents for a sunny ledge.", care: "Sunny window; water sparingly." },
  { name: "Graptoveria", price: 2200, description: "A blue-green succulent rosette with pointed leaves.", care: "Full sun; let soil dry completely." },
  { name: "Barrel Cactus", price: 2500, description: "A round, ribbed cactus with golden spines.", care: "Full sun; water once a month." },
  { name: "Glossy Leaf Plant", price: 1000, description: "Upright stems with shiny green leaves in terracotta.", care: "Low to bright indirect light; water every 2 weeks." },
  // 34–45: photos from Unsplash (free Unsplash License)
  { name: "Snake Plant", price: 2000, description: "Tall, striped, sword-shaped leaves in a terracotta pot. Hard to kill and great for bedrooms.", care: "Low to bright indirect light; water every 2–3 weeks." },
  { name: "Monstera", price: 3000, description: "Big glossy leaves with natural splits, in a terracotta pot.", care: "Bright indirect light; water when the top 5 cm of soil is dry." },
  { name: "Golden Pothos", price: 1500, description: "Trailing heart-shaped leaves splashed with yellow. Perfect for shelves.", care: "Low to bright indirect light; water when the soil feels dry." },
  { name: "ZZ Plant", price: 2500, description: "Shiny dark-green leaves on upright stems in a white pot.", care: "Low light is fine; water every 2–3 weeks." },
  { name: "Rubber Plant", price: 2500, description: "Large, thick, deep-green leaves on a sturdy stem.", care: "Bright indirect light; wipe the leaves, water weekly." },
  { name: "Fiddle Leaf Fig", price: 3000, description: "Violin-shaped leaves on a slim stem in a white planter.", care: "Bright indirect light; water when the top soil is dry, avoid moving it." },
  { name: "Spider Plant", price: 1500, description: "Arching striped leaves in a blue-and-white ceramic pot.", care: "Bright indirect light; keep soil lightly moist." },
  { name: "Peace Lily", price: 2200, description: "Glossy leaves with elegant white flowers.", care: "Low to medium light; water when the leaves start to droop." },
  { name: "Mini Aloe", price: 1200, description: "A compact spotted aloe in a mint-green pot.", care: "Bright light; water only when the soil is completely dry." },
  { name: "Chinese Money Plant", price: 1800, description: "Round, coin-shaped leaves in a woven basket pot.", care: "Bright indirect light; water weekly, rotate for even growth." },
  { name: "Orchid", price: 3000, description: "Pink orchid blooms on a tall stem in a white pot.", care: "Bright indirect light; water lightly once a week." },
  { name: "Areca Palm", price: 2800, description: "Feathery palm fronds in a woven basket.", care: "Bright indirect light; keep soil slightly moist." }
].map((plant, i) => ({ ...plant, image: `/images/plant${i + 1}.jpg` }));

try {
  await mongoose.connect(MONGO_URI);

  // Older seeds stored full URLs like http://localhost:5000/images/plant1.jpg; switch those to paths.
  const legacy = await Plant.find({ image: /^https?:\/\/[^/]+\/images\// });
  for (const p of legacy) {
    p.image = p.image.replace(/^https?:\/\/[^/]+/, "");
    await p.save();
  }

  await Plant.bulkWrite(
    plants.map((p) => ({ updateOne: { filter: { image: p.image }, update: { $set: p }, upsert: true } }))
  );
  const removed = await Plant.deleteMany({ image: { $nin: plants.map((p) => p.image) } });

  console.log(`${plants.length} plants seeded (${removed.deletedCount} old plants removed).`);
} catch (err) {
  console.error("Seeding failed:", err);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}

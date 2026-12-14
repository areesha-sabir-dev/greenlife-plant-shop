// Loads the plant catalogue. Plants are matched by image, so running this again
// updates names and prices without changing their ids (carts and orders keep working).
import mongoose from "mongoose";
import { MONGO_URI } from "./config.js";
import Plant from "./models/Plant.js";
import { plants } from "./plantsData.js";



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

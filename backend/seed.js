import "dotenv/config";
import bcrypt from "bcryptjs";
import { connectDB } from "./config/db.js";
import User from "./models/User.js";
import Creator from "./models/Creator.js";
import Brand from "./models/Brand.js";
import Campaign from "./models/Campaign.js";

await connectDB();
const password = await bcrypt.hash("CollabDemo2026!", 12);
const seedUser = async (data) => {
  let user = await User.findOne({ email: data.email });
  if (!user) user = await User.create({ ...data, password });
  return user;
};

const creatorUser = await seedUser({ name: "Maya Chen", email: "creator@collabconnect.demo", role: "creator" });
const brandUser = await seedUser({ name: "Avery Studio", email: "brand@collabconnect.demo", role: "brand" });
await seedUser({ name: "Collab Admin", email: "admin@collabconnect.demo", role: "admin" });
const creator = await Creator.findOneAndUpdate(
  { user: creatorUser._id },
  { bio: "Lifestyle storyteller creating thoughtful, high-performing content.", niche: ["Lifestyle", "Wellness"], location: "Brooklyn, NY", followers: 28500, socials: { instagram: "https://instagram.com/" } },
  { upsert: true, new: true }
);
const brand = await Brand.findOneAndUpdate(
  { user: brandUser._id },
  { companyName: "Sunday Supply", description: "Everyday essentials for slower, sunnier living.", industry: "Lifestyle", location: "New York, NY", website: "https://example.com" },
  { upsert: true, new: true }
);
if (!(await Campaign.exists({ brand: brand._id }))) {
  await Campaign.create([
    { brand: brand._id, title: "A softer kind of Sunday", description: "Create an authentic short-form story showing how you make space for a slower weekend.", niche: "Lifestyle", budget: 750, platform: "Instagram", audience: "US, 22–38, mindful living", requirements: "One Reel and three story frames. Usage rights for 30 days.", deadline: new Date(Date.now() + 30 * 86400000) },
    { brand: brand._id, title: "Everyday reset routine", description: "Show your community a practical reset ritual using our thoughtfully made essentials.", niche: "Wellness", budget: 500, platform: "TikTok", audience: "US wellness enthusiasts", requirements: "One original vertical video.", deadline: new Date(Date.now() + 45 * 86400000) }
  ]);
}
console.log(`Demo accounts are ready. Password: CollabDemo2026! Creator: ${creator._id}`);
process.exit(0);

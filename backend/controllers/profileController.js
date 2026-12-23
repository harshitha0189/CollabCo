import Creator from "../models/Creator.js";
import Brand from "../models/Brand.js";
import Review from "../models/Review.js";
import User from "../models/User.js";
import Application from "../models/Application.js";
import Campaign from "../models/Campaign.js";
import { escapeRegex } from "../utils.js";
import { getDB } from "../config/db.js";

export async function getCreator(req, res) {
  const creator = await Creator.findOne({ user: req.params.userId || req.user._id }).populate("user", "name email");
  if (!creator) return res.status(404).json({ message: "Creator profile not found." });
  res.json({ creator });
}

export async function updateCreator(req, res) {
  const allowed = ["bio", "niche", "location", "followers", "socials", "portfolio"];
  const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
  const creator = await Creator.findOneAndUpdate({ user: req.user._id }, updates, {
    new: true, runValidators: true, upsert: true, setDefaultsOnInsert: true
  }).populate("user", "name email");
  res.json({ creator });
}

export async function listCreators(req, res) {
  const filter = {};
  if (req.query.niche) filter.niche = { $in: [new RegExp(escapeRegex(req.query.niche), "i")] };
  const creators = await Creator.find(filter).populate("user", "name").sort({ rating: -1 }).limit(100);
  res.json({ creators });
}

export async function getBrand(req, res) {
  const brand = await Brand.findOne({ user: req.params.userId || req.user._id }).populate("user", "name email");
  if (!brand) return res.status(404).json({ message: "Brand profile not found." });
  res.json({ brand });
}

export async function updateBrand(req, res) {
  const allowed = ["companyName", "description", "website", "industry", "location"];
  const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
  const brand = await Brand.findOneAndUpdate({ user: req.user._id }, updates, {
    new: true, runValidators: true
  }).populate("user", "name email");
  if (!brand) return res.status(404).json({ message: "Brand profile not found." });
  res.json({ brand });
}

export async function listReviews(req, res) {
  const profile = req.params.userId
    ? await User.findById(req.params.userId)
    : req.user;
  if (!profile) return res.status(404).json({ message: "User not found." });
  res.json({ reviews: await Review.find({ recipient: profile._id }).populate("author", "name role").populate("campaign", "title").sort({ createdAt: -1 }) });
}

export async function adminStats(req, res) {
  const [users, creators, brands, campaigns, applications] = await Promise.all([
    User.countDocuments(), Creator.countDocuments(), Brand.countDocuments(),
    Campaign.countDocuments(), Application.countDocuments()
  ]);
  res.json({ stats: { users, creators, brands, campaigns, applications } });
}

export async function adminUsers(req, res) {
  res.json({ users: await User.find().select("-password").sort({ createdAt: -1 }).limit(200) });
}

export async function deleteUser(req, res) {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found." });
  if (String(user._id) === String(req.user._id)) return res.status(400).json({ message: "You cannot remove your own admin account." });
  const [creator, brand] = await Promise.all([
    Creator.findOne({ user: user._id }),
    Brand.findOne({ user: user._id })
  ]);
  const campaigns = brand ? await Campaign.find({ brand: brand._id }).select("_id").lean() : [];
  const campaignIds = campaigns.map((campaign) => campaign._id);
  await Promise.all([
    User.deleteOne({ _id: user._id }),
    Creator.deleteOne({ user: user._id }),
    Brand.deleteOne({ user: user._id }),
    Campaign.deleteMany({ brand: brand?._id }),
    Application.deleteMany({
      $or: [
        ...(creator ? [{ creator: creator._id }] : []),
        ...(campaignIds.length ? [{ campaign: { $in: campaignIds } }] : [])
      ]
    }),
    Review.deleteMany({
      $or: [
        { author: user._id },
        { recipient: user._id },
        ...(campaignIds.length ? [{ campaign: { $in: campaignIds } }] : [])
      ]
    })
  ]);
  res.json({ message: "User removed." });
}

export async function adminCampaigns(req, res) {
  const campaigns = await Campaign.find().populate({
    path: "brand",
    populate: { path: "user", select: "name" }
  }).sort({ createdAt: -1 }).limit(200);
  res.json({ campaigns });
}

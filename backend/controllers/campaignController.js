import Campaign from "../models/Campaign.js";
import Brand from "../models/Brand.js";
import Application from "../models/Application.js";
import Review from "../models/Review.js";
import { escapeRegex } from "../utils.js";

const populateCampaign = (query) => query.populate({ path: "brand", populate: { path: "user", select: "name" } });

export async function listCampaigns(req, res) {
  const filter = {};
  if (!req.user || req.user.role !== "admin") filter.status = "active";
  if (filter.status) filter.deadline = { $gt: new Date() };
  if (req.query.niche) filter.niche = new RegExp(escapeRegex(req.query.niche), "i");
  if (req.query.platform) filter.platform = new RegExp(escapeRegex(req.query.platform), "i");
  if (req.query.search) filter.$text = { $search: String(req.query.search) };
  const campaigns = await populateCampaign(Campaign.find(filter).sort({ createdAt: -1 }).limit(100));
  res.json({ campaigns });
}

export async function getCampaign(req, res) {
  const campaign = await populateCampaign(Campaign.findById(req.params.id));
  if (!campaign) return res.status(404).json({ message: "Campaign not found." });
  res.json({ campaign });
}

export async function createCampaign(req, res) {
  const { title, description, niche, budget, platform, audience, requirements, deadline } = req.body;
  if (!title || !description || !niche || budget === undefined || !platform || !deadline) {
    return res.status(400).json({ message: "Complete all required campaign fields." });
  }
  if (new Date(deadline) <= new Date()) return res.status(400).json({ message: "Deadline must be in the future." });
  const brand = await Brand.findOne({ user: req.user._id });
  if (!brand) return res.status(404).json({ message: "Create a brand profile before posting a campaign." });
  const campaign = await Campaign.create({ brand: brand._id, title, description, niche, budget, platform, audience, requirements, deadline });
  res.status(201).json({ campaign: await populateCampaign(Campaign.findById(campaign._id)) });
}

export async function updateCampaign(req, res) {
  const brand = await Brand.findOne({ user: req.user._id });
  const campaign = await Campaign.findOne({ _id: req.params.id, brand: brand?._id });
  if (!campaign) return res.status(404).json({ message: "Campaign not found." });
  const allowed = ["title", "description", "niche", "budget", "platform", "audience", "requirements", "deadline", "status"];
  for (const key of allowed) if (req.body[key] !== undefined) campaign[key] = req.body[key];
  await campaign.save();
  res.json({ campaign: await populateCampaign(Campaign.findById(campaign._id)) });
}

export async function deleteCampaign(req, res) {
  const brand = await Brand.findOne({ user: req.user._id });
  const campaign = await Campaign.findOne({ _id: req.params.id, brand: brand?._id });
  if (!campaign) return res.status(404).json({ message: "Campaign not found." });
  await Promise.all([
    Application.deleteMany({ campaign: campaign._id }),
    Review.deleteMany({ campaign: campaign._id })
  ]);
  await campaign.deleteOne();
  res.json({ message: "Campaign deleted." });
}

export async function adminDeleteCampaign(req, res) {
  const campaign = await Campaign.findByIdAndDelete(req.params.id);
  if (!campaign) return res.status(404).json({ message: "Campaign not found." });
  await Promise.all([
    Application.deleteMany({ campaign: campaign._id }),
    Review.deleteMany({ campaign: campaign._id })
  ]);
  res.json({ message: "Campaign removed." });
}

export async function brandCampaigns(req, res) {
  const brand = await Brand.findOne({ user: req.user._id });
  res.json({ campaigns: brand ? await Campaign.find({ brand: brand._id }).sort({ createdAt: -1 }) : [] });
}

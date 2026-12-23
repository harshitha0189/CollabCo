import Application from "../models/Application.js";
import Creator from "../models/Creator.js";
import Brand from "../models/Brand.js";
import Campaign from "../models/Campaign.js";

export async function apply(req, res) {
  const { pitch } = req.body;
  if (!pitch?.trim()) return res.status(400).json({ message: "Add a short pitch with your application." });
  const [creator, campaign] = await Promise.all([
    Creator.findOne({ user: req.user._id }),
    Campaign.findById(req.params.campaignId)
  ]);
  if (!creator) return res.status(404).json({ message: "Creator profile not found." });
  if (!campaign || campaign.status !== "active" || campaign.deadline <= new Date()) {
    return res.status(404).json({ message: "This campaign is no longer accepting applications." });
  }
  const application = await Application.create({ campaign: campaign._id, creator: creator._id, pitch: pitch.trim() });
  res.status(201).json({ application });
}

export async function myApplications(req, res) {
  const creator = await Creator.findOne({ user: req.user._id });
  const applications = creator
    ? await Application.find({ creator: creator._id }).populate({ path: "campaign", populate: { path: "brand", populate: { path: "user", select: "name" } } }).sort({ createdAt: -1 })
    : [];
  res.json({ applications });
}

export async function campaignApplications(req, res) {
  const brand = await Brand.findOne({ user: req.user._id });
  const campaign = await Campaign.findOne({ _id: req.params.campaignId, brand: brand?._id });
  if (!campaign) return res.status(404).json({ message: "Campaign not found." });
  const applications = await Application.find({ campaign: campaign._id })
    .populate({ path: "creator", populate: { path: "user", select: "name email" } })
    .sort({ createdAt: -1 });
  res.json({ applications });
}

export async function brandApplications(req, res) {
  const brand = await Brand.findOne({ user: req.user._id });
  if (!brand) return res.json({ applications: [] });
  const campaigns = await Campaign.find({ brand: brand._id }).select("_id");
  const applications = campaigns.length
    ? await Application.find({ campaign: { $in: campaigns.map((campaign) => campaign._id) } })
      .populate("campaign", "title status")
      .populate({ path: "creator", populate: { path: "user", select: "name email" } })
      .sort({ createdAt: -1 })
    : [];
  res.json({ applications });
}

export async function updateApplication(req, res) {
  if (!["pending", "shortlisted", "accepted", "rejected"].includes(req.body.status)) {
    return res.status(400).json({ message: "Choose a valid application status." });
  }
  const brand = await Brand.findOne({ user: req.user._id });
  const application = await Application.findById(req.params.id).populate("campaign");
  if (!application || !brand || String(application.campaign.brand) !== String(brand._id)) {
    return res.status(404).json({ message: "Application not found." });
  }
  application.status = req.body.status;
  await application.save();
  res.json({ application });
}

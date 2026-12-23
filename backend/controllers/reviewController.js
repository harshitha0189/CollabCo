import Review from "../models/Review.js";
import Creator from "../models/Creator.js";
import Brand from "../models/Brand.js";
import Campaign from "../models/Campaign.js";
import Application from "../models/Application.js";
import { getDB } from "../config/db.js";

export async function createReview(req, res) {
  const { campaignId, recipientId, rating, feedback } = req.body;
  if (!Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5 || !feedback?.trim()) {
    return res.status(400).json({ message: "Provide a rating from 1–5 and written feedback." });
  }
  const campaign = await Campaign.findById(campaignId);
  if (!campaign || campaign.status !== "completed") {
    return res.status(400).json({ message: "Reviews are available after a campaign is completed." });
  }
  const [creator, brand] = await Promise.all([
    Creator.findOne({ user: req.user._id }),
    Brand.findOne({ user: req.user._id })
  ]);
  const isBrand = brand && String(campaign.brand) === String(brand._id);
  let recipient;
  if (isBrand) {
    const reviewedCreator = recipientId ? await Creator.findOne({ user: recipientId }) : null;
    const acceptedApplication = reviewedCreator && await Application.exists({
      campaign: campaign._id, creator: reviewedCreator._id, status: "accepted"
    });
    if (!acceptedApplication) {
      return res.status(403).json({ message: "You can only review creators accepted for this campaign." });
    }
    recipient = reviewedCreator.user;
  } else if (creator) {
    const acceptedApplication = await Application.exists({
      campaign: campaign._id, creator: creator._id, status: "accepted"
    });
    if (!acceptedApplication) {
      return res.status(403).json({ message: "Only accepted collaborators can leave a review." });
    }
    const campaignBrand = await Brand.findById(campaign.brand);
    if (!campaignBrand) return res.status(404).json({ message: "Brand profile not found." });
    recipient = campaignBrand.user;
  } else {
    return res.status(403).json({ message: "Only collaborators on this campaign can leave a review." });
  }
  if (String(recipient) === String(req.user._id)) return res.status(400).json({ message: "You cannot review yourself." });
  const review = await Review.create({
    campaign: campaign._id, author: req.user._id, recipient,
    rating: Number(rating), feedback: feedback.trim()
  });
  const average = getDB().prepare("SELECT AVG(rating) AS rating FROM reviews WHERE recipient = ?").get(review.recipient)?.rating || 0;
  await Promise.all([
    Creator.updateOne({ user: review.recipient }, { rating: average }),
    Brand.updateOne({ user: review.recipient }, { rating: average })
  ]);
  res.status(201).json({ review });
}

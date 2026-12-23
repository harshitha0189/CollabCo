import { createModel } from "./base.js";

export default createModel("Campaign", "campaigns", {
  fields: ["brand", "title", "description", "niche", "budget", "platform", "audience", "requirements", "deadline", "status"],
  defaults: { audience: "", requirements: "", status: "active" },
  relations: { brand: "Brand" },
  validate: (campaign) => {
    if (!campaign.title?.trim() || campaign.title.trim().length > 120 || !campaign.description || campaign.description.length > 2000) throw Object.assign(new Error("Campaign title and description are required and must fit their length limits."), { name: "ValidationError" });
    if (!campaign.niche?.trim() || !campaign.platform?.trim() || !Number.isFinite(Number(campaign.budget)) || Number(campaign.budget) < 0) throw Object.assign(new Error("Campaign niche, platform, and a non-negative budget are required."), { name: "ValidationError" });
    if (String(campaign.audience || "").length > 300 || String(campaign.requirements || "").length > 1000 || Number.isNaN(new Date(campaign.deadline).getTime())) throw Object.assign(new Error("Campaign details or deadline are invalid."), { name: "ValidationError" });
    if (!["active", "completed", "closed"].includes(campaign.status)) throw Object.assign(new Error("Choose a valid campaign status."), { name: "ValidationError" });
  }
});

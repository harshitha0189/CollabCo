import { createModel } from "./base.js";

export default createModel("Application", "applications", {
  fields: ["campaign", "creator", "pitch", "status"],
  defaults: { status: "pending" },
  relations: { campaign: "Campaign", creator: "Creator" },
  validate: (application) => {
    if (!application.pitch?.trim() || application.pitch.trim().length > 1200) throw Object.assign(new Error("Application pitch is required and must be at most 1200 characters."), { name: "ValidationError" });
    if (!["pending", "shortlisted", "accepted", "rejected"].includes(application.status)) throw Object.assign(new Error("Choose a valid application status."), { name: "ValidationError" });
  }
});

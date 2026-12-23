import { createModel } from "./base.js";
import { httpUrlValidator } from "../utils.js";

export default createModel("Creator", "creators", {
  fields: ["user", "bio", "niche", "location", "followers", "socials", "portfolio", "rating"],
  jsonFields: ["niche", "socials", "portfolio"],
  defaults: { bio: "", niche: [], location: "", followers: 0, socials: {}, portfolio: [], rating: 0 },
  relations: { user: "User" },
  validate: (creator) => {
    if (!Array.isArray(creator.niche) || !Array.isArray(creator.portfolio)) throw Object.assign(new Error("Niche and portfolio must be lists."), { name: "ValidationError" });
    if (String(creator.bio || "").length > 1000 || String(creator.location || "").length > 100) throw Object.assign(new Error("Creator profile fields exceed their maximum length."), { name: "ValidationError" });
    if (Number(creator.followers) < 0 || Number(creator.rating) < 0 || Number(creator.rating) > 5) throw Object.assign(new Error("Follower count and rating are outside their allowed range."), { name: "ValidationError" });
    const links = [...Object.values(creator.socials || {}), ...creator.portfolio.map((item) => item.url)];
    if (links.some((url) => !httpUrlValidator.validator(url))) throw Object.assign(new Error("Social and portfolio links must use HTTP or HTTPS."), { name: "ValidationError" });
    if (creator.portfolio.some((item) => String(item.title || "").length > 100)) throw Object.assign(new Error("Portfolio titles must be at most 100 characters."), { name: "ValidationError" });
  }
});

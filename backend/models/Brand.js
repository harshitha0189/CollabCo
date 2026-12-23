import { createModel } from "./base.js";
import { httpUrlValidator } from "../utils.js";

export default createModel("Brand", "brands", {
  fields: ["user", "companyName", "description", "website", "industry", "location", "rating"],
  defaults: { description: "", website: "", industry: "", location: "", rating: 0 },
  relations: { user: "User" },
  validate: (brand) => {
    if (!brand.companyName?.trim() || brand.companyName.trim().length > 100) throw Object.assign(new Error("Company name is required and must be at most 100 characters."), { name: "ValidationError" });
    if (String(brand.description || "").length > 1000) throw Object.assign(new Error("Brand description must be at most 1000 characters."), { name: "ValidationError" });
    if (!httpUrlValidator.validator(brand.website)) throw Object.assign(new Error("Website must use HTTP or HTTPS."), { name: "ValidationError" });
    if (Number(brand.rating) < 0 || Number(brand.rating) > 5) throw Object.assign(new Error("Rating must be between 0 and 5."), { name: "ValidationError" });
  }
});

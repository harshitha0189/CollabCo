import { createModel } from "./base.js";

export default createModel("Review", "reviews", {
  fields: ["campaign", "author", "recipient", "rating", "feedback"],
  relations: { campaign: "Campaign", author: "User", recipient: "User" },
  validate: (review) => {
    if (!Number.isInteger(Number(review.rating)) || Number(review.rating) < 1 || Number(review.rating) > 5) throw Object.assign(new Error("Review rating must be an integer from 1 to 5."), { name: "ValidationError" });
    if (!review.feedback?.trim() || review.feedback.trim().length > 1000) throw Object.assign(new Error("Review feedback is required and must be at most 1000 characters."), { name: "ValidationError" });
  }
});

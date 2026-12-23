import { createModel } from "./base.js";

export default createModel("User", "users", {
  fields: ["name", "email", "password", "role"],
  hidden: ["password"],
  validate: (user) => {
    if (!user.name?.trim() || user.name.trim().length > 80) throw Object.assign(new Error("Name is required and must be at most 80 characters."), { name: "ValidationError" });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email || "")) throw Object.assign(new Error("Enter a valid email address."), { name: "ValidationError" });
    if (!user.password) throw Object.assign(new Error("Password is required."), { name: "ValidationError" });
    if (!["creator", "brand", "admin"].includes(user.role)) throw Object.assign(new Error("Choose a valid account type."), { name: "ValidationError" });
  }
});

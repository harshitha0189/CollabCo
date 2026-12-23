import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Creator from "../models/Creator.js";
import Brand from "../models/Brand.js";

const makeToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });

export async function register(req, res) {
  const { name, email, password, role, companyName } = req.body;
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (!name || !email || !password || !["creator", "brand"].includes(role)) {
    return res.status(400).json({ message: "Name, valid email, password, and account type are required." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return res.status(400).json({ message: "Enter a valid email address." });
  }
  if (password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters." });
  if (role === "brand" && !companyName?.trim()) {
    return res.status(400).json({ message: "Company name is required for brand accounts." });
  }
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) return res.status(409).json({ message: "An account with this email already exists." });
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: await bcrypt.hash(password, 12),
    role
  });
  if (role === "creator") await Creator.create({ user: user._id });
  else await Brand.create({ user: user._id, companyName: companyName.trim() });
  res.status(201).json({ token: makeToken(user), user: { id: user._id, name: user.name, email: user.email, role } });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  const user = await User.findOne({ email: normalizedEmail }).select("+password");
  if (!user || !(await bcrypt.compare(password || "", user.password))) {
    return res.status(401).json({ message: "Email or password is incorrect." });
  }
  res.json({ token: makeToken(user), user: { id: user._id, name: user.name, email: user.email, role: user.role } });
}

export function currentUser(req, res) {
  res.json({ user: { id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role } });
}

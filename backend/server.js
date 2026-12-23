import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { connectDB } from "./config/db.js";
import api from "./routes/api.js";
import { errorHandler, notFound } from "./middleware/errors.js";

if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is required.");
const app = express();
app.use(helmet());
const clientOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use(cors({ origin: clientOrigins }));
app.use(express.json({ limit: "1mb" }));
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api", api);
app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 5001;
connectDB().then(() => app.listen(port, () => console.log(`CollabCo API listening on ${port}`)))
  .catch((error) => { console.error("Could not start API:", error.message); process.exit(1); });

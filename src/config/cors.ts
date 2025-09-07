import cors from "cors";
import { env } from "./env.js";

export const corsMiddleware = cors({
  origin: env.corsOrigin.split(",").map((s) => s.trim()),
  credentials: true,
});

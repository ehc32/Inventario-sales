import { RateLimiterMemory } from "rate-limiter-flexible";
import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";

const limiter = new RateLimiterMemory({
  points: env.rateLimitPoints,
  duration: env.rateLimitDuration
});

export function rateLimit(req: Request, res: Response, next: NextFunction) {
  limiter.consume(req.ip).then(() => next()).catch(() => {
    res.status(429).json({ message: "Too many requests" });
  });
}

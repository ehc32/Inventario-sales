import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function signAccessToken(user: { id: string; role: string }) {
  return jwt.sign({ role: user.role }, env.jwtAccessSecret, { subject: user.id, expiresIn: env.jwtAccessExpires });
}

export function signRefreshToken(user: { id: string; role: string }) {
  return jwt.sign({ role: user.role }, env.jwtRefreshSecret, { subject: user.id, expiresIn: env.jwtRefreshExpires });
}

export function verifyRefreshToken(token: string) {
  return jwt.verify(token, env.jwtRefreshSecret) as any;
}

import { z } from "zod";

export const registerSchema = z.object({
  username: z.string().min(3),
  email: z.string().email(),
  fullname: z.string().min(3),
  password: z.string().min(8)
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export const refreshSchema = z.object({
  refreshToken: z.string()
});

export const emailSchema = z.object({ email: z.string().email() });
export const resetSchema = z.object({ token: z.string(), password: z.string().min(8) });

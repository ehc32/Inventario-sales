import { Router } from "express";
import { validate } from "../../utils/validate.js";
import { authJwt } from "../../middlewares/authJwt.js";
import { registerSchema, loginSchema, refreshSchema, emailSchema, resetSchema } from "./schemas.js";
import {
  registerUser,
  verifyEmail,
  login,
  refresh,
  forgotPassword,
  resetPassword,
  me,
} from "./service.js";

/**
 * @openapi
 * /auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a new user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/User'
 *     responses:
 *       201: { description: Created }
 */
/**
 * @openapi
 * /auth/verify-email:
 *   post:
 *     tags: [Auth]
 *     summary: Verify email with token
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login and get tokens
 * /auth/refresh:
 *   post:
 *     tags: [Auth]
 *     summary: Refresh access token
 * /auth/forgot-password:
 *   post:
 *     tags: [Auth]
 *     summary: Create password reset token
 * /auth/reset-password:
 *   post:
 *     tags: [Auth]
 *     summary: Reset password with token
 * /auth/me:
 *   get:
 *     tags: [Auth]
 *     security: [{ BearerAuth: [] }]
 *     summary: Get current user profile
 */
const router = Router();

router.post("/register", validate(registerSchema), async (req, res, next) => {
  try {
    const result = await registerUser(req.body);
    res
      .status(201)
      .json({
        message: "Registered. Verify your email.",
        verificationToken: result.verificationToken,
      });
  } catch (e) {
    next(e);
  }
});

router.post(
  "/verify-email",
  validate(resetSchema.pick({ token: true })),
  async (req, res, next) => {
    try {
      await verifyEmail(req.body.token);
      res.json({ message: "Email verified" });
    } catch (e) {
      next(e);
    }
  },
);

router.post("/login", validate(loginSchema), async (req, res, next) => {
  try {
    const tokens = await login(req.body);
    res.json(tokens);
  } catch (e) {
    next(e);
  }
});

router.post("/refresh", validate(refreshSchema), async (req, res, next) => {
  try {
    const token = await refresh(req.body.refreshToken);
    res.json(token);
  } catch (e) {
    next(e);
  }
});

router.post("/forgot-password", validate(emailSchema), async (req, res, next) => {
  try {
    const result = await forgotPassword(req.body.email);
    res.json({
      message: "If the email exists, a reset token was created.",
      ...(typeof result === "object" ? result : {}),
    });
  } catch (e) {
    next(e);
  }
});

router.post("/reset-password", validate(resetSchema), async (req, res, next) => {
  try {
    await resetPassword(req.body.token, req.body.password);
    res.json({ message: "Password updated" });
  } catch (e) {
    next(e);
  }
});

router.get("/me", authJwt, async (req, res) => {
  const user = await me((req as any).user.id);
  res.json(user);
});

export default router;

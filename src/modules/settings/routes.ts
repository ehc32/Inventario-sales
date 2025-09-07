import { Router } from "express";
import { prisma } from "../../config/db.js";
import { authJwt } from "../../middlewares/authJwt.js";
import { requireRoles } from "../../middlewares/rbac.js";

/**
 * @openapi
 * /settings:
 *   get:
 *     tags: [Settings]
 *     summary: Get public settings
 */
const router = Router();

router.get("/", async (_req, res) => {
  const settings = await prisma.settings.findFirst();
  res.json(settings);
});

router.put("/", authJwt, requireRoles("ADMIN"), async (req, res) => {
  const first = await prisma.settings.findFirst();
  const settings = first
    ? await prisma.settings.update({ where: { id: first.id }, data: req.body })
    : await prisma.settings.create({ data: req.body });
  res.json(settings);
});

export default router;

import { Router } from "express";
import { prisma } from "../../config/db.js";
import { authJwt } from "../../middlewares/authJwt.js";
import { requireRoles } from "../../middlewares/rbac.js";

/**
 * @openapi
 * /logs:
 *   get:
 *     tags: [Logs]
 *     security: [{ BearerAuth: [] }]
 */
const router = Router();
router.use(authJwt, requireRoles("ADMIN","SUPERVISOR"));

router.get("/", async (_req, res) => {
  res.json(await prisma.activityLog.findMany({ orderBy: { date: "desc" }, include: { user: true } }));
});

export default router;

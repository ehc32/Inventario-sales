import { Router } from "express";
import { prisma } from "../../config/db.js";
import { authJwt } from "../../middlewares/authJwt.js";
import { requireRoles } from "../../middlewares/rbac.js";
import { parsePagination } from "../../utils/pagination.js";

/**
 * @openapi
 * /users:
 *   get:
 *     tags: [Users]
 *     security: [{ BearerAuth: [] }]
 *     summary: List users (ADMIN only)
 */
const router = Router();
router.use(authJwt, requireRoles("ADMIN"));

router.get("/", async (req, res) => {
  const { skip, take } = parsePagination(req.query);
  const [items, total] = await Promise.all([
    prisma.user.findMany({ skip, take, orderBy: { createdAt: "desc" }, select: { id: true, username: true, email: true, fullname: true, role: true, status: true, lastSeen: true } }),
    prisma.user.count()
  ]);
  res.json({ items, total });
});

router.post("/", async (req, res) => {
  const user = await prisma.user.create({ data: req.body });
  res.status(201).json(user);
});

router.get("/:id", async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!user) return res.status(404).json({ message: "Not found" });
  res.json(user);
});

router.put("/:id", async (req, res) => {
  const user = await prisma.user.update({ where: { id: req.params.id }, data: req.body });
  res.json(user);
});

router.delete("/:id", async (req, res) => {
  await prisma.user.delete({ where: { id: req.params.id } });
  res.status(204).end();
});

// Desactivar (suspender) un usuario
router.post("/:id/deactivate", async (req, res) => {
  const user = await prisma.user.update({ where: { id: req.params.id }, data: { status: "SUSPENDED" } });
  res.json(user);
});

export default router;

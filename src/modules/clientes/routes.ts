import { Router } from "express";
import { prisma } from "../../config/db.js";
import { authJwt } from "../../middlewares/authJwt.js";
import { requireRoles } from "../../middlewares/rbac.js";

/**
 * @openapi
 * /clientes:
 *   get:
 *     tags: [Clients]
 *     security: [{ BearerAuth: [] }]
 */
const router = Router();
router.use(authJwt);

router.get("/", async (_req, res) => {
  res.json(await prisma.cliente.findMany({ orderBy: { nombre: "asc" } }));
});

router.post("/", requireRoles("ADMIN","SUPERVISOR","VENDEDOR"), async (req, res) => {
  const c = await prisma.cliente.create({ data: req.body });
  res.status(201).json(c);
});

router.get("/:id", async (req, res) => {
  const c = await prisma.cliente.findUnique({ where: { id: req.params.id } });
  if (!c) return res.status(404).json({ message: "Not found" });
  res.json(c);
});

router.put("/:id", requireRoles("ADMIN","SUPERVISOR"), async (req, res) => {
  const c = await prisma.cliente.update({ where: { id: req.params.id }, data: req.body });
  res.json(c);
});

router.delete("/:id", requireRoles("ADMIN"), async (req, res) => {
  await prisma.cliente.delete({ where: { id: req.params.id } });
  res.status(204).end();
});

export default router;

import { Router } from "express";
import { prisma } from "../../config/db.js";
import { authJwt } from "../../middlewares/authJwt.js";
import { requireRoles } from "../../middlewares/rbac.js";

/**
 * @openapi
 * /turnos/apertura:
 *   post:
 *     tags: [Shifts]
 *     summary: Open a shift (tracked via logs or external logic)
 */
const router = Router();
router.use(authJwt);

router.post("/cierre", requireRoles("ADMIN","SUPERVISOR"), async (req, res) => {
  const { totalVentas, pagos, saldoFinalCaja } = req.body;
  const user = (req as any).user;
  const cierre = await prisma.entregaTurno.create({ data: { usuarioId: user.id, totalVentas, pagos, saldoFinalCaja } });
  await prisma.activityLog.create({ data: { description: `Shift closed by ${user.id}`, type: "TURNO_CERRADO", userId: user.id } });
  res.status(201).json(cierre);
});

router.get("/", requireRoles("ADMIN","SUPERVISOR"), async (_req, res) => {
  res.json(await prisma.entregaTurno.findMany({ orderBy: { createdAt: "desc" }, include: { usuario: true } }));
});

export default router;

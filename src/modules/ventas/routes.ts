import { Router } from "express";
import { prisma } from "../../config/db.js";
import { authJwt } from "../../middlewares/authJwt.js";
import { requirePermissions } from "../../middlewares/permissions.js";
import { Permissions } from "../../auth/permissions.js";
import { parsePagination, buildPageMeta } from "../../utils/pagination.js";
import { ApiResponse } from "../../utils/response.js";

/**
 * @openapi
 * /ventas:
 *   post:
 *     tags: [Sales]
 *     security: [{ BearerAuth: [] }]
 *     summary: Create a sale with cart items and update stock in a transaction
 *   get:
 *     tags: [Sales]
 *     security: [{ BearerAuth: [] }]
 *     summary: List sales (ADMIN, SUPERVISOR)
 */
const router = Router();
router.use(authJwt);

router.post("/", requirePermissions(Permissions.VentasCreate), async (req, res, next) => {
  const user = (req as any).user;
  const { clienteId, items, descuento = 0, paymentMethod, cashAmount, transferAmount, transferRef, warehouseId, tipo = "TICKET", serie } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Items required" });
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      // Validate stock and total
      let total = 0;
      for (const it of items) {
        const prod = await tx.producto.findUnique({ where: { id: it.productoId } });
        if (!prod) throw Object.assign(new Error("Product not found"), { status: 400 });
        if (prod.stock < it.cantidad) throw Object.assign(new Error(`Insufficient stock for ${prod.nombre}`), { status: 400 });
        total += Number(it.precioUnitario) * Number(it.cantidad);
      }
      total = total - Number(descuento || 0);

      // Create sale
      const venta = await tx.venta.create({
        data: {
          clienteId: clienteId || null,
          vendedorId: user.id,
          warehouseId: warehouseId || null,
          descuento,
          valorTotal: total,
          paymentMethod,
          cashAmount: cashAmount || null,
          transferAmount: transferAmount || null,
          transferRef: transferRef || null,
          tipo,
          serie: serie || null
        }
      });

      // Details + stock update
      for (const it of items) {
        await tx.ventaDetalle.create({
          data: {
            ventaId: venta.id,
            productoId: it.productoId,
            cantidad: it.cantidad,
            precioUnitario: it.precioUnitario,
            subtotal: Number(it.precioUnitario) * Number(it.cantidad)
          }
        });
        const prod = await tx.producto.update({
          where: { id: it.productoId },
          data: { stock: { decrement: it.cantidad } }
        });

        // Stock por bodega si aplica
        if (warehouseId) {
          await tx.productStock.upsert({
            where: { productoId_warehouseId: { productoId: it.productoId, warehouseId } },
            update: { stock: { decrement: it.cantidad } },
            create: { productoId: it.productoId, warehouseId, stock: 0 }
          });
          await tx.stockMovement.create({ data: { productoId: it.productoId, warehouseId, type: "OUT", quantity: it.cantidad, reference: `venta:${venta.id}` } });
        }

        if (prod.stock - it.cantidad <= prod.reorderLevel) {
          await tx.activityLog.create({
            data: { description: `LOW_STOCK ${prod.nombre} stock=${prod.stock - it.cantidad}`, type: "LOW_STOCK", userId: user.id }
          });
        }
      }

      await tx.activityLog.create({
        data: { description: `Sale ${venta.id} registered`, type: "VENTA_REGISTRADA", userId: user.id }
      });

      return venta;
    });

    res.status(201).json(ApiResponse.created(result));
  } catch (e) { next(e); }
});

router.get("/", requirePermissions(Permissions.VentasList), async (req, res) => {
  const { skip, take, page, pageSize } = parsePagination(req.query);
  const [items, total] = await Promise.all([
    prisma.venta.findMany({ skip, take, orderBy: { createdAt: "desc" }, include: { detalles: true, cliente: true, vendedor: true } }),
    prisma.venta.count()
  ]);
  const meta = buildPageMeta(total, page, pageSize);
  res.json(ApiResponse.paginated(items, meta));
});

/**
 * @openapi
 * /ventas/{id}/ticket:
 *   get:
 *     tags: [Sales]
 *     security: [{ BearerAuth: [] }]
 *     summary: Get sale ticket HTML
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 */
// Simple HTML ticket rendering
router.get("/:id/ticket", requirePermissions(Permissions.VentasTicket), async (req, res) => {
  const v = await prisma.venta.findUnique({ where: { id: req.params.id }, include: { detalles: { include: { producto: true } }, cliente: true, vendedor: true } });
  if (!v) return res.status(404).send("Not found");
  const lines = v.detalles.map(d => `<tr><td>${d.producto.nombre}</td><td>${d.cantidad}</td><td>${Number(d.precioUnitario).toFixed(2)}</td><td>${Number(d.subtotal).toFixed(2)}</td></tr>`).join("");
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>body{font-family:monospace}table{width:100%}td{padding:2px}</style></head><body>
  <h3>${v.tipo} ${v.serie ?? ''} ${v.numero ?? ''}</h3>
  <div>Fecha: ${new Date(v.createdAt).toLocaleString()}</div>
  <div>Cliente: ${v.cliente?.nombre ?? 'Consumidor final'}</div>
  <hr/>
  <table><tbody>${lines}</tbody></table>
  <hr/>
  <div>Total: <b>${Number(v.valorTotal).toFixed(2)}</b></div>
  </body></html>`;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.send(html);
});

export default router;

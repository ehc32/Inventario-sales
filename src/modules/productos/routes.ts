import { Router } from "express";
import { prisma } from "../../config/db.js";
import { authJwt } from "../../middlewares/authJwt.js";
import { requirePermissions } from "../../middlewares/permissions.js";
import { Permissions } from "../../auth/permissions.js";
import { validate } from "../../utils/validate.js";
import { categoriaSchema, unidadSchema, productoSchema, barcodeSchema } from "./schemas.js";
import { parsePagination, buildPageMeta } from "../../utils/pagination.js";
import { ApiResponse } from "../../utils/response.js";
import bwipjs from "bwip-js";

/**
 * @openapi
 * /productos/by-barcode/{code}:
 *   get:
 *     tags: [Products]
 *     summary: Get product by barcode
 */
/**
 * @openapi
 * /productos:
 *   get:
 *     tags: [Products]
 *     security: [{ BearerAuth: [] }]
 *     summary: List products
 *   post:
 *     tags: [Products]
 *     security: [{ BearerAuth: [] }]
 *     summary: Create product (ADMIN, SUPERVISOR)
 * /productos/{id}:
 *   get:
 *     tags: [Products]
 *     security: [{ BearerAuth: [] }]
 *     summary: Get product by id
 *   put:
 *     tags: [Products]
 *     security: [{ BearerAuth: [] }]
 *     summary: Update product (ADMIN, SUPERVISOR)
 *   delete:
 *     tags: [Products]
 *     security: [{ BearerAuth: [] }]
 *     summary: Delete product (ADMIN)
 * /productos/barcodes:
 *   post:
 *     tags: [Products]
 *     security: [{ BearerAuth: [] }]
 *     summary: Add product barcode (ADMIN, SUPERVISOR)
 * /productos/categorias:
 *   get:
 *     tags: [Products]
 *     security: [{ BearerAuth: [] }]
 *     summary: List categories
 *   post:
 *     tags: [Products]
 *     security: [{ BearerAuth: [] }]
 *     summary: Create category (ADMIN, SUPERVISOR)
 * /productos/unidades:
 *   get:
 *     tags: [Products]
 *     security: [{ BearerAuth: [] }]
 *     summary: List units
 *   post:
 *     tags: [Products]
 *     security: [{ BearerAuth: [] }]
 *     summary: Create unit (ADMIN, SUPERVISOR)
 */
const router = Router();

// Categories
router.get("/categorias", authJwt, requirePermissions(Permissions.CategoriasRead), async (_req, res) => {
  const items = await prisma.categoria.findMany({ orderBy: { nombre: "asc" } });
  res.json(ApiResponse.success(items));
});
router.post("/categorias", authJwt, requirePermissions(Permissions.CategoriasCreate), validate(categoriaSchema), async (req, res, next) => {
  try {
    const cat = await prisma.categoria.create({ data: req.body });
    res.status(201).json(ApiResponse.created(cat));
  } catch (e) { next(e); }
});

// Units
router.get("/unidades", authJwt, requirePermissions(Permissions.UnidadesRead), async (_req, res) => {
  const items = await prisma.unidadMedida.findMany({ orderBy: { nombre: "asc" } });
  res.json(ApiResponse.success(items));
});
router.post("/unidades", authJwt, requirePermissions(Permissions.UnidadesCreate), validate(unidadSchema), async (req, res, next) => {
  try {
    const unit = await prisma.unidadMedida.create({ data: req.body });
    res.status(201).json(ApiResponse.created(unit));
  } catch (e) { next(e); }
});

// Products
router.get("/", authJwt, requirePermissions(Permissions.ProductosRead), async (req, res) => {
  const { skip, take, page, pageSize } = parsePagination(req.query);
  const [items, total] = await Promise.all([
    prisma.producto.findMany({ skip, take, include: { categoria: true, unidad: true }, orderBy: { createdAt: "desc" } }),
    prisma.producto.count()
  ]);
  const meta = buildPageMeta(total, page, pageSize);
  res.json(ApiResponse.paginated(items, meta));
});

router.post("/", authJwt, requirePermissions(Permissions.ProductosCreate), validate(productoSchema), async (req, res, next) => {
  try {
    const product = await prisma.producto.create({ data: req.body });
    await prisma.activityLog.create({ data: { description: `Product ${product.nombre} created`, type: "PRODUCT_CREATE" } });
    res.status(201).json(ApiResponse.created(product));
  } catch (e) { next(e); }
});

router.get("/:id", authJwt, requirePermissions(Permissions.ProductosRead), async (req, res) => {
  const p = await prisma.producto.findUnique({ where: { id: req.params.id }, include: { barcodes: true } });
  if (!p) return res.status(404).json({ message: "Not found" });
  res.json(ApiResponse.success(p));
});

router.put("/:id", authJwt, requirePermissions(Permissions.ProductosUpdate), async (req, res, next) => {
  try {
    const p = await prisma.producto.update({ where: { id: req.params.id }, data: req.body });
    res.json(ApiResponse.success(p, "Updated"));
  } catch (e) { next(e); }
});

router.delete("/:id", authJwt, requirePermissions(Permissions.ProductosDelete), async (req, res, next) => {
  try {
    await prisma.producto.delete({ where: { id: req.params.id } });
    res.status(204).json(ApiResponse.noContent());
  } catch (e) { next(e); }
});

// Barcodes
router.post("/barcodes", authJwt, requirePermissions(Permissions.BarcodesCreate), validate(barcodeSchema), async (req, res, next) => {
  try {
    const b = await prisma.productoBarcode.create({ data: req.body });
    res.status(201).json(ApiResponse.created(b));
  } catch (e) { next(e); }
});

router.get("/by-barcode/:code", authJwt, async (req, res) => {
  const b = await prisma.productoBarcode.findUnique({ where: { barcode: req.params.code }, include: { producto: true } });
  if (!b) return res.status(404).json({ message: "Not found" });
  res.json(b.producto);
});

/**
 * @openapi
 * /productos/{id}/label:
 *   get:
 *     tags: [Products]
 *     security: [{ BearerAuth: [] }]
 *     summary: Generate product barcode label image
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: sym
 *         schema: { type: string, enum: [EAN13, CODE128, QR] }
 *       - in: query
 *         name: fmt
 *         schema: { type: string, enum: [png, svg] }
 */
// Product label: barcode image
router.get("/:id/label", authJwt, requirePermissions(Permissions.ProductsLabel), async (req, res) => {
  const { sym = "EAN13", fmt = "png", text } = req.query as any;
  const prod = await prisma.producto.findUnique({ where: { id: req.params.id } });
  if (!prod) return res.status(404).json({ message: "Not found" });
  const barcodeText = text || prod.gtin || prod.sku;
  if (!barcodeText) return res.status(400).json({ message: "Product has no GTIN/SKU and no text provided" });
  try {
    // Normalize symbology and validate basics
    const symUpper = String(sym).toUpperCase();
    const symMap: Record<string, string> = { EAN13: "ean13", CODE128: "code128", QR: "qrcode", QRCODE: "qrcode" };
    const bcid = symMap[symUpper] ?? String(sym).toLowerCase();

    if (bcid === "ean13" && !/^[0-9]{12,13}$/.test(String(barcodeText))) {
      return res.status(400).json({ message: "EAN13 requires 12 or 13 numeric digits. Pass ?text=##########" });
    }
    if (String(fmt).toLowerCase() !== "png") {
      return res.status(400).json({ message: "Only png is supported in this endpoint" });
    }

    const png = await bwipjs.toBuffer({ bcid, text: String(barcodeText), scale: 3, height: 10, includetext: true });
    res.setHeader("Content-Type", "image/png");
    res.end(png);
  } catch (e) {
    res.status(400).json({ message: "Unsupported symbology or rendering error" });
  }
});

export default router;

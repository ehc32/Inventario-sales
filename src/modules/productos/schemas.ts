import { z } from "zod";

export const categoriaSchema = z.object({
  nombre: z.string().min(1),
  descripcion: z.string().optional()
});

export const unidadSchema = z.object({
  nombre: z.string().min(1),
  abreviatura: z.string().min(1)
});

export const productoSchema = z.object({
  nombre: z.string().min(1),
  descripcion: z.string().optional(),
  categoriaId: z.string().min(1),
  unidadId: z.string().min(1),
  sku: z.string().min(1),
  gtin: z.string().optional(),
  precio: z.coerce.number().nonnegative(),
  stock: z.coerce.number().int().nonnegative(),
  reorderLevel: z.coerce.number().int().nonnegative()
});

export const barcodeSchema = z.object({
  productoId: z.string().min(1),
  barcode: z.string().min(1),
  barcodeType: z.string().min(1)
});

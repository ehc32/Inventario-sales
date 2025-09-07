import swaggerJsdoc from "swagger-jsdoc";

export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: "3.1.0",
    info: {
      title: "Inventory & Sales API",
      version: "1.0.0",
      description: "Inventory, sales, shifts and users management API for SMEs."
    },
    components: {
      securitySchemes: {
        BearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT"
        }
      },
      schemas: {
        User: {
          type: "object",
          properties: {
            id: { type: "string" },
            username: { type: "string" },
            email: { type: "string" },
            fullname: { type: "string" },
            role: { type: "string", enum: ["ADMIN", "SUPERVISOR", "VENDEDOR"] },
            status: { type: "string", enum: ["PENDING", "ACTIVE", "SUSPENDED"] }
          }
        },
        Producto: {
          type: "object",
          properties: {
            id: { type: "string" },
            nombre: { type: "string" },
            descripcion: { type: "string" },
            sku: { type: "string" },
            gtin: { type: "string" },
            precio: { type: "number" },
            stock: { type: "integer" },
            reorderLevel: { type: "integer" }
          }
        },
        Cliente: {
          type: "object",
          properties: {
            id: { type: "string" },
            nombre: { type: "string" },
            identificacion: { type: "string" },
            correo: { type: "string" },
            telefono: { type: "string" }
          }
        },
        VentaItemInput: {
          type: "object",
          properties: {
            productoId: { type: "string" },
            cantidad: { type: "integer" },
            precioUnitario: { type: "number" }
          },
          required: ["productoId", "cantidad", "precioUnitario"]
        },
        VentaInput: {
          type: "object",
          properties: {
            clienteId: { type: "string" },
            items: { type: "array", items: { $ref: "#/components/schemas/VentaItemInput" } },
            descuento: { type: "number", default: 0 },
            paymentMethod: { type: "string", enum: ["CASH", "TRANSFER", "MIXED"] },
            cashAmount: { type: "number" },
            transferAmount: { type: "number" },
            transferRef: { type: "string" }
          },
          required: ["items", "paymentMethod"]
        }
      }
    },
    security: [{ BearerAuth: [] }],
    tags: [
      { name: "Auth" },
      { name: "Users" },
      { name: "Settings" },
      { name: "Products" },
      { name: "Clients" },
      { name: "Sales" },
      { name: "Shifts" },
      { name: "Logs" },
      { name: "Warehouses" }
    ]
  },
  apis: ["./src/modules/**/*.ts"]
});

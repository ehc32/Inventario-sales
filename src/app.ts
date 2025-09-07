import express from "express";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./docs/swagger.js";
import { httpLogger } from "./middlewares/logger.js";
import { corsMiddleware } from "./config/cors.js";
import { rateLimit } from "./middlewares/rateLimit.js";
import { errorHandler } from "./middlewares/errorHandler.js";

import authRoutes from "./modules/auth/routes.js";
import userRoutes from "./modules/users/routes.js";
import settingsRoutes from "./modules/settings/routes.js";
import productRoutes from "./modules/productos/routes.js";
import clientRoutes from "./modules/clientes/routes.js";
import salesRoutes from "./modules/ventas/routes.js";
import shiftRoutes from "./modules/turnos/routes.js";
import logRoutes from "./modules/logs/routes.js";

const app = express();

app.use(helmet());
app.use(rateLimit);
app.use(corsMiddleware);
app.use(express.json());
app.use(httpLogger);

// Docs
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get("/docs.json", (_req, res) => res.json(swaggerSpec));

// Routes
app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/settings", settingsRoutes);
app.use("/productos", productRoutes);
app.use("/clientes", clientRoutes);
app.use("/ventas", salesRoutes);
app.use("/turnos", shiftRoutes);
app.use("/logs", logRoutes);

// Health
app.get("/health", (_req, res) => res.json({ status: "ok" }));

// Errors
app.use(errorHandler);

export default app;

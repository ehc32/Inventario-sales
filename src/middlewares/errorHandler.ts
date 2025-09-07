import { ZodError } from "zod";
import type { NextFunction, Request, Response } from "express";
import { Prisma } from "@prisma/client";

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
	// Zod validation errors
	if (err instanceof ZodError) {
		return res.status(400).json({ status: 400, message: "Validation error", data: err.errors });
	}

	let status = err.status || 500;
	let message = err.message || "Internal Server Error";
	let data: any = undefined;

	// Prisma known request errors
	if (err instanceof Prisma.PrismaClientKnownRequestError) {
		switch (err.code) {
			case "P2002": {
				status = 409; // Conflict
				const target = (err.meta?.target as string[]) || [];
				let friendly = "Unique constraint failed";
				if (target.includes("username")) friendly = "Username already exists";
				else if (target.includes("email")) friendly = "Email already exists";
				else if (target.includes("abreviatura")) friendly = "Unit abbreviation already exists";
				else if (target.includes("sku")) friendly = "SKU already exists";
				else if (target.includes("gtin")) friendly = "GTIN already exists";
				else if (target.includes("barcode")) friendly = "Barcode already exists";
				else if (target.includes("identificacion")) friendly = "Client identification already exists";
				message = friendly;
				data = { code: err.code, target };
				break;
			}
			case "P2025": {
				status = 404;
				message = "Record not found";
				data = { code: err.code };
				break;
			}
			default: {
				data = { code: err.code };
				break;
			}
		}
	}

	// JWT errors (optional nicer messages)
	if (err.name === "JsonWebTokenError") {
		status = 401;
		message = "Invalid token";
	}
	if (err.name === "TokenExpiredError") {
		status = 401;
		message = "Token expired";
	}

	return res.status(status).json({ status, message, data });
}

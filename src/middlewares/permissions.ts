import type { Request, Response, NextFunction } from "express";
import { ROLE_PERMISSIONS, type Permission } from "../auth/permissions.js";

export function requirePermissions(...required: Permission[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user as { id: string; role: string } | undefined;
    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const rolePermissions = ROLE_PERMISSIONS[user.role] ?? [];
    const hasAll = required.every((perm) => rolePermissions.includes(perm));
    if (!hasAll) {
      return res.status(403).json({ message: "Forbidden: missing permission" });
    }

    next();
  };
}



import { Request, Response, NextFunction } from "express";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  // Dev stub (replace with Keycloak JWT validation later)
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: "unauthorized" });
  next();
}



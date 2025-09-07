import { Request, Response, NextFunction } from "express";
import { createRemoteJWKSet, jwtVerify, JWTPayload } from "jose";
import type { CanActivate, ExecutionContext } from "@nestjs/common";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: "unauthorized" });
  next();
}

export async function verifyJwt(token: string): Promise<JWTPayload & { realm_access?: { roles?: string[] } }> {
  const issuer = process.env.KEYCLOAK_URL?.replace(/\/?$/, "/realms/" + (process.env.KEYCLOAK_REALM || "Hitec"));
  if (!issuer) throw new Error("KEYCLOAK_URL not set");
  const jwks = createRemoteJWKSet(new URL(issuer + "/protocol/openid-connect/certs"));
  const { payload } = await jwtVerify(token, jwks, { issuer });
  return payload;
}

export function Roles(...roles: string[]) {
  return function (_target: unknown, _key?: string | symbol, descriptor?: PropertyDescriptor) {
    if (!descriptor) return;
    Reflect.defineMetadata("roles", roles, descriptor.value);
  };
}

export class RolesGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>();
    const auth = req.headers.authorization;
    if (!auth?.startsWith("Bearer ")) return false;
    const payload = await verifyJwt(auth.slice(7));
    const handler = context.getHandler();
    const required: string[] = Reflect.getMetadata("roles", handler) || [];
    if (required.length === 0) return true;
    const realmAccess = (payload as any).realm_access as { roles?: string[] } | undefined;
    const userRoles: string[] = Array.isArray(realmAccess?.roles) ? realmAccess!.roles! : [];
    return required.some(r => userRoles.includes(r));
  }
}

export function injectProjectRls(req: Request, projectUid?: string) {
  if (projectUid) req.headers["x-project-uid"] = projectUid;
}



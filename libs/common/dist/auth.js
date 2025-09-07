import { createRemoteJWKSet, jwtVerify } from "jose";
export function requireAuth(req, res, next) {
    const auth = req.headers.authorization;
    if (!auth)
        return res.status(401).json({ error: "unauthorized" });
    next();
}
export async function verifyJwt(token) {
    const issuer = process.env.KEYCLOAK_URL?.replace(/\/?$/, "/realms/" + (process.env.KEYCLOAK_REALM || "Hitec"));
    if (!issuer)
        throw new Error("KEYCLOAK_URL not set");
    const jwks = createRemoteJWKSet(new URL(issuer + "/protocol/openid-connect/certs"));
    const { payload } = await jwtVerify(token, jwks, { issuer });
    return payload;
}
export function Roles(...roles) {
    return function (_target, _key, descriptor) {
        if (!descriptor)
            return;
        Reflect.defineMetadata("roles", roles, descriptor.value);
    };
}
export class RolesGuard {
    async canActivate(context) {
        const req = context.switchToHttp().getRequest();
        const auth = req.headers.authorization;
        if (!auth?.startsWith("Bearer "))
            return false;
        const payload = await verifyJwt(auth.slice(7));
        const handler = context.getHandler();
        const required = Reflect.getMetadata("roles", handler) || [];
        if (required.length === 0)
            return true;
        const realmAccess = payload.realm_access;
        const userRoles = Array.isArray(realmAccess?.roles) ? realmAccess.roles : [];
        return required.some(r => userRoles.includes(r));
    }
}
export function injectProjectRls(req, projectUid) {
    if (projectUid)
        req.headers["x-project-uid"] = projectUid;
}

import { Request, Response, NextFunction } from "express";
import { JWTPayload } from "jose";
import type { CanActivate, ExecutionContext } from "@nestjs/common";
export declare function requireAuth(req: Request, res: Response, next: NextFunction): Response<any, Record<string, any>> | undefined;
export declare function verifyJwt(token: string): Promise<JWTPayload & {
    realm_access?: {
        roles?: string[];
    };
}>;
export declare function Roles(...roles: string[]): (_target: unknown, _key?: string | symbol, descriptor?: PropertyDescriptor) => void;
export declare class RolesGuard implements CanActivate {
    canActivate(context: ExecutionContext): Promise<boolean>;
}
export declare function injectProjectRls(req: Request, projectUid?: string): void;

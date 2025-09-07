import { NestInterceptor, ExecutionContext, CallHandler } from "@nestjs/common";
import { Observable } from "rxjs";
export declare const AUDIT_EVENT = "AUDIT_EVENT";
export declare function Audit(event: string): import("@nestjs/common").CustomDecorator<string>;
export declare class AuditInterceptor implements NestInterceptor {
    intercept(context: ExecutionContext, next: CallHandler): Observable<any>;
}

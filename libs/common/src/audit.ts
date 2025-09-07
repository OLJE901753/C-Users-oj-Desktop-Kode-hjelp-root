import { SetMetadata, Injectable, NestInterceptor, ExecutionContext, CallHandler } from "@nestjs/common";
import { Observable, tap } from "rxjs";
import { nats } from "./nats";

export const AUDIT_EVENT = "AUDIT_EVENT";
export function Audit(event: string) {
  return SetMetadata(AUDIT_EVENT, event);
}

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const event: string | undefined = Reflect.getMetadata(AUDIT_EVENT, context.getHandler());
    const start = Date.now();
    return next.handle().pipe(
      tap(async (data) => {
        if (!event) return;
        const conn = await nats();
        const payload = {
          event,
          method: req?.method,
          path: req?.url,
          user: req?.user?.sub,
          duration_ms: Date.now() - start,
          data: data ?? null,
          at: new Date().toISOString(),
        };
        try { console.log(JSON.stringify({ audit: payload })); } catch {}
        conn.publish("audit.events", new TextEncoder().encode(JSON.stringify(payload)));
      })
    );
  }
}



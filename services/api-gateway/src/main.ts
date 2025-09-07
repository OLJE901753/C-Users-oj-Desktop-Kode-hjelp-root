import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import helmet from 'helmet';
import { AuditInterceptor } from '@common';
import type { Request, Response, NextFunction } from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(helmet());
  app.enableCors({ origin: [/localhost:3000$/], credentials: true });
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; img-src 'self' data: blob:; connect-src 'self' http: https:; script-src 'self'; style-src 'self' 'unsafe-inline';",
    );
    res.setHeader(
      'Strict-Transport-Security',
      'max-age=15552000; includeSubDomains',
    );
    next();
  });
  app.useGlobalInterceptors(new AuditInterceptor());
  await app.listen(4000);
}
bootstrap();

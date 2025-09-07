import { Controller, Get, Req } from '@nestjs/common';
import type { Request } from 'express';

@Controller('auth')
export class AuthController {
  @Get('me')
  me(@Req() req: Request) {
    return {
      sub: (req as any).user?.sub,
      roles: (req as any).user?.roles ?? [],
    };
  }

  @Get('roles')
  roles(@Req() req: Request) {
    return { roles: (req as any).user?.roles ?? [] };
  }
}

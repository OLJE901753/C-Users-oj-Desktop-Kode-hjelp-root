import { Controller, Get } from '@nestjs/common';
@Controller('health')
export class HealthController {
  @Get('z') get() {
    return { ok: true, service: 'api-gateway' };
  }
}

import { Controller, Get, UseGuards } from '@nestjs/common';
import { Roles, RolesGuard, Audit } from '@common';

@Controller('secure')
@UseGuards(RolesGuard)
export class SecureController {
  @Get()
  @Roles('admin')
  @Audit('user.delete')
  getSecure() {
    return { ok: true };
  }
}

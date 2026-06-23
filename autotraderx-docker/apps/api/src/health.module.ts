import { Module, Controller, Get } from '@nestjs/common';

@Controller()
export class HealthController {
  @Get('health')
  health() {
    return { status: 'ok', timestamp: new Date().toISOString(), service: 'autotraderx-api' };
  }
}

@Module({ controllers: [HealthController] })
export class HealthModule {}

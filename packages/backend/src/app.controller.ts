import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('App')
@Controller()
export class AppController {
  @Get()
  @ApiOperation({ summary: 'Health check endpoint' })
  getHealth() {
    return {
      status: 'ok',
      message: 'CursorCraft API is running',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('api/health')
  @ApiOperation({ summary: 'Detailed health check' })
  getDetailedHealth() {
    return {
      status: 'ok',
      service: 'cursorcraft-api',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    };
  }
}

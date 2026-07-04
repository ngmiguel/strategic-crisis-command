import { HealthController } from './health.controller';
import { HealthCheckService } from '@nestjs/terminus';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '@shared/infrastructure/prisma/prisma.service';

describe('HealthController', () => {
  it('should delegate to health check service with prisma and redis indicators', async () => {
    const healthCheckService = {
      check: jest.fn().mockResolvedValue({ status: 'ok', details: {} }),
    } as unknown as HealthCheckService;
    const prisma = {
      $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
    } as unknown as PrismaService;
    const configService = {
      get: jest.fn().mockImplementation((key: string, fallback?: unknown) => {
        if (key === 'REDIS_HOST') return 'localhost';
        if (key === 'REDIS_PORT') return 6379;
        if (key === 'REDIS_PASSWORD') return '';
        return fallback;
      }),
    } as unknown as ConfigService;

    const controller = new HealthController(healthCheckService, prisma, configService);
    const result = await controller.check();

    expect(healthCheckService.check).toHaveBeenCalledWith([
      expect.any(Function),
      expect.any(Function),
    ]);
    expect(result.status).toBe('ok');
  });
});

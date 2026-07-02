import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CqrsModule } from '@nestjs/cqrs';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { CrisisModule } from '@modules/crisis/crisis.module';
import { DecisionModule } from '@modules/decision/decision.module';
import { EventModule } from '@modules/event/event.module';
import { HealthModule } from '@modules/health/health.module';
import { IdentityModule } from '@modules/identity/identity.module';
import { IncidentModule } from '@modules/incident/incident.module';
import { JournalModule } from '@modules/journal/journal.module';
import { ObjectiveModule } from '@modules/objective/objective.module';
import { ReplayModule } from '@modules/replay/replay.module';
import { ResourceModule } from '@modules/resource/resource.module';
import { ScoringModule } from '@modules/scoring/scoring.module';
import { SimulationModule } from '@modules/simulation/simulation.module';
import { TeamModule } from '@modules/team/team.module';
import { WebsocketModule } from '@modules/websocket/websocket.module';
import { JwtAuthGuard } from '@modules/identity/presentation/guards/jwt-auth.guard';
import { RolesGuard } from '@modules/identity/presentation/guards/roles.guard';
import { PrismaModule } from '@shared/infrastructure/prisma/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    CqrsModule,
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => [
        {
          ttl: Number(configService.get<string | number>('THROTTLE_TTL', 60000)),
          limit: Number(configService.get<string | number>('THROTTLE_LIMIT', 100)),
        },
      ],
    }),
    PrismaModule,
    IdentityModule,
    CrisisModule,
    IncidentModule,
    EventModule,
    ResourceModule,
    TeamModule,
    ObjectiveModule,
    DecisionModule,
    SimulationModule,
    ScoringModule,
    JournalModule,
    ReplayModule,
    WebsocketModule,
    HealthModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}

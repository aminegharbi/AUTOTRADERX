import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule } from '@nestjs/throttler';

import { AuthModule }          from './modules/auth/auth.module';
import { DealersModule }       from './modules/dealers/dealers.module';
import { VehiclesModule }      from './modules/vehicles/vehicles.module';
import { BrandsModule }        from './modules/brands/brands.module';
import { AIModule }            from './modules/ai/ai.module';
import { SearchModule }        from './modules/search/search.module';
import { CrmModule }           from './modules/crm/crm.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { PaymentsModule }      from './modules/payments/payments.module';
import { AnalyticsModule }     from './modules/analytics/analytics.module';
import { AdminModule }         from './modules/admin/admin.module';

import { HealthModule } from './health.module';

@Module({
  imports: [
    // Config
    ConfigModule.forRoot({ isGlobal: true }),

    // Database — schema is owned by infrastructure/postgres/init.sql
    // Set DATABASE_SYNCHRONIZE=true only if you really know what you're doing.
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host:     config.get('DATABASE_HOST', 'localhost'),
        port:     +config.get('DATABASE_PORT', 5432),
        database: config.get('DATABASE_NAME', 'autotraderx'),
        username: config.get('DATABASE_USER', 'atx'),
        password: config.get('DATABASE_PASSWORD'),
        ssl:      config.get('DATABASE_SSL') === 'true' ? { rejectUnauthorized: false } : false,
        autoLoadEntities: true,
        synchronize: config.get('DATABASE_SYNCHRONIZE') === 'true',
        logging: config.get('NODE_ENV') === 'development',
      }),
    }),

    // Utilities
    EventEmitterModule.forRoot(),
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),

    // Feature modules
    AuthModule,
    DealersModule,
    VehiclesModule,
    BrandsModule,
    AIModule,
    SearchModule,
    CrmModule,
    NotificationsModule,
    PaymentsModule,
    AnalyticsModule,
    AdminModule,
    HealthModule,
  ],
})
export class AppModule {}

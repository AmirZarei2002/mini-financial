import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AllExceptionsFilter } from '@common/filters/all-exceptions.filter';
import { LoggingInterceptor } from '@shared/interceptors/logging.interceptor';
import { SharedModule } from '@shared/shared.module';
import corsConfig from '@config/cors.config';
import { PrismaModule } from '@prisma/prisma.module';
import { AccountsModule } from '@modules/accounts/accounts.module';
import { AuthModule } from '@modules/auth/auth.module';
import { BudgetsModule } from '@modules/budgets/budgets.module';
import { CategoriesModule } from '@modules/categories/categories.module';
import { GoalsModule } from '@modules/goals/goals.module';
import { RecurringModule } from '@modules/recurring/recurring.module';
import { ReportsModule } from '@modules/reports/reports.module';
import { TagsModule } from '@modules/tags/tags.module';
import { TransactionsModule } from '@modules/transactions/transactions.module';
import { TransfersModule } from '@modules/transfers/transfers.module';

/**
 * Root module. Nest's dependency injection builds every object and passes it its
 * dependencies through the constructor (GRASP Low Coupling).
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [corsConfig],
    }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        throttlers: [
          { ttl: 60000, limit: Number(config.get('THROTTLE_LIMIT') ?? 100) },
        ],
      }),
    }),
    PrismaModule,
    SharedModule,
    AuthModule,
    AccountsModule,
    CategoriesModule,
    TransactionsModule,
    TransfersModule,
    TagsModule,
    BudgetsModule,
    RecurringModule,
    GoalsModule,
    ReportsModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
  ],
})
export class AppModule {}

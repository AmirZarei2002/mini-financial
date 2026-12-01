import { Global, Module } from '@nestjs/common';
import { ClockService } from './services/clock.service';
import { CustomLoggerService } from './services/custom-logger.service';

@Global()
@Module({
  providers: [ClockService, CustomLoggerService],
  exports: [ClockService, CustomLoggerService],
})
export class SharedModule {}

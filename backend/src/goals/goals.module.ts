import { Module } from '@nestjs/common';
import { GoalsController } from './goals.controller';
import { GoalsRepository } from './goals.repository';

@Module({
  controllers: [GoalsController],
  providers: [GoalsRepository],
  exports: [GoalsRepository],
})
export class GoalsModule {}

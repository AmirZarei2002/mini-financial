import { NestFactory } from '@nestjs/core';
import { getEnvArray } from '@common/utils/env.util';
import { CustomLoggerService } from '@shared/services/custom-logger.service';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: new CustomLoggerService(),
  });
  configureApp(app);

  const port = getEnvArray('PORT', ['3000'])[0];
  await app.listen(port);
}
void bootstrap();

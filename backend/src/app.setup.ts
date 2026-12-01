import {
  INestApplication,
  ValidationPipe,
  VersioningType,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { useContainer } from 'class-validator';
import { ICorsConfig } from '@config/interfaces/cors-config.interface';
import { AppModule } from './app.module';
import { validationPipeOptions } from './utils/validation-options';

/** Global HTTP setup, shared by main.ts and the e2e tests. */
export function configureApp(app: INestApplication): INestApplication {
  useContainer(app.select(AppModule), { fallbackOnErrors: true });

  app.setGlobalPrefix('api');
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });

  const corsConfig = app.get(ConfigService).get<ICorsConfig>('cors');
  app.enableCors(corsConfig);

  app.useGlobalPipes(new ValidationPipe(validationPipeOptions));
  app.enableShutdownHooks();
  return app;
}

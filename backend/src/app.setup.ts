import { INestApplication } from '@nestjs/common';
import { ApiExceptionFilter } from './common/api-exception.filter';
import { DataInterceptor } from './common/data.interceptor';
import { createValidationPipe } from './common/validation';

/** Global HTTP setup, shared by main.ts and the tests. */
export function configureApp(app: INestApplication): INestApplication {
  app.useGlobalPipes(createValidationPipe());
  app.useGlobalFilters(new ApiExceptionFilter());
  app.useGlobalInterceptors(new DataInterceptor());
  app.enableShutdownHooks();
  return app;
}

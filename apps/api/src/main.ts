import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { AllExceptionsFilter } from './common/all-exceptions.filter';
import { TransformInterceptor } from './common/transform.interceptor';

import { ErrorsService } from './common/errors.service';

async function bootstrap() {
  const logger = new Logger('HTTP');
  const app = await NestFactory.create(AppModule);

  // Standard NestJS/Express JSON parsing is handled automatically by default.
  // We keep CORS and the Exception Filter for safety and visibility.
  app.enableCors();

  // Create the Global Exception Filter with dependencies
  const errorsService = app.get(ErrorsService);
  app.useGlobalFilters(new AllExceptionsFilter(errorsService));

  // Global Success Interceptor
  app.useGlobalInterceptors(new TransformInterceptor());

  // Enhanced Clean request logging
  app.use((req: Request, res: Response, next: NextFunction) => {
    const { method, url } = req;
    const start = Date.now();

    res.on('finish', () => {
      const duration = Date.now() - start;
      const statusCode = res.statusCode;
      const statusChar = statusCode >= 400 ? '❌' : '✅';

      logger.log(`${statusChar} [${method}] ${url} - ${statusCode} (${duration}ms)`);
    });

    next();
  });

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`Application is running on: http://localhost:${port}`);
}
bootstrap();

import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';
import { CustomLoggerService } from '@shared/services/custom-logger.service';
import { Prisma } from '@prisma/client';
import { DomainException } from '../exceptions/domain.exception';

/**
 * GRASP Indirection: turns every error into one JSON shape
 * `{ statusCode, message, errors? }`, so use cases and entities never format HTTP errors.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(private readonly logger: CustomLoggerService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const res = host.switchToHttp().getResponse<Response>();
    const body = this.toBody(exception);
    res.status(body.statusCode).json(body);
  }

  private toBody(e: unknown): { statusCode: number; message: string } {
    if (e instanceof DomainException) {
      return {
        statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
        message: e.message,
        ...(e.property && {
          errors: [{ property: e.property, errors: [e.message] }],
        }),
      };
    }
    if (e instanceof HttpException) {
      const response = e.getResponse();
      return typeof response === 'string'
        ? { statusCode: e.getStatus(), message: response }
        : ({ ...response, statusCode: e.getStatus() } as {
            statusCode: number;
            message: string;
          });
    }
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      ['P2002', 'P2003'].includes(e.code)
    ) {
      return {
        statusCode: HttpStatus.CONFLICT,
        message: 'این مورد با داده‌های موجود تداخل دارد (تکراری یا وابسته)',
      };
    }
    this.logger.error(e instanceof Error ? e : String(e));
    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'خطای داخلی سرور',
    };
  }
}

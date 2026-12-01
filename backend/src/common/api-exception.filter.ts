import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Response } from 'express';
import { DomainError } from './domain-error';

export class ApiError extends HttpException {
  constructor(status: number, message: string, readonly fields: Record<string, string> = {}) {
    super(message, status);
  }

  static notFound(what = 'مورد'): ApiError {
    return new ApiError(HttpStatus.NOT_FOUND, `${what} پیدا نشد`);
  }

  static invalid(field: string, message: string): ApiError {
    return new ApiError(HttpStatus.UNPROCESSABLE_ENTITY, message, { [field]: message });
  }

  static conflict(message: string): ApiError {
    return new ApiError(HttpStatus.CONFLICT, message);
  }

  static unauthorized(): ApiError {
    return new ApiError(HttpStatus.UNAUTHORIZED, 'ابتدا وارد شوید');
  }
}

/**
 * GRASP Indirection: turns every error into one JSON shape
 * `{ "error": { "message", "fields" } }`, so controllers and domain classes never format HTTP errors.
 */
@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('API');

  catch(exception: unknown, host: ArgumentsHost): void {
    const res = host.switchToHttp().getResponse<Response>();
    const [status, message, fields] = this.translate(exception);
    const error: Record<string, unknown> = { message };
    if (fields && Object.keys(fields).length) error.fields = fields;
    res.status(status).json({ error });
  }

  private translate(e: unknown): [number, string, Record<string, string>?] {
    if (e instanceof ApiError) return [e.getStatus(), e.message, e.fields];
    if (e instanceof DomainError) return [422, e.message, e.field ? { [e.field]: e.message } : {}];
    if (e instanceof HttpException) {
      const status = e.getStatus();
      if (status === 404) return [404, 'مسیر پیدا نشد'];
      if (status === 400) return [400, 'درخواست نامعتبر است (بدنه باید JSON معتبر باشد)'];
      return [status, e.message];
    }
    // Duck-typed on purpose: errors from the native SQLite driver can come from another JS realm (e.g. under Jest).
    if (typeof e === 'object' && e !== null && String((e as { code?: unknown }).code).startsWith('SQLITE_CONSTRAINT')) {
      return [409, 'این مورد با داده‌های موجود تداخل دارد (تکراری یا وابسته)'];
    }
    this.logger.error(e);
    return [500, 'خطای داخلی سرور'];
  }
}

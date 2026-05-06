import { HttpException, type HttpStatus } from '@nestjs/common';
import type { ApiErrorBody, ApiFieldError } from './api-error';

export class DomainException extends HttpException {
  constructor(
    status: HttpStatus,
    code: string,
    message: string,
    options?: {
      fieldErrors?: ApiFieldError[];
      details?: Record<string, unknown>;
    },
  ) {
    const body: ApiErrorBody = {
      code,
      message,
      fieldErrors: options?.fieldErrors,
      details: options?.details,
    };

    super(body, status);
  }
}

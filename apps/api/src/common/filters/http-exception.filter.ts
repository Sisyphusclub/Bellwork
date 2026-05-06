import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';
import type { ApiErrorBody } from '../errors/api-error';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const status = exception.getStatus();
    const payload = exception.getResponse();

    if (typeof payload === 'object' && payload !== null && 'code' in payload) {
      response.status(status).json(payload);
      return;
    }

    const badRequestStatus = Number(HttpStatus.BAD_REQUEST);
    const body: ApiErrorBody = {
      code: status === badRequestStatus ? 'BAD_REQUEST' : 'HTTP_ERROR',
      message: exception.message,
    };

    response.status(status).json(body);
  }
}

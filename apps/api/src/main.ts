import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { ValidationError } from 'class-validator';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TrimStringPipe } from './common/pipes/trim-string.pipe';

function flattenValidationErrors(
  errors: ValidationError[],
  parentPath?: string,
): Array<{ field: string; message: string }> {
  return errors.flatMap((error) => {
    const field = parentPath
      ? `${parentPath}.${error.property}`
      : error.property;
    const current = error.constraints
      ? Object.values(error.constraints).map((message) => ({ field, message }))
      : [];
    const children = error.children
      ? flattenValidationErrors(error.children, field)
      : [];

    return [...current, ...children];
  });
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const port = process.env.PORT ? Number(process.env.PORT) : 3000;
  const host = process.env.HOST ?? '0.0.0.0';

  app.enableCors({
    origin: true,
  });

  app.useGlobalPipes(
    new TrimStringPipe(),
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (errors) =>
        new BadRequestException({
          code: 'BAD_REQUEST',
          message: '请求参数校验失败',
          fieldErrors: flattenValidationErrors(errors),
        }),
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());

  await app.listen(port, host);
}

void bootstrap();

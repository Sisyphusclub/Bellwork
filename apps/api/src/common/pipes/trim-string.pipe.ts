import { Injectable, PipeTransform } from '@nestjs/common';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function trimStrings(value: unknown): unknown {
  if (typeof value === 'string') {
    return value.trim();
  }

  if (Array.isArray(value)) {
    return value.map((item) => trimStrings(item));
  }

  if (isRecord(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, trimStrings(entry)]),
    );
  }

  return value;
}

@Injectable()
export class TrimStringPipe implements PipeTransform<unknown, unknown> {
  transform(value: unknown): unknown {
    return trimStrings(value);
  }
}

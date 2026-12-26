import { ArgumentsHost, Catch, ConflictException } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import {
  FOREIGN_KEY_VIOLATION,
  pgError,
  UNIQUE_VIOLATION,
} from '../../utils/pg-error.js';

@Catch()
export class PgExceptionFilter extends BaseExceptionFilter {
  catch(error: unknown, host: ArgumentsHost) {
    const { code } = pgError(error);
    if (code === UNIQUE_VIOLATION) {
      error = new ConflictException('Already exists');
    }
    if (code === FOREIGN_KEY_VIOLATION) {
      error = new ConflictException('Related record is missing or still in use');
    }
    super.catch(error, host);
  }
}

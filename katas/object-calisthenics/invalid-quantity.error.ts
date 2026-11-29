import { DomainError } from '../../src/shared/domain/error/domain-error.js';

export class InvalidQuantityError extends DomainError {
  readonly code = 'INVALID_QUANTITY';
  constructor(units: number) {
    super(`Quantidade inválida: ${units}.`);
  }
}

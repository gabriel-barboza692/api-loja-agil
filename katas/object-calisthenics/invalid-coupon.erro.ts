import { DomainError } from '../../src/shared/domain/error/domain-error.js';

export class InvalidCouponError extends DomainError {
  readonly code = 'INVALID_COUPON';

  constructor(code: string) {
    super(`Cupom inválido: "${code}."`);
  }
}

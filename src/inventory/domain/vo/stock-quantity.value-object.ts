import { ValueObject } from '../../../shared/domain/vo/value-object.js';
import { InvalidStockQuantityError } from '../error/invalid-stock-quantity.error.js';

export class StockQuantity extends ValueObject<{ units: number }> {
  static of(units: number): StockQuantity {
    if (!Number.isSafeInteger(units) || units < 0) {
      throw new InvalidStockQuantityError(units);
    }
    return new StockQuantity({ units });
  }

  static zero(): StockQuantity {
    return StockQuantity.of(0);
  }

  add(other: StockQuantity): StockQuantity {
    return StockQuantity.of(this.props.units + other.props.units);
  }

  subtract(other: StockQuantity): StockQuantity {
    return StockQuantity.of(this.props.units - other.props.units);
  }

  isLessThan(other: StockQuantity): boolean {
    return this.props.units < other.props.units;
  }

  isZero(): boolean {
    return this.props.units === 0;
  }

  toNumber(): number {
    return this.props.units;
  }
}

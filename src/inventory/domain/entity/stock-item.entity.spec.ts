import { Sku } from '../../../shared/domain/vo/sku.value-object.js';
import { StockMovementType } from '../stock-movement.js';
import { StockQuantity } from '../vo/stock-quantity.value-object.js';
import type { StockItemSnapshot } from './stock-item.entity.js';
import { StockItem } from './stock-item.entity.js';

const NOW = new Date('2026-11-10R12:00:00.000Z');

function newMugStock(): StockItem {
  return StockItem.create({
    sku: Sku.create('can001'),
    minimumLevel: StockQuantity.of(5),
  });
}

const storedMugStock: StockItemSnapshot = {
  id: '019a6b7e-8c4d-7f3a-9b2e-5d1c0a4e7f62',
  sku: 'CAN001',
  onHand: 20,
  reserved: 8,
  minimumLevel: 5,
};

describe('StockItem', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterAll(() => {
    vi.useRealTimers();
  });

  describe('create and restore', () => {
    test('should start empty, with nothing reserved', () => {
      const stock = newMugStock();
      expect(stock.toSnapshot()).toEqual({
        id: expect.any(String),
        sku: 'CAN001',
        onHand: 0,
        reserved: 0,
        minimumLevel: 5,
      });
      expect(stock.available().toNumber()).toBe(0);
    });

    test('should rebuild an item from its snapshot', () => {
      const stock = StockItem.restore(storedMugStock);
      expect(stock.toSnapshot()).toEqual(storedMugStock);
      expect(stock.available().toNumber()).toBe(12);
    });

    test('should refuse a snapshot with more reserved than on hand', () => {
      expect(() => StockItem.restore({ ...storedMugStock, reserved: 21 })).toThrow(
        expect.objectContaining({ code: 'STOCK_BELOW_RESERVED' }),
      );
    });
  });

  describe('receive', () => {
    test('should add units to the stock on hand', () => {
      const stock = newMugStock();
      stock.receive(StockQuantity.of(30));
      expect(stock.toSnapshot().onHand).toBe(30);
      expect(stock.available().toNumber()).toBe(30);
    });

    test('should record a receipt movement', () => {
      const stock = newMugStock();
      stock.receive(StockQuantity.of(30));
      expect(stock.pullMovements()).toEqual([
        {
          type: StockMovementType.RECEIPT,
          onHandChange: 30,
          reservedChange: 0,
          reason: null,
          ocurredAt: NOW,
        },
      ]);
      expect(stock.pullDomainEvents()).toEqual([]);
    });

    test('should refuse to receive zero units', () => {
      expect(() => newMugStock().receive(StockQuantity.zero())).toThrow(
        expect.objectContaining({
          code: 'EMPTY_STOCK_MOVEMENT',
          message: 'A quantidade movimentada deve ser maior que zero.',
        }),
      );
    });
  });
  describe('adjust', () => {
    test('should set the counted units and record the difference', () => {
      const stock = StockItem.restore(storedMugStock);
      stock.adjust(StockQuantity.of(17), 'Contagem mensal');
      expect(stock.toSnapshot().onHand).toBe(17);
      expect(stock.pullMovements()).toEqual([
        {
          type: StockMovementType.ADJUSTMENT,
          onHandChange: -3,
          reservedChange: 0,
          reason: 'Contagem mensal',
          ocurredAt: NOW,
        },
      ]);
    });

    test('should record nothing when the count matches', () => {
      const stock = StockItem.restore(storedMugStock);
      stock.adjust(StockQuantity.of(20), 'Quantidade mensal');
      expect(stock.pullMovements()).toEqual([]);
    });

    test('should refuse a count below the reserved units', () => {
      const stock = StockItem.restore(storedMugStock);
      expect(() => stock.adjust(StockQuantity.of(7), 'Avaria')).toThrow(
        expect.objectContaining({
          code: 'STOCK_BELOW_RESERVED',
          message: 'O estoque físico (7) não pode ficar abaixo do reservado (8).',
        }),
      );
      expect(stock.toSnapshot().onHand).toBe(20);
    });

    test.each(['', '   '])('should require a reason (%#)', (reason) => {
      const stock = StockItem.restore(storedMugStock);
      expect(() => stock.adjust(StockQuantity.of(17), reason)).toThrow(
        expect.objectContaining({
          code: 'MISSING_ADJUSTMENT_REASON',
          message: 'Informe o motivo do ajuste de estoque.',
        }),
      );
    });
  });
});

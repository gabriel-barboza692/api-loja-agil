import { Sku } from '../../shared/domain/vo/sku.value-object.js';
import type { StockItem } from '../domain/entity/stock-item.entity.js';
import { StockItemNotFoundError } from './error/stock-item-not-found.error.js';
import type { StockItemRepository } from './port/stock-item.repository.js';

export async function loadStockItem(stockItems: StockItemRepository, sku: string): Promise<StockItem> {
  const code = Sku.create(sku);
  const stockItem = await stockItems.findBySku(code);
  if (!stockItem) {
    throw new StockItemNotFoundError(code.toString());
  }
  return stockItem;
}

import { httpClient } from "../lib/http";

export interface StockLevel {
  sku: string;
  onHand: number;
}

export async function getStockLevel(sku: string): Promise<StockLevel> {
  const response = await httpClient(`https://inventory.internal.example/stock/${encodeURIComponent(sku)}`);
  if (!response.ok) throw new Error(`Inventory lookup failed: ${response.status}`);
  return (await response.json()) as StockLevel;
}

import { Product, Brand } from '../types';

/** Returns only brands that have at least one live product. */
export function getStockedBrands(products: Product[], brands: Brand[]): Brand[] {
  const stockedBrandIds = new Set(products.map((p) => p.brand_id));
  return brands.filter((b) => stockedBrandIds.has(b.id));
}

/** Returns brands that have zero live products (for owner reporting). */
export function getEmptyBrands(products: Product[], brands: Brand[]): Brand[] {
  const stockedBrandIds = new Set(products.map((p) => p.brand_id));
  return brands.filter((b) => !stockedBrandIds.has(b.id));
}

/** Returns the distinct stocked brand names from product data. */
export function getStockedBrandNames(products: Product[]): string[] {
  return [...new Set(products.map((p) => p.brand_name))];
}

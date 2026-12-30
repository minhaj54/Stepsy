import { Product, Brand } from '../types';

const norm = (s: string) => (s ?? '').trim().toLowerCase();

/** Returns only brands that have at least one live product (name match wins). */
export function getStockedBrands(products: Product[], brands: Brand[]): Brand[] {
  const norm = (s?: string) => (s ?? '').trim().toLowerCase();
  // A brand is stocked if a product matches by name, OR by id when that product
  // has no conflicting name (guards against mismatched brand_id/name data where
  // a phantom brand id would otherwise leak another brand's products).
  return brands.filter((b) =>
    products.some((p) => {
      const nameMatch = norm(p.brand_name) === norm(b.name);
      const idMatch = p.brand_id === b.id;
      if (nameMatch) return true;
      return idMatch && (!p.brand_name || norm(p.brand_name) === norm(b.name));
    })
  );
}

/** Returns brands that have zero live products (for owner reporting). */
export function getEmptyBrands(products: Product[], brands: Brand[]): Brand[] {
  const stocked = getStockedBrands(products, brands);
  const stockedIds = new Set(stocked.map((b) => b.id));
  const stockedNames = new Set(stocked.map((b) => (b.name ?? '').trim().toLowerCase()));
  return brands.filter((b) => !stockedIds.has(b.id) && !stockedNames.has((b.name ?? '').trim().toLowerCase()));
}

/** Returns the distinct stocked brand names from product data. */
export function getStockedBrandNames(products: Product[]): string[] {
  return [...new Set(products.map((p) => p.brand_name))];
}

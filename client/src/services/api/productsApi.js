// REST calls for Products (ADR-005 Amendment 2, operations 1 and 2).
import { getJson } from './apiClient.js';

export async function fetchProducts() {
  const body = await getJson('/api/products');
  return body.products;
}

export async function fetchProduct(productId) {
  return getJson(`/api/products/${encodeURIComponent(productId)}`);
}

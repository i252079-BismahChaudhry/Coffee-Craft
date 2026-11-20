// Loads one Product for the Product page and the Product Details view.
import { useParams } from 'react-router';
import { fetchProduct } from '../../services/api/productsApi.js';
import { useRequest } from '../../shared/hooks/useRequest.js';

export function useProduct() {
  const { productId } = useParams();
  const result = useRequest(() => fetchProduct(productId), productId);
  return { ...result, notFound: result.status === 'error' && result.error?.status === 404 };
}

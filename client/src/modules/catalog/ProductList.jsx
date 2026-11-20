// Product list for Home / Coffee Selection (PRD FR-01), one ProductCard per Product.
import ProductCard from './ProductCard.jsx';
import './ProductList.css';

export default function ProductList({ products }) {
  return (
    <ul className="product-list">
      {products.map((product) => (
        <li key={product.productId}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}

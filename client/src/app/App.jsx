// App shell and routes (AGENTS.md section 3). Still to come in later slices:
//   /products/:productId/customize     Customization (?lineId= to edit a Cart line)
//   /products/:productId/taste         Taste Information
//   /cart                              Cart
import { Routes, Route, Link } from 'react-router';
import { ProductScreen, ProductDetailsScreen } from '../modules/catalog/index.js';
import NotFoundPage from '../shared/components/NotFoundPage.jsx';
import HomePage from './pages/HomePage.jsx';

export default function App() {
  return (
    <div className="page">
      <header className="site-header">
        <Link to="/" className="site-header__home">
          Coffee Craft
        </Link>
      </header>
      <Routes>
        {/* Home / Coffee Selection: Product list with the filter panel (S-02 list + S-03 filters). */}
        <Route path="/" element={<HomePage />} />
        <Route path="/products/:productId" element={<ProductScreen />} />
        <Route path="/products/:productId/details" element={<ProductDetailsScreen />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  );
}

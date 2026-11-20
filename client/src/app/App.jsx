// App shell and routes (AGENTS.md section 3). Still to come in later slices:
//   ?lineId= on the Customization route to edit a Cart line
import { Routes, Route, Link } from 'react-router';
import { ProductScreen, ProductDetailsScreen, TasteInformationScreen } from '../modules/catalog/index.js';
import { CustomizationProvider } from '../modules/customization/index.js';
import { CartProvider, CartScreen } from '../modules/cart/index.js';
import NotFoundPage from '../shared/components/NotFoundPage.jsx';
import HomePage from './pages/HomePage.jsx';
import CustomizationPage from './pages/CustomizationPage.jsx';

export default function App() {
  return (
    // Above the routes: Customization selections are kept across screens (EC-10) and the Cart,
    // read from Local Storage once at start, is shared by every screen (EC-12).
    <CartProvider>
      <CustomizationProvider>
        <div className="page">
          <header className="site-header">
            <Link to="/" className="site-header__home">
              Coffee Craft
            </Link>
            <Link to="/cart" className="site-header__cart">
              Cart
            </Link>
          </header>
          <Routes>
            {/* Home / Coffee Selection: Product list with the filter panel (S-02 list + S-03 filters). */}
            <Route path="/" element={<HomePage />} />
            <Route path="/products/:productId" element={<ProductScreen />} />
            <Route path="/products/:productId/customize" element={<CustomizationPage />} />
            <Route path="/products/:productId/taste" element={<TasteInformationScreen />} />
            <Route path="/products/:productId/details" element={<ProductDetailsScreen />} />
            <Route path="/cart" element={<CartScreen />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </div>
      </CustomizationProvider>
    </CartProvider>
  );
}

// App shell and routes (AGENTS.md section 3). The Customization route also takes ?lineId= to edit
// a Cart line (S-09, BR-16).
import { Routes, Route, Link, NavLink } from 'react-router';
import { Coffee, ShoppingCart } from 'lucide-react';
import {
  ProductScreen,
  ProductDetailsScreen,
  TasteInformationScreen,
  cardImageFor,
  CARD_IMAGE_ALT,
} from '../modules/catalog/index.js';
import { CustomizationProvider } from '../modules/customization/index.js';
import { CartProvider, CartScreen, CartCount } from '../modules/cart/index.js';
import NotFoundPage from '../shared/components/NotFoundPage.jsx';
import CoffeeLeaf from '../shared/components/CoffeeLeaf.jsx';
import HomePage from './pages/HomePage.jsx';
import CustomizationPage from './pages/CustomizationPage.jsx';
import AccessoriesPage from './pages/AccessoriesPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import CheckoutPage from './pages/CheckoutPage.jsx';

export default function App() {
  return (
    // Above the routes: Customization selections are kept across screens (EC-10) and the Cart,
    // read from Local Storage once at start, is shared by every screen (EC-12).
    <CartProvider>
      <CustomizationProvider>
        {/* Decorative background (no images), behind all content: faint steam, floating beans in
            the empty side gutters, and two small, very faint coffee leaves in the gutter corners.
            The gutters clip their contents, so nothing can reach text, buttons, images or the nav. */}
        <div className="ambient" aria-hidden="true">
          <span className="ambient__steam ambient__steam--1" />
          <span className="ambient__steam ambient__steam--2" />
          <div className="ambient__gutter ambient__gutter--left">
            <CoffeeLeaf id="corner-bottom-left" className="corner-leaf corner-leaf--bottom-left" />
            <span className="ambient__bean ambient__bean--1" />
            <span className="ambient__bean ambient__bean--2" />
          </div>
          <div className="ambient__gutter ambient__gutter--right">
            <CoffeeLeaf id="corner-top-right" className="corner-leaf corner-leaf--top-right" />
            <span className="ambient__bean ambient__bean--3" />
            <span className="ambient__bean ambient__bean--4" />
          </div>
        </div>
        {/* Full-width bar; its content lines up with the page below. Icons are decorative. */}
        <header className="site-header">
          <div className="site-header__inner">
            <Link to="/" className="site-header__home">
              <Coffee className="icon" aria-hidden="true" />
              <span className="site-header__brand">
                Coffee Craft
                <span className="site-header__tagline">Specialty Coffee</span>
              </span>
            </Link>
            <nav className="site-header__nav" aria-label="Main">
              <NavLink to="/" end className="site-header__link">
                Home
              </NavLink>
              <NavLink to="/accessories" className="site-header__link">
                Accessories
              </NavLink>
              <NavLink to="/about" className="site-header__link">
                About
              </NavLink>
              {/* Same look as the other links; the number of items sits on the cart icon. */}
              <NavLink to="/cart" className="site-header__link site-header__cart-link">
                Cart
                <span className="site-header__cart-icon">
                  <ShoppingCart className="icon" aria-hidden="true" />
                  <CartCount />
                </span>
              </NavLink>
            </nav>
          </div>
        </header>
        <div className="page">
          <Routes>
            {/* Home / Coffee Selection: Product list with the filter panel (S-02 list + S-03 filters). */}
            <Route path="/" element={<HomePage />} />
            <Route path="/products/:productId" element={<ProductScreen />} />
            <Route path="/products/:productId/customize" element={<CustomizationPage />} />
            <Route path="/products/:productId/taste" element={<TasteInformationScreen />} />
            <Route path="/products/:productId/details" element={<ProductDetailsScreen />} />
            {/* app/ composes the modules: the Cart gets the decorative card photo as a prop,
                because cart does not import catalog (AGENTS.md section 3, ADR-005 Amendment 3). */}
            <Route path="/cart" element={<CartScreen lineImage={cardImageFor} lineImageAlt={CARD_IMAGE_ALT} />} />
            {/* S-12: cups and coffee equipment (instructor-directed addition). */}
            <Route path="/accessories" element={<AccessoriesPage />} />
            {/* S-13: About Us (static page). */}
            <Route path="/about" element={<AboutPage />} />
            {/* S-14: demo Checkout (PRD v1.4 FR-14): contact details, no payment, nothing saved. */}
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </div>
      </CustomizationProvider>
    </CartProvider>
  );
}

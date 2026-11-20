// App shell and routes (AGENTS.md section 3). Screens are added in later slices:
//   /                                  Home and Coffee Selection
//   /products/:productId               Product
//   /products/:productId/customize     Customization (?lineId= to edit a Cart line)
//   /products/:productId/taste         Taste Information
//   /products/:productId/details       Product Details
//   /cart                              Cart
//   *                                  Page not found
import { Routes, Route } from 'react-router';
import NotFoundPage from './NotFoundPage.jsx';
import HomePage from './pages/HomePage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

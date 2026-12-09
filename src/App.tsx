import { useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { fetchProducts, trackEvent } from "./api";
import { Product } from "./types";
import TopNav from "./components/TopNav";
import ProductList from "./pages/ProductList";
import ProductDetail from "./pages/ProductDetail";
import ShoppingCart from "./pages/ShoppingCart";
import NotFound from "./pages/NotFound";

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const location = useLocation();

  // Load the catalogue once when the app starts
  useEffect(() => {
    fetchProducts()
      .then(setProducts)
      .catch((err) => {
        console.error(err);
        setError("Could not load products. Please try again later.");
      })
      .finally(() => setLoading(false));
  }, []);

  // Record a page view every time the page changes
  useEffect(() => {
    trackEvent("page_view");
  }, [location.pathname]);

  return (
    <>
      <TopNav />
      <main className="container">
        <Routes>
          <Route
            path="/"
            element={
              <ProductList
                products={products}
                loading={loading}
                error={error}
              />
            }
          />
          <Route
            path="/product/:id"
            element={<ProductDetail products={products} loading={loading} />}
          />
          <Route path="/cart" element={<ShoppingCart />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="footer">
        Best Buy Store &middot; CST8915 cloud-native prototype
      </footer>
    </>
  );
}

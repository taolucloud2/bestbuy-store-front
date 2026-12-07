import ProductCard from "../components/ProductCard";
import { Product } from "../types";

interface Props {
  products: Product[];
  loading: boolean;
  error: string | null;
}

export default function ProductList({ products, loading, error }: Props) {
  if (loading) return <p className="status">Loading products...</p>;
  if (error) return <p className="status status-error">{error}</p>;
  if (products.length === 0)
    return <p className="status">No products available right now.</p>;

  return (
    <>
      <h1 className="page-title">Shop Electronics</h1>
      <div className="product-grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </>
  );
}

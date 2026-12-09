import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { formatPrice, trackEvent } from "../api";
import { useCart } from "../CartContext";
import ProductImage from "../components/ProductImage";
import QuantityInput from "../components/QuantityInput";
import { Product } from "../types";

interface Props {
  products: Product[];
  loading: boolean;
}

export default function ProductDetail({ products, loading }: Props) {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const product = products.find((p) => p.id === Number(id));

  // Record a product view once the product is known
  useEffect(() => {
    if (product) {
      trackEvent("product_view", {
        productId: product.id,
        productName: product.name,
      });
    }
  }, [product?.id]);

  if (loading) return <p className="status">Loading product...</p>;

  if (!product) {
    return (
      <div className="status">
        <h2>Sorry, that product was not found.</h2>
        <Link to="/" className="btn btn-secondary">
          Back to products
        </Link>
      </div>
    );
  }

  function handleAdd() {
    addToCart(product!, quantity);
    trackEvent("add_to_cart", {
      productId: product!.id,
      productName: product!.name,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <div className="product-detail">
      <div className="product-detail-image">
        <ProductImage src={product.image} alt={product.name} />
      </div>
      <div className="product-detail-info">
        <Link to="/" className="back-link">
          &larr; Back to products
        </Link>
        <h1>{product.name}</h1>
        <p className="sku">SKU: {product.id}</p>
        <p className="price price-large">{formatPrice(product.price)}</p>
        <p>{product.description}</p>
        <div className="product-controls">
          <QuantityInput value={quantity} onChange={setQuantity} />
          <button className="btn btn-primary" onClick={handleAdd}>
            {added ? "Added ✓" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}

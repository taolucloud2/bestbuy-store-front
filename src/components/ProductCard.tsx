import { useState } from "react";
import { Link } from "react-router-dom";
import { formatPrice, trackEvent } from "../api";
import { useCart } from "../CartContext";
import { Product } from "../types";
import ProductImage from "./ProductImage";
import QuantityInput from "./QuantityInput";

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  function handleAdd() {
    addToCart(product, quantity);
    trackEvent("add_to_cart", {
      productId: product.id,
      productName: product.name,
    });
    setQuantity(1);
    // Show "Added" for a moment as feedback
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <article className="product-card">
      <Link to={`/product/${product.id}`} className="product-card-image">
        <ProductImage src={product.image} alt={product.name} />
      </Link>
      <div className="product-card-body">
        <Link to={`/product/${product.id}`} className="product-card-title">
          {product.name}
        </Link>
        <p className="product-card-description">{product.description}</p>
        <p className="price">{formatPrice(product.price)}</p>
        <div className="product-controls">
          <QuantityInput
            value={quantity}
            onChange={setQuantity}
            label={`Quantity for ${product.name}`}
          />
          <button className="btn btn-primary" onClick={handleAdd}>
            {added ? "Added ✓" : "Add to Cart"}
          </button>
        </div>
      </div>
    </article>
  );
}

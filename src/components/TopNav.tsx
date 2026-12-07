import { Link, NavLink } from "react-router-dom";
import { useCart } from "../CartContext";

export default function TopNav() {
  const { itemCount } = useCart();

  return (
    <header className="topnav">
      <div className="topnav-inner">
        <Link to="/" className="brand">
          Best Buy <span className="brand-sub">Store</span>
        </Link>
        <nav className="nav-links">
          <NavLink to="/" end>
            Products
          </NavLink>
          <NavLink to="/cart" className="cart-link">
            Cart
            {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

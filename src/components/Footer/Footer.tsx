import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, UtensilsCrossed } from 'lucide-react';
import './Footer.css';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand-col">
          <Link to="/" className="footer__brand">
            <span className="footer__logo-mark">
              <UtensilsCrossed size={18} strokeWidth={2.4} />
            </span>
            <span className="footer__logo-text">
              Foodie<span>.</span>
            </span>
          </Link>
          <p className="footer__tagline">
            Discover top neighborhood kitchens, explore freshly crafted menus, and
            get delicious meals delivered right to your door.
          </p>
          <div className="footer__contact">
            <span>
              <MapPin size={14} /> Bengaluru, India
            </span>
            <span>
              <Phone size={14} /> +91 80 4123 7890
            </span>
            <span>
              <Mail size={14} /> hello@foodie.local
            </span>
          </div>
        </div>

        <div>
          <h4 className="footer__heading">Explore</h4>
          <ul className="footer__list">
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/restaurants">All Restaurants</Link>
            </li>
            <li>
              <Link to="/orders">My Orders</Link>
            </li>
            <li>
              <Link to="/cart">Your Cart</Link>
            </li>
            <li>
              <Link to="/checkout">Checkout</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="footer__heading">Account</h4>
          <ul className="footer__list">
            <li>
              <Link to="/login">Log in</Link>
            </li>
            <li>
              <Link to="/register">Create account</Link>
            </li>
            <li>
              <Link to="/restaurants">Top Offers</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="footer__heading">Company</h4>
          <ul className="footer__list">
            <li>
              <a href="#top">About Foodie</a>
            </li>
            <li>
              <a href="#top">Partner With Us</a>
            </li>
            <li>
              <a href="#top">Help & Support</a>
            </li>
            <li>
              <a href="#top">Privacy & Terms</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <p>© {new Date().getFullYear()} Foodie. Built with React & TypeScript.</p>
          <p className="footer__stage-tag">Fresh Food · Delivered Fast</p>
        </div>
      </div>
    </footer>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  UtensilsCrossed,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import type { CartItem } from '../../types';
import './Cart.css';

interface CartProps {
  onNotify: (message: string) => void;
}

function CartRow({
  item,
  onUpdateQuantity,
  onRemove,
}: {
  item: CartItem;
  onUpdateQuantity: (foodId: string, quantity: number) => void;
  onRemove: (foodId: string, foodName: string) => void;
}) {
  const [imageError, setImageError] = useState<boolean>(false);
  const lineTotal = item.food.price * item.quantity;

  return (
    <article className="cart-item">
      <div className="cart-item__media">
        {imageError ? (
          <div className="cart-item__fallback" aria-hidden="true">
            <UtensilsCrossed size={22} />
          </div>
        ) : (
          <img
            src={item.food.image}
            alt={item.food.name}
            onError={() => setImageError(true)}
          />
        )}
      </div>

      <div className="cart-item__details">
        <div className="cart-item__top">
          <span
            className={`diet-dot ${
              item.food.dietary === 'non-veg' ? 'diet-dot--non-veg' : ''
            }`}
            title={item.food.dietary === 'veg' ? 'Vegetarian' : 'Non-vegetarian'}
          />
          <Link
            to={`/restaurant/${item.food.restaurantId}`}
            className="cart-item__restaurant"
          >
            {item.food.restaurantName}
          </Link>
        </div>

        <h3 className="cart-item__name">{item.food.name}</h3>
        <p className="cart-item__unit">₹{item.food.price} each</p>
      </div>

      <div className="cart-item__actions">
        <div
          className="cart-stepper"
          role="group"
          aria-label={`Quantity controls for ${item.food.name}`}
        >
          <button
            type="button"
            className="cart-stepper__btn"
            onClick={() => onUpdateQuantity(item.food.id, item.quantity - 1)}
            aria-label={`Decrease quantity of ${item.food.name}`}
          >
            <Minus size={15} strokeWidth={2.5} />
          </button>
          <span className="cart-stepper__qty" aria-live="polite">
            {item.quantity}
          </span>
          <button
            type="button"
            className="cart-stepper__btn"
            onClick={() => onUpdateQuantity(item.food.id, item.quantity + 1)}
            aria-label={`Increase quantity of ${item.food.name}`}
          >
            <Plus size={15} strokeWidth={2.5} />
          </button>
        </div>

        <div className="cart-item__price-col">
          <span className="cart-item__total">₹{lineTotal}</span>
          <button
            type="button"
            className="cart-item__remove"
            onClick={() => onRemove(item.food.id, item.food.name)}
            aria-label={`Remove ${item.food.name} from cart`}
          >
            <Trash2 size={14} />
            Remove
          </button>
        </div>
      </div>
    </article>
  );
}

export function Cart({ onNotify }: CartProps) {
  const { items, summary, updateQuantity, removeItem, clearCart } = useCart();

  const handleRemove = (foodId: string, foodName: string) => {
    removeItem(foodId);
    onNotify(`Removed "${foodName}" from your cart.`);
  };

  const handleClearCart = () => {
    clearCart();
    onNotify('Your cart has been cleared.');
  };

  const freeDeliveryProgress = Math.min(
    100,
    Math.round((summary.subtotal / summary.freeDeliveryThreshold) * 100)
  );

  if (items.length === 0) {
    return (
      <main className="cart-page cart-page--empty">
        <div className="container">
          <div className="cart-empty">
            <span className="cart-empty__icon">
              <ShoppingBag size={36} />
            </span>
            <h1 className="cart-empty__title">Your cart is empty</h1>
            <p className="cart-empty__desc">
              Looks like you haven&apos;t added any delicious dishes yet. Explore
              top-rated restaurants near you and start building your order!
            </p>
            <div className="cart-empty__actions">
              <Link to="/restaurants" className="btn btn-primary">
                Browse Restaurants <ArrowRight size={17} />
              </Link>
              <Link to="/" className="btn btn-outline">
                <ArrowLeft size={16} /> Back to Home
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="cart-page">
      <div className="container">
        <div className="cart-header">
          <div>
            <h1 className="cart-header__title">Your Cart</h1>
            <p className="cart-header__subtitle">
              {summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'} ready
              for delivery
            </p>
          </div>
          <button
            type="button"
            className="btn-clear-cart"
            onClick={handleClearCart}
          >
            <Trash2 size={15} />
            Clear cart
          </button>
        </div>

        <div className="cart-layout">
          {/* Left: Cart Items */}
          <section className="cart-items-col" aria-label="Cart items">
            {/* Free Delivery Progress Banner */}
            <div className="delivery-perk">
              <div className="delivery-perk__top">
                <Truck size={18} className="delivery-perk__icon" />
                {summary.amountForFreeDelivery > 0 ? (
                  <span>
                    Add <strong>₹{summary.amountForFreeDelivery}</strong> more to
                    unlock <strong>FREE delivery</strong>
                  </span>
                ) : (
                  <span className="delivery-perk__unlocked">
                    Awesome! You&apos;ve unlocked <strong>FREE delivery</strong> on
                    this order
                  </span>
                )}
              </div>
              <div className="delivery-perk__bar" aria-hidden="true">
                <div
                  className="delivery-perk__fill"
                  style={{ width: `${freeDeliveryProgress}%` }}
                />
              </div>
            </div>

            <div className="cart-items-list">
              {items.map((item) => (
                <CartRow
                  key={item.food.id}
                  item={item}
                  onUpdateQuantity={updateQuantity}
                  onRemove={handleRemove}
                />
              ))}
            </div>

            <Link to="/restaurants" className="cart-continue-link">
              <ArrowLeft size={16} /> Add more dishes from restaurants
            </Link>
          </section>

          {/* Right: Order Summary */}
          <aside className="cart-summary" aria-label="Order bill summary">
            <h2 className="cart-summary__title">Bill Summary</h2>

            <div className="cart-summary__rows">
              <div className="cart-summary__row">
                <span>Item subtotal</span>
                <strong>₹{summary.subtotal}</strong>
              </div>
              <div className="cart-summary__row">
                <span>Delivery fee</span>
                {summary.deliveryFee === 0 ? (
                  <strong className="cart-summary__free">FREE</strong>
                ) : (
                  <strong>₹{summary.deliveryFee}</strong>
                )}
              </div>
              <div className="cart-summary__row">
                <span>Taxes & charges (5% GST)</span>
                <strong>₹{summary.tax}</strong>
              </div>
            </div>

            <div className="cart-summary__divider" />

            <div className="cart-summary__total">
              <span>To Pay</span>
              <strong>₹{summary.total}</strong>
            </div>

            <Link to="/checkout" className="btn btn-primary cart-summary__checkout">
              Proceed to Checkout <ArrowRight size={17} />
            </Link>

            <p className="cart-summary__note">
              <ShieldCheck size={15} />
              Safe & contactless delivery guaranteed
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}

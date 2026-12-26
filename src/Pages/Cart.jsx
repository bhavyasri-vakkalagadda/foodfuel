import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { StoreContext } from '../storeContext';
import { parsePrice, formatPrice, formatMoney, DELIVERY_FEE } from '../utils/price';
import fallbackFoodImg from '../assets/chocolate.jpg';
import { BagIcon, PlusIcon, MinusIcon, TrashIcon, ArrowUpRightIcon, LockIcon } from '../component/Icons';
import './Cart.css';

function Cart() {
  const { cart, currentUser, updateQuantity, removeFromCart } = useContext(StoreContext);

  const subtotal = cart.reduce((total, item) => total + parsePrice(item.price) * item.quantity, 0);
  const deliveryFee = subtotal > 0 ? DELIVERY_FEE : 0;
  const totalAmount = subtotal + deliveryFee;
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (!currentUser) {
    return (
      <div className="ff-cart-page">
        <div className="ff-container">
          <div className="ff-empty-state">
            <div className="ff-empty-icon">
              <LockIcon size={26} />
            </div>
            <h2>Sign in to view your bag.</h2>
            <p>Please sign in or create an account before adding items to your cart.</p>
            <Link to="/Auth" className="ff-btn ff-btn-primary">
              Sign In <ArrowUpRightIcon size={15} />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ff-cart-page">
      <div className="ff-container">
        <div className="ff-page-top">
          <div>
            <span className="ff-eyebrow">
              <span className="ff-eyebrow-dot" />
              FOODFUEL · GOOD THINGS INSIDE
            </span>
            <h1>
              Your <em>bag.</em>{' '}
              {totalCount > 0 && <span className="ff-page-count">({totalCount})</span>}
            </h1>
          </div>
          {cart.length > 0 && (
            <Link to="/Menu" className="ff-btn ff-btn-secondary">
              Add More Dishes <ArrowUpRightIcon size={14} />
            </Link>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="ff-empty-state">
            <div className="ff-empty-icon">
              <BagIcon size={28} />
            </div>
            <h2>Nothing packed yet.</h2>
            <p>Looks like you haven&apos;t added any savoury bites or sweet treats to your bag.</p>
            <Link to="/Menu" className="ff-btn ff-btn-primary">
              Explore Menu <ArrowUpRightIcon size={15} />
            </Link>
          </div>
        ) : (
          <div className="ff-cart-layout">
            <div className="ff-cart-list">
              {cart.map((item) => {
                const lineTotal = parsePrice(item.price) * item.quantity;
                return (
                  <div key={item.id} className="ff-cart-item">
                    <img
                      src={item.img}
                      alt={item.name}
                      className="ff-cart-item-img"
                      onError={(e) => {
                        e.currentTarget.src = fallbackFoodImg;
                      }}
                    />

                    <div className="ff-cart-item-info">
                      {item.type && (
                        <span className="ff-cart-item-cat">{item.type.toUpperCase()}</span>
                      )}
                      <h3>{item.name}</h3>
                      <p className="ff-cart-unit-price">Unit price: {formatPrice(item.price)}</p>
                    </div>

                    <div className="ff-cart-item-controls">
                      <div className="ff-qty-stepper">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          aria-label={`Decrease ${item.name} quantity`}
                        >
                          <MinusIcon size={13} />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          aria-label={`Increase ${item.name} quantity`}
                        >
                          <PlusIcon size={13} />
                        </button>
                      </div>

                      <div className="ff-cart-line-total">{formatMoney(lineTotal)}</div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="ff-remove-icon-btn"
                        aria-label={`Remove ${item.name}`}
                        title="Remove Item"
                      >
                        <TrashIcon size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <aside className="ff-cart-summary">
              <span className="ff-summary-eyebrow">ORDER SUMMARY</span>
              <h2>Bag totals.</h2>
              <div className="ff-summary-rows">
                <div className="ff-summary-row">
                  <span>Items ({totalCount})</span>
                  <span>{formatMoney(subtotal)}</span>
                </div>
                <div className="ff-summary-row">
                  <span>Delivery</span>
                  <span>{formatMoney(deliveryFee)}</span>
                </div>
                <div className="ff-summary-divider" />
                <div className="ff-summary-row is-total">
                  <span>Total</span>
                  <strong>{formatMoney(totalAmount)}</strong>
                </div>
              </div>

              <Link to="/Checkout" className="ff-btn ff-btn-primary ff-checkout-cta">
                <span>Continue to checkout</span>
                <ArrowUpRightIcon size={16} />
              </Link>
              <p className="ff-summary-note">Made fresh to order · at your door in ~20 min</p>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}

export default Cart;

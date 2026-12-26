import React, { useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { StoreContext } from '../storeContext';
import { parsePrice, formatMoney, DELIVERY_FEE } from '../utils/price';
import fallbackFoodImg from '../assets/chocolate.jpg';
import { CloseIcon, PlusIcon, MinusIcon, ArrowUpRightIcon, BagIcon } from './Icons';
import './BagDrawer.css';

function BagDrawer() {
  const { cart, isBagOpen, closeBag, updateQuantity, removeFromCart } = useContext(StoreContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isBagOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeBag();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isBagOpen, closeBag]);

  if (!isBagOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + parsePrice(item.price) * item.quantity, 0);
  const deliveryFee = subtotal > 0 ? DELIVERY_FEE : 0;
  const total = subtotal + deliveryFee;

  const goTo = (path) => {
    closeBag();
    navigate(path);
  };

  return (
    <div className="ff-drawer-backdrop" onClick={closeBag} role="presentation">
      <aside
        className="ff-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Your bag."
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ff-drawer-head">
          <div>
            <span className="ff-drawer-eyebrow">FOODFUEL · GOOD THINGS INSIDE</span>
            <h2>Your bag.</h2>
          </div>
          <button
            type="button"
            className="ff-drawer-close"
            onClick={closeBag}
            aria-label="Close panel"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="ff-drawer-empty">
            <div className="ff-drawer-empty-icon">
              <BagIcon size={26} />
            </div>
            <h3>Nothing packed yet.</h3>
            <p>Pick your favourite bites or desserts from the menu and add them right here.</p>
            <button type="button" className="ff-btn ff-btn-primary" onClick={() => goTo('/Menu')}>
              Browse the menu <ArrowUpRightIcon size={15} />
            </button>
          </div>
        ) : (
          <>
            <div className="ff-drawer-scroll">
              <div className="ff-bag-items">
                {cart.map((item) => {
                  const lineTotal = parsePrice(item.price) * item.quantity;
                  return (
                    <div key={item.id} className="ff-bag-row">
                      <img
                        src={item.img}
                        alt={item.name}
                        className="ff-bag-thumb"
                        onError={(e) => {
                          e.currentTarget.src = fallbackFoodImg;
                        }}
                      />

                      <div className="ff-bag-details">
                        <div className="ff-bag-row-top">
                          <div>
                            <span className="ff-bag-cat">{(item.type || 'FOODFUEL').toUpperCase()}</span>
                            <h3>{item.name}</h3>
                          </div>
                          <button
                            type="button"
                            className="ff-bag-remove"
                            onClick={() => removeFromCart(item.id)}
                            aria-label={`Remove ${item.name}`}
                          >
                            <CloseIcon size={14} />
                          </button>
                        </div>

                        <p className="ff-bag-price">{formatMoney(lineTotal)}</p>

                        <div className="ff-bag-stepper">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            aria-label={`Remove one ${item.name}`}
                          >
                            <MinusIcon size={12} />
                          </button>
                          <span aria-live="polite">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            aria-label={`Add one ${item.name}`}
                          >
                            <PlusIcon size={12} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="ff-bag-upsell">
                <span className="ff-upsell-mark" aria-hidden="true">✳</span>
                <div className="ff-upsell-copy">
                  <strong>Make it a little extra?</strong>
                  <span>Choose one more good thing for your bag.</span>
                </div>
                <button type="button" className="ff-upsell-link" onClick={() => goTo('/Menu')}>
                  Browse <ArrowUpRightIcon size={14} />
                </button>
              </div>
            </div>

            <div className="ff-drawer-foot">
              <div className="ff-bag-totals">
                <div className="ff-bag-total-line">
                  <span>Subtotal</span>
                  <span>{formatMoney(subtotal)}</span>
                </div>
                <div className="ff-bag-total-line">
                  <span>Delivery</span>
                  <span>{formatMoney(deliveryFee)}</span>
                </div>
                <div className="ff-bag-total-line is-grand">
                  <span>Total</span>
                  <strong>{formatMoney(total)}</strong>
                </div>
              </div>

              <button
                type="button"
                className="ff-btn ff-btn-primary ff-bag-checkout-btn"
                onClick={() => goTo('/Checkout')}
              >
                <span>Continue to checkout</span>
                <ArrowUpRightIcon size={16} />
              </button>

              <button type="button" className="ff-bag-full-link" onClick={() => goTo('/Cart')}>
                Open full bag page
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

export default BagDrawer;

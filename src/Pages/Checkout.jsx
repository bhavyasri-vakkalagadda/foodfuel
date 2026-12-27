import React, { useContext, useState } from 'react';
import { StoreContext } from '../storeContext';
import { Link } from 'react-router-dom';
import { auth, db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { parsePrice, formatMoney, DELIVERY_FEE } from '../utils/price';
import { isValidEmail, isValidPhone, isValidPinCode } from '../utils/validation';
import DemoPaymentPanel from '../component/DemoPaymentPanel';
import fallbackFoodImg from '../assets/chocolate.jpg';
import {
  CheckCircleIcon,
  LockIcon,
  BagIcon,
  CreditCardIcon,
  SmartphoneIcon,
  BanknoteIcon,
  ArrowUpRightIcon,
} from '../component/Icons';
import './Checkout.css';

const paymentOptions = [
  { id: 'card', label: 'Credit / Debit Card', desc: 'Visa, Mastercard, RuPay', icon: CreditCardIcon },
  { id: 'upi', label: 'UPI / GPay', desc: 'Instant app approval', icon: SmartphoneIcon },
  { id: 'cod', label: 'Cash on Delivery', desc: 'Pay at your doorstep', icon: BanknoteIcon },
];

function Checkout() {
  const { cart, removeFromCart, currentUser } = useContext(StoreContext);
  const [isOrdered, setIsOrdered] = useState(false);
  const [savedToCloud, setSavedToCloud] = useState(true);
  const [cloudError, setCloudError] = useState('');
  const [loading, setLoading] = useState(false);
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const [paymentRef, setPaymentRef] = useState(
    () => `FF-DEMO-${Date.now().toString().slice(-6)}`
  );
  const [formError, setFormError] = useState('');
  const [formData, setFormData] = useState({
    fullName: currentUser?.fullName || currentUser?.displayName || '',
    email: currentUser?.email || '',
    address: '',
    city: '',
    zipCode: '',
    phone: '',
    paymentMethod: 'card',
  });

  const subtotal = cart.reduce((total, item) => total + parsePrice(item.price) * item.quantity, 0);
  const deliveryFee = subtotal > 0 ? DELIVERY_FEE : 0;
  const total = subtotal + deliveryFee;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === 'paymentMethod') {
      setPaymentConfirmed(false);
      setPaymentRef(`FF-DEMO-${Date.now().toString().slice(-6)}`);
    }
    if (formError) setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = formData.fullName.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedPhone = formData.phone.trim();
    const trimmedAddress = formData.address.trim();
    const trimmedCity = formData.city.trim();
    const trimmedZip = formData.zipCode.trim();

    if (trimmedName.length < 2) {
      setFormError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!isValidEmail(trimmedEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (!isValidPhone(trimmedPhone)) {
      setFormError('Please enter a valid phone number (10 to 15 digits).');
      return;
    }
    if (trimmedAddress.length < 5) {
      setFormError('Please enter your complete street address and landmark.');
      return;
    }
    if (trimmedCity.length < 2) {
      setFormError('Please enter your city.');
      return;
    }
    if (!isValidPinCode(trimmedZip)) {
      setFormError('Please enter a valid 5 or 6 digit PIN / ZIP code.');
      return;
    }
    if (formData.paymentMethod !== 'cod' && !paymentConfirmed) {
      setFormError(
        formData.paymentMethod === 'upi'
          ? 'Please complete the demo UPI scanner payment verification first, or choose Cash on Delivery.'
          : 'Please complete the demo card gateway verification first, or choose Cash on Delivery.'
      );
      return;
    }

    setFormError('');
    setLoading(true);

    const activeUid = auth.currentUser?.uid || (currentUser ? currentUser.uid : 'guest');
    const orderId = 'local-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
    const orderData = {
      userId: activeUid,
      customerName: formData.fullName,
      customerEmail: formData.email,
      items: cart.map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      })),
      shippingInfo: formData,
      paymentMethod: formData.paymentMethod,
      paymentStatus: formData.paymentMethod === 'cod' ? 'cod_pending' : 'demo_paid',
      paymentMode: formData.paymentMethod === 'cod' ? 'cod' : 'sandbox',
      paymentRef: formData.paymentMethod === 'cod' ? '' : paymentRef,
      subtotal,
      deliveryFee,
      total,
      status: 'Pending',
      timestamp: new Date().toISOString(),
    };

    try {
      if (!auth.currentUser) {
        throw new Error(
          'Not signed in with a Firebase account (phone/local session). Sign in with Email/Password or Google to save orders to Firestore.'
        );
      }
      const firestoreOrderData = {
        ...orderData,
        userId: auth.currentUser.uid,
        timestamp: serverTimestamp(),
      };
      await addDoc(collection(db, 'orders'), firestoreOrderData);
      setSavedToCloud(true);
      setCloudError('');
    } catch (error) {
      console.error('Error saving order to Firestore:', error);
      setSavedToCloud(false);
      setCloudError(error?.message || 'Could not save order to Firebase.');
      const existingLocalOrders = JSON.parse(localStorage.getItem('localOrders') || '[]');
      existingLocalOrders.push({
        ...orderData,
        id: orderId,
      });
      localStorage.setItem('localOrders', JSON.stringify(existingLocalOrders));
    } finally {
      cart.forEach((item) => removeFromCart(item.id));
      setIsOrdered(true);
      setLoading(false);
    }
  };

  if (isOrdered) {
    return (
      <div className="ff-checkout-page">
        <div className="ff-container">
          <div className="ff-checkout-status-card">
            <div className="ff-status-icon is-success">
              <CheckCircleIcon size={32} />
            </div>
            <h1>
              {savedToCloud ? (
                <>
                  Order <em>placed!</em>
                </>
              ) : (
                <>
                  Order saved <em>locally only.</em>
                </>
              )}
            </h1>
            <p>
              {savedToCloud
                ? 'Thank you for ordering with FoodFuel. Your order is saved in Firebase and our kitchen has your ticket.'
                : 'Your order could not be saved to Firebase Firestore right now, so it was kept in this browser only.'}
            </p>
            {!savedToCloud && cloudError && (
              <div className="ff-form-alert" role="alert" style={{ textAlign: 'left', marginTop: 12 }}>
                {cloudError}
              </div>
            )}
            <div className="ff-status-actions">
              <Link to="/Orders" className="ff-btn ff-btn-primary">
                Track My Order <ArrowUpRightIcon size={15} />
              </Link>
              <Link to="/Home" className="ff-btn ff-btn-secondary">
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="ff-checkout-page">
        <div className="ff-container">
          <div className="ff-checkout-status-card">
            <div className="ff-status-icon">
              <LockIcon size={28} />
            </div>
            <h1>
              Sign in to <em>continue.</em>
            </h1>
            <p>
              Sign in or create a free FoodFuel account to place your order and track your delivery live.
            </p>
            <div className="ff-status-actions">
              <Link to="/Auth" className="ff-btn ff-btn-primary">
                Sign In / Sign Up <ArrowUpRightIcon size={15} />
              </Link>
              <Link to="/Menu" className="ff-btn ff-btn-secondary">
                Back to Menu
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="ff-checkout-page">
        <div className="ff-container">
          <div className="ff-checkout-status-card">
            <div className="ff-status-icon">
              <BagIcon size={28} />
            </div>
            <h1>
              Your bag is <em>empty.</em>
            </h1>
            <p>Add your favourite savoury dishes or desserts before checking out.</p>
            <div className="ff-status-actions">
              <Link to="/Menu" className="ff-btn ff-btn-primary">
                Explore Menu <ArrowUpRightIcon size={15} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ff-checkout-page">
      <div className="ff-container">
        <div className="ff-page-top">
          <div>
            <span className="ff-eyebrow">
              <span className="ff-eyebrow-dot" />
              ALMOST YOURS
            </span>
            <h1>
              Finalize your <em>order.</em>
            </h1>
          </div>
          <Link to="/Cart" className="ff-btn ff-btn-secondary">
            Edit Bag
          </Link>
        </div>

        <form className="ff-checkout-grid" onSubmit={handleSubmit} noValidate>
          <div className="ff-checkout-panel">
            <div className="ff-checkout-block">
              <span className="ff-block-step">01 / DELIVERY</span>
              <h2>Where should we bring it?</h2>

              {formError && (
                <div className="ff-form-alert" role="alert">
                  {formError}
                </div>
              )}

              <div className="ff-field">
                <label htmlFor="fullName">Full Name</label>
                <input
                  id="fullName"
                  type="text"
                  name="fullName"
                  placeholder="John Doe"
                  required
                  value={formData.fullName}
                  onChange={handleInputChange}
                />
              </div>

              <div className="ff-field-row">
                <div className="ff-field">
                  <label htmlFor="email">Email Address</label>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    placeholder="john@example.com"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="ff-field">
                  <label htmlFor="phone">Phone Number</label>
                  <input
                    id="phone"
                    type="tel"
                    name="phone"
                    placeholder="+91 98765 43210"
                    required
                    value={formData.phone}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="ff-field">
                <label htmlFor="address">Street Address &amp; Landmark</label>
                <textarea
                  id="address"
                  name="address"
                  placeholder="House No, Street, Landmark"
                  required
                  rows="3"
                  value={formData.address}
                  onChange={handleInputChange}
                />
              </div>

              <div className="ff-field-row">
                <div className="ff-field">
                  <label htmlFor="city">City</label>
                  <input
                    id="city"
                    type="text"
                    name="city"
                    placeholder="Mumbai"
                    required
                    value={formData.city}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="ff-field">
                  <label htmlFor="zipCode">Zip / PIN Code</label>
                  <input
                    id="zipCode"
                    type="text"
                    name="zipCode"
                    placeholder="400001"
                    required
                    value={formData.zipCode}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
            </div>

            <div className="ff-checkout-block">
              <span className="ff-block-step">02 / PAYMENT</span>
              <h2>Choose payment method.</h2>
              <div className="ff-payment-grid">
                {paymentOptions.map((opt) => {
                  const Icon = opt.icon;
                  const active = formData.paymentMethod === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`ff-payment-option ${active ? 'is-selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={opt.id}
                        checked={active}
                        onChange={handleInputChange}
                      />
                      <span className="ff-payment-icon">
                        <Icon size={18} />
                      </span>
                      <span className="ff-payment-text">
                        <strong>{opt.label}</strong>
                        <span>{opt.desc}</span>
                      </span>
                    </label>
                  );
                })}
              </div>

              <DemoPaymentPanel
                key={formData.paymentMethod}
                paymentMethod={formData.paymentMethod}
                amount={total}
                paymentRef={paymentRef}
                confirmed={paymentConfirmed}
                onConfirm={() => {
                  setPaymentConfirmed(true);
                  setFormError('');
                }}
                onRegenerate={() => {
                  setPaymentConfirmed(false);
                  setPaymentRef(`FF-DEMO-${Date.now().toString().slice(-6)}`);
                }}
              />
            </div>
          </div>

          <aside className="ff-checkout-summary">
            <span className="ff-summary-eyebrow">IN YOUR BAG</span>
            <h2>Order summary.</h2>
            <div className="ff-summary-items">
              {cart.map((item) => (
                <div key={item.id} className="ff-summary-item">
                  <img
                    src={item.img}
                    alt={item.name}
                    onError={(e) => {
                      e.currentTarget.src = fallbackFoodImg;
                    }}
                  />
                  <div className="ff-summary-item-info">
                    <span className="ff-summary-item-name">{item.name}</span>
                    <span className="ff-summary-item-qty">Qty {item.quantity}</span>
                  </div>
                  <span className="ff-summary-item-price">
                    {formatMoney(parsePrice(item.price) * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="ff-summary-rows">
              <div className="ff-summary-row">
                <span>Subtotal</span>
                <span>{formatMoney(subtotal)}</span>
              </div>
              <div className="ff-summary-row">
                <span>Delivery</span>
                <span>{formatMoney(deliveryFee)}</span>
              </div>
              <div className="ff-summary-divider" />
              <div className="ff-summary-row is-total">
                <span>Total</span>
                <strong>{formatMoney(total)}</strong>
              </div>
            </div>

            <button type="submit" className="ff-btn ff-btn-primary ff-place-order-btn" disabled={loading}>
              <span>{loading ? 'Placing Order...' : `Place Order · ${formatMoney(total)}`}</span>
              {!loading && <ArrowUpRightIcon size={16} />}
            </button>
          </aside>
        </form>
      </div>
    </div>
  );
}

export default Checkout;

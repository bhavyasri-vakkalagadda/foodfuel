import React, { useState, useEffect, useContext } from 'react';
import { db } from '../firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { StoreContext } from '../storeContext';
import { Link } from 'react-router-dom';
import { formatMoney, formatPrice } from '../utils/price';
import { PackageIcon, LockIcon, MapPinIcon, ArrowUpRightIcon, CheckIcon } from '../component/Icons';
import './Orders.css';

const ORDER_STEPS = ['Pending', 'Preparing', 'Out for Delivery', 'Delivered'];

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useContext(StoreContext);

  useEffect(() => {
    if (!currentUser?.uid) {
      return undefined;
    }

    const q = query(collection(db, 'orders'), where('userId', '==', currentUser.uid));
    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const fetchedOrders = querySnapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));

        const localOrders = JSON.parse(localStorage.getItem('localOrders') || '[]')
          .filter((o) => o.userId === currentUser.uid)
          .map((o) => {
            const d = o.timestamp?.seconds
              ? new Date(o.timestamp.seconds * 1000)
              : new Date(o.timestamp || Date.now());
            return {
              ...o,
              timestamp: {
                toDate: () => d,
                seconds: Math.floor(d.getTime() / 1000),
              },
            };
          });

        const allOrders = [...fetchedOrders, ...localOrders];
        allOrders.sort((a, b) => {
          const tA = a.timestamp?.toDate ? a.timestamp.toDate() : new Date(0);
          const tB = b.timestamp?.toDate ? b.timestamp.toDate() : new Date(0);
          return tB - tA;
        });

        setOrders(allOrders);
        setLoading(false);
      },
      (error) => {
        console.warn('Firestore orders listener error, using local fallback:', error);
        const localOrders = JSON.parse(localStorage.getItem('localOrders') || '[]')
          .filter((o) => o.userId === currentUser.uid)
          .map((o) => {
            const d = o.timestamp?.seconds
              ? new Date(o.timestamp.seconds * 1000)
              : new Date(o.timestamp || Date.now());
            return {
              ...o,
              timestamp: {
                toDate: () => d,
                seconds: Math.floor(d.getTime() / 1000),
              },
            };
          });
        setOrders(localOrders);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="ff-orders-page">
        <div className="ff-container">
          <div className="ff-empty-state">
            <div className="ff-empty-icon">
              <LockIcon size={26} />
            </div>
            <h2>Sign in to view orders.</h2>
            <p>Access your order history and track kitchen &amp; delivery updates live.</p>
            <Link to="/Auth" className="ff-btn ff-btn-primary">
              Sign In Now <ArrowUpRightIcon size={15} />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="ff-orders-page">
        <div className="ff-container ff-orders-loading">
          <div className="ff-spinner" />
          <p>Loading your orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="ff-orders-page">
      <div className="ff-container">
        <div className="ff-page-top">
          <div>
            <span className="ff-eyebrow">
              <span className="ff-eyebrow-dot" />
              YOUR FOODFUEL · IN MOTION
            </span>
            <h1>
              Order <em>history.</em>{' '}
              {orders.length > 0 && <span className="ff-page-count">({orders.length})</span>}
            </h1>
          </div>
          <Link to="/Menu" className="ff-btn ff-btn-secondary">
            Order Again <ArrowUpRightIcon size={14} />
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="ff-empty-state">
            <div className="ff-empty-icon">
              <PackageIcon size={26} />
            </div>
            <h2>No orders yet.</h2>
            <p>Once you place an order, you can track its preparation and delivery right here.</p>
            <Link to="/Menu" className="ff-btn ff-btn-primary">
              Browse Menu <ArrowUpRightIcon size={15} />
            </Link>
          </div>
        ) : (
          <div className="ff-orders-list">
            {orders.map((order) => {
              const status = order.status || 'Pending';
              const statusSlug = status.toLowerCase().replace(/\s+/g, '-');
              const isCancelled = status === 'Cancelled';
              const stepIdx = ORDER_STEPS.indexOf(status);

              return (
                <article key={order.id} className="ff-order-card">
                  <div className="ff-order-header">
                    <div className="ff-order-id-row">
                      <span className="ff-order-id">#{order.id.slice(0, 8).toUpperCase()}</span>
                      <span className="ff-order-date">
                        {order.timestamp?.toDate().toLocaleDateString('en-US', {
                          weekday: 'short',
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <span className={`ff-status-pill is-${statusSlug}`}>{status}</span>
                  </div>

                  {!isCancelled && (
                    <div className="ff-order-progress" aria-label={`Order progress: ${status}`}>
                      {ORDER_STEPS.map((step, idx) => {
                        const completed = stepIdx >= idx;
                        return (
                          <div key={step} className={`ff-step ${completed ? 'is-done' : ''}`}>
                            <div className="ff-step-dot">
                              {completed && <CheckIcon size={11} />}
                            </div>
                            <span>{step}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="ff-order-items">
                    {(order.items || []).map((item, idx) => (
                      <div key={idx} className="ff-order-item-row">
                        <div className="ff-order-item-name">
                          <span className="ff-order-qty">{item.quantity}x</span>
                          <span>{item.name}</span>
                        </div>
                        <span className="ff-order-item-price">{formatPrice(item.price)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="ff-order-footer">
                    <div className="ff-order-delivery">
                      <MapPinIcon size={15} />
                      <span>
                        Delivering to <strong>{order.shippingInfo?.city || 'Your Address'}</strong>
                      </span>
                    </div>
                    <div className="ff-order-total">
                      <span>Total</span>
                      <strong>{formatMoney(order.total)}</strong>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Orders;

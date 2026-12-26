import React, { useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { StoreContext } from '../storeContext';
import { CheckIcon, HeartIcon, LockIcon } from './Icons';
import './Toast.css';

function Toast() {
  const { toast, dismissToast, openBag } = useContext(StoreContext);
  const navigate = useNavigate();
  const location = useLocation();

  if (!toast) return null;

  return (
    <div className="ff-toast-wrapper" role="status" aria-live="polite">
      <div
        className={`ff-toast ff-toast--${toast.type}`}
        onClick={() => {
          dismissToast();
          if (toast.type === 'cart') {
            openBag();
          } else if (toast.type === 'auth') {
            navigate('/Auth', { state: { from: `${location.pathname}${location.search}` } });
          }
        }}
      >
        <span className="ff-toast-badge">
          {toast.type === 'wishlist' ? (
            <HeartIcon size={14} filled />
          ) : toast.type === 'auth' ? (
            <LockIcon size={13} />
          ) : (
            <CheckIcon size={14} />
          )}
        </span>
        <span className="ff-toast-msg">{toast.message}</span>
      </div>
    </div>
  );
}

export default Toast;

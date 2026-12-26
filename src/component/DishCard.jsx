import React, { useContext, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { StoreContext } from '../storeContext';
import { formatPrice } from '../utils/price';
import fallbackFoodImg from '../assets/chocolate.jpg';
import { HeartIcon, PlusIcon, MinusIcon, StarIcon } from './Icons';
import './DishCard.css';

function DishCard({ item }) {
  const { cart, wishlist, toggleWishlist, addToCart, updateQuantity, openDishModal, triggerFly } =
    useContext(StoreContext);
  const navigate = useNavigate();
  const location = useLocation();
  const cardRef = useRef(null);
  const mediaRef = useRef(null);

  const isWishlisted = wishlist.some((w) => w.id === item.id);
  const cartItem = cart.find((c) => c.id === item.id);

  const handleAdd = () => {
    const added = addToCart(item, 1);
    if (!added) {
      navigate('/Auth', { state: { from: `${location.pathname}${location.search}` } });
      return;
    }
    triggerFly(item, mediaRef.current || cardRef.current);
  };

  return (
    <article ref={cardRef} className="ff-ref-card">
      <div ref={mediaRef} className="ff-ref-media">
        <button
          type="button"
          className="ff-ref-media-trigger"
          onClick={() => openDishModal(item)}
          aria-label={`View ${item.name}`}
        >
          <img
            src={item.img}
            alt={item.name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = fallbackFoodImg;
            }}
          />
          <div className="ff-ref-media-scrim" />
          <span className="ff-ref-tag">{(item.tag || item.type || 'FRESH PICK').toUpperCase()}</span>
        </button>

        <button
          type="button"
          className={`ff-ref-wish ${isWishlisted ? 'is-active' : ''}`}
          onClick={() => toggleWishlist(item)}
          aria-label={isWishlisted ? `Remove ${item.name} from saved` : `Save ${item.name}`}
        >
          <HeartIcon size={16} filled={isWishlisted} />
        </button>
      </div>

      <div className="ff-ref-body">
        <span className="ff-ref-cat">{(item.type || 'FOODFUEL KITCHEN').toUpperCase()}</span>
        <div className="ff-ref-title-row">
          <button
            type="button"
            className="ff-ref-title-btn"
            onClick={() => openDishModal(item)}
          >
            {item.name}
          </button>
          <span className="ff-ref-price">{formatPrice(item.price)}</span>
        </div>

        <div className="ff-ref-meta">
          <span className="ff-ref-rating">
            <StarIcon size={12} filled /> <strong>4.9</strong>
          </span>
          <span>·</span>
          <span>Fresh daily</span>
          <span>·</span>
          <span>15–22 min</span>
        </div>

        {cartItem ? (
          <div className="ff-card-qty-bar" role="group" aria-label={`Quantity controls for ${item.name}`}>
            <button
              type="button"
              className="ff-qty-circle is-minus"
              onClick={() => updateQuantity(item.id, cartItem.quantity - 1)}
              aria-label={`Remove one ${item.name}`}
            >
              <MinusIcon size={14} />
            </button>

            <span key={cartItem.quantity} className="ff-qty-readout" aria-live="polite">
              <strong>{cartItem.quantity}</strong> in bag
            </span>

            <button
              type="button"
              className="ff-qty-circle is-plus"
              onClick={handleAdd}
              aria-label={`Add one more ${item.name}`}
            >
              <PlusIcon size={14} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="ff-add-bar"
            onClick={handleAdd}
            aria-label={`Add ${item.name} to bag`}
          >
            <span>Add to bag</span>
            <span className="ff-add-plus">
              <PlusIcon size={14} />
            </span>
          </button>
        )}
      </div>
    </article>
  );
}

export default DishCard;

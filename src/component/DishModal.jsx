import React, { useContext, useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { StoreContext } from '../storeContext';
import { formatPrice } from '../utils/price';
import fallbackFoodImg from '../assets/chocolate.jpg';
import { CloseIcon, PlusIcon, MinusIcon, StarIcon } from './Icons';
import './DishModal.css';

const categoryNotes = {
  'Ice Creams': {
    desc: 'Slow-churned small-batch creamery scoop finished for silky texture and deep flavour.',
    chips: ['Real dairy cream', 'Small batch', 'Chilled pack', 'House signature'],
  },
  Sundaes: {
    desc: 'Layered scoops drizzled with warm sauce, roasted nuts, and whipped cream.',
    chips: ['Artisan scoops', 'Roasted toppings', 'Rich drizzle', 'Packed cold'],
  },
  Waffles: {
    desc: 'Pressed golden Belgian batter with crisp edges, fluffy center, and warm toppings.',
    chips: ['Crisp Belgian batter', 'Made to order', 'Warm drizzle', 'Signature craft'],
  },
  Shakes: {
    desc: 'Thick hand-spun milkshake blended to velvety perfection and chilled to order.',
    chips: ['Hand-spun', 'Thick & creamy', 'Chilled bottle', 'Fresh blend'],
  },
  Cakes: {
    desc: 'Rich layered sponge & cream slice crafted for everyday treats and celebrations.',
    chips: ['Moist sponge', 'Rich ganache', 'Fresh slice', 'Bakery craft'],
  },
  Smoothies: {
    desc: 'Bright fruit-forward blend whirred fresh with natural sweetness and chilled finish.',
    chips: ['Real fruit', 'Blended fresh', 'No artificial gloss', 'Chilled'],
  },
  Shawarma: {
    desc: 'Flame-roasted seasoned fillings wrapped in warm flatbread with creamy garlic sauce.',
    chips: ['Warm flatbread', 'Herb marinade', 'Garlic toum', 'Fresh crisp'],
  },
  Starters: {
    desc: 'Crispy spiced small plates tossed hot off the grill for bold crunch and aroma.',
    chips: ['Hot off grill', 'Spice tossed', 'Crispy finish', 'House dip'],
  },
  Pizzas: {
    desc: 'Stone-baked crust stretched fresh and bubbling with melted mozzarella and house sauce.',
    chips: ['Stone-baked crust', 'Melted mozzarella', 'House marinara', 'Served hot'],
  },
};

function DishModal() {
  const { selectedDish, closeDishModal, addToCart, triggerFly } = useContext(StoreContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [qty, setQty] = useState(1);
  const modalMediaRef = useRef(null);

  useEffect(() => {
    if (!selectedDish) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeDishModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedDish, closeDishModal]);

  if (!selectedDish) return null;

  const meta = categoryNotes[selectedDish.type] || {
    desc: 'Freshly prepared in the FoodFuel kitchen and packed carefully for delivery.',
    chips: ['Freshly prepped', 'Quality ingredients', 'FoodFuel signature'],
  };

  const handleAdd = () => {
    const added = addToCart(selectedDish, qty);
    if (!added) {
      setQty(1);
      closeDishModal();
      navigate('/Auth', { state: { from: `${location.pathname}${location.search}` } });
      return;
    }
    triggerFly(selectedDish, modalMediaRef.current);
    setQty(1);
    closeDishModal();
  };

  return (
    <div
      className="ff-modal-backdrop"
      onClick={() => {
        setQty(1);
        closeDishModal();
      }}
      role="presentation"
    >
      <div
        className="ff-dish-modal"
        role="dialog"
        aria-modal="true"
        aria-label={selectedDish.name}
        onClick={(e) => e.stopPropagation()}
      >
        <div ref={modalMediaRef} className="ff-modal-media">
          <img
            src={selectedDish.img}
            alt={selectedDish.name}
            onError={(e) => {
              e.currentTarget.src = fallbackFoodImg;
            }}
          />
          <span className="ff-modal-badge">{(selectedDish.type || 'FOODFUEL').toUpperCase()}</span>
        </div>

        <div className="ff-modal-body">
          <button
            type="button"
            className="ff-modal-close"
            onClick={() => {
              setQty(1);
              closeDishModal();
            }}
            aria-label="Close modal"
          >
            <CloseIcon size={17} />
          </button>

          <span className="ff-modal-cat">{(selectedDish.type || 'FOODFUEL KITCHEN').toUpperCase()}</span>
          <h2>{selectedDish.name}</h2>

          <div className="ff-modal-meta">
            <span className="ff-modal-rating">
              <StarIcon size={13} filled /> <strong>4.9</strong>
            </span>
            <span>15–22 min</span>
            <span>Fresh to order</span>
          </div>

          <p className="ff-modal-desc">{meta.desc}</p>

          <div className="ff-modal-chips-wrap">
            <span className="ff-modal-chips-label">GOOD THINGS INSIDE</span>
            <div className="ff-modal-chips">
              {meta.chips.map((c) => (
                <span key={c}>{c}</span>
              ))}
            </div>
          </div>

          <div className="ff-modal-actions">
            <div className="ff-modal-qty">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                <MinusIcon size={13} />
              </button>
              <span>{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                aria-label="Increase quantity"
              >
                <PlusIcon size={13} />
              </button>
            </div>

            <button type="button" className="ff-btn ff-btn-primary ff-modal-add" onClick={handleAdd}>
              <span>Add to bag</span>
              <span>{formatPrice(selectedDish.price)}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DishModal;

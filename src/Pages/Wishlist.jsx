import React, { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { StoreContext } from '../storeContext';
import DishCard from '../component/DishCard';
import { HeartIcon, ArrowUpRightIcon, BagIcon } from '../component/Icons';
import './Wishlist.css';

function Wishlist() {
  const { wishlist, addToCart, currentUser, showToast } = useContext(StoreContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleMoveAllToBag = () => {
    if (!currentUser) {
      showToast('Please sign in to add food to your bag.', 'auth');
      navigate('/Auth', { state: { from: `${location.pathname}${location.search}` } });
      return;
    }
    wishlist.forEach((item) => addToCart(item));
  };

  return (
    <div className="ff-wishlist-page">
      <div className="ff-container">
        <div className="ff-page-top">
          <div>
            <span className="ff-eyebrow">
              <span className="ff-eyebrow-dot" />
              YOUR FOODFUEL · SAVED
            </span>
            <h1>
              Saved <em>favourites.</em>{' '}
              {wishlist.length > 0 && <span className="ff-page-count">({wishlist.length})</span>}
            </h1>
          </div>
          {wishlist.length > 0 && (
            <button type="button" className="ff-btn ff-btn-pine" onClick={handleMoveAllToBag}>
              <BagIcon size={15} /> Add all to bag
            </button>
          )}
        </div>

        {wishlist.length === 0 ? (
          <div className="ff-empty-state">
            <div className="ff-empty-icon">
              <HeartIcon size={26} />
            </div>
            <h2>No saved favourites yet.</h2>
            <p>Tap the heart icon on any dish or dessert to keep your go-to cravings close.</p>
            <Link to="/Menu" className="ff-btn ff-btn-primary">
              Browse Menu <ArrowUpRightIcon size={15} />
            </Link>
          </div>
        ) : (
          <div className="ff-wishlist-grid">
            {wishlist.map((item) => (
              <DishCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Wishlist;

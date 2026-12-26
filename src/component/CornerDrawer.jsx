import React, { useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { StoreContext } from '../storeContext';
import {
  CloseIcon,
  UserIcon,
  HeartIcon,
  PackageIcon,
  DashboardIcon,
  BikeIcon,
  ChevronRightIcon,
  SparklesIcon,
} from './Icons';
import './CornerDrawer.css';

function CornerDrawer() {
  const { currentUser, isAdmin, wishlist, isCornerOpen, closeCorner, logout } =
    useContext(StoreContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isCornerOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeCorner();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCornerOpen, closeCorner]);

  if (!isCornerOpen || !currentUser) return null;

  const displayName =
    currentUser?.fullName ||
    currentUser?.displayName ||
    currentUser?.email?.split('@')[0] ||
    'Guest';

  const goTo = (path) => {
    closeCorner();
    navigate(path);
  };

  const handleLogout = async () => {
    await logout();
    closeCorner();
    navigate('/Home');
  };

  return (
    <div className="ff-drawer-backdrop" onClick={closeCorner} role="presentation">
      <aside
        className="ff-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Your corner."
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ff-drawer-head">
          <div>
            <span className="ff-drawer-eyebrow">FOODFUEL · GOOD THINGS INSIDE</span>
            <h2>Your corner.</h2>
          </div>
          <button
            type="button"
            className="ff-drawer-close"
            onClick={closeCorner}
            aria-label="Close panel"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="ff-drawer-scroll">
          <div className="ff-corner-user">
            <div className="ff-corner-avatar">
              <UserIcon size={22} />
            </div>
            <span className="ff-corner-hello">HELLO, {displayName.toUpperCase()}</span>
            <h3>Your little corner of FoodFuel.</h3>
            <p className="ff-corner-email">
              {currentUser.email} {isAdmin ? '· Admin' : '· Member'}
            </p>
          </div>

          <div className="ff-corner-links">
            <button type="button" className="ff-corner-row" onClick={() => goTo('/wishlist')}>
              <span className="ff-corner-row-left">
                <HeartIcon size={17} />
                <span>Saved favourites</span>
              </span>
              <span className="ff-corner-row-right">
                <span>{wishlist.length}</span>
                <ChevronRightIcon size={15} />
              </span>
            </button>

            <button type="button" className="ff-corner-row" onClick={() => goTo('/Orders')}>
              <span className="ff-corner-row-left">
                <PackageIcon size={17} />
                <span>Order history</span>
              </span>
              <span className="ff-corner-row-right">
                <ChevronRightIcon size={15} />
              </span>
            </button>

            <button type="button" className="ff-corner-row" onClick={() => goTo('/Cart')}>
              <span className="ff-corner-row-left">
                <BikeIcon size={17} />
                <span>Full shopping bag</span>
              </span>
              <span className="ff-corner-row-right">
                <ChevronRightIcon size={15} />
              </span>
            </button>

            {isAdmin && (
              <button type="button" className="ff-corner-row is-admin" onClick={() => goTo('/Admin')}>
                <span className="ff-corner-row-left">
                  <DashboardIcon size={17} />
                  <span>Admin Control Center</span>
                </span>
                <span className="ff-corner-row-right">
                  <ChevronRightIcon size={15} />
                </span>
              </button>
            )}
          </div>

          <div className="ff-corner-note">
            <SparklesIcon size={16} />
            <div>
              <strong>Synced FoodFuel account</strong>
              <span>Your saved favourites and order history stay linked to your profile.</span>
            </div>
          </div>

          <button type="button" className="ff-corner-signout" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </aside>
    </div>
  );
}

export default CornerDrawer;

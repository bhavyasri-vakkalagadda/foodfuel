import React, { useState, useEffect, useContext } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { StoreContext } from '../storeContext';
import {
  HeartIcon,
  BagIcon,
  UserIcon,
  MenuIcon,
  CloseIcon,
  ArrowUpRightIcon,
} from './Icons';
import logoPine from '../assets/foodfuel-logo-pine.png';
import './Header.css';

function Header() {
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { cart, wishlist, currentUser, openBag, openCorner, bagBumpKey } = useContext(StoreContext);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handlePopState = () => setIsMenuOpen(false);
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <>
      <div className="ff-topline">
        <span className="ff-topline-left">GOOD THINGS ARE CLOSE</span>
        <span className="ff-topline-center">
          A little joy, delivered. <span>✳</span>
        </span>
        <Link to="/Menu" className="ff-topline-cta">
          ORDER SOMETHING GOOD <ArrowUpRightIcon size={12} />
        </Link>
      </div>

      <header className={`ff-site-header is-scrolled ${scrolled ? 'has-shadow' : ''}`}>
        <div className="ff-header-inner">
          <Link to="/" className="ff-brand" aria-label="FoodFuel home">
            <img src={logoPine} alt="FoodFuel" className="ff-brand-logo" />
          </Link>

          <nav
            className={`ff-desktop-nav ${isMenuOpen ? 'is-open' : ''}`}
            aria-label="Main navigation"
            onClick={(e) => {
              if (e.target.closest('a')) setIsMenuOpen(false);
            }}
          >
            <NavLink
              to="/Home"
              className={({ isActive }) =>
                `ff-nav-link ${isActive || location.pathname === '/' ? 'active' : ''}`
              }
            >
              Home
            </NavLink>
            <NavLink to="/About" className="ff-nav-link">
              About
            </NavLink>
            <NavLink to="/Menu" className="ff-nav-link">
              Menu
            </NavLink>
            <NavLink to="/Franchise" className="ff-nav-link">
              Franchise
            </NavLink>
            <NavLink to="/Contact" className="ff-nav-link">
              Contact
            </NavLink>
          </nav>

          <div className="ff-header-actions">
            <Link
              to="/wishlist"
              className="ff-saved-link"
              aria-label={`Favorites, ${wishlist.length} saved`}
            >
              <HeartIcon size={16} />
              <span className="ff-saved-text">Saved</span>
              {wishlist.length > 0 && <span className="ff-tiny-count">{wishlist.length}</span>}
            </Link>

            {currentUser ? (
              <>
                <button
                  key={`bag-${bagBumpKey}`}
                  type="button"
                  data-bag-target="true"
                  className={`ff-bag-pill ${bagBumpKey > 0 ? 'is-catching' : ''}`}
                  onClick={openBag}
                  aria-label={`Open bag, ${cartCount} items`}
                >
                  <BagIcon size={15} />
                  <span>Bag</span>
                  <span className={`ff-bag-count ${cartCount > 0 ? 'has-items' : ''}`}>
                    {cartCount}
                  </span>
                </button>

                <button
                  type="button"
                  className="ff-profile-circle"
                  onClick={openCorner}
                  aria-label={`Open profile for ${currentUser.fullName || currentUser.displayName || 'User'}`}
                >
                  <UserIcon size={16} />
                </button>
              </>
            ) : (
              <Link
                to="/Auth"
                state={{ from: `${location.pathname}${location.search}` }}
                className="ff-signin-pill"
              >
                Sign in
              </Link>
            )}

            <button
              type="button"
              className="ff-mobile-btn"
              onClick={() => setIsMenuOpen((o) => !o)}
              aria-label="Toggle Menu"
              aria-expanded={isMenuOpen}
            >
              {isMenuOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}

export default Header;

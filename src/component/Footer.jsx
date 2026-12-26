import React, { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { StoreContext } from '../storeContext';
import logoCream from '../assets/foodfuel-logo-cream.png';
import './Footer.css';

function Footer() {
  const { currentUser, isAdmin, openBag, openCorner } = useContext(StoreContext);
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <footer className="ff-footer">
      <div className="ff-container">
        <div className="ff-footer-top">
          <Link to="/" className="ff-footer-brand" aria-label="FoodFuel home">
            <img src={logoCream} alt="FoodFuel" className="ff-footer-logo" />
          </Link>

          <p className="ff-footer-slogan">
            Good food, great mood.
            <br />
            That&apos;s the whole recipe.
          </p>

          <div className="ff-footer-socials">
            <Link to="/Menu" aria-label="Instagram">
              ig
            </Link>
            <Link to="/Menu" aria-label="TikTok">
              tk
            </Link>
            <Link to="/Contact" aria-label="Contact FoodFuel">
              hi
            </Link>
          </div>
        </div>

        <div className="ff-footer-cols">
          <div className="ff-footer-col">
            <h4>THE GOOD STUFF</h4>
            <ul>
              <li><Link to="/About">About</Link></li>
              <li><Link to="/Menu">Menu</Link></li>
              <li><Link to="/Franchise">Franchise</Link></li>
              <li><Link to="/Contact">Contact</Link></li>
              <li><Link to="/Orders">Track a delivery</Link></li>
            </ul>
          </div>

          <div className="ff-footer-col">
            <h4>YOUR FOODFUEL</h4>
            <ul>
              <li><Link to="/wishlist">Saved favourites</Link></li>
              <li><Link to="/Orders">Order history</Link></li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    if (!openBag()) {
                      navigate('/Auth', { state: { from: `${location.pathname}${location.search}` } });
                    }
                  }}
                >
                  Your bag
                </button>
              </li>
              <li>
                {currentUser ? (
                  <button type="button" onClick={openCorner}>
                    Your profile
                  </button>
                ) : (
                  <Link to="/Auth" state={{ from: `${location.pathname}${location.search}` }}>Sign in</Link>
                )}
              </li>
              {isAdmin && (
                <li>
                  <Link to="/Admin">Admin dashboard</Link>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="ff-footer-bottom">
          <span>© 2026 FOODFUEL. GOOD FOOD, GOOD NEIGHBOURS.</span>
          <div className="ff-footer-legal">
            <Link to="/About">Privacy</Link>
            <Link to="/Contact">Terms</Link>
          </div>
          <span>MADE FRESH DAILY · OPEN TILL LATE</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;

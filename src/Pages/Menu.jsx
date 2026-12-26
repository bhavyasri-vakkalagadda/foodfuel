import React from 'react';
import HorizontalMenu from '../component/HorizontalMenu.jsx';
import './Menu.css';

function Menu() {
  return (
    <div className="ff-menu-page">
      <div className="ff-menu-hero">
        <div className="ff-container">
          <span className="ff-eyebrow">
            <span className="ff-eyebrow-dot" />
            THE GOOD STUFF · FULL KITCHEN
          </span>
          <h1>
            Pick your kind
            <br />
            <em>of good.</em>
          </h1>
          <p>
            Smoky shawarmas, crispy starters, stone-baked pizzas, handcrafted Belgian waffles, sundaes, shakes, and cakes — packed fresh to order.
          </p>
        </div>
      </div>

      <HorizontalMenu />
    </div>
  );
}

export default Menu;

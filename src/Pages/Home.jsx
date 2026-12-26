import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { db } from '../firebase';
import HeroSec from '../component/herosec.jsx';
import DishCard from '../component/DishCard.jsx';
import { menuItems as localMenuItems } from '../menuSeed';
import waffleImg from '../assets/waffle.jpg';
import chocolateImg from '../assets/chocolate.jpg';
import fruitDelightImg from '../assets/fruit-delight.png';
import iceCreamCakeImg from '../assets/ice-cream-cake.png';
import {
  SearchIcon,
  ArrowUpRightIcon,
  MapPinIcon,
  BikeIcon,
  SparklesIcon,
} from '../component/Icons';
import './Home.css';

const homeCategories = [
  'All',
  'Popular',
  'Pizzas',
  'Shawarma',
  'Waffles',
  'Sundaes',
  'Ice Creams',
];

const popularIds = [15, 2, 64, 84, 94, 26];

function Home() {
  const [activeTab, setActiveTab] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [cloudMenuItems, setCloudMenuItems] = useState([]);

  useEffect(() => {
    let active = true;
    const fetchMenu = async () => {
      try {
        const snap = await getDocs(query(collection(db, 'menuItems'), orderBy('id', 'asc')));
        if (!active) return;
        const list = snap.docs.map((docSnap) => ({ ...docSnap.data(), docId: docSnap.id }));
        if (list.length > 0) setCloudMenuItems(list);
      } catch (err) {
        console.warn('Using local menu catalog on Home:', err);
      }
    };
    fetchMenu();
    return () => {
      active = false;
    };
  }, []);

  const showcaseDishes = useMemo(() => {
    const sourceItems = cloudMenuItems.length > 0 ? cloudMenuItems : localMenuItems;
    const localOutOfStock = JSON.parse(localStorage.getItem('localOutOfStockIds') || '[]');
    const available = sourceItems.filter((i) => !i.outOfStock && !localOutOfStock.includes(i.id));

    let list;
    if (activeTab === 'Popular') {
      list = available.filter((i) => popularIds.includes(i.id));
    } else if (activeTab === 'All') {
      const picks = [];
      ['Waffles', 'Shawarma', 'Pizzas', 'Sundaes', 'Ice Creams', 'Shakes'].forEach((cat) => {
        const match = available.find((i) => i.type === cat);
        if (match) picks.push(match);
      });
      list = picks;
    } else {
      list = available.filter((i) => i.type === activeTab);
    }

    const q = searchTerm.trim().toLowerCase();
    if (q) {
      list = available.filter(
        (i) => i.name.toLowerCase().includes(q) || i.type.toLowerCase().includes(q)
      );
    }

    return list.slice(0, 6);
  }, [activeTab, searchTerm, cloudMenuItems]);

  return (
    <div className="ff-home">
      <HeroSec />

      {/* Section 1: Pick your kind of good. */}
      <section id="menu-section" className="ff-home-menu-sec">
        <div className="ff-container">
          <div className="ff-pick-header">
            <div>
              <span className="ff-eyebrow">
                <span className="ff-eyebrow-dot" />
                THE GOOD STUFF
              </span>
              <h2 className="ff-section-title">
                Pick your kind
                <br />
                <em>of good.</em>
              </h2>
            </div>

            <div className="ff-pick-aside">
              <p>
                Little neighbourhood gems, big feel-good flavours. Find your next favourite in a few taps.
              </p>
              <Link to="/Menu" className="ff-deliver-pill">
                <MapPinIcon size={14} />
                <span>
                  Explore full menu · <strong>100+ dishes</strong>
                </span>
                <span>›</span>
              </Link>
            </div>
          </div>

          <div className="ff-pick-controls">
            <div className="ff-tab-strip" role="tablist" aria-label="Featured menu tabs">
              {homeCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === cat}
                  className={`ff-text-tab ${activeTab === cat ? 'active' : ''}`}
                  onClick={() => setActiveTab(cat)}
                >
                  {cat}
                  {cat === 'Popular' && <span className="ff-tab-star"> ✳</span>}
                </button>
              ))}
            </div>

            <div className="ff-pill-search">
              <SearchIcon size={15} />
              <input
                id="home-menu-search"
                name="homeMenuSearch"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search something good..."
                aria-label="Search dishes"
              />
            </div>
          </div>

          <div className="ff-pick-grid">
            {showcaseDishes.map((item) => (
              <DishCard key={item.id} item={item} />
            ))}
          </div>

          <div className="ff-pick-footer">
            <span>
              <SparklesIcon size={14} /> Always made fresh, never boring.
            </span>
            <Link to="/Menu" className="ff-inline-link">
              View all menu items <ArrowUpRightIcon size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* Section 2: 3-Step Deep Pine Journey */}
      <section id="how-it-works" className="ff-steps-sec">
        <div className="ff-container">
          <div className="ff-steps-head">
            <span className="ff-eyebrow is-light">
              <span className="ff-eyebrow-dot" />
              LESS SCROLLING, MORE SAVORING
            </span>
            <h2>
              From “what&apos;s for dinner?”
              <br />
              <em>to “that was perfect.”</em>
            </h2>
            <p>Three little steps between craving and happy.</p>
          </div>

          <div className="ff-timeline-rail" aria-hidden="true">
            <span className="ff-step-node is-lit">01</span>
            <span className="ff-step-line is-lit" />
            <span className="ff-step-node is-lit">02</span>
            <span className="ff-step-line" />
            <span className="ff-step-node">03</span>
          </div>

          <div className="ff-steps-grid">
            <article className="ff-step-card">
              <div className="ff-step-art is-sand">
                <div className="ff-step-circle-photo">
                  <img src={waffleImg} alt="Fresh Belgian Waffle" />
                </div>
                <span className="ff-step-spark">✳</span>
              </div>
              <span className="ff-step-label">01 / DISCOVER</span>
              <h3>Find your new favourite.</h3>
              <p>Good kitchens, bold flavours, sweet classics. All just around your corner.</p>
              <Link to="/Menu">
                Explore the menu <ArrowUpRightIcon size={13} />
              </Link>
            </article>

            <article className="ff-step-card">
              <div className="ff-step-art is-sage">
                <svg viewBox="0 0 260 170" className="ff-mini-map" aria-hidden="true">
                  <line x1="20" y1="30" x2="240" y2="140" stroke="rgba(23,62,51,0.14)" strokeWidth="1.5" />
                  <line x1="70" y1="15" x2="180" y2="160" stroke="rgba(23,62,51,0.14)" strokeWidth="1.5" />
                  <line x1="15" y1="130" x2="230" y2="45" stroke="rgba(23,62,51,0.12)" strokeWidth="1.5" />
                  <circle cx="62" cy="128" r="14" fill="#e75c3d" />
                  <circle cx="136" cy="84" r="13" fill="#efbd54" />
                  <circle cx="204" cy="46" r="14" fill="#fbf9f3" stroke="rgba(23,62,51,0.2)" />
                </svg>
                <span className="ff-map-chip">18 MIN AWAY</span>
              </div>
              <span className="ff-step-label">02 / THE JOURNEY</span>
              <h3>Watch the good stuff come to you.</h3>
              <p>Your meal makes the trip. Follow the status, catch the good vibes.</p>
              <Link to="/Orders">
                See order tracking <ArrowUpRightIcon size={13} />
              </Link>
            </article>

            <article className="ff-step-card">
              <div className="ff-step-art is-gold">
                <div className="ff-step-box">
                  <img src={chocolateImg} alt="FoodFuel Platter" />
                </div>
                <span className="ff-step-spark is-white">✦</span>
              </div>
              <span className="ff-step-label">03 / ENJOY</span>
              <h3>Open up. Dig right in.</h3>
              <p>Fresh from our kitchen, packed warm or chilled for your moment.</p>
              <Link to="/About">
                Our story <ArrowUpRightIcon size={13} />
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* Section 3: Tomato Promo Band */}
      <section className="ff-tomato-band">
        <div className="ff-container ff-tomato-inner">
          <div className="ff-tomato-copy">
            <span className="ff-eyebrow is-light">
              <span className="ff-eyebrow-dot is-gold" />
              GOOD THINGS DON&apos;T WAIT
            </span>
            <h2>
              A little joy
              <br />
              is <em>on its way.</em>
            </h2>
            <p>
              Great food, from kitchens you&apos;ll love, straight to your door. No drama. Just dinner and dessert.
            </p>
            <Link to="/Menu" className="ff-btn ff-btn-secondary">
              <span>Find your feel-good</span>
              <ArrowUpRightIcon size={15} />
            </Link>
          </div>

          <div className="ff-tomato-visual">
            <div className="ff-tomato-ring" />
            <div className="ff-tomato-plate">
              <img src={fruitDelightImg} alt="FoodFuel Chef Parfait" />
            </div>
            <div className="ff-love-sticker" aria-hidden="true">
              <span>MADE WITH A LITTLE</span>
              <strong>LOVE</strong>
            </div>
            <div className="ff-ontheway-pill">
              <BikeIcon size={14} />
              <span>ON THE WAY</span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Your food, in motion. */}
      <section className="ff-motion-sec">
        <div className="ff-container">
          <div className="ff-motion-head">
            <div>
              <span className="ff-eyebrow">
                <span className="ff-eyebrow-dot" />
                A LITTLE LOOK AHEAD
              </span>
              <h2 className="ff-section-title">
                Your food,
                <br />
                <em>in motion.</em>
              </h2>
            </div>
            <Link to="/Orders" className="ff-btn ff-btn-secondary">
              <span>See order tracking</span>
              <ArrowUpRightIcon size={14} />
            </Link>
          </div>

          <div className="ff-motion-card">
            <div className="ff-motion-map">
              <svg viewBox="0 0 540 280" className="ff-route-svg" aria-label="Sample delivery route">
                <rect x="44" y="34" width="110" height="62" rx="10" fill="rgba(18,62,50,0.08)" />
                <rect x="196" y="28" width="120" height="70" rx="10" fill="rgba(18,62,50,0.08)" />
                <ellipse cx="386" cy="54" rx="52" ry="30" fill="rgba(18,62,50,0.12)" />
                <rect x="330" y="108" width="108" height="74" rx="10" fill="rgba(18,62,50,0.08)" />
                <ellipse cx="105" cy="212" rx="64" ry="34" fill="rgba(18,62,50,0.14)" />
                <rect x="200" y="196" width="115" height="64" rx="10" fill="rgba(18,62,50,0.08)" />
                <path
                  d="M74 205 C 165 205, 170 135, 270 120 S 390 66, 466 68"
                  fill="none"
                  stroke="#fbf9f3"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                <path
                  d="M74 205 C 165 205, 170 135, 270 120 S 390 66, 466 68"
                  fill="none"
                  stroke="#e75c3d"
                  strokeWidth="3.5"
                  strokeDasharray="7 7"
                  strokeLinecap="round"
                />
                <circle cx="74" cy="205" r="14" fill="#e75c3d" />
                <circle cx="270" cy="120" r="13" fill="#efbd54" />
                <circle cx="466" cy="68" r="15" fill="#123e32" />
              </svg>
              <span className="ff-map-badge-kitchen">FOODFUEL KITCHEN</span>
              <span className="ff-map-badge-you">YOU</span>
            </div>

            <div className="ff-motion-info">
              <div className="ff-motion-top-row">
                <span className="ff-sample-pill">● LIVE TRACKING</span>
                <span className="ff-sample-id">#FF-20481</span>
              </div>
              <span className="ff-sample-sub">FOODFUEL KITCHEN · BELGIAN WAFFLE &amp; SHAWARMA</span>
              <h3>
                Made with love.
                <br />
                <em>On the move.</em>
              </h3>

              <div className="ff-motion-progress">
                <span className="is-done" />
                <span />
                <span />
              </div>

              <div className="ff-motion-eta-row">
                <div>
                  <strong>Preparing your order</strong>
                  <small>Our kitchen is on it.</small>
                </div>
                <div className="ff-eta-num">
                  <strong>18–24</strong>
                  <small>MIN</small>
                </div>
              </div>

              <Link to="/Orders" className="ff-inline-link">
                Open your orders <ArrowUpRightIcon size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Bottom Moments CTA */}
      <section className="ff-moments-sec">
        <div className="ff-container ff-moments-inner">
          <div className="ff-moments-copy">
            <span className="ff-eyebrow">
              <span className="ff-eyebrow-dot" />
              SAVE ROOM FOR SOMETHING GOOD
            </span>
            <h2 className="ff-section-title">
              Good food.
              <br />
              <em>Great little moments.</em>
            </h2>
            <p>There&apos;s always something delicious just around the corner.</p>
            <Link to="/Menu" className="ff-btn ff-btn-primary">
              <span>Let&apos;s find your next</span>
              <ArrowUpRightIcon size={15} />
            </Link>
          </div>

          <div className="ff-moments-visual">
            <div className="ff-moments-circle">
              <img src={iceCreamCakeImg} alt="FoodFuel Celebration Ice Cream Cake" />
            </div>
            <div className="ff-moments-sticker" aria-hidden="true">
              made
              <br />
              for your
              <br />
              moment
            </div>
            <span className="ff-moments-star" aria-hidden="true">✳</span>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;

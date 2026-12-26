import React from 'react';
import { Link } from 'react-router-dom';
import waffleImg from '../assets/waffle.jpg';
import chocolateImg from '../assets/chocolate.jpg';
import iceCreamCakeImg from '../assets/ice-cream-cake.png';
import fruitDelightImg from '../assets/fruit-delight.png';
import { SparklesIcon, UsersIcon, ShieldCheckIcon, ArrowUpRightIcon } from '../component/Icons';
import './About.css';

const craftPillars = [
  {
    num: '01 / HOT & COLD',
    title: 'Dual-Kitchen Craft',
    desc: 'Flame-roasted shawarmas, stone-baked pizzas, and small-batch ice creams prepared in one kitchen — packed separately so hot stays crisp and scoops stay frozen.',
    icon: SparklesIcon,
  },
  {
    num: '02 / HONEST',
    title: 'Everyday Pricing',
    desc: 'From ₹50 classic scoops to loaded waffles and cheesecakes, our menu is built for spontaneous cravings, study nights, and weekend feasts without the markup.',
    icon: UsersIcon,
  },
  {
    num: '03 / FRESH',
    title: 'Made Only on Order',
    desc: 'No trays waiting under heat lamps. Waffles are pressed golden, shakes are hand-spun thick, and starters come straight off the grill the moment your ticket drops.',
    icon: ShieldCheckIcon,
  },
];

const signatures = [
  {
    img: fruitDelightImg,
    name: 'Creamery & Sundaes',
    role: 'Slow-churned scoops, layered sundaes & real-fruit smoothies',
  },
  {
    img: waffleImg,
    name: 'Warm Belgian Waffles',
    role: 'Crisp edges, fluffy centers, Nutella, KitKat & triple chocolate',
  },
  {
    img: chocolateImg,
    name: 'Celebration Cakes & Shakes',
    role: 'Rich truffle slices, Oreo & thick shakes blended chilled to order',
  },
];

const galleryMoments = [
  {
    img: waffleImg,
    alt: 'Freshly pressed Belgian waffle drizzled warm',
  },
  {
    img: chocolateImg,
    alt: 'Rich chocolate dessert platter prepped at FoodFuel',
  },
  {
    img: iceCreamCakeImg,
    alt: 'Handcrafted layered ice cream cake',
  },
];

function About() {
  return (
    <div className="ff-about-page">
      <div className="ff-container">
        <section className="ff-editorial-hero">
          <div className="ff-editorial-copy">
            <span className="ff-eyebrow">
              <span className="ff-eyebrow-dot" />
              OUR STORY · FOODFUEL
            </span>
            <h1>
              Cravings met with
              <br />
              <em>real craft.</em>
            </h1>
            <p className="ff-editorial-lead">
              FoodFuel started with one simple idea: you shouldn&apos;t need three different apps to grab a spicy shawarma, a bubbling pizza, and a cold scoop of ice cream at midnight. We bring bold savoury bites and feel-good desserts together under one roof — fresh, fast, and priced for every day.
            </p>
            <div className="ff-about-stats">
              <div className="ff-stat-box">
                <strong>98</strong>
                <span>Menu Dishes</span>
              </div>
              <div className="ff-stat-box">
                <strong>10</strong>
                <span>Categories</span>
              </div>
              <div className="ff-stat-box">
                <strong>₹50</strong>
                <span>Starting Price</span>
              </div>
            </div>
            <Link to="/Menu" className="ff-btn ff-btn-primary">
              <span>Explore the menu</span>
              <ArrowUpRightIcon size={15} />
            </Link>
          </div>

          <div className="ff-blob-visual">
            <div className="ff-blob-outline" aria-hidden="true" />
            <div className="ff-blob-frame">
              <img src={iceCreamCakeImg} alt="FoodFuel handcrafted ice cream cake" />
            </div>
            <div className="ff-blob-sticker" aria-hidden="true">
              FRESH
              <br />
              DAILY
              <span>✳</span>
            </div>
          </div>
        </section>

        <section className="ff-about-section">
          <div className="ff-centered-head">
            <span className="ff-eyebrow">
              <span className="ff-eyebrow-dot" />
              HOW WE DO IT
            </span>
            <h2 className="ff-section-title">
              Good food, <em>great mood.</em>
            </h2>
          </div>

          <div className="ff-values-grid">
            {craftPillars.map((val) => {
              const Icon = val.icon;
              return (
                <div key={val.num} className="ff-value-card">
                  <div className="ff-value-top">
                    <span className="ff-value-num">{val.num}</span>
                    <span className="ff-value-icon">
                      <Icon size={18} />
                    </span>
                  </div>
                  <h3>{val.title}</h3>
                  <p>{val.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="ff-about-section">
          <div className="ff-centered-head">
            <span className="ff-eyebrow">
              <span className="ff-eyebrow-dot" />
              WHAT WE&apos;RE KNOWN FOR
            </span>
            <h2 className="ff-section-title">
              From first scoop <em>to last slice.</em>
            </h2>
          </div>

          <div className="ff-team-grid">
            {signatures.map((item) => (
              <div key={item.name} className="ff-team-card">
                <div className="ff-team-media">
                  <img src={item.img} alt={item.name} />
                </div>
                <div className="ff-team-info">
                  <h3>{item.name}</h3>
                  <p>{item.role}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="ff-about-section">
          <div className="ff-centered-head">
            <span className="ff-eyebrow">
              <span className="ff-eyebrow-dot" />
              FRESH FROM OUR COUNTER
            </span>
            <h2 className="ff-section-title">
              A peek <em>at the craft.</em>
            </h2>
          </div>

          <div className="ff-gallery-grid">
            {galleryMoments.map((tile) => (
              <div key={tile.alt} className="ff-gallery-tile">
                <img src={tile.img} alt={tile.alt} />
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default About;

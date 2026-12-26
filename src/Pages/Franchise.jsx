import React, { useState } from 'react';
import { isValidEmail } from '../utils/validation';
import waffleImg from '../assets/waffle.jpg';
import {
  TrendingUpIcon,
  AwardIcon,
  ShieldCheckIcon,
  CheckCircleIcon,
  ArrowUpRightIcon,
} from '../component/Icons';
import './Franchise.css';

const benefits = [
  {
    icon: TrendingUpIcon,
    title: 'Proven Unit Economics',
    desc: 'Dual sweet-and-savory menus drive consistent all-day footfall and healthy average order values.',
  },
  {
    icon: AwardIcon,
    title: 'Exclusive Recipe Vault',
    desc: 'Access standardized sauces, signature waffle batters, shawarma marinades, and artisan ice cream mixes.',
  },
  {
    icon: ShieldCheckIcon,
    title: '360° Partner Support',
    desc: 'From location evaluation and store layout to chef training and launch marketing, our team backs every step.',
  },
];

const steps = [
  { num: '01', title: 'Submit Inquiry', desc: 'Share your city and preferred store format.' },
  { num: '02', title: 'Discovery & Site', desc: 'Review investment deck and evaluate high-footfall sites.' },
  { num: '03', title: 'Setup & Training', desc: 'Complete kitchen buildout and 2-week culinary training.' },
  { num: '04', title: 'Grand Opening', desc: 'Launch with full marketing and supply-chain activation.' },
];

function Franchise() {
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState('');
  const [inquiry, setInquiry] = useState({ name: '', email: '', city: '', format: 'Express Cafe' });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inquiry.name.trim().length < 2) {
      setFormError('Please enter your name (at least 2 characters).');
      return;
    }
    if (!isValidEmail(inquiry.email)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (inquiry.city.trim().length < 2) {
      setFormError('Please enter your city or neighbourhood.');
      return;
    }
    setFormError('');
    setSubmitted(true);
    setInquiry({ name: '', email: '', city: '', format: 'Express Cafe' });
  };

  return (
    <div className="ff-franchise-page">
      <div className="ff-container">
        <section className="ff-editorial-hero">
          <div className="ff-editorial-copy">
            <span className="ff-eyebrow">
              <span className="ff-eyebrow-dot" />
              GROW SOMETHING GOOD
            </span>
            <h1>
              Bring FoodFuel <em>to</em>
              <br />
              <em>your corner.</em>
            </h1>
            <p className="ff-editorial-lead">
              Interested in a neighbourhood food partnership? Share a little about your market and our franchise team will send over our full launch kit.
            </p>
            <a href="#franchise-form" className="ff-btn ff-btn-primary">
              <span>Start your inquiry</span>
              <ArrowUpRightIcon size={15} />
            </a>
          </div>

          <div className="ff-blob-visual">
            <div className="ff-blob-outline" aria-hidden="true" />
            <div className="ff-blob-frame">
              <img src={waffleImg} alt="FoodFuel Signature Belgian Craft" />
            </div>
            <div className="ff-blob-sticker" aria-hidden="true">
              GOOD
              <br />
              THINGS
              <span>✳</span>
            </div>
          </div>
        </section>

        <section className="ff-franchise-section">
          <div className="ff-centered-head">
            <span className="ff-eyebrow">
              <span className="ff-eyebrow-dot" />
              WHY FOODFUEL
            </span>
            <h2 className="ff-section-title">
              Built for modern <em>food partners.</em>
            </h2>
          </div>

          <div className="ff-benefits-grid">
            {benefits.map((b, i) => {
              const Icon = b.icon;
              return (
                <div key={i} className="ff-benefit-card">
                  <div className="ff-benefit-icon">
                    <Icon size={20} />
                  </div>
                  <h3>{b.title}</h3>
                  <p>{b.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="ff-franchise-section">
          <div className="ff-centered-head">
            <span className="ff-eyebrow">
              <span className="ff-eyebrow-dot" />
              LAUNCH ROADMAP
            </span>
            <h2 className="ff-section-title">
              From inquiry to <em>opening day.</em>
            </h2>
          </div>

          <div className="ff-roadmap-grid">
            {steps.map((s) => (
              <div key={s.num} className="ff-roadmap-step">
                <span className="ff-roadmap-num">{s.num}</span>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="franchise-form" className="ff-franchise-inquiry">
          <div className="ff-inquiry-copy">
            <span className="ff-eyebrow">
              <span className="ff-eyebrow-dot" />
              PARTNER INQUIRY
            </span>
            <h2>
              Let&apos;s talk about <em>your neighbourhood.</em>
            </h2>
            <p>
              Leave your details and our partnerships team will share the investment breakdown, footprint specs, and onboarding timeline.
            </p>
          </div>

          <div className="ff-paper-form-card">
            {submitted ? (
              <div className="ff-inquiry-success">
                <CheckCircleIcon size={28} />
                <h3>Inquiry Received!</h3>
                <p>Our partnership team will reach out within 24 hours with the FoodFuel kit.</p>
                <button
                  type="button"
                  className="ff-btn ff-btn-secondary"
                  onClick={() => setSubmitted(false)}
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form className="ff-inquiry-form" onSubmit={handleSubmit} noValidate>
                {formError && (
                  <div className="ff-form-alert" role="alert">
                    {formError}
                  </div>
                )}
                <div className="ff-field">
                  <label htmlFor="f-name">Your name</label>
                  <input
                    id="f-name"
                    type="text"
                    required
                    placeholder="Alex Sharma"
                    value={inquiry.name}
                    onChange={(e) => setInquiry({ ...inquiry, name: e.target.value })}
                  />
                </div>
                <div className="ff-field">
                  <label htmlFor="f-email">Email address</label>
                  <input
                    id="f-email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={inquiry.email}
                    onChange={(e) => setInquiry({ ...inquiry, email: e.target.value })}
                  />
                </div>
                <div className="ff-field-row">
                  <div className="ff-field">
                    <label htmlFor="f-city">City or neighbourhood</label>
                    <input
                      id="f-city"
                      type="text"
                      required
                      placeholder="Hyderabad"
                      value={inquiry.city}
                      onChange={(e) => setInquiry({ ...inquiry, city: e.target.value })}
                    />
                  </div>
                  <div className="ff-field">
                    <label htmlFor="f-format">What are you imagining?</label>
                    <select
                      id="f-format"
                      value={inquiry.format}
                      onChange={(e) => setInquiry({ ...inquiry, format: e.target.value })}
                    >
                      <option value="Express Cafe">Express Kiosk / Cafe</option>
                      <option value="Flagship Bistro">Flagship Dine-In Bistro</option>
                      <option value="Cloud Kitchen">Delivery Cloud Kitchen</option>
                    </select>
                  </div>
                </div>
                <button type="submit" className="ff-btn ff-btn-primary ff-inquire-submit">
                  <span>Send partner interest</span>
                  <ArrowUpRightIcon size={15} />
                </button>
              </form>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default Franchise;

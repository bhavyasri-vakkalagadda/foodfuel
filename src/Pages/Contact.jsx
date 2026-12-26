import React, { useState } from 'react';
import { isValidEmail } from '../utils/validation';
import chocolateImg from '../assets/chocolate.jpg';
import {
  MapPinIcon,
  PhoneIcon,
  MailIcon,
  ClockIcon,
  CheckCircleIcon,
  ArrowUpRightIcon,
} from '../component/Icons';
import './Contact.css';

function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: 'A little question', message: '' });
  const [formError, setFormError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      setFormError('Please enter your name (at least 2 characters).');
      return;
    }
    if (!isValidEmail(form.email)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (form.message.trim().length < 10) {
      setFormError('Please enter a message of at least 10 characters.');
      return;
    }
    setFormError('');
    setSent(true);
    setForm({ name: '', email: '', subject: 'A little question', message: '' });
  };

  return (
    <div className="ff-contact-page">
      <div className="ff-container">
        <section className="ff-editorial-hero">
          <div className="ff-editorial-copy">
            <span className="ff-eyebrow">
              <span className="ff-eyebrow-dot" />
              WE&apos;RE ALL EARS
            </span>
            <h1>
              A little note <em>goes a</em>
              <br />
              <em>long way.</em>
            </h1>
            <p className="ff-editorial-lead">
              Questions, party catering ideas, or a dish you think we should try? Drop us a message below and our kitchen team will get back to you within 24 hours.
            </p>
            <div className="ff-contact-chips">
              <span>
                <MapPinIcon size={14} /> 123 Sweet Street, NY
              </span>
              <span>
                <PhoneIcon size={14} /> (+91) 96188 96169
              </span>
              <span>
                <MailIcon size={14} /> hello@foodclub.com
              </span>
            </div>
          </div>

          <div className="ff-blob-visual">
            <div className="ff-blob-outline" aria-hidden="true" />
            <div className="ff-blob-frame">
              <img src={chocolateImg} alt="FoodFuel Signature Table" />
            </div>
            <div className="ff-blob-sticker" aria-hidden="true">
              GOOD
              <br />
              THINGS
              <span>✳</span>
            </div>
          </div>
        </section>

        <section className="ff-contact-grid">
          <div className="ff-contact-left">
            <span className="ff-eyebrow">
              <span className="ff-eyebrow-dot" />
              SAY HELLO
            </span>
            <h2>
              What&apos;s on
              <br />
              <em>your mind?</em>
            </h2>
            <p className="ff-contact-sub">
              Whether it&apos;s an order question or an upcoming event, we love hearing from our neighbours.
            </p>

            <div className="ff-hours-callout">
              <span className="ff-callout-badge">
                <ClockIcon size={16} />
              </span>
              <div>
                <strong>Kitchen &amp; Creamery Hours</strong>
                <span>Mon–Thu 10 AM – 11 PM · Fri–Sat till 12:30 AM · Sun 10:30 AM – 11:30 PM</span>
              </div>
            </div>
          </div>

          <div className="ff-paper-form-card">
            {sent ? (
              <div className="ff-contact-sent">
                <CheckCircleIcon size={28} />
                <h3>Message Sent!</h3>
                <p>Thanks for reaching out to FoodFuel. We&apos;ll reply shortly.</p>
                <button
                  type="button"
                  className="ff-btn ff-btn-secondary"
                  onClick={() => setSent(false)}
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                {formError && (
                  <div className="ff-form-alert" role="alert">
                    {formError}
                  </div>
                )}
                <div className="ff-field">
                  <label htmlFor="c-name">Your name</label>
                  <input
                    id="c-name"
                    type="text"
                    required
                    placeholder="Your name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>

                <div className="ff-field">
                  <label htmlFor="c-email">Email address</label>
                  <input
                    id="c-email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>

                <div className="ff-field">
                  <label htmlFor="c-subject">What&apos;s this about?</label>
                  <select
                    id="c-subject"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  >
                    <option value="A little question">A little question</option>
                    <option value="Event or party catering">Event or party catering</option>
                    <option value="Order feedback">Order feedback</option>
                    <option value="Menu suggestion">Menu suggestion</option>
                  </select>
                </div>

                <div className="ff-field">
                  <label htmlFor="c-message">Your message</label>
                  <textarea
                    id="c-message"
                    required
                    rows="4"
                    placeholder="Write your note here..."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                  />
                </div>

                <button type="submit" className="ff-btn ff-btn-primary ff-contact-submit">
                  <span>Send message</span>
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

export default Contact;

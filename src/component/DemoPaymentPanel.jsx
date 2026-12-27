import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { formatMoney } from '../utils/price';
import { CheckCircleIcon, ShieldCheckIcon, SmartphoneIcon, CreditCardIcon } from './Icons';
import './DemoPaymentPanel.css';

function formatTimer(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function DemoPaymentPanel({
  paymentMethod,
  amount,
  paymentRef,
  confirmed,
  onConfirm,
  onRegenerate,
}) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(300);

  useEffect(() => {
    if (paymentMethod !== 'upi') return undefined;
    let active = true;
    const payload = `FOODFUEL DEMO PAYMENT | Amount: ${formatMoney(amount)} | Ref: ${paymentRef} | TEST ONLY - DO NOT PAY REAL MONEY`;
    QRCode.toDataURL(payload, {
      width: 240,
      margin: 2,
      color: {
        dark: '#123e32',
        light: '#fffdf8',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch((err) => {
        console.warn('Could not generate demo QR code:', err);
      });
    return () => {
      active = false;
    };
  }, [paymentMethod, amount, paymentRef]);

  useEffect(() => {
    if (paymentMethod !== 'upi' || confirmed) return undefined;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [paymentMethod, confirmed, paymentRef]);

  const handleSimulatePayment = () => {
    setVerifying(true);
    setTimeout(() => {
      setVerifying(false);
      onConfirm();
    }, 850);
  };

  const handleRefreshQr = () => {
    setSecondsLeft(300);
    onRegenerate();
  };

  if (paymentMethod === 'cod') {
    return (
      <div className="ff-pay-box is-cod">
        <ShieldCheckIcon size={18} />
        <div>
          <strong>Cash on Delivery selected</strong>
          <span>Pay {formatMoney(amount)} at your doorstep when your order arrives.</span>
        </div>
      </div>
    );
  }

  if (confirmed) {
    return (
      <div className="ff-pay-box is-verified" role="status">
        <CheckCircleIcon size={20} />
        <div>
          <strong>Demo payment verified · {formatMoney(amount)}</strong>
          <span>
            Sandbox Ref: <code>{paymentRef}</code> · Ready to place order to Firebase.
          </span>
        </div>
      </div>
    );
  }

  if (paymentMethod === 'upi') {
    return (
      <div className="ff-upi-panel">
        <div className="ff-sandbox-banner">
          <ShieldCheckIcon size={15} />
          <span>DEMO / SANDBOX UPI SCANNER — No real money is charged</span>
        </div>

        <div className="ff-upi-grid">
          <div className="ff-qr-stage">
            <div className={`ff-qr-frame ${secondsLeft === 0 ? 'is-expired' : ''}`}>
              {qrDataUrl ? (
                <img src={qrDataUrl} alt={`Demo UPI payment QR for ${formatMoney(amount)}`} />
              ) : (
                <div className="ff-qr-loading">Generating QR...</div>
              )}
              {secondsLeft > 0 && <div className="ff-qr-scanline" aria-hidden="true" />}
            </div>
            <span className="ff-qr-timer">
              {secondsLeft > 0 ? `Expires in ${formatTimer(secondsLeft)}` : 'QR expired — regenerate'}
            </span>
          </div>

          <div className="ff-upi-details">
            <div className="ff-upi-head">
              <SmartphoneIcon size={17} />
              <strong>Scan &amp; Verify (Test Mode)</strong>
            </div>

            <div className="ff-upi-meta">
              <div>
                <span>Amount</span>
                <strong>{formatMoney(amount)}</strong>
              </div>
              <div>
                <span>Sandbox VPA</span>
                <strong>demo@foodfuel.test</strong>
              </div>
              <div>
                <span>Reference</span>
                <strong>{paymentRef}</strong>
              </div>
            </div>

            <p className="ff-upi-note">
              This is a simulated QR scanner for testing checkout. To accept real UPI/card payments safely in production, connect a backend-verified gateway such as Razorpay or Stripe.
            </p>

            <div className="ff-upi-actions">
              <button
                type="button"
                className="ff-btn ff-btn-pine ff-sim-pay-btn"
                onClick={handleSimulatePayment}
                disabled={verifying || secondsLeft === 0}
              >
                {verifying ? 'Verifying transaction...' : `Simulate Payment · ${formatMoney(amount)}`}
              </button>
              <button type="button" className="ff-btn ff-btn-secondary" onClick={handleRefreshQr}>
                New QR
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ff-upi-panel">
      <div className="ff-sandbox-banner">
        <ShieldCheckIcon size={15} />
        <span>DEMO / SANDBOX CARD GATEWAY — Do not enter real card numbers</span>
      </div>

      <div className="ff-card-demo-body">
        <div className="ff-upi-head">
          <CreditCardIcon size={17} />
          <strong>Secure Gateway Simulation</strong>
        </div>
        <p className="ff-upi-note">
          For your security, real card details are never collected without a PCI-compliant backend gateway (like Razorpay or Stripe). Click below to simulate a verified card transaction of <strong>{formatMoney(amount)}</strong>.
        </p>
        <div className="ff-upi-meta is-inline">
          <div>
            <span>Reference</span>
            <strong>{paymentRef}</strong>
          </div>
          <div>
            <span>Amount</span>
            <strong>{formatMoney(amount)}</strong>
          </div>
        </div>
        <button
          type="button"
          className="ff-btn ff-btn-pine ff-sim-pay-btn"
          onClick={handleSimulatePayment}
          disabled={verifying}
        >
          {verifying ? 'Verifying transaction...' : `Simulate Card Payment · ${formatMoney(amount)}`}
        </button>
      </div>
    </div>
  );
}

export default DemoPaymentPanel;

import React, { useContext, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { StoreContext } from '../storeContext';
import fallbackFoodImg from '../assets/chocolate.jpg';
import './FlyToCartLayer.css';

function FlyingCard({ entry, onDone, onLand }) {
  const elRef = useRef(null);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;

    const { startRect } = entry;
    const bagEl = document.querySelector('[data-bag-target="true"]');
    const bagRect = bagEl
      ? bagEl.getBoundingClientRect()
      : { left: window.innerWidth - 68, top: 32, width: 44, height: 40 };

    const startW = Math.min(260, Math.max(150, startRect.width));
    const startH = Math.min(210, Math.max(130, startRect.height));
    const startX = startRect.left + startRect.width / 2 - startW / 2;
    const startY = startRect.top + startRect.height / 2 - startH / 2;

    const endX = bagRect.left + bagRect.width / 2 - startW / 2;
    const endY = bagRect.top + bagRect.height / 2 - startH / 2;

    // Mid-flight control point arcs gracefully upward like a folded page gliding into the bag
    const ctrlX = (startX + endX) / 2 + (endX >= startX ? -40 : 40);
    const ctrlY = Math.min(startY, endY) - 110;

    const flight = { t: 0 };

    gsap.set(el, {
      left: 0,
      top: 0,
      width: startW,
      height: startH,
      x: startX,
      y: startY,
      scale: 1,
      rotationZ: 0,
      rotationX: 0,
      rotationY: 0,
      opacity: 1,
    });

    const tl = gsap.timeline({
      onComplete: () => onDone(entry.id),
    });

    // Beat 1: Tactile "pack / fold" lift like a card page curling slightly
    tl.to(el, {
      scale: 0.62,
      rotationZ: -10,
      rotationY: 16,
      rotationX: 8,
      y: startY - 26,
      duration: 0.22,
      ease: 'back.out(1.6)',
    });

    // Beat 2: Smooth quadratic Bezier arc flight right into the header Bag button
    tl.to(flight, {
      t: 1,
      duration: 0.56,
      ease: 'power2.inOut',
      onUpdate: () => {
        const u = flight.t;
        const inv = 1 - u;
        const curX = inv * inv * startX + 2 * inv * u * ctrlX + u * u * endX;
        const curY = inv * inv * (startY - 26) + 2 * inv * u * ctrlY + u * u * endY;
        const curScale = 0.62 + (0.14 - 0.62) * Math.pow(u, 1.15);
        const curRotZ = -10 + Math.sin(u * Math.PI) * -14 + u * 22;
        const curRotY = 16 + u * 164; // crisp half-page flip as it tucks in
        const curOpacity = u > 0.78 ? 1 - (u - 0.78) / 0.22 : 1;

        gsap.set(el, {
          x: curX,
          y: curY,
          scale: curScale,
          rotationZ: curRotZ,
          rotationY: curRotY,
          opacity: curOpacity,
        });
      },
    });

    // Beat 3: Trigger bag catch bounce right as the packed page drops in
    tl.call(onLand, null, 0.7);

    return () => {
      tl.kill();
    };
  }, [entry, onDone, onLand]);

  return (
    <div ref={elRef} className="ff-flying-card" aria-hidden="true">
      <div className="ff-flying-inner">
        <img
          src={entry.img}
          alt=""
          onError={(e) => {
            e.currentTarget.src = fallbackFoodImg;
          }}
        />
        <div className="ff-flying-meta">
          <span className="ff-flying-stamp">PACKED ✳</span>
          <strong>{entry.name}</strong>
        </div>
      </div>
    </div>
  );
}

function FlyToCartLayer() {
  const { flyItems, removeFlyItem, triggerBagBump } = useContext(StoreContext);

  if (flyItems.length === 0) return null;

  return (
    <div className="ff-fly-layer" aria-hidden="true">
      {flyItems.map((entry) => (
        <FlyingCard
          key={entry.id}
          entry={entry}
          onDone={removeFlyItem}
          onLand={triggerBagBump}
        />
      ))}
    </div>
  );
}

export default FlyToCartLayer;

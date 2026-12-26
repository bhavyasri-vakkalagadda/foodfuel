import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './herosec.css';

gsap.registerPlugin(ScrollTrigger);

function HeroSec() {
  const navigate = useNavigate();
  const stageRef = useRef(null);
  const videoRef = useRef(null);
  const headlineRef = useRef(null);
  const ctaRef = useRef(null);
  const scrollCueRef = useRef(null);
  const durationRef = useRef(8);
  const pendingTimeRef = useRef(null);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    const applySeek = (time) => {
      const clamped = Math.min(Math.max(0, time), Math.max(0, durationRef.current - 0.04));
      if (videoEl.readyState < 1) {
        pendingTimeRef.current = clamped;
        return;
      }
      if (videoEl.seeking) {
        pendingTimeRef.current = clamped;
        return;
      }
      if (Math.abs(videoEl.currentTime - clamped) > 0.01) {
        pendingTimeRef.current = null;
        try {
          videoEl.currentTime = clamped;
        } catch {
          // Ignore seek rejection before media buffer is ready
        }
      }
    };

    const handleLoadedMetadata = () => {
      if (Number.isFinite(videoEl.duration) && videoEl.duration > 0) {
        durationRef.current = videoEl.duration;
      }
      // Guarantee video never autoplays — strictly controlled by scroll
      videoEl.pause();
      // Start at frame 0 — keep burger completely off-screen until the user scrolls
      applySeek(pendingTimeRef.current ?? 0);
      setVideoReady(true);
    };

    const handleSeeked = () => {
      // Flush the exact latest scroll position if user scrolled while decoding
      if (pendingTimeRef.current !== null) {
        const next = pendingTimeRef.current;
        pendingTimeRef.current = null;
        if (Math.abs(videoEl.currentTime - next) > 0.01) {
          try {
            videoEl.currentTime = next;
          } catch {
            // Ignore transient seek rejection
          }
        }
      }
    };

    const handleCanPlay = () => {
      videoEl.pause();
      setVideoReady(true);
    };

    // Expose strict frame-sync function to ScrollTrigger onUpdate
    videoEl.__syncToScroll = applySeek;

    if (videoEl.readyState >= 1) {
      handleLoadedMetadata();
    } else {
      videoEl.addEventListener('loadedmetadata', handleLoadedMetadata);
    }
    videoEl.addEventListener('canplay', handleCanPlay);
    videoEl.addEventListener('seeked', handleSeeked);

    return () => {
      delete videoEl.__syncToScroll;
      videoEl.removeEventListener('loadedmetadata', handleLoadedMetadata);
      videoEl.removeEventListener('canplay', handleCanPlay);
      videoEl.removeEventListener('seeked', handleSeeked);
    };
  }, []);

  useEffect(() => {
    const stageEl = stageRef.current;
    const videoEl = videoRef.current;
    if (!stageEl || !videoEl) return;

    let cancelled = false;

    const ctx = gsap.context(() => {
      gsap.set(headlineRef.current, { opacity: 0, y: 28 });
      gsap.set(ctaRef.current, { opacity: 0, y: 18, pointerEvents: 'none' });
      gsap.set(scrollCueRef.current, { opacity: 1, y: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stageEl,
          start: 'top 80px',
          end: '+=2200',
          pin: true,
          scrub: true, // Strictly 1:1 with scroll: move when scrolling, stop instantly when idle
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            videoEl.pause();
            const startTime = 0; // Burger stays hidden off-screen until user starts scrolling
            const maxTime = Math.max(startTime + 0.1, durationRef.current - 0.05);
            const target = startTime + self.progress * (maxTime - startTime);
            videoEl.__syncToScroll?.(target);
          },
        },
      });

      // 1. Hide scroll cue immediately once scrolling begins
      tl.to(
        scrollCueRef.current,
        {
          opacity: 0,
          y: 10,
          duration: 0.12,
          ease: 'none',
        },
        0
      );

      // 2. Reveal heading cleanly once burger completes rotation into center (~0.56)
      tl.to(
        headlineRef.current,
        {
          opacity: 1,
          y: 0,
          duration: 0.22,
          ease: 'power2.out',
        },
        0.56
      );

      // 3. Reveal CHECK MENU button underneath
      tl.to(
        ctaRef.current,
        {
          opacity: 1,
          y: 0,
          pointerEvents: 'auto',
          duration: 0.18,
          ease: 'power2.out',
        },
        0.68
      );
    }, stageRef);

    document.fonts?.ready?.then(() => {
      if (!cancelled) ScrollTrigger.refresh();
    });

    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, []);

  const handleCheckMenu = () => {
    const menuEl = document.getElementById('menu-section');
    if (menuEl) {
      menuEl.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/Menu');
    }
  };

  return (
    <>
      <section
        ref={stageRef}
        className="ff-video-hero"
        aria-label="Scroll-controlled rotating burger showcase"
      >
        {/* Dedicated uncropped video zone — entire burger visible from top to bottom bun */}
        <div className="ff-video-zone">
          <div className="ff-video-frame">
            <video
              ref={videoRef}
              className={`ff-hero-video ${videoReady ? 'is-ready' : ''}`}
              src="/burger-hero.mp4"
              muted
              playsInline
              preload="auto"
              disablePictureInPicture
              onPlay={(e) => e.currentTarget.pause()}
              aria-label="Rotating burger animation controlled by scroll"
            />
            <div className="ff-video-vignette" aria-hidden="true" />
          </div>
        </div>

        {/* Dedicated bottom band — ZERO overlap with the burger */}
        <div className="ff-video-caption-zone">
          <div ref={scrollCueRef} className="ff-scroll-cue" aria-hidden="true">
            <span className="ff-scroll-cue-dot" />
            <span>SCROLL TO ROTATE</span>
            <span className="ff-scroll-cue-arrow">↓</span>
          </div>

          <div className="ff-video-text-stack">
            <h1 ref={headlineRef} className="ff-video-headline">
              Wanna try out something good? <span>Here we are!</span>
            </h1>

            <button
              ref={ctaRef}
              type="button"
              className="ff-video-cta"
              onClick={handleCheckMenu}
            >
              <span>CHECK MENU</span>
              <span className="ff-video-cta-arrow" aria-hidden="true">
                →
              </span>
            </button>
          </div>
        </div>
      </section>

      <div className="ff-ticker" aria-hidden="true">
        <div className="ff-ticker-track">
          <span>NEAR YOU · REAL FOOD · GOOD MOOD · MADE FRESH ·</span>
          <span>SHAWARMAS · WAFFLES · SUNDAES · STONE-BAKED PIZZAS ·</span>
          <span>NEAR YOU · REAL FOOD · GOOD MOOD · MADE FRESH ·</span>
          <span>SHAWARMAS · WAFFLES · SUNDAES · STONE-BAKED PIZZAS ·</span>
        </div>
      </div>
    </>
  );
}

export default HeroSec;

import { useEffect, useRef, useState, useCallback } from 'react';

// Edit hero image and copy here
const HERO_BG_IMAGE = '/footer-texture.jpg'; // Same cloth texture used in Footer.jsx
const QUOTE_LINES = ['“Some quote here', 'Some quote here”'];
const REVEAL_HEADLINE = 'Essentially unchanged. It was popularised';
const CTA_LABEL = 'Collection';

const TRANSITION_LOCK_MS = 750; // Absorbs single-swipe momentum so 1st scroll stops at max reveal

export default function Hero({ targetId = 'collection' }) {
  const [isRevealed, setIsRevealed] = useState(false);
  const isRevealedRef = useRef(false);
  const isAnimatingRef = useRef(false);
  const lockTimerRef = useRef(null);
  const touchStartYRef = useRef(null);

  const triggerRevealState = useCallback((nextState) => {
    if (isRevealedRef.current === nextState) return;

    isRevealedRef.current = nextState;
    setIsRevealed(nextState);
    isAnimatingRef.current = true;

    if (lockTimerRef.current) clearTimeout(lockTimerRef.current);
    lockTimerRef.current = setTimeout(() => {
      isAnimatingRef.current = false;
    }, TRANSITION_LOCK_MS);
  }, []);

  useEffect(() => {
    const isAtTop = () => window.scrollY <= 12;

    // 1st downward scroll triggers full parallax reveal & stops; 2nd scroll moves to sections below
    const handleWheel = (e) => {
      if (isAnimatingRef.current) {
        e.preventDefault();
        return;
      }

      if (!isAtTop()) return;

      if (e.deltaY > 4 && !isRevealedRef.current) {
        e.preventDefault();
        triggerRevealState(true);
      } else if (e.deltaY < -4 && isRevealedRef.current) {
        e.preventDefault();
        triggerRevealState(false);
      }
    };

    const handleTouchStart = (e) => {
      if (e.touches.length === 1) {
        touchStartYRef.current = e.touches[0].clientY;
      }
    };

    const handleTouchMove = (e) => {
      if (isAnimatingRef.current) {
        e.preventDefault();
        return;
      }

      if (!isAtTop() || touchStartYRef.current === null || e.touches.length !== 1) {
        return;
      }

      const deltaY = touchStartYRef.current - e.touches[0].clientY;

      if (deltaY > 14 && !isRevealedRef.current) {
        e.preventDefault();
        touchStartYRef.current = null;
        triggerRevealState(true);
      } else if (deltaY < -14 && isRevealedRef.current) {
        e.preventDefault();
        touchStartYRef.current = null;
        triggerRevealState(false);
      }
    };

    const handleKeyDown = (e) => {
      if (!isAtTop() || isAnimatingRef.current) return;

      if ((e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') && !isRevealedRef.current) {
        e.preventDefault();
        triggerRevealState(true);
      } else if ((e.key === 'ArrowUp' || e.key === 'PageUp') && isRevealedRef.current) {
        e.preventDefault();
        triggerRevealState(false);
      }
    };

    const handleScroll = () => {
      if (window.scrollY > 140 && !isRevealedRef.current) {
        isRevealedRef.current = true;
        setIsRevealed(true);
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScroll);
      if (lockTimerRef.current) clearTimeout(lockTimerRef.current);
    };
  }, [triggerRevealState]);

  const handleScrollToCollection = () => {
    const target = document.getElementById(targetId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      aria-label="Taana Baana Hero"
      className="relative w-full h-[calc(100svh-5rem)] min-h-[520px] md:h-[calc(100vh-5rem)] md:min-h-[640px] bg-tb-white overflow-hidden"
    >
      {/* Fixed Cloth Texture Background (rotated 180deg matching Footer) */}
      <img
        src={HERO_BG_IMAGE}
        alt=""
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 w-full h-[92%] object-cover object-center rotate-180 opacity-90 pointer-events-none select-none"
      />

      {/* Top White Fade (blends seamlessly into the white Navbar) */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-36 sm:h-44 md:h-60 bg-gradient-to-b from-tb-white via-tb-white/80 to-transparent pointer-events-none"
      />

      {/* Subtle Bottom Warm Contrast Scrim for Crisp White Typography */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-80 bg-gradient-to-t from-tb-dark/35 via-tb-dark/10 to-transparent pointer-events-none"
      />

      {/* Full-Width Foreground Layer with Minimal X Margin */}
      <div className="relative z-10 h-full w-full px-3 sm:px-4 md:px-6">
        {/* 1. Stationary Quote: positioned cleanly above elevated title on mobile; right-aligned above title on desktop */}
        <div className="absolute inset-x-3 sm:inset-x-4 md:inset-x-6 top-[16%] sm:top-[18%] md:top-auto md:bottom-[calc(228px+14.5vw)] flex justify-center md:justify-end pointer-events-none">
          <blockquote className="font-main text-xl sm:text-2xl md:text-3xl font-bold text-tb-white leading-tight text-center md:text-left md:mr-6 lg:mr-10 drop-shadow-[0_2px_14px_rgba(74,65,60,0.3)]">
            {QUOTE_LINES.map((line, index) => (
              <span key={index} className="block">
                {line}
              </span>
            ))}
          </blockquote>
        </div>

        {/* 2. Brand Title: elevated upward on mobile so it clears bottom chrome; full-width at bottom on desktop */}
        <div
          className={`absolute inset-x-3 sm:inset-x-4 md:inset-x-6 bottom-36 sm:bottom-40 md:bottom-8 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform select-none ${
            isRevealed
              ? '-translate-y-[44px] sm:-translate-y-[48px] md:-translate-y-[168px]'
              : 'translate-y-0'
          }`}
        >
          {/* Mobile Title: 2 Stacked Rows in Full Caps */}
          <h1
            aria-label="Taana Baana"
            className="block md:hidden font-main font-bold uppercase text-tb-white text-[22.5vw] leading-[0.88] tracking-[-0.02em] text-center drop-shadow-[0_4px_22px_rgba(74,65,60,0.25)]"
          >
            <span className="block">TAANA</span>
            <span className="block">BAANA</span>
          </h1>

          {/* Desktop Title: Full-Width Span Sized to Fit Cleanly Inside X Margins */}
          <p
            aria-hidden="true"
            className="hidden md:block font-main font-bold text-tb-white text-[16.3vw] leading-[0.84] tracking-[-0.025em] text-center whitespace-nowrap drop-shadow-[0_4px_22px_rgba(74,65,60,0.25)]"
          >
            TaanaBaana
          </p>
        </div>

        {/* 3. Revealed Sub-Headline & Collection CTA */}
        <div
          className={`absolute inset-x-3 sm:inset-x-4 md:inset-x-6 bottom-0 pb-9 sm:pb-12 md:pb-11 flex flex-col items-center md:items-start gap-4 sm:gap-5 md:gap-6 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
            isRevealed
              ? 'opacity-100 translate-y-0 pointer-events-auto'
              : 'opacity-0 translate-y-12 pointer-events-none'
          }`}
        >
          <p className="font-main text-xl sm:text-2xl md:text-3xl font-bold text-tb-white leading-tight text-center md:text-left md:mx-16 max-w-sm md:pl-1 drop-shadow-[0_2px_14px_rgba(74,65,60,0.3)]">
            {REVEAL_HEADLINE}
          </p>

          {/* Bottom-Centered Dark Collection Button + Downward Arrow */}
          <div className="w-full flex justify-center">
            <button
              type="button"
              onClick={handleScrollToCollection}
              className="w-64 sm:w-72 px-6 py-3 bg-tb-dark hover:bg-tb-orange text-tb-white transition-colors duration-300 inline-flex items-center justify-center gap-3 cursor-pointer"
            >
              <span className="font-main text-2xl sm:text-3xl font-bold leading-none">
                {CTA_LABEL}
              </span>
              <span
                aria-hidden="true"
                className="font-main text-2xl sm:text-3xl font-bold leading-none"
              >
                ↓
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';

// Edit cycling words and timing here
const CYCLING_WORDS = ['Hand', 'Crafted', 'Curated', 'Kurti', 'Collection'];
const WORD_INTERVAL_MS = 240; // Split-second word cadence for inner pages
const MIN_DISPLAY_MS = 750; // Ensures smooth entrance before exit transition

const SCROLL_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  ' ',
]);

export default function Preloader({ isLoading, variant }) {
  const location = useLocation();
  const mode = variant || (location.pathname === '/' ? 'home' : 'page');

  // Phases: 'hidden' | 'entering' | 'active' | 'merging' | 'exiting'
  const [phase, setPhase] = useState(() => (isLoading ? 'entering' : 'hidden'));
  const [wordIndex, setWordIndex] = useState(0);

  const loadStartRef = useRef(isLoading ? Date.now() : 0);
  const isFirstMountRef = useRef(true);

  // Manage entrance -> active -> exit lifecycle whenever isLoading changes
  useEffect(() => {
    let enterRaf = null;
    let exitDelayTimer = null;
    let mergeTimer = null;
    let cleanupTimer = null;

    if (isLoading) {
      loadStartRef.current = Date.now();
      setWordIndex(0);
      setPhase('entering');

      // Trigger smooth upward slide-in on next animation frame
      enterRaf = window.requestAnimationFrame(() => {
        enterRaf = window.requestAnimationFrame(() => {
          setPhase('active');
        });
      });
    } else if (phase !== 'hidden') {
      const elapsed = Date.now() - loadStartRef.current;
      const remaining = Math.max(0, MIN_DISPLAY_MS - elapsed);

      exitDelayTimer = setTimeout(() => {
        if (mode === 'home') {
          // Step 1: Fade dark brown bg away so Hero emerges behind the pinned TaanaBaana wordmark
          setPhase('merging');

          // Step 2: Cross-fade wordmark cleanly onto Hero's identical TaanaBaana text
          mergeTimer = setTimeout(() => {
            setPhase('exiting');
            cleanupTimer = setTimeout(() => {
              setPhase('hidden');
              isFirstMountRef.current = false;
            }, 350);
          }, 550);
        } else {
          // Inner pages: slide entire dark brown screen smoothly upward off viewport
          setPhase('exiting');
          cleanupTimer = setTimeout(() => {
            setPhase('hidden');
            isFirstMountRef.current = false;
          }, 650);
        }
      }, remaining);
    }

    return () => {
      if (enterRaf) window.cancelAnimationFrame(enterRaf);
      if (exitDelayTimer) clearTimeout(exitDelayTimer);
      if (mergeTimer) clearTimeout(mergeTimer);
      if (cleanupTimer) clearTimeout(cleanupTimer);
    };
  }, [isLoading, mode]);

  // Split-second word loop for non-home pages
  useEffect(() => {
    if (mode !== 'page' || phase === 'hidden') return;

    const interval = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % CYCLING_WORDS.length);
    }, WORD_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [mode, phase]);

  // Hard-lock scroll on all devices (iOS/Android touch, wheel, trackpad, keyboard)
  // continuously across entering, active, merging, and exiting phases
  const isLocked = phase !== 'hidden';

  useEffect(() => {
    if (!isLocked) return;

    const html = document.documentElement;
    const body = document.body;

    // Pin viewport to top so Hero stays aligned at 0 scroll
    window.scrollTo(0, 0);

    const prevStyles = {
      htmlOverflow: html.style.overflow,
      htmlOverscroll: html.style.overscrollBehavior,
      htmlTouchAction: html.style.touchAction,
      bodyOverflow: body.style.overflow,
      bodyOverscroll: body.style.overscrollBehavior,
      bodyTouchAction: body.style.touchAction,
      bodyPosition: body.style.position,
      bodyTop: body.style.top,
      bodyLeft: body.style.left,
      bodyRight: body.style.right,
      bodyWidth: body.style.width,
    };

    html.style.overflow = 'hidden';
    html.style.overscrollBehavior = 'none';
    html.style.touchAction = 'none';

    body.style.overflow = 'hidden';
    body.style.overscrollBehavior = 'none';
    body.style.touchAction = 'none';
    body.style.position = 'fixed';
    body.style.top = '0px';
    body.style.left = '0px';
    body.style.right = '0px';
    body.style.width = '100%';

    const preventScrollEvent = (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
    };

    const preventKeyScroll = (e) => {
      if (SCROLL_KEYS.has(e.key)) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    };

    window.addEventListener('wheel', preventScrollEvent, {
      passive: false,
      capture: true,
    });
    window.addEventListener('touchmove', preventScrollEvent, {
      passive: false,
      capture: true,
    });
    window.addEventListener('keydown', preventKeyScroll, { capture: true });

    return () => {
      window.removeEventListener('wheel', preventScrollEvent, { capture: true });
      window.removeEventListener('touchmove', preventScrollEvent, {
        capture: true,
      });
      window.removeEventListener('keydown', preventKeyScroll, { capture: true });

      html.style.overflow = prevStyles.htmlOverflow;
      html.style.overscrollBehavior = prevStyles.htmlOverscroll;
      html.style.touchAction = prevStyles.htmlTouchAction;

      body.style.overflow = prevStyles.bodyOverflow;
      body.style.overscrollBehavior = prevStyles.bodyOverscroll;
      body.style.touchAction = prevStyles.bodyTouchAction;
      body.style.position = prevStyles.bodyPosition;
      body.style.top = prevStyles.bodyTop;
      body.style.left = prevStyles.bodyLeft;
      body.style.right = prevStyles.bodyRight;
      body.style.width = prevStyles.bodyWidth;
    };
  }, [isLocked]);

  if (phase === 'hidden' || typeof document === 'undefined') {
    return null;
  }

  const isColdHomeMount = isFirstMountRef.current && mode === 'home';

  let curtainTransform = 'translate-y-0';
  if (phase === 'entering' && !isColdHomeMount) {
    curtainTransform = 'translate-y-full';
  } else if (phase === 'exiting' && mode === 'page') {
    curtainTransform = '-translate-y-full';
  }

  const isBgFading = mode === 'home' && (phase === 'merging' || phase === 'exiting');
  const isTextExiting =
    (mode === 'home' && phase === 'exiting') ||
    (mode === 'page' && phase === 'exiting');

  return createPortal(
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Taana Baana"
      className={`fixed inset-0 w-screen h-screen min-h-dvh z-[9999] pointer-events-auto touch-none overscroll-none select-none transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${curtainTransform}`}
    >
      {/* Solid Dark Brown Backdrop covering 100% of viewport */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 w-full h-full bg-tb-dark transition-opacity duration-500 ease-out ${
          isBgFading ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {mode === 'home' ? (
        /* HOME LANDING PRELOADER: Exact coordinate & typography match with Hero.jsx */
        <div
          className={`relative z-10 pt-20 h-full w-full transition-opacity duration-300 ease-out ${
            isTextExiting ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <div className="relative h-[calc(100vh-5rem)] min-h-[640px] w-full px-3 sm:px-4 md:px-6">
            <div
              className={`absolute inset-x-3 sm:inset-x-4 md:inset-x-6 bottom-20 sm:bottom-24 md:bottom-8 select-none transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                phase === 'entering'
                  ? 'translate-y-12 opacity-0'
                  : 'translate-y-0 opacity-100'
              }`}
            >
              {/* Mobile Title: Matches Hero.jsx 2-Row Full Caps */}
              <div
                aria-hidden="true"
                className="block md:hidden font-main font-bold uppercase text-tb-white text-[22.5vw] leading-[0.88] tracking-[-0.02em] text-center"
              >
                <span className="block">TAANA</span>
                <span className="block">BAANA</span>
              </div>

              {/* Desktop Title: Matches Hero.jsx 16.3vw Full-Width Wordmark */}
              <div
                aria-hidden="true"
                className="hidden md:block font-main font-bold text-tb-white text-[16.3vw] leading-[0.84] tracking-[-0.025em] text-center whitespace-nowrap"
              >
                TaanaBaana
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* OTHER PAGES PRELOADER: Split-second looping editorial words */
        <div
          className={`relative z-10 h-full w-full flex flex-col items-center justify-center px-6 select-none transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            phase === 'entering'
              ? 'translate-y-10 opacity-0'
              : isTextExiting
                ? '-translate-y-10 opacity-0'
                : 'translate-y-0 opacity-100'
          }`}
        >
          <div className="h-14 sm:h-20 flex items-center justify-center overflow-hidden">
            <span
              key={wordIndex}
              className="font-main font-bold text-3xl sm:text-5xl md:text-6xl tracking-tight text-tb-white animate-[fadeSlideUp_0.22s_ease-out]"
            >
              {CYCLING_WORDS[wordIndex]}
            </span>
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}
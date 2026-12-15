import { useState, useEffect, useRef, useCallback } from 'react';

// Edit testimonials below:
// - image: replace with your own image path (e.g., '/testimonials/1.jpg') or URL
// - hearts: minimum 1, maximum 5
// - quote: customer review text
// - author: optional customer name & city
const TESTIMONIALS = [
  {
    id: 1,
    image:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
    hearts: 5,
    quote: 'The mulmul cotton feels weightless even through peak Ahmedabad afternoons.',
    author: 'Aarohi Patel • Ahmedabad',
  },
  {
    id: 2,
    image:
      'https://images.unsplash.com/photo-1608111283577-43d930222227?auto=format&fit=crop&w=800&q=80',
    hearts: 5,
    quote: 'Subtle handwork and clean tailoring—it drapes effortlessly from work to dinner.',
    author: 'Meera Desai • Mumbai',
  },
  {
    id: 3,
    image:
      'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=800&q=80',
    hearts: 4,
    quote: 'Loved the earthy tones and breathable weave. Zero colour bleed after washing.',
    author: 'Kavya Nair • Bengaluru',
  },
  {
    id: 4,
    image:
      'https://images.unsplash.com/photo-1605910959675-2e28d06cc321?auto=format&fit=crop&w=800&q=80',
    hearts: 5,
    quote: 'Minimal, structured, and genuinely handcrafted—easily my most worn kurti.',
    author: 'Rhea Sharma • Jaipur',
  },
  {
    id: 5,
    image:
      'https://images.unsplash.com/photo-1542080681-b52d382432af?auto=format&fit=crop&w=800&q=80',
    hearts: 5,
    quote: 'Every stitch feels thoughtful. The fit around the shoulders is spot on.',
    author: 'Nandini Joshi • Pune',
  },
  {
    id: 6,
    image:
      'https://images.unsplash.com/photo-1433888104365-77d8043c9615?auto=format&fit=crop&w=800&q=80',
    hearts: 4,
    quote: 'Authentic natural dye texture that looks even richer in person.',
    author: 'Divya Menon • Delhi',
  },
];

const AUTO_SLIDE_INTERVAL = 3500; // ms between automatic right-to-left shifts
const GAP_PX = 20; // matches gap-5 (1.25rem)

function clampHearts(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return 5;
  return Math.min(5, Math.max(1, Math.round(num)));
}

function TestimonialCard({ item }) {
  const activeHearts = clampHearts(item.hearts);

  return (
    <article className="w-full select-none flex flex-col">
      {/* Large Brown Double-Quote Mark on Top of Image */}
      <div
        aria-hidden="true"
        className="mx-auto relative z-10 -mb-4 shrink-0 text-tb-brown"
      >
        <svg
          className="w-11 h-9"
          viewBox="0 0 44 36"
          fill="currentColor"
        >
          <path d="M18.4 0v14.8c0 9.6-5.2 16.4-14.4 20.4L0 28.4c5.6-2.6 8.4-6.4 8.8-11.6H1.2V0h17.2zm25.6 0v14.8c0 9.6-5.2 16.4-14.4 20.4l-4-6.8c5.6-2.6 8.4-6.4 8.8-11.6h-7.6V0H44z" />
        </svg>
      </div>

      {/* Customer / Kurti Portrait Frame (Default 4:5 Ratio) */}
      <div className="w-full aspect-4/5 bg-tb-light overflow-hidden shrink-0">
        <img
          src={item.image}
          alt={item.author || 'Taana Baana customer review'}
          draggable={false}
          className="w-full h-full object-cover object-center pointer-events-none"
        />
      </div>

      {/* Bottom Dark Rating & Write-Up Box */}
      <div className="w-full bg-tb-dark text-tb-white px-5 pt-5 pb-6 -mt-3.5 relative z-10 flex flex-col items-center text-center flex-1 justify-between min-h-[132px]">
        {/* Hearts Rating (Min 1, Max 5) */}
        <div
          className="flex items-center justify-center gap-1.5"
          aria-label={`${activeHearts} out of 5 hearts`}
        >
          {[1, 2, 3, 4, 5].map((heartIndex) => {
            const isFilled = heartIndex <= activeHearts;
            return (
              <svg
                key={heartIndex}
                viewBox="0 0 24 24"
                aria-hidden="true"
                className={`w-3.5 h-3.5 transition-colors ${
                  isFilled ? 'text-tb-white' : 'text-tb-white/25'
                }`}
                fill="currentColor"
              >
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            );
          })}
        </div>

        {/* Review Write-Up */}
        <p className="font-main text-sm font-medium text-tb-white leading-snug mt-3 max-w-[220px]">
          {item.quote}
        </p>

        {item.author && (
          <span className="font-secondary text-xs text-tb-white/65 mt-2.5">
            {item.author}
          </span>
        )}
      </div>
    </article>
  );
}

export default function Testimonial({ items = TESTIMONIALS }) {
  const total = items.length;
  const [visibleCount, setVisibleCount] = useState(4);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);

  const viewportRef = useRef(null);
  const dragStartXRef = useRef(null);
  const isDraggingRef = useRef(false);

  // Responsive visible cards: 4 on desktop, 2 on tablet, 1 on mobile
  useEffect(() => {
    const updateVisibleCount = () => {
      const width = window.innerWidth;
      if (width >= 1024) setVisibleCount(4);
      else if (width >= 640) setVisibleCount(2);
      else setVisibleCount(1);
    };

    updateVisibleCount();
    window.addEventListener('resize', updateVisibleCount);
    return () => window.removeEventListener('resize', updateVisibleCount);
  }, []);

  const shouldSlide = total > visibleCount;

  // Reset index cleanly if dataset or breakpoint changes
  useEffect(() => {
    setIsTransitioning(false);
    setCurrentIndex(0);
  }, [total, visibleCount]);

  // Clone head items so right-to-left auto-advance loops seamlessly
  const trackItems = shouldSlide ? [...items, ...items.slice(0, visibleCount)] : items;

  const slideNext = useCallback(() => {
    if (!shouldSlide) return;
    setIsTransitioning(true);
    setCurrentIndex((prev) => (prev >= total ? 1 : prev + 1));
  }, [shouldSlide, total]);

  const slidePrev = useCallback(() => {
    if (!shouldSlide) return;
    if (currentIndex === 0) {
      setIsTransitioning(false);
      setCurrentIndex(total);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsTransitioning(true);
          setCurrentIndex(total - 1);
        });
      });
    } else {
      setIsTransitioning(true);
      setCurrentIndex((prev) => prev - 1);
    }
  }, [shouldSlide, currentIndex, total]);

  // Automatic right-to-left slide when more than 4 testimonials exist
  useEffect(() => {
    if (!shouldSlide || isPaused) return;
    const timer = setInterval(slideNext, AUTO_SLIDE_INTERVAL);
    return () => clearInterval(timer);
  }, [shouldSlide, isPaused, slideNext]);

  // Snap back to index 0 after reaching cloned tail without visual jump
  const handleTransitionEnd = () => {
    if (!shouldSlide) return;
    if (currentIndex >= total) {
      setIsTransitioning(false);
      setCurrentIndex(0);
    }
  };

  // Interactive Pointer / Touch Drag Handlers
  const handlePointerDown = (e) => {
    if (!shouldSlide) return;
    isDraggingRef.current = true;
    dragStartXRef.current = e.clientX;
    setIsPaused(true);
    setIsTransitioning(false);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current || dragStartXRef.current === null) return;
    setDragOffset(e.clientX - dragStartXRef.current);
  };

  const handlePointerEnd = () => {
    if (!isDraggingRef.current) return;
    const delta = dragOffset;
    isDraggingRef.current = false;
    dragStartXRef.current = null;
    setDragOffset(0);

    const swipeThreshold = 45;
    if (delta <= -swipeThreshold) {
      slideNext();
    } else if (delta >= swipeThreshold) {
      slidePrev();
    } else {
      setIsTransitioning(true);
    }

    setIsPaused(false);
  };

  // Calculate exact per-card step including gap
  const viewportWidth = viewportRef.current?.offsetWidth || 0;
  const cardWidth =
    viewportWidth > 0
      ? (viewportWidth - GAP_PX * (visibleCount - 1)) / visibleCount
      : 0;
  const translatePx = shouldSlide
    ? -(currentIndex * (cardWidth + GAP_PX)) + dragOffset
    : 0;

  const activeDot = total > 0 ? currentIndex % total : 0;

  if (total === 0) return null;

  return (
    <section
      aria-label="Customer Testimonials"
      className="w-full bg-tb-white py-16 md:py-24"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-8 space-y-12">
        {/* Centered Section Title & Subtitle */}
        <div className="text-center space-y-2 max-w-md mx-auto">
          <h2 className="font-main text-2xl sm:text-3xl font-bold  text-tb-dark">
            Look Matters
          </h2>
          <p className="text-2xl text-tb-dark/75 leading-relaxed">
            And so does the reviews of our happy customers
          </p>
        </div>

        {/* Carousel / 4-Column Row */}
        <div
          onMouseEnter={() => shouldSlide && setIsPaused(true)}
          onMouseLeave={() => {
            if (!isDraggingRef.current) setIsPaused(false);
          }}
          className="space-y-8"
        >
          <div
            ref={viewportRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            className={`overflow-hidden touch-pan-y ${
              shouldSlide ? 'cursor-grab active:cursor-grabbing' : ''
            }`}
          >
            <div
              onTransitionEnd={handleTransitionEnd}
              style={
                shouldSlide
                  ? {
                      transform: `translate3d(${translatePx}px, 0, 0)`,
                      transition: isTransitioning
                        ? 'transform 700ms cubic-bezier(0.22, 1, 0.36, 1)'
                        : 'none',
                    }
                  : undefined
              }
              className={
                shouldSlide
                  ? 'flex items-stretch gap-5 will-change-transform'
                  : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5'
              }
            >
              {trackItems.map((item, idx) => (
                <div
                  key={`${item.id ?? idx}-${idx}`}
                  style={
                    shouldSlide
                      ? {
                          width: cardWidth > 0 ? `${cardWidth}px` : undefined,
                        }
                      : undefined
                  }
                  className={shouldSlide ? 'shrink-0 flex' : 'flex'}
                >
                  <TestimonialCard item={item} />
                </div>
              ))}
            </div>
          </div>

          {shouldSlide && (
            <div
              className="flex items-center justify-center gap-2"
              role="tablist"
              aria-label="Testimonial slides"
            >
              {items.map((item, index) => {
                const isActive = index === activeDot;
                return (
                  <button
                    key={item.id ?? index}
                    type="button"
                    aria-label={`Go to testimonial ${index + 1}`}
                    aria-selected={isActive}
                    onClick={() => {
                      setIsTransitioning(true);
                      setCurrentIndex(index);
                    }}
                    className={`h-1.5 transition-all duration-300 ${
                      isActive
                        ? 'w-7 bg-tb-dark'
                        : 'w-2.5 bg-tb-brown/55 hover:bg-tb-orange'
                    }`}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
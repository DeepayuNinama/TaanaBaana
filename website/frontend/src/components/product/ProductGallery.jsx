import { useEffect, useRef } from 'react';

export default function ProductGallery({
  images,
  productName,
  activeIndex,
  onSelectIndex,
}) {
  const sliderRef = useRef(null);

  // Reset mobile horizontal scroll position when product changes
  useEffect(() => {
    if (sliderRef.current && activeIndex === 0) {
      sliderRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  }, [images, activeIndex]);

  const handleMobileScroll = () => {
    const container = sliderRef.current;
    if (!container || container.clientWidth === 0) return;
    const nextIndex = Math.round(container.scrollLeft / container.clientWidth);
    if (
      nextIndex !== activeIndex &&
      nextIndex >= 0 &&
      nextIndex < images.length
    ) {
      onSelectIndex(nextIndex);
    }
  };

  const activeImage = images[activeIndex] || images[0] || '';

  return (
    <div className="lg:col-span-7 lg:sticky lg:top-28 space-y-4">
      {/* MOBILE: Horizontal Swipe Gallery with Bottom-Center x/y Counter */}
      <div className="relative lg:hidden w-full bg-tb-light/50">
        <div
          ref={sliderRef}
          onScroll={handleMobileScroll}
          className="flex w-full overflow-x-auto snap-x snap-mandatory scroll-smooth touch-pan-x"
        >
          {images.map((imgUrl, index) => (
            <div
              key={index}
              className="w-full shrink-0 snap-center aspect-3/4 overflow-hidden bg-tb-light/50"
            >
              <img
                src={imgUrl}
                alt={`${productName} view ${index + 1}`}
                className="w-full h-full object-cover select-none"
                draggable={false}
              />
            </div>
          ))}
        </div>

        {/* Bottom-Center Current/Total Indicator (x/y) */}
        {images.length > 0 && (
          <div
            aria-live="polite"
            className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-tb-white/90 border border-tb-brown/40 text-xs font-medium tracking-[0.16em] text-tb-dark"
          >
            {activeIndex + 1}/{images.length}
          </div>
        )}
      </div>

      {/* DESKTOP: Main Viewer + Thumbnail Strip */}
      <div className="hidden lg:block aspect-3/4 lg:max-h-[72vh] w-full overflow-hidden bg-tb-light/50">
        <img
          src={activeImage}
          alt={productName}
          className="w-full h-full object-cover transition-opacity duration-300"
        />
      </div>

      {images.length > 1 && (
        <div className="hidden lg:grid lg:grid-cols-6 gap-3">
          {images.map((imgUrl, index) => (
            <button
              key={index}
              type="button"
              onClick={() => onSelectIndex(index)}
              className={`aspect-3/4 overflow-hidden border transition-all duration-300 ${
                activeIndex === index
                  ? 'border-tb-orange opacity-100'
                  : 'border-transparent opacity-60 hover:opacity-100'
              }`}
            >
              <img
                src={imgUrl}
                alt={`${productName} view ${index + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
import { useEffect, useRef } from 'react';

export default function ProductGallery({
  images,
  productName,
  activeIndex,
  onSelectIndex,
}) {
  const sliderRef = useRef(null);
  const galleryKey = images.join('|');

  // Reset mobile horizontal scroll position only when the product's image set changes
  useEffect(() => {
    if (sliderRef.current) {
      sliderRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  }, [galleryKey]);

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
      {/* MOBILE: Horizontal Swipe Gallery with Fixed 4:5 Ratio & x/y Counter */}
      <div className="relative lg:hidden w-full bg-tb-light/50">
        <div
          ref={sliderRef}
          onScroll={handleMobileScroll}
          className="flex w-full overflow-x-auto overflow-y-hidden overscroll-x-contain snap-x snap-mandatory touch-auto"
        >
          {images.map((imgUrl, index) => (
            <div
              key={index}
              className="w-full shrink-0 snap-center aspect-4/5 overflow-hidden bg-tb-light/50"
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

      {/* DESKTOP: Fixed 4:5 Main Viewer + Aligned Thumbnail Strip */}
      <div className="hidden lg:block w-full lg:max-w-[57.6vh] space-y-4">
        <div className="w-full aspect-4/5 overflow-hidden bg-tb-light/50">
          <img
            src={activeImage}
            alt={productName}
            className="w-full h-full object-cover transition-opacity duration-300"
          />
        </div>

        {images.length > 1 && (
          <div className="grid grid-cols-6 gap-3">
            {images.map((imgUrl, index) => (
              <button
                key={index}
                type="button"
                onClick={() => onSelectIndex(index)}
                className={`aspect-4/5 overflow-hidden border transition-all duration-300 ${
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
    </div>
  );
}
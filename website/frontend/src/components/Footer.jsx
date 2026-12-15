import { Link } from 'react-router-dom';

// Update your social links and asset paths here
const SOCIAL_LINKS = {
  instagram: 'https://instagram.com/',
  whatsapp: 'https://wa.me/',
  facebook: 'https://facebook.com/',
};

const BRAND_LOGO = '/logo.png'; // Place file at: frontend/public/logo.png
const FOOTER_BG_IMAGE = '/footer-texture.jpg'; // Place file at: frontend/public/footer-texture.jpg

export default function Footer() {
  return (
    <footer className="w-full bg-tb-white mt-16 relative overflow-hidden">
      {/* Top Banner Bar */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 md:px-8 pt-12 pb-8">
        <div className="w-full bg-tb-brown/45 px-6 sm:px-10 py-9 sm:py-11 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Left: Logo + Pan India Note */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-12">
            <Link
              to="/"
              aria-label="Taana Baana Home"
              className="inline-flex items-center shrink-0 hover:opacity-85 transition-opacity duration-300"
            >
              <img
                src={BRAND_LOGO}
                alt="Taana Baana"
                className="h-12 w-auto object-contain font-main text-2xl font-medium tracking-tight text-tb-dark"
              />
            </Link>

            <div className="space-y-1.5 max-w-sm">
              <p className="text-xs uppercase tracking-[0.2em] text-tb-dark/75">
                From Ahmedabad to Pan India
              </p>
              <p className="text-sm text-tb-dark/85 leading-relaxed">
                essentially unchanged. It was popularised thanks to these sheets and more recently
                with desktop
              </p>
            </div>
          </div>

          {/* Right: Social Label + Dark Icon Box */}
          <div className="flex items-center gap-4 self-start lg:self-auto">
            <span className="text-sm text-tb-dark/85">Social</span>

            <div className="bg-tb-dark px-12 py-8 inline-flex items-center gap-8">
              {/* Instagram (Solid White) */}
              <a
                href={SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Taana Baana on Instagram"
                className="text-tb-white hover:text-tb-orange transition-colors duration-300 inline-flex items-center justify-center"
              >
                <svg
                  className="w-8 h-8"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  fillRule="evenodd"
                  clipRule="evenodd"
                  aria-hidden="true"
                >
                  <path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm5 5.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zm0 2a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zm5.5-4.2a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2z" />
                </svg>
              </a>

              {/* WhatsApp (Solid White) */}
              <a
                href={SOCIAL_LINKS.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with Taana Baana on WhatsApp"
                className="text-tb-white hover:text-tb-orange transition-colors duration-300 inline-flex items-center justify-center"
              >
                <svg
                  className="w-8 h-8"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  fillRule="evenodd"
                  clipRule="evenodd"
                  aria-hidden="true"
                >
                  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.43 12.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35z" />
                </svg>
              </a>

              {/* Facebook (Solid White) */}
              <a
                href={SOCIAL_LINKS.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Taana Baana on Facebook"
                className="text-tb-white hover:text-tb-orange transition-colors duration-300 inline-flex items-center justify-center"
              >
                <svg
                  className="w-8 h-8"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Lower Section with Cloth Texture Background */}
      <div className="relative w-full pt-2 pb-7">
        {/* Cloth Texture Image */}
        <img
          src={FOOTER_BG_IMAGE}
          alt=""
          aria-hidden="true"
          className="absolute -inset-x-px bottom-0 w-[calc(100%+2px)] max-w-none h-[512px] object-cover object-center rotate-180 pointer-events-none select-none"
        />

        {/* Smooth Top White Fade */}
        <div
          aria-hidden="true"
          className="absolute -inset-x-px top-0 h-72 bg-gradient-to-b from-tb-white via-tb-white/85 to-transparent pointer-events-none"
        />

        {/* Subtle Bottom Contrast Overlay for Copyright Text */}
        <div
          aria-hidden="true"
          className="absolute -inset-x-px bottom-0 h-28 bg-gradient-to-t from-tb-dark/55 to-transparent pointer-events-none"
        />

        {/* Foreground Content */}
        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 md:px-8">
          {/* Dark Vision Card */}
          <div className="w-full md:w-[580px] bg-tb-dark text-tb-white px-8 py-9 sm:px-11 sm:py-11 space-y-4">
            <p className="text-xs uppercase tracking-[0.2em] text-tb-white/75">
              Our Vision
            </p>
            <h2 className="text-2xl sm:text-3xl font-medium text-tb-white max-w-md">
              Essentially unchanged. It was popularised
            </h2>
            <p className="text-sm text-tb-white/80 leading-relaxed max-w-sm pt-1">
              Essentially unchanged. It was popularised thanks to these sheets and more recently
              with desktop
            </p>
          </div>

          {/* Bottom Copyright & Credit */}
          <div className="mt-44 sm:mt-52 text-xs text-tb-white leading-relaxed">
            <span>
              Taana Baana Official @Copyright2026 - All rights reserved - Designed &amp; Developed:{' '}
            </span>
            <a
              href="https://deepayuninama.work"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-tb-orange transition-colors duration-300"
            >
              deepayuninama.work
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
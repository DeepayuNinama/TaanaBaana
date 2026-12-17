import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <header className="sticky top-0 z-20 bg-tb-white/95 backdrop-blur-sm b ">
      <div className="max-w-7xl mx-auto px-6 md:px-12 h-20 flex justify-center items-center">
        <Link
          to="/"
          aria-label="Taana Baana Home"
          className="inline-flex items-center justify-center hover:opacity-85 transition-opacity duration-300"
        >
          <img
            src="/logo.svg"
            alt="Taana Baana"
            className="h-24 md:h-36 md:p-10 p-4 w-auto object-contain font-main text-2xl font-semibold tracking-tight text-tb-dark"
          />
        </Link>
      </div>
    </header>
  );
}
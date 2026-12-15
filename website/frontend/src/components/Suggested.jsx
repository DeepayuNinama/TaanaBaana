import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../config/api';

export default function Suggested({ currentProductId, currentSlug }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    axios
      .get(`${API_URL}/api/products`)
      .then((res) => {
        if (isMounted) setProducts(res.data || []);
      })
      .catch((err) => console.error('Failed to load suggested products:', err))
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const suggestedProducts = products.filter((item) => {
    if (currentProductId && item._id === currentProductId) return false;
    if (currentSlug && item.slug === currentSlug) return false;
    return true;
  });

  if (loading || suggestedProducts.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Suggested Products"
      className="w-full bg-tb-white border-t border-tb-brown/30 pt-14 mt-16 space-y-10"
    >
      {/* Section Header */}
      <div className="space-y-2 text-center sm:text-left">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-tb-orange">
          We have more for you
        </p>
        <h2 className="font-bold">You May Also Like</h2>
      </div>

      {/* 2-Column Mobile / 3-Column Desktop Product Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-10">
        {suggestedProducts.map((kurti) => (
          <Link
            key={kurti._id}
            to={`/${kurti.slug}`}
            className="group block bg-tb-white border border-tb-brown/25 shadow-smooth hover:shadow-smooth-hover transition-all duration-500"
          >
            <div className="aspect-3/4 overflow-hidden bg-tb-light">
              <img
                src={kurti.heroImage}
                alt={kurti.name}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700 ease-out"
              />
            </div>
            <div className="p-3.5 sm:p-6 space-y-1.5 sm:space-y-2">
              <p className="hidden sm:block text-xs uppercase tracking-[0.16em] text-tb-dark/60">
                {kurti.category}
              </p>
              <div className="flex flex-col items-center text-center sm:flex-row sm:justify-between sm:items-baseline sm:text-left gap-1 sm:gap-4">
                <h3 className="font-main font-medium text-sm sm:text-base text-tb-dark group-hover:text-tb-orange transition-colors duration-300">
                  {kurti.name}
                </h3>
                <span className="text-sm font-medium text-tb-black shrink-0">
                  ₹{kurti.price}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
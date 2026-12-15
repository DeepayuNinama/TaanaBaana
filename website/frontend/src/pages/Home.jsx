import { API_URL } from '../config/api';

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Hero from '../components/Hero';
import Testimonial from '../components/Testimonial';
import Preloader from '../components/Preloader';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get(`${API_URL}/api/products`)
      .then((res) => setProducts(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-tb-white space-y-16">
      <Preloader isLoading={loading} variant="home" />
      {/* Full-Bleed Sticky Parallax Hero */}
      <div className="w-screen relative left-1/2 -translate-x-1/2 -mt-10 md:-mt-14">
        <Hero targetId="collection" />
      </div>

      {/* Main Kurti Collection Section */}
      <div id="collection" className="scroll-mt-28 space-y-16 pt-4">
        {/* Spacious Editorial Header */}
        <section className="max-w-2xl space-y-4">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-tb-orange">
            Curated Edit
          </p>
          <h1>Handcrafted Kurti Collection</h1>
          <p className="text-tb-dark/75">
            Breathable weaves, clean silhouettes, and understated craft designed for everyday ease.
          </p>
        </section>

        {/* Minimal Product Grid */}
        {loading ? (
          <div className="py-24 text-center text-sm tracking-widest uppercase text-tb-dark/60">
            Loading collection...
          </div>
        ) : products.length === 0 ? (
          <div className="bg-tb-white p-16 text-center border border-tb-brown/30 shadow-smooth">
            <p className="text-tb-dark/70">No kurtis in the catalog yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
            {products.map((kurti) => (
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
                <div className="p-6 space-y-2">
                  <p className="text-xs uppercase tracking-[0.16em] text-tb-dark/60">
                    {kurti.category}
                  </p>
                  <div className="flex justify-between items-baseline gap-4">
                    <h3 className="font-main font-medium text-tb-dark group-hover:text-tb-orange transition-colors duration-300">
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
        )}
      </div>

      {/* Customer Testimonials */}
      <div className="w-screen relative left-1/2 -translate-x-1/2">
        <Testimonial />
      </div>
    </div>
  );
}
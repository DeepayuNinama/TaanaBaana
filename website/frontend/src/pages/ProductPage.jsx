import { API_URL } from '../config/api';
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import Preloader from '../components/Preloader';
import Suggested from '../components/Suggested';
import ProductGallery from '../components/product/ProductGallery';
import ProductOrderSection from '../components/product/ProductOrderSection';
import ProductPolicies from '../components/product/ProductPolicies';
import SizeGuideModal from '../components/product/SizeGuideModal';

export default function ProductPage() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError('');
    setActiveImageIndex(0);
    setSizeGuideOpen(false);

    axios
      .get(`${API_URL}/api/products/${slug}`)
      .then((res) => {
        if (!isMounted) return;
        setProduct(res.data);
        setSelectedSize(res.data.sizes?.length ? res.data.sizes[0] : '');
      })
      .catch(() => {
        if (!isMounted) return;
        setError('Kurti not found.');
      })
      .finally(() => {
        if (!isMounted) return;
        setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [slug]);

  const copyTextToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
  };

  const galleryImages = product
    ? [product.heroImage, ...(product.otherImages || [])].filter(Boolean)
    : [];

  return (
    <>
      <Preloader isLoading={loading} variant="page" />

      {error ? (
        <div className="py-24 text-center space-y-4">
          <p className="text-tb-orange">{error}</p>
          <Link to="/" className="text-xs uppercase tracking-widest underline text-tb-dark">
            Return to Collection
          </Link>
        </div>
      ) : !product ? (
        <div className="min-h-[70vh] bg-tb-white" aria-hidden="true" />
      ) : (
        <div className="space-y-8 bg-tb-white">
          <Link
            to="/"
            className="inline-block text-xs uppercase tracking-[0.16em] text-tb-dark/70 hover:text-tb-orange transition-colors duration-300"
          >
            ← Back to Collection
          </Link>

          {/* Frameless Product Section with Sticky Left Gallery on Desktop */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 lg:items-start">
            <ProductGallery
              images={galleryImages}
              productName={product.name}
              activeIndex={activeImageIndex}
              onSelectIndex={setActiveImageIndex}
            />

            {/* Right: Product Info, Order Form, Guide & Details (5 cols) */}
            <div className="lg:col-span-5 flex flex-col space-y-8">
              <div className="space-y-3 border-b border-tb-brown/30 pb-6">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-tb-orange">
                    {product.category}
                  </p>
                </div>
                <h1>{product.name}</h1>
                <div className="space-y-1 pt-1">
                  <p className="text-xl font-medium text-tb-black">₹{product.price}</p>
                  <p className="text-xs text-tb-dark/65">
                    Shipping charge 40 rupee for Ahmedabad &amp; 95 rupee for other cities
                  </p>
                </div>
              </div>

              <ProductOrderSection
                product={product}
                selectedSize={selectedSize}
                onSelectSize={setSelectedSize}
                onOpenSizeGuide={() => setSizeGuideOpen(true)}
                copyTextToClipboard={copyTextToClipboard}
              />

              <ProductPolicies
                description={product.description}
                productId={product._id}
                copyTextToClipboard={copyTextToClipboard}
              />
            </div>
          </div>

          <Suggested currentProductId={product._id} currentSlug={slug} />

          <SizeGuideModal
            isOpen={sizeGuideOpen}
            onClose={() => setSizeGuideOpen(false)}
          />
        </div>
      )}
    </>
  );
}
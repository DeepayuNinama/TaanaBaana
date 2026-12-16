import { API_URL } from '../config/api';
import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import Preloader from '../components/Preloader';
import Suggested from '../components/Suggested';
import {
  Copy,
  Check,
  Droplets,
  Truck,
  RotateCcw,
  ChevronDown,
  Share2,
  ArrowUpRight,
} from 'lucide-react';
import SearchableSelect from '../components/SearchableSelect';
import { INDIAN_STATES, INDIA_STATES_CITIES } from '../data/indiaLocations';

const INSTAGRAM_DM_URL = 'https://ig.me/m/taana_baana.27';

const PRODUCT_POLICIES = [
  {
    id: 'wash',
    title: 'Wash Care',
    icon: Droplets,
    content: (
      <div className="space-y-2.5 text-sm text-tb-dark/75 leading-relaxed">
        <p className="text-sm text-tb-dark/75">
          We recommend dry cleaning or gentle hand washing. Please follow these steps:
        </p>
        <ol className="list-decimal pl-5 space-y-1.5">
          <li>
            <span className="font-medium text-tb-dark">Hand Wash Gentaly:</span> Machine wash and dry cleaning are no-no.
          </li>
          <li>
            <span className="font-medium text-tb-dark">Cold water</span> Use cold waster with a mild detergent - keep it soft and simple
          </li>
          <li>
            <span className="font-medium text-tb-dark">Do Not:</span> Do not soak for more than 5 minute - preserve the texture and color
          </li>
          <li>
            <span className="font-medium text-tb-dark">Rinse Gentaly</span> with your hands - avoid scrubbing or using brush.
          </li>
        </ol>
      </div>
    ),
  },
  {
    id: 'shipping',
    title: 'Shipping',
    icon: Truck,
    content: (
      <div className="space-y-2.5 text-sm text-tb-dark/75 leading-relaxed">
        <p className="text-sm text-tb-dark/75">
          We offer free domestic shipping on all orders!
        </p>
        <p className="text-sm text-tb-dark/75">
          It takes 7–14 days to dispatch an order and 4–5 business days for delivery.
        </p>
        <p className="text-sm text-tb-dark/75">
          Need it urgently? Contact us or reach out to us via DM to see how we can help.
        </p>
      </div>
    ),
  },
  {
    id: 'return',
    title: 'Return',
    icon: RotateCcw,
    content: (
      <p className="text-sm text-tb-dark/75 leading-relaxed">
        Currently, e don't offer returns or exchanges unless there's a defect from our side. We appreciate your understanding and hope to include this option soon.
      </p>
    ),
  },
];

export default function ProductPage() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [error, setError] = useState('');

  // Accordion dropdown state ('wash' | 'shipping' | 'return' | null)
  const [openPolicy, setOpenPolicy] = useState(null);

  // Share link copy state
  const [linkCopied, setLinkCopied] = useState(false);
  const shareTimeoutRef = useRef(null);

  // Order panel state
  const [orderOpen, setOrderOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [orderForm, setOrderForm] = useState({
    customerName: '',
    streetAddress: '',
    state: '',
    city: '',
    pinCode: '',
    landmark: '',
    phone: '',
  });
  const [generatedOrder, setGeneratedOrder] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError('');
    setOrderOpen(false);
    setGeneratedOrder(null);
    setOpenPolicy(null);
    setFormError('');

    axios
      .get(`${API_URL}/api/products/${slug}`)
      .then((res) => {
        if (!isMounted) return;
        setProduct(res.data);
        setActiveImage(res.data.heroImage);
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

  useEffect(() => {
    return () => {
      if (shareTimeoutRef.current) clearTimeout(shareTimeoutRef.current);
    };
  }, []);

  const galleryImages = product ? [product.heroImage, ...(product.otherImages || [])] : [];
  const availableCities = orderForm.state ? INDIA_STATES_CITIES[orderForm.state] || [] : [];

  const togglePolicy = (id) => {
    setOpenPolicy((prev) => (prev === id ? null : id));
  };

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

  const handleShareProduct = async () => {
    await copyTextToClipboard(window.location.href);
    setLinkCopied(true);
    if (shareTimeoutRef.current) clearTimeout(shareTimeoutRef.current);
    shareTimeoutRef.current = setTimeout(() => {
      setLinkCopied(false);
    }, 2200);
  };

  const handleGenerateOrder = (e) => {
    e.preventDefault();
    setFormError('');

    if (!selectedSize) {
      setFormError('Please select a size above before placing your order.');
      return;
    }
    if (!orderForm.customerName.trim()) {
      setFormError('Please enter your good name.');
      return;
    }
    if (!orderForm.streetAddress.trim()) {
      setFormError('Please enter your house/street shipping address.');
      return;
    }
    if (!orderForm.state) {
      setFormError('Please select your State.');
      return;
    }
    if (!orderForm.city.trim()) {
      setFormError('Please select or enter your City.');
      return;
    }
    if (!/^\d{6}$/.test(orderForm.pinCode.trim())) {
      setFormError('Please enter a valid 6-digit Indian PIN code.');
      return;
    }
    const cleanPhone = orderForm.phone.replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setFormError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    const randomPart = Math.floor(1000 + Math.random() * 9000);
    const timePart = Date.now().toString().slice(-3);
    const uniqueOrderKey = `TB-${product.productCode}-${randomPart}${timePart}`;

    const copyText = [
      `TAANA BAANA — ORDER SUMMARY`,
      `Order Key: ${uniqueOrderKey}`,
      `Product Code: ${product.productCode}`,
      `Product Name: ${product.name}`,
      `Ordered Size: ${selectedSize}`,
      `Price: ₹${product.price}`,
      ``,
      `Customer Name: ${orderForm.customerName.trim()}`,
      `Phone Number: +91 ${cleanPhone}`,
      `Shipping Address: ${orderForm.streetAddress.trim()}`,
      orderForm.landmark.trim() ? `Landmark: ${orderForm.landmark.trim()}` : null,
      `City: ${orderForm.city.trim()}`,
      `State: ${orderForm.state}`,
      `PIN Code: ${orderForm.pinCode.trim()}`,
    ]
      .filter((line) => line !== null)
      .join('\n');

    setGeneratedOrder({
      key: uniqueOrderKey,
      text: copyText,
    });
    setCopied(false);
  };

  const handleCopyOrder = async () => {
    if (!generatedOrder) return;
    await copyTextToClipboard(generatedOrder.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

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
            {/* Left: Sticky Image Gallery (7 cols) */}
            <div className="lg:col-span-7 lg:sticky lg:top-28 space-y-4">
              <div className="aspect-3/4 lg:max-h-[72vh] w-full overflow-hidden bg-tb-light/50">
                <img
                  src={activeImage}
                  alt={product.name}
                  className="w-full h-full object-cover transition-opacity duration-300"
                />
              </div>

              {galleryImages.length > 1 && (
                <div className="grid grid-cols-5 sm:grid-cols-6 gap-3">
                  {galleryImages.map((imgUrl, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setActiveImage(imgUrl)}
                      className={`aspect-3/4 overflow-hidden border transition-all duration-300 ${
                        activeImage === imgUrl
                          ? 'border-tb-orange opacity-100'
                          : 'border-transparent opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={`${product.name} view ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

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

              {/* Size Selector (Above Place Order Button) */}
              <div className="space-y-3">
                <span className="block text-xs uppercase tracking-[0.16em] text-tb-dark/70">
                  Select Size
                </span>
                <div className="flex flex-wrap gap-2.5">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => {
                        setSelectedSize(size);
                        setGeneratedOrder(null);
                      }}
                      className={`min-w-12 px-4 py-2.5 border text-sm font-medium transition-colors duration-300 ${
                        selectedSize === size
                          ? 'border-tb-dark bg-tb-dark text-tb-white'
                          : 'border-tb-brown/50 bg-tb-white text-tb-dark hover:border-tb-dark'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Primary Action Button + Expandable Form + Step-by-Step Guide Below */}
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() => setOrderOpen((prev) => !prev)}
                  className="w-full text-center bg-tb-dark hover:bg-tb-orange text-tb-white text-sm uppercase tracking-[0.18em] font-medium py-4 transition-colors duration-300"
                >
                  {orderOpen ? 'Close Order Form' : 'Place Order ?'}
                </button>

                {/* Expandable Customer Order Form */}
                {orderOpen && (
                  <div className="border border-tb-brown/50 bg-tb-light/40 p-6 space-y-5">
                    <div className="flex items-center justify-between border-b border-tb-brown/30 pb-3">
                      <span className="text-xs uppercase tracking-[0.16em] font-medium text-tb-dark">
                        Shipping Details
                      </span>
                      <span className="text-xs text-tb-orange font-medium">
                        Selected Size: {selectedSize}
                      </span>
                    </div>

                    {formError && (
                      <p className="text-xs text-tb-orange bg-tb-white border border-tb-orange/40 p-3">
                        {formError}
                      </p>
                    )}

                    <form onSubmit={handleGenerateOrder} className="space-y-4">
                      <div>
                        <label className="block text-xs uppercase tracking-wider text-tb-dark/75 mb-1.5">
                          Your Good Name? *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Enter your full name"
                          value={orderForm.customerName}
                          onChange={(e) =>
                            setOrderForm({ ...orderForm, customerName: e.target.value })
                          }
                          className="w-full px-4 py-3 bg-tb-white border border-tb-brown/50 text-sm focus:outline-none focus:border-tb-dark transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-xs uppercase tracking-wider text-tb-dark/75 mb-1.5">
                          Shipping Address *
                        </label>
                        <textarea
                          required
                          rows={2}
                          placeholder="House / Flat No., Building, Street, Locality"
                          value={orderForm.streetAddress}
                          onChange={(e) =>
                            setOrderForm({ ...orderForm, streetAddress: e.target.value })
                          }
                          className="w-full px-4 py-3 bg-tb-white border border-tb-brown/50 text-sm focus:outline-none focus:border-tb-dark transition-colors"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs uppercase tracking-wider text-tb-dark/75 mb-1.5">
                            State (India) *
                          </label>
                          <SearchableSelect
                            options={INDIAN_STATES}
                            value={orderForm.state}
                            placeholder="Search state..."
                            onChange={(selectedState) =>
                              setOrderForm({ ...orderForm, state: selectedState, city: '' })
                            }
                          />
                        </div>

                        <div>
                          <label className="block text-xs uppercase tracking-wider text-tb-dark/75 mb-1.5">
                            City *
                          </label>
                          <SearchableSelect
                            options={availableCities}
                            value={orderForm.city}
                            disabled={!orderForm.state}
                            allowCustom
                            placeholder={
                              orderForm.state ? 'Search or type city...' : 'Select state first'
                            }
                            onChange={(selectedCity) =>
                              setOrderForm({ ...orderForm, city: selectedCity })
                            }
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs uppercase tracking-wider text-tb-dark/75 mb-1.5">
                            PIN Code *
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            required
                            placeholder="6-digit PIN code"
                            value={orderForm.pinCode}
                            onChange={(e) =>
                              setOrderForm({
                                ...orderForm,
                                pinCode: e.target.value.replace(/\D/g, '').slice(0, 6),
                              })
                            }
                            className="w-full px-4 py-3 bg-tb-white border border-tb-brown/50 text-sm focus:outline-none focus:border-tb-dark transition-colors"
                          />
                        </div>

                        <div>
                          <label className="block text-xs uppercase tracking-wider text-tb-dark/75 mb-1.5">
                            Landmark (Optional)
                          </label>
                          <input
                            type="text"
                            placeholder="Near temple, school, etc."
                            value={orderForm.landmark}
                            onChange={(e) =>
                              setOrderForm({ ...orderForm, landmark: e.target.value })
                            }
                            className="w-full px-4 py-3 bg-tb-white border border-tb-brown/50 text-sm focus:outline-none focus:border-tb-dark transition-colors"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs uppercase tracking-wider text-tb-dark/75 mb-1.5">
                          Phone Number *
                        </label>
                        <div className="flex">
                          <span className="inline-flex items-center px-3.5 bg-tb-white border border-r-0 border-tb-brown/50 text-sm text-tb-dark/70">
                            +91
                          </span>
                          <input
                            type="tel"
                            inputMode="numeric"
                            maxLength={10}
                            required
                            placeholder="10-digit mobile number"
                            value={orderForm.phone}
                            onChange={(e) =>
                              setOrderForm({
                                ...orderForm,
                                phone: e.target.value.replace(/\D/g, '').slice(0, 10),
                              })
                            }
                            className="w-full px-4 py-3 bg-tb-white border border-tb-brown/50 text-sm focus:outline-none focus:border-tb-dark transition-colors"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-tb-orange hover:bg-tb-dark text-tb-white py-3.5 text-xs uppercase tracking-[0.18em] font-medium transition-colors duration-300"
                      >
                        Generate Order Key
                      </button>
                    </form>

                    {/* Generated Order Key, Summary & Direct Instagram DM Button */}
                    {generatedOrder && (
                      <div className="bg-tb-white border border-tb-dark p-5 space-y-4">
                        <div className="flex items-center justify-between gap-3 border-b border-tb-brown/30 pb-3">
                          <div className="min-w-0">
                            <p className="text-[11px] uppercase tracking-[0.16em] text-tb-dark/60">
                              Unique Order Key
                            </p>
                            <p className="font-main text-sm sm:text-base font-semibold text-tb-black mt-0.5 truncate">
                              {generatedOrder.key}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={handleCopyOrder}
                            className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 border border-tb-dark bg-tb-white hover:bg-tb-light text-tb-dark text-xs uppercase tracking-widest transition-colors duration-300"
                          >
                            {copied ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-tb-orange" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                Copy
                              </>
                            )}
                          </button>
                        </div>

                        <pre className="text-xs text-tb-dark/85 whitespace-pre-wrap font-secondary leading-relaxed bg-tb-light/60 p-3.5 border border-tb-brown/25">
                          {generatedOrder.text}
                        </pre>

                        <a
                          href={INSTAGRAM_DM_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={handleCopyOrder}
                          className="w-full inline-flex items-center justify-center gap-2 bg-tb-dark hover:bg-tb-orange text-tb-white py-3.5 text-xs uppercase tracking-[0.18em] font-medium transition-colors duration-300"
                        >
                          <span>Copy & Open Instagram DM</span>
                          <ArrowUpRight className="w-4 h-4" />
                        </a>
                      </div>
                    )}
                  </div>
                )}

                {/* Step-by-Step Instruction Box (Remains below opened form when active) */}
                <div className="border border-tb-brown/40 bg-tb-light/40 p-5 space-y-3">
                  <p className="text-xs uppercase tracking-[0.16em] font-medium text-tb-dark">
                    How to Place Your Order
                  </p>
                  <ol className="space-y-2 text-xs text-tb-dark/80 leading-relaxed">
                    <li className="flex gap-2.5">
                      <span className="font-medium text-tb-orange shrink-0">01.</span>
                      <span>
                        Select your preferred size above, click{' '}
                        <span className="font-medium text-tb-dark">Place Order ?</span>, and enter your
                        name, Indian shipping address, and mobile number.
                      </span>
                    </li>
                    <li className="flex gap-2.5">
                      <span className="font-medium text-tb-orange shrink-0">02.</span>
                      <span>
                        Click <span className="font-medium text-tb-dark">Generate Order Key</span> to
                        create your unique order code, then tap{' '}
                        <span className="font-medium text-tb-dark">Copy & Open Instagram DM</span>.
                      </span>
                    </li>
                    <li className="flex gap-2.5">
                      <span className="font-medium text-tb-orange shrink-0">03.</span>
                      <span>
                        Paste and send the copied order summary in our Instagram DM (
                        <span className="font-medium text-tb-dark">@taana_baana.27</span>) to confirm
                        payment and dispatch.
                      </span>
                    </li>
                  </ol>
                </div>
              </div>

              {/* Product Description */}
              <p className="text-tb-dark/80 whitespace-pre-line">{product.description}</p>

              {/* 3 Collapsible Policy Rows + 4th Share Row */}
              <div className="border-t border-b border-tb-brown/35 divide-y divide-tb-brown/35">
                {PRODUCT_POLICIES.map((policy) => {
                  const Icon = policy.icon;
                  const isOpen = openPolicy === policy.id;

                  return (
                    <div key={policy.id}>
                      <button
                        type="button"
                        onClick={() => togglePolicy(policy.id)}
                        aria-expanded={isOpen}
                        className="w-full py-4 flex items-center justify-between gap-4 text-left group transition-colors duration-300"
                      >
                        <span className="flex items-center gap-3">
                          <Icon
                            className={`w-4 h-4 transition-colors duration-300 ${
                              isOpen
                                ? 'text-tb-orange'
                                : 'text-tb-dark/70 group-hover:text-tb-orange'
                            }`}
                          />
                          <span className="text-xs uppercase tracking-[0.16em] font-medium text-tb-dark group-hover:text-tb-orange transition-colors duration-300">
                            {policy.title}
                          </span>
                        </span>

                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-300 ${
                            isOpen ? 'rotate-180 text-tb-orange' : 'text-tb-dark/60'
                          }`}
                        />
                      </button>

                      {isOpen && <div className="pb-5 pt-1">{policy.content}</div>}
                    </div>
                  );
                })}

                {/* Row 4: Share Product Link */}
                <button
                  type="button"
                  onClick={handleShareProduct}
                  className="w-full py-4 flex items-center gap-3 text-left group transition-colors duration-300"
                >
                  <Share2
                    className={`w-4 h-4 transition-colors duration-500 ${
                      linkCopied
                        ? 'text-tb-orange'
                        : 'text-tb-dark/70 group-hover:text-tb-orange'
                    }`}
                  />
                  <span className="relative inline-flex items-center">
                    <span
                      className={`text-xs uppercase tracking-[0.16em] font-medium transition-opacity duration-500 ${
                        linkCopied
                          ? 'opacity-0'
                          : 'opacity-100 text-tb-dark group-hover:text-tb-orange'
                      }`}
                    >
                      Share
                    </span>
                    <span
                      className={`absolute left-0 text-xs uppercase tracking-[0.16em] font-medium text-tb-orange whitespace-nowrap transition-opacity duration-500 ${
                        linkCopied ? 'opacity-100' : 'opacity-0'
                      }`}
                    >
                      Copied !
                    </span>
                  </span>
                </button>
              </div>
            </div>
          </div>

          <Suggested currentProductId={product._id} currentSlug={slug} />
        </div>
      )}
    </>
  );
}
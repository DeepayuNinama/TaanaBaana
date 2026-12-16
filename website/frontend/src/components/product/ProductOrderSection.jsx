import { useState, useEffect } from 'react';
import { Copy, Check, ArrowUpRight } from 'lucide-react';
import SearchableSelect from '../SearchableSelect';
import { INDIAN_STATES, INDIA_STATES_CITIES } from '../../data/indiaLocations';

const INSTAGRAM_DM_URL = 'https://ig.me/m/taana_baana.27';

export default function ProductOrderSection({
  product,
  selectedSize,
  onSelectSize,
  onOpenSizeGuide,
  copyTextToClipboard,
}) {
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

  // Reset drawer & generated summary when switching products
  useEffect(() => {
    setOrderOpen(false);
    setGeneratedOrder(null);
    setFormError('');
    setCopied(false);
  }, [product._id]);

  const availableCities = orderForm.state
    ? INDIA_STATES_CITIES[orderForm.state] || []
    : [];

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
      {/* Size Selector + Underlined "Size Guide" on Same Horizontal Axis */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <span className="text-xs uppercase tracking-[0.16em] text-tb-dark/70">
            Select Size
          </span>

          <button
            type="button"
            onClick={onOpenSizeGuide}
            className="text-xs uppercase tracking-[0.16em] text-tb-dark hover:text-tb-orange underline underline-offset-4 transition-colors duration-300"
          >
            size guide
          </button>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {product.sizes.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => {
                onSelectSize(size);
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

      {/* Primary Action Button + Expandable Form + Step-by-Step Guide */}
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

        {/* Step-by-Step Instruction Box */}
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
    </>
  );
}
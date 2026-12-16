import { useState, useEffect, useRef } from 'react';
import { Droplets, Truck, RotateCcw, ChevronDown, Share2 } from 'lucide-react';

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

export default function ProductPolicies({
  description,
  productId,
  copyTextToClipboard,
}) {
  const [openPolicy, setOpenPolicy] = useState(null);
  const [linkCopied, setLinkCopied] = useState(false);
  const shareTimeoutRef = useRef(null);

  useEffect(() => {
    setOpenPolicy(null);
  }, [productId]);

  useEffect(() => {
    return () => {
      if (shareTimeoutRef.current) clearTimeout(shareTimeoutRef.current);
    };
  }, []);

  const togglePolicy = (id) => {
    setOpenPolicy((prev) => (prev === id ? null : id));
  };

  const handleShareProduct = async () => {
    await copyTextToClipboard(window.location.href);
    setLinkCopied(true);
    if (shareTimeoutRef.current) clearTimeout(shareTimeoutRef.current);
    shareTimeoutRef.current = setTimeout(() => {
      setLinkCopied(false);
    }, 2200);
  };

  return (
    <>
      {/* Product Description */}
      <p className="text-tb-dark/80 whitespace-pre-line">{description}</p>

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
    </>
  );
}
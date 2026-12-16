import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const SIZE_GUIDE_STORAGE_KEY = 'tb_size_guide';

const FALLBACK_SIZE_GUIDE = {
  unit: 'in',
  note: 'All measurements are garment measurements. For a relaxed fit, choose one size up.',
  columns: ['Size', 'Bust', 'Waist', 'Hip', 'Kurti Length'],
  rows: [
    ['XS', '34', '30', '36', '44'],
    ['S', '36', '32', '38', '44'],
    ['M', '38', '34', '40', '45'],
    ['L', '40', '36', '42', '45'],
    ['XL', '42', '38', '44', '46'],
    ['XXL', '44', '40', '46', '46'],
  ],
};

function getSavedSizeGuide() {
  try {
    const raw = localStorage.getItem(SIZE_GUIDE_STORAGE_KEY);
    if (!raw) return FALLBACK_SIZE_GUIDE;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.columns) && Array.isArray(parsed?.rows)) {
      return parsed;
    }
  } catch {
    // Ignore storage parse errors
  }
  return FALLBACK_SIZE_GUIDE;
}

export default function SizeGuideModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  const guide = getSavedSizeGuide();
  const unitLabel = guide.unit === 'cm' ? 'Centimeters (cm)' : 'Inches (in)';

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="size-guide-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-tb-black/55 flex items-end sm:items-center justify-center p-0 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-2xl max-h-[88vh] overflow-y-auto bg-tb-white border-t sm:border border-tb-dark p-5 sm:p-8 space-y-6 shadow-smooth"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-tb-brown/35 pb-4">
          <div className="space-y-1">
            <h2
              id="size-guide-modal-title"
              className="font-main text-lg sm:text-xl font-medium text-tb-dark"
            >
              Size Guide
            </h2>
            <p className="text-xs uppercase tracking-[0.16em] text-tb-orange font-medium">
              Measurements in {unitLabel}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close size guide"
            className="p-1.5 text-tb-dark/70 hover:text-tb-orange transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Size Chart Table */}
        <div className="overflow-x-auto border border-tb-brown/40 bg-tb-white">
          <table className="w-full min-w-[420px] text-left border-collapse">
            <thead>
              <tr className="bg-tb-dark text-tb-white">
                {guide.columns.map((col, idx) => (
                  <th
                    key={idx}
                    className="px-3.5 sm:px-4 py-3 text-xs uppercase tracking-[0.14em] font-medium border-r border-tb-white/15 last:border-r-0"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-tb-brown/25">
              {guide.rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-tb-light/40 transition-colors">
                  {guide.columns.map((_, cIdx) => (
                    <td
                      key={cIdx}
                      className={`px-3.5 sm:px-4 py-3 text-xs sm:text-sm border-r border-tb-brown/20 last:border-r-0 ${
                        cIdx === 0
                          ? 'font-medium text-tb-dark bg-tb-light/35'
                          : 'text-tb-dark/80'
                      }`}
                    >
                      {row[cIdx] || '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Fit Note */}
        {guide.note && (
          <p className="text-xs text-tb-dark/75 leading-relaxed bg-tb-light/45 border border-tb-brown/30 p-3.5">
            {guide.note}
          </p>
        )}
      </div>
    </div>,
    document.body
  );
}
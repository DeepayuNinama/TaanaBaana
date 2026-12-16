import { useState, useEffect, useRef } from 'react';
import { Plus, X, ChevronDown } from 'lucide-react';
import ImageInput from '../ImageInput';

const PRESET_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', 'Free Size'];

export default function KurtiFormSection({
  isFormOpen,
  onOpenForm,
  editingProduct,
  form,
  setForm,
  existingCategories,
  saving,
  onSubmit,
  onCancel,
}) {
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const categoryWrapperRef = useRef(null);

  useEffect(() => {
    if (!isFormOpen) {
      setCategoryDropdownOpen(false);
    }
  }, [isFormOpen]);

  // Close category dropdown when clicking/tapping outside
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (categoryWrapperRef.current && !categoryWrapperRef.current.contains(e.target)) {
        setCategoryDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, []);

  const toggleSize = (size) => {
    setForm((prev) => {
      const exists = prev.sizes.includes(size);
      const updated = exists
        ? prev.sizes.filter((s) => s !== size)
        : [...prev.sizes, size];
      return { ...prev, sizes: updated };
    });
  };

  const addOtherImageField = () => {
    if (form.otherImages.length < 10) {
      setForm((prev) => ({ ...prev, otherImages: [...prev.otherImages, ''] }));
    }
  };

  const updateOtherImage = (index, value) => {
    const updated = [...form.otherImages];
    updated[index] = value;
    setForm({ ...form, otherImages: updated });
  };

  const removeOtherImage = (index) => {
    setForm((prev) => ({
      ...prev,
      otherImages: prev.otherImages.filter((_, i) => i !== index),
    }));
  };

  const availableSizeOptions = Array.from(new Set([...PRESET_SIZES, ...form.sizes]));

  const trimmedCategoryInput = form.category.trim();
  const matchingCategories = existingCategories.filter((cat) =>
    cat.toLowerCase().includes(trimmedCategoryInput.toLowerCase())
  );
  const isExactCategoryMatch = existingCategories.some(
    (cat) => cat.toLowerCase() === trimmedCategoryInput.toLowerCase()
  );

  const renderAddExtraImageButton = () => (
    <button
      type="button"
      onClick={addOtherImageField}
      aria-label="Add extra image"
      className="inline-flex items-center justify-center gap-1.5 border border-tb-dark bg-tb-white hover:bg-tb-dark text-tb-dark hover:text-tb-white px-3 py-2 sm:px-4 sm:py-2 text-xs uppercase tracking-widest transition-colors duration-300 shrink-0"
    >
      <Plus className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
      <span className="hidden sm:inline">Add Extra Image</span>
    </button>
  );

  return (
    <div>
      {!isFormOpen ? (
        <button
          type="button"
          onClick={onOpenForm}
          className="w-full flex items-center justify-between gap-3 bg-tb-white border border-tb-dark hover:bg-tb-dark text-tb-dark hover:text-tb-white px-5 py-4 sm:px-8 sm:py-5 transition-colors duration-300"
        >
          <span className="font-main text-sm sm:text-base uppercase tracking-[0.16em] font-medium">
            Add New Kurti
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest">
            <Plus className="w-4 h-4" />
            <span>Open</span>
          </span>
        </button>
      ) : (
        <form
          onSubmit={onSubmit}
          className="bg-tb-white px-4 py-6 border-0 shadow-none sm:p-8 md:p-10 sm:border sm:border-tb-brown/30 sm:shadow-smooth space-y-8"
        >
          {/* Form Header */}
          <div className="flex items-center justify-between gap-3 border-b border-tb-brown/30 pb-4">
            <h3 className="font-main text-lg font-medium text-tb-dark">
              {editingProduct
                ? `Modify Kurti — Code #${editingProduct.productCode}`
                : 'Add New Kurti'}
            </h3>
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex items-center gap-1 text-xs uppercase tracking-widest text-tb-orange hover:text-tb-dark transition-colors shrink-0"
            >
              <X className="w-3.5 h-3.5" />
              <span>{editingProduct ? 'Cancel Edit' : 'Close'}</span>
            </button>
          </div>

          {/* 1. Core Details (Name, Category, Price) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <div className="md:col-span-6 space-y-1.5">
              <label className="block text-xs uppercase tracking-[0.14em] text-tb-dark/75">
                Kurti Name *
              </label>
              <input
                placeholder="e.g., Mulmul Handblock Kurti"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-3 bg-tb-light/40 border border-tb-brown/50 text-sm focus:outline-none focus:border-tb-dark transition-colors"
              />
            </div>

            {/* Category Combobox: Pick Existing or Type New */}
            <div ref={categoryWrapperRef} className="md:col-span-3 space-y-1.5 relative">
              <label className="block text-xs uppercase tracking-[0.14em] text-tb-dark/75">
                Category *
              </label>
              <div className="relative">
                <input
                  placeholder="Pick or type new..."
                  required
                  autoComplete="off"
                  value={form.category}
                  onFocus={() => setCategoryDropdownOpen(true)}
                  onChange={(e) => {
                    setForm({ ...form, category: e.target.value });
                    setCategoryDropdownOpen(true);
                  }}
                  className="w-full pl-4 pr-9 py-3 bg-tb-light/40 border border-tb-brown/50 text-sm focus:outline-none focus:border-tb-dark transition-colors"
                />
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label="Toggle category list"
                  onClick={() => setCategoryDropdownOpen((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-tb-dark/60 hover:text-tb-dark"
                >
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      categoryDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>

              {categoryDropdownOpen && (
                <div className="absolute left-0 right-0 z-30 mt-1 max-h-52 overflow-y-auto bg-tb-white border border-tb-dark shadow-smooth divide-y divide-tb-brown/20">
                  {matchingCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setForm({ ...form, category: cat });
                        setCategoryDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-2.5 text-sm transition-colors flex items-center justify-between ${
                        form.category.trim().toLowerCase() === cat.toLowerCase()
                          ? 'bg-tb-light font-medium text-tb-dark'
                          : 'text-tb-dark/85 hover:bg-tb-light/60'
                      }`}
                    >
                      <span>{cat}</span>
                      <span className="text-[10px] uppercase tracking-widest text-tb-dark/45">
                        Existing
                      </span>
                    </button>
                  ))}

                  {trimmedCategoryInput && !isExactCategoryMatch && (
                    <button
                      type="button"
                      onClick={() => {
                        setForm({ ...form, category: trimmedCategoryInput });
                        setCategoryDropdownOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2.5 text-xs uppercase tracking-wider text-tb-orange hover:bg-tb-light/60 font-medium flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5 shrink-0" />
                      <span>Use "{trimmedCategoryInput}"</span>
                    </button>
                  )}

                  {matchingCategories.length === 0 && !trimmedCategoryInput && (
                    <div className="px-3.5 py-2.5 text-xs text-tb-dark/55">
                      Type above to create your first category
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="md:col-span-3 space-y-1.5">
              <label className="block text-xs uppercase tracking-[0.14em] text-tb-dark/75">
                Price (INR) *
              </label>
              <input
                type="number"
                min="0"
                placeholder="e.g., 1499"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full px-4 py-3 bg-tb-light/40 border border-tb-brown/50 text-sm focus:outline-none focus:border-tb-dark transition-colors"
              />
            </div>
          </div>

          {/* 2. Size Selection */}
          <div className="space-y-2.5">
            <label className="block text-xs uppercase tracking-[0.14em] text-tb-dark/75">
              Available Sizes *
            </label>

            <div className="flex flex-wrap gap-2">
              {availableSizeOptions.map((size) => {
                const selected = form.sizes.includes(size);
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => toggleSize(size)}
                    aria-pressed={selected}
                    className={`min-w-12 px-4 py-2.5 border text-xs sm:text-sm font-medium transition-colors duration-200 ${
                      selected
                        ? 'border-tb-dark bg-tb-dark text-tb-white'
                        : 'border-tb-brown/50 bg-tb-white text-tb-dark hover:border-tb-dark'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Kurti Description */}
          <div className="space-y-1.5">
            <label className="block text-xs uppercase tracking-[0.14em] text-tb-dark/75">
              Kurti Description *
            </label>
            <textarea
              placeholder="Fabric details, handwork notes, fit, and styling..."
              required
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-4 py-3 bg-tb-light/40 border border-tb-brown/50 text-sm focus:outline-none focus:border-tb-dark transition-colors"
            />
          </div>

          {/* 4. Frameless Product Media Section */}
          <div className="border-t border-tb-brown/30 pt-7 space-y-8">
            {/* Primary Cover (Hero Image) */}
            <div className="max-w-xl space-y-2">
              <p className="text-[11px] uppercase tracking-[0.18em] text-tb-orange font-medium">
                Primary Cover
              </p>
              <ImageInput
                label="Hero Image"
                required
                value={form.heroImage}
                onChange={(val) => setForm({ ...form, heroImage: val })}
              />
            </div>

            {/* Additional Gallery Images */}
            <div className="border-t border-tb-brown/25 pt-6 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="block text-xs uppercase tracking-[0.14em] font-medium text-tb-dark">
                    Additional Images ({form.otherImages.length}/10)
                  </span>
                  <span className="text-xs text-tb-dark/55">
                    Optional detail, back, or fabric close-up views
                  </span>
                </div>

                {form.otherImages.length === 0 && renderAddExtraImageButton()}
              </div>

              {form.otherImages.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                  {form.otherImages.map((imgVal, index) => (
                    <div key={index} className="border-t border-tb-brown/25 pt-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] uppercase tracking-widest text-tb-dark/70 font-medium">
                          Extra Image #{index + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeOtherImage(index)}
                          aria-label={`Remove Extra Image #${index + 1}`}
                          className="inline-flex items-center gap-1 text-xs text-tb-dark/60 hover:text-tb-orange transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                      <ImageInput
                        label={`Image #${index + 1}`}
                        value={imgVal}
                        onChange={(val) => updateOtherImage(index, val)}
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* '+' button sits at bottom once 1st extra image is added */}
              {form.otherImages.length > 0 && form.otherImages.length < 10 && (
                <div className="pt-1 flex justify-end">{renderAddExtraImageButton()}</div>
              )}
            </div>
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-tb-dark hover:bg-tb-orange text-tb-white py-4 text-xs uppercase tracking-[0.18em] font-medium transition-colors duration-300 disabled:opacity-50"
          >
            {saving
              ? 'Saving...'
              : editingProduct
                ? `Save Changes to #${editingProduct.productCode}`
                : 'Add Kurti to Catalog'}
          </button>
        </form>
      )}
    </div>
  );
}
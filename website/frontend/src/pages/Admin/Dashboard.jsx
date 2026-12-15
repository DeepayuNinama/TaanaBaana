import { API_URL } from '../../config/api';
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Plus,
  X,
  Search,
  Archive,
  ArchiveRestore,
  ChevronDown,
  MoreVertical,
  Pencil,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import ImageInput from '../../components/ImageInput';

const PRESET_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', 'Free Size'];


export default function Dashboard() {

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const token = localStorage.getItem('tb_admin_token');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [statusBanner, setStatusBanner] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showArchived, setShowArchived] = useState(false);

  // Category dropdown state
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const categoryWrapperRef = useRef(null);

  // Mobile action sheet & delete confirmation modal state
  const [actionMenuProduct, setActionMenuProduct] = useState(null);
  const [deleteConfirmProduct, setDeleteConfirmProduct] = useState(null);

  const initialForm = {
    name: '',
    price: '',
    category: '',
    sizes: ['S', 'M', 'L', 'XL'],
    heroImage: '',
    otherImages: [],
    description: '',
  };

  const [form, setForm] = useState(initialForm);

  const handleAuthError = (err) => {
    if (err.response?.status === 401 || err.response?.status === 403) {
      localStorage.removeItem('tb_admin_token');
      navigate('/login', { replace: true });
    }
  };

  // 2. Inside your existing product-fetching function / useEffect
const fetchProducts = async () => {
  setLoading(true);
  try {
    const res = await axios.get(`${API_URL}/api/products`, {
      headers: { Authorization: `Bearer ${token}` }, // keep your existing endpoint & headers
    });
    setProducts(res.data);
  } catch (err) {
    console.error(err);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchProducts();
  }, []);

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

  const startEditing = (item) => {
    setStatusBanner('');
    setActionMenuProduct(null);
    setEditingProduct(item);
    setIsFormOpen(true);
    setCategoryDropdownOpen(false);
    setForm({
      name: item.name,
      price: item.price,
      category: item.category,
      sizes: Array.isArray(item.sizes) && item.sizes.length ? item.sizes : ['S', 'M', 'L', 'XL'],
      heroImage: item.heroImage,
      otherImages: item.otherImages || [],
      description: item.description,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEditing = () => {
    setEditingProduct(null);
    setForm(initialForm);
    setCategoryDropdownOpen(false);
    setIsFormOpen(false);
  };

  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    if (form.sizes.length === 0) {
      alert('Please select at least one available size.');
      return;
    }
    if (!form.heroImage.trim()) {
      alert('Please add a Hero Image via link, upload, or camera.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      price: Number(form.price),
      category: form.category.trim(),
      sizes: form.sizes,
      heroImage: form.heroImage.trim(),
      otherImages: form.otherImages.map((img) => img.trim()).filter(Boolean),
      description: form.description.trim(),
    };

    setSaving(true);
    setStatusBanner('');
    try {
      if (editingProduct) {
        const res = await axios.put(
          `${API_URL}/api/products/${editingProduct._id}`,
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setStatusBanner(
          `Updated "${res.data.name}" (Product Code #${res.data.productCode}).`
        );
        setEditingProduct(null);
      } else {
        const res = await axios.post(`${API_URL}/api/products`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setStatusBanner(
          `Added "${res.data.name}" — Generated 4-Digit Code: #${res.data.productCode}`
        );
      }

      setForm(initialForm);
      setCategoryDropdownOpen(false);
      setIsFormOpen(false);
      fetchProducts();
    } catch (err) {
      handleAuthError(err);
      alert(err.response?.data?.message || 'Error saving kurti');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleArchive = async (item) => {
    const nextArchivedState = !item.isArchived;
    setActionMenuProduct(null);
    try {
      const res = await axios.patch(
        `${API_URL}/api/products/${item._id}/archive`,
        { isArchived: nextArchivedState },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProducts((prev) =>
        prev.map((p) => (p._id === item._id ? res.data : p))
      );
      setStatusBanner(
        nextArchivedState
          ? `Archived "${res.data.name}" (#${res.data.productCode}) — hidden from customers.`
          : `Unarchived "${res.data.name}" (#${res.data.productCode}) — now live for customers.`
      );
    } catch (err) {
      handleAuthError(err);
      alert(err.response?.data?.message || 'Error updating archive status');
    }
  };

  const requestDeleteConfirmation = (item) => {
    setActionMenuProduct(null);
    setDeleteConfirmProduct(item);
  };

  const confirmDeleteProduct = async () => {
    if (!deleteConfirmProduct) return;
    const target = deleteConfirmProduct;
    setDeleting(true);
    try {
      await axios.delete(`${API_URL}/api/products/${target._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (editingProduct?._id === target._id) {
        cancelEditing();
      }
      setStatusBanner(`Deleted "${target.name}" (#${target.productCode}) from catalog.`);
      setDeleteConfirmProduct(null);
      fetchProducts();
    } catch (err) {
      handleAuthError(err);
      alert(err.response?.data?.message || 'Error deleting kurti');
    } finally {
      setDeleting(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('tb_admin_token');
    navigate('/login', { replace: true });
  };

  const availableSizeOptions = Array.from(new Set([...PRESET_SIZES, ...form.sizes]));

  // Unique categories from past products
  const existingCategories = Array.from(
    new Set(products.map((p) => p.category?.trim()).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b));

  const trimmedCategoryInput = form.category.trim();
  const matchingCategories = existingCategories.filter((cat) =>
    cat.toLowerCase().includes(trimmedCategoryInput.toLowerCase())
  );
  const isExactCategoryMatch = existingCategories.some(
    (cat) => cat.toLowerCase() === trimmedCategoryInput.toLowerCase()
  );

  const liveCount = products.filter((p) => !p.isArchived).length;
  const archivedCount = products.filter((p) => Boolean(p.isArchived)).length;

  const filteredProducts = products.filter((item) => {
    const matchesStatus = showArchived ? Boolean(item.isArchived) : !item.isArchived;
    if (!matchesStatus) return false;

    const rawQuery = searchQuery.trim().toLowerCase();
    if (!rawQuery) return true;

    const codeQuery = rawQuery.replace(/^#/, '');
    const priceQuery = rawQuery.replace(/[₹,\s]|^(rs\.?|inr)\s*/gi, '');

    return (
      item.name?.toLowerCase().includes(rawQuery) ||
      item.category?.toLowerCase().includes(rawQuery) ||
      (Boolean(codeQuery) && item.productCode?.toLowerCase().includes(codeQuery)) ||
      (Boolean(priceQuery) && String(item.price ?? '').toLowerCase().includes(priceQuery))
    );
  });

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
    <div className="space-y-8 sm:space-y-12">
      {/* Top Bar */}
      <div className="flex flex-wrap justify-between items-end gap-4 border-b border-tb-brown/35 pb-6">
        <div className="space-y-1">
          <h2 className="font-bold">Kurti Catalog</h2>
          <p className="text-xs text-tb-dark/60">taanabaana.dev@gmail.com</p>
        </div>
        <button
          onClick={handleLogout}
          className="text-xs uppercase tracking-widest text-tb-dark/70 hover:text-tb-orange transition-colors"
        >
          Logout
        </button>
      </div>

      {statusBanner && (
        <div className="p-4 bg-tb-white border border-tb-dark text-sm text-tb-dark flex justify-between items-center shadow-smooth">
          <span>{statusBanner}</span>
          <button
            type="button"
            onClick={() => setStatusBanner('')}
            className="text-xs uppercase tracking-widest text-tb-orange ml-4 shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Collapsible Add / Modify Kurti Section */}
      <div>
        {!isFormOpen ? (
          <button
            type="button"
            onClick={() => {
              setStatusBanner('');
              setIsFormOpen(true);
            }}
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
            onSubmit={handleSubmitProduct}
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
                onClick={cancelEditing}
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

      {/* Existing Kurtis List */}
      <div className="space-y-4">
        {/* Catalog Inventory Title on Top */}
        <div>
          <h3 className="font-main text-base uppercase tracking-[0.16em] text-tb-dark">
            Catalog Inventory {loading ? '' : `(${filteredProducts.length})`}
          </h3>
        </div>

        {/* Search Bar & Live/Archived Toggle Switch */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
          <div className="relative w-full sm:w-80 md:w-96">
            <Search className="w-4 h-4 text-tb-dark/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, code, price, category..."
              aria-label="Search inventory by name, code, price, or category"
              className="w-full pl-10 pr-9 py-2.5 bg-tb-white border border-tb-brown/40 text-sm text-tb-dark placeholder:text-tb-dark/45 focus:outline-none focus:border-tb-dark transition-colors shadow-smooth"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-tb-dark/50 hover:text-tb-orange transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Mobile: Active state on left, toggle pushed to right | Desktop: Live [switch] Archived */}
          <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-3 shrink-0">
            {/* Mobile single active state label */}
            <span
              className={`sm:hidden text-xs uppercase tracking-widest font-semibold ${
                showArchived ? 'text-tb-orange' : 'text-tb-dark'
              }`}
            >
              {showArchived
                ? loading
                  ? 'Archived'
                  : `Archived (${archivedCount})`
                : loading
                  ? 'Live'
                  : `Live (${liveCount})`}
            </span>

            {/* Desktop left label */}
            <span
              className={`hidden sm:inline text-xs uppercase tracking-widest transition-colors ${
                !showArchived ? 'text-tb-dark font-semibold' : 'text-tb-dark/50'
              }`}
            >
              {loading ? 'Live' : `Live (${liveCount})`}
            </span>

            <button
              type="button"
              role="switch"
              aria-checked={showArchived}
              aria-label="Toggle between live and archived products"
              onClick={() => setShowArchived((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center border transition-colors duration-200 focus:outline-none ${
                showArchived
                  ? 'bg-tb-orange border-tb-orange'
                  : 'bg-tb-dark border-tb-dark'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 bg-tb-white transition-transform duration-200 ${
                  showArchived ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>

            {/* Desktop right label */}
            <span
              className={`hidden sm:inline text-xs uppercase tracking-widest transition-colors ${
                showArchived ? 'text-tb-orange font-semibold' : 'text-tb-dark/50'
              }`}
            >
              {loading ? 'Archived' : `Archived (${archivedCount})`}
            </span>
          </div>
        </div>

        {/* Product List */}
        <div className="bg-tb-white border border-tb-brown/30 shadow-smooth divide-y divide-tb-brown/25">
          {loading ? (
            Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                aria-hidden="true"
                className="p-4 sm:p-5 flex items-center justify-between gap-3 sm:gap-4"
              >
                <div className="flex items-center gap-3.5 sm:gap-4 min-w-0 flex-1">
                  {/* Cover Thumbnail Skeleton */}
                  <div className="w-14 h-20 bg-tb-light animate-pulse shrink-0" />

                  <div className="space-y-2 min-w-0 flex-1">
                    {/* Product Code Tag Skeleton */}
                    <div className="h-5 w-16 bg-tb-light border border-tb-brown/25 animate-pulse" />

                    {/* Kurti Name Skeleton */}
                    <div className="h-5 w-40 sm:w-64 max-w-full bg-tb-light animate-pulse" />

                    {/* Metadata Skeleton */}
                    <div className="h-3.5 w-32 sm:w-48 max-w-full bg-tb-light/80 animate-pulse" />
                  </div>
                </div>

                {/* Mobile Action Skeleton */}
                <div className="sm:hidden shrink-0 w-9 h-9 border border-tb-brown/30 bg-tb-light/40 animate-pulse" />

                {/* Desktop Action Skeletons */}
                <div className="hidden sm:flex items-center gap-5 shrink-0">
                  <div className="h-3.5 w-16 bg-tb-light animate-pulse" />
                  <div className="h-3.5 w-12 bg-tb-light animate-pulse" />
                  <div className="h-3.5 w-12 bg-tb-light animate-pulse" />
                </div>
              </div>
            ))
          ) : filteredProducts.length === 0 ? (
            <div className="p-8 text-center text-sm text-tb-dark/60">
              {searchQuery.trim()
                ? `No ${showArchived ? 'archived' : 'live'} kurtis match "${searchQuery}".`
                : showArchived
                  ? 'No archived products yet.'
                  : 'No live products in the catalog.'}
            </div>
          ) : (
            filteredProducts.map((item) => (
              <div
                key={item._id}
                className="p-4 sm:p-5 flex items-center justify-between gap-3 sm:gap-4"
              >
                <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                  <img
                    src={item.heroImage}
                    alt={item.name}
                    className={`w-14 h-20 object-cover bg-tb-light shrink-0 ${
                      item.isArchived ? 'opacity-75' : ''
                    }`}
                  />
                  <div className="space-y-1.5 min-w-0">
                    {/* Tags Row: Code & Archive Status */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-medium tracking-widest px-2 py-0.5 bg-tb-light border border-tb-brown/45 text-tb-dark">
                        #{item.productCode}
                      </span>
                      {item.isArchived && (
                        <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 bg-tb-orange/15 border border-tb-orange/40 text-tb-orange font-medium">
                          Archived
                        </span>
                      )}
                    </div>

                    {/* Product Name */}
                    <h3 className="font-main text-base font-medium text-tb-dark truncate">
                      {item.name}
                    </h3>

                    {/* Metadata */}
                    <p className="text-xs text-tb-dark/65">
                      {item.category} • ₹{item.price} • {1 + (item.otherImages?.length || 0)} photo(s)
                    </p>
                  </div>
                </div>

                {/* Mobile: Single Action Trigger Button on Right */}
                <button
                  type="button"
                  onClick={() => setActionMenuProduct(item)}
                  aria-label={`Actions for ${item.name}`}
                  className="sm:hidden shrink-0 p-2.5 border border-tb-brown/45 bg-tb-light/40 text-tb-dark hover:border-tb-dark hover:text-tb-orange transition-colors"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>

                {/* Desktop: Inline Action Buttons */}
                <div className="hidden sm:flex items-center gap-5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleArchive(item)}
                    className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-tb-dark/80 hover:text-tb-orange transition-colors"
                  >
                    {item.isArchived ? (
                      <>
                        <ArchiveRestore className="w-3.5 h-3.5" />
                        <span>Unarchive</span>
                      </>
                    ) : (
                      <>
                        <Archive className="w-3.5 h-3.5" />
                        <span>Archive</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEditing(item)}
                    className="text-xs uppercase tracking-widest text-tb-dark hover:text-tb-orange transition-colors"
                  >
                    Modify
                  </button>
                  <button
                    type="button"
                    onClick={() => requestDeleteConfirmation(item)}
                    className="text-xs uppercase tracking-widest text-tb-dark/60 hover:text-tb-orange transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Mobile Action Selection Popup */}
      {actionMenuProduct && (
        <div
          className="fixed inset-0 z-50 bg-tb-black/50 flex items-end sm:items-center justify-center p-4"
          onClick={() => setActionMenuProduct(null)}
        >
          <div
            className="w-full max-w-sm bg-tb-white border border-tb-dark p-5 space-y-4 shadow-smooth"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-tb-brown/30 pb-3">
              <div className="min-w-0">
                <span className="text-[11px] font-medium tracking-widest text-tb-orange">
                  #{actionMenuProduct.productCode}
                </span>
                <h4 className="font-main text-base font-medium text-tb-dark truncate">
                  {actionMenuProduct.name}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setActionMenuProduct(null)}
                aria-label="Close actions popup"
                className="p-1 text-tb-dark/60 hover:text-tb-orange"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => handleToggleArchive(actionMenuProduct)}
                className="w-full flex items-center gap-3 px-4 py-3 border border-tb-brown/45 bg-tb-white hover:border-tb-dark text-left text-xs uppercase tracking-widest text-tb-dark transition-colors"
              >
                {actionMenuProduct.isArchived ? (
                  <>
                    <ArchiveRestore className="w-4 h-4 text-tb-orange shrink-0" />
                    <span>Unarchive Product</span>
                  </>
                ) : (
                  <>
                    <Archive className="w-4 h-4 text-tb-dark/75 shrink-0" />
                    <span>Archive Product</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => startEditing(actionMenuProduct)}
                className="w-full flex items-center gap-3 px-4 py-3 border border-tb-brown/45 bg-tb-white hover:border-tb-dark text-left text-xs uppercase tracking-widest text-tb-dark transition-colors"
              >
                <Pencil className="w-4 h-4 text-tb-dark/75 shrink-0" />
                <span>Modify Product</span>
              </button>

              <button
                type="button"
                onClick={() => requestDeleteConfirmation(actionMenuProduct)}
                className="w-full flex items-center gap-3 px-4 py-3 border border-tb-orange/50 bg-tb-orange/5 hover:bg-tb-orange hover:text-tb-white text-left text-xs uppercase tracking-widest text-tb-orange transition-colors"
              >
                <Trash2 className="w-4 h-4 shrink-0" />
                <span>Delete Product</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Warning Popup */}
      {deleteConfirmProduct && (
        <div
          className="fixed inset-0 z-50 bg-tb-black/50 flex items-center justify-center p-4"
          onClick={() => !deleting && setDeleteConfirmProduct(null)}
        >
          <div
            className="w-full max-w-md bg-tb-white border border-tb-dark p-6 space-y-5 shadow-smooth"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="p-2 bg-tb-orange/15 text-tb-orange shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1.5">
                <h4 className="font-main text-base font-medium text-tb-dark">
                  Delete Kurti Permanently?
                </h4>
                <p className="text-xs text-tb-dark/75 leading-relaxed">
                  Are you sure you want to delete{' '}
                  <span className="font-medium text-tb-dark">
                    "{deleteConfirmProduct.name}"
                  </span>{' '}
                  (#{deleteConfirmProduct.productCode})? This cannot be undone. If you only want
                  to hide it from customers, use{' '}
                  <span className="font-medium text-tb-dark">Archive</span> instead.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-tb-brown/25">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteConfirmProduct(null)}
                className="px-4 py-2.5 border border-tb-brown/50 bg-tb-white hover:border-tb-dark text-xs uppercase tracking-widest text-tb-dark transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDeleteProduct}
                className="px-5 py-2.5 bg-tb-orange hover:bg-tb-dark text-tb-white text-xs uppercase tracking-widest font-medium transition-colors disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
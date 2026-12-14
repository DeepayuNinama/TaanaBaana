import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Plus, X } from 'lucide-react';
import ImageInput from '../../components/ImageInput';

const PRESET_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', 'Free Size'];

export default function Dashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem('tb_admin_token');
  const [products, setProducts] = useState([]);
  const [saving, setSaving] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [statusBanner, setStatusBanner] = useState('');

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

  const fetchProducts = () => {
    axios
      .get('http://localhost:5000/api/products')
      .then((res) => setProducts(res.data))
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    fetchProducts();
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
    setEditingProduct(item);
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
          `http://localhost:5000/api/products/${editingProduct._id}`,
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setStatusBanner(
          `Updated "${res.data.name}" (Product Code #${res.data.productCode}).`
        );
        setEditingProduct(null);
      } else {
        const res = await axios.post('http://localhost:5000/api/products', payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setStatusBanner(
          `Added "${res.data.name}" — Generated 4-Digit Code: #${res.data.productCode}`
        );
      }

      setForm(initialForm);
      fetchProducts();
    } catch (err) {
      handleAuthError(err);
      alert(err.response?.data?.message || 'Error saving kurti');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (editingProduct?._id === id) {
        cancelEditing();
      }
      fetchProducts();
    } catch (err) {
      handleAuthError(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('tb_admin_token');
    navigate('/login', { replace: true });
  };

  const availableSizeOptions = Array.from(new Set([...PRESET_SIZES, ...form.sizes]));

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
    <div className="space-y-12">
      {/* Top Bar */}
      <div className="flex flex-wrap justify-between items-end gap-4 border-b border-tb-brown/35 pb-6">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-[0.2em] text-tb-orange">Studio Dashboard</p>
          <h2>Manage Kurti Catalog</h2>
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

      {/* Add / Modify Kurti Form */}
      <form
        onSubmit={handleSubmitProduct}
        className="bg-tb-white p-5 sm:p-8 md:p-10 border border-tb-brown/30 shadow-smooth space-y-8"
      >
        {/* Form Header */}
        <div className="flex items-center justify-between gap-3 border-b border-tb-brown/30 pb-4">
          <h3 className="font-main text-lg font-medium text-tb-dark">
            {editingProduct
              ? `Modify Kurti — Code #${editingProduct.productCode}`
              : 'Add New Kurti'}
          </h3>
          {editingProduct && (
            <button
              type="button"
              onClick={cancelEditing}
              className="text-xs uppercase tracking-widest text-tb-orange hover:text-tb-dark transition-colors shrink-0"
            >
              Cancel Edit
            </button>
          )}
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

          <div className="md:col-span-3 space-y-1.5">
            <label className="block text-xs uppercase tracking-[0.14em] text-tb-dark/75">
              Category *
            </label>
            <input
              placeholder="e.g., Festive, Anarkali"
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-4 py-3 bg-tb-light/40 border border-tb-brown/50 text-sm focus:outline-none focus:border-tb-dark transition-colors"
            />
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
                  className={`min-w-[3rem] px-4 py-2.5 border text-xs sm:text-sm font-medium transition-colors duration-200 ${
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

      {/* Existing Kurtis List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-main text-base uppercase tracking-[0.16em] text-tb-dark">
            Catalog Inventory ({products.length})
          </h3>
        </div>

        <div className="bg-tb-white border border-tb-brown/30 shadow-smooth divide-y divide-tb-brown/25">
          {products.map((item) => (
            <div
              key={item._id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <img
                  src={item.heroImage}
                  alt={item.name}
                  className="w-14 h-20 object-cover bg-tb-light shrink-0"
                />
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-medium tracking-widest px-2 py-0.5 bg-tb-light border border-tb-brown/45 text-tb-dark">
                      #{item.productCode}
                    </span>
                    <h3 className="font-main text-base font-medium text-tb-dark truncate">
                      {item.name}
                    </h3>
                  </div>
                  <p className="text-xs text-tb-dark/65">
                    {item.category} • ₹{item.price} • Sizes: {(item.sizes || []).join(', ')} •{' '}
                    {1 + (item.otherImages?.length || 0)} photo(s)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-5 self-end sm:self-center shrink-0">
                <button
                  type="button"
                  onClick={() => startEditing(item)}
                  className="text-xs uppercase tracking-widest text-tb-dark hover:text-tb-orange transition-colors"
                >
                  Modify
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item._id)}
                  className="text-xs uppercase tracking-widest text-tb-dark/60 hover:text-tb-orange transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
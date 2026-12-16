import { API_URL } from '../../config/api';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import KurtiFormSection from '../../components/dashboard/KurtiFormSection';
import SizeGuideSection from '../../components/dashboard/SizeGuideSection';
import CatalogInventory from '../../components/dashboard/CatalogInventory';
import DashboardModals from '../../components/dashboard/DashboardModals';

const INITIAL_FORM = {
  name: '',
  price: '',
  category: '',
  sizes: ['S', 'M', 'L', 'XL'],
  heroImage: '',
  otherImages: [],
  description: '',
};

const SIZE_GUIDE_STORAGE_KEY = 'tb_size_guide';

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const token = localStorage.getItem('tb_admin_token');

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [sizeGuide, setSizeGuide] = useState(() => {
    try {
      const saved = localStorage.getItem(SIZE_GUIDE_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [statusBanner, setStatusBanner] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);

  const [actionMenuProduct, setActionMenuProduct] = useState(null);
  const [deleteConfirmProduct, setDeleteConfirmProduct] = useState(null);

  const handleAuthError = (err) => {
    if (err.response?.status === 401 || err.response?.status === 403) {
      localStorage.removeItem('tb_admin_token');
      navigate('/login', { replace: true });
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/api/products`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProducts(res.data);
    } catch (err) {
      console.error(err);
      handleAuthError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const startEditing = (item) => {
    setStatusBanner('');
    setActionMenuProduct(null);
    setIsSizeGuideOpen(false);
    setEditingProduct(item);
    setIsFormOpen(true);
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
    setForm(INITIAL_FORM);
    setIsFormOpen(false);
  };

  const handleSaveSizeGuide = (updatedGuide) => {
    localStorage.setItem(SIZE_GUIDE_STORAGE_KEY, JSON.stringify(updatedGuide));
    setSizeGuide(updatedGuide);
    setIsSizeGuideOpen(false);
    setStatusBanner(
      `Saved Size Guide (${updatedGuide.rows.length} rows × ${updatedGuide.columns.length} columns).`
    );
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

      setForm(INITIAL_FORM);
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

  const existingCategories = Array.from(
    new Set(products.map((p) => p.category?.trim()).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b));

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

  return (
    <div className="space-y-8 sm:space-y-12">
      <DashboardHeader
        statusBanner={statusBanner}
        onDismissBanner={() => setStatusBanner('')}
        onLogout={handleLogout}
      />

      {/* Stacked Admin Action Rows */}
      <div className="space-y-3 sm:space-y-4">
        {/* Row 1: Add / Modify Kurti */}
        <KurtiFormSection
          isFormOpen={isFormOpen}
          onOpenForm={() => {
            setStatusBanner('');
            setIsSizeGuideOpen(false);
            setIsFormOpen(true);
          }}
          editingProduct={editingProduct}
          form={form}
          setForm={setForm}
          existingCategories={existingCategories}
          saving={saving}
          onSubmit={handleSubmitProduct}
          onCancel={cancelEditing}
        />

        {/* Row 2: Manage Size Guide */}
        <SizeGuideSection
          isOpen={isSizeGuideOpen}
          onOpen={() => {
            setStatusBanner('');
            if (isFormOpen) cancelEditing();
            setIsSizeGuideOpen(true);
          }}
          onClose={() => setIsSizeGuideOpen(false)}
          sizeGuide={sizeGuide}
          onSaveSizeGuide={handleSaveSizeGuide}
        />
      </div>

      <CatalogInventory
        loading={loading}
        products={filteredProducts}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        showArchived={showArchived}
        onToggleArchived={() => setShowArchived((prev) => !prev)}
        liveCount={liveCount}
        archivedCount={archivedCount}
        onToggleArchive={handleToggleArchive}
        onEdit={startEditing}
        onDeleteRequest={requestDeleteConfirmation}
        onOpenMobileActions={setActionMenuProduct}
      />

      <DashboardModals
        actionMenuProduct={actionMenuProduct}
        onCloseActionMenu={() => setActionMenuProduct(null)}
        onToggleArchive={handleToggleArchive}
        onEdit={startEditing}
        onDeleteRequest={requestDeleteConfirmation}
        deleteConfirmProduct={deleteConfirmProduct}
        deleting={deleting}
        onCloseDeleteModal={() => setDeleteConfirmProduct(null)}
        onConfirmDelete={confirmDeleteProduct}
      />
    </div>
  );
}
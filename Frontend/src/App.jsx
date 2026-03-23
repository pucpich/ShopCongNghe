import { useState, useEffect } from 'react';
import {
  createProduct,
  deleteProduct,
  getProduct,
  getProducts,
  updateProduct,
} from './api';

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    category: '',
    price: '',
    image: '',
    stock: '',
  });
  const [formError, setFormError] = useState('');
  const [creating, setCreating] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    category: '',
    price: '',
    image: '',
    stock: '',
  });
  const [editError, setEditError] = useState('');

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await getProducts();
      setProducts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (n) =>
    new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'USD',
    }).format(n);

  const categories = ['All', ...new Set(products.map((p) => p.category))];

  const filteredProducts = products.filter((product) => {
    const matchCategory =
      selectedCategory === 'All' || product.category === selectedCategory;
    const matchSearch = product.name
      .toLowerCase()
      .includes(search.trim().toLowerCase());
    return matchCategory && matchSearch;
  });

  const handleDelete = async (id) => {
    const shouldDelete = window.confirm('Bạn có chắc muốn xóa sản phẩm này?');
    if (!shouldDelete) return;
    try {
      await deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error(err);
      window.alert('Xóa thất bại.');
    }
  };

  const handleViewDetail = async (id) => {
    try {
      setDetailsLoading(true);
      const product = await getProduct(id);
      setSelectedProduct(product);
    } catch (err) {
      console.error(err);
      window.alert('Không lấy được chi tiết sản phẩm.');
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleChangeEditForm = (field, value) => {
    setEditForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleOpenEdit = async (id) => {
    try {
      setEditError('');
      const product = await getProduct(id);
      setEditingProductId(id);
      setEditForm({
        name: product.name ?? '',
        category: product.category ?? '',
        price: product.price ?? '',
        image: product.image ?? '',
        stock: product.stock ?? '',
      });
      setShowEditModal(true);
    } catch (err) {
      console.error(err);
      window.alert('Không lấy được dữ liệu để sửa.');
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditError('');

    const { name, category, price, image, stock } = editForm;
    if (!name || !category || !price || !image || stock === '') {
      setEditError('không được bỏ ô trống');
      return;
    }

    if (Number(price) <= 0) {
      setEditError('price phải > 0.');
      return;
    }

    if (Number(stock) < 0) {
      setEditError('stock phải >= 0.');
      return;
    }

    try {
      setEditing(true);
      const updated = await updateProduct(editingProductId, {
        name: name.trim(),
        category: category.trim(),
        price: Number(price),
        image: image.trim(),
        stock: Number(stock),
      });

      setProducts((prev) =>
        prev.map((p) => (p.id === updated.id ? updated : p))
      );
      if (selectedProduct?.id === updated.id) setSelectedProduct(updated);

      setShowEditModal(false);
    } catch (err) {
      console.error(err);
      setEditError(err.message || 'Sửa thất bại.');
    } finally {
      setEditing(false);
    }
  };

  const handleChangeForm = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');

    const { name, category, price, image, stock } = form;
    if (!name || !category || !price || !image || stock === '') {
      setFormError('không được bỏ ô trống');
      return;
    }

    if (Number(price) <= 0) {
      setFormError('price phải > 0.');
      return;
    }

    if (Number(stock) < 0) {
      setFormError('stock phải >= 0.');
      return;
    }

    try {
      setCreating(true);
      const newProduct = await createProduct({
        name: name.trim(),
        category: category.trim(),
        price: Number(price),
        image: image.trim(),
        stock: Number(stock),
      });
      setProducts((prev) => [...prev, newProduct]);
      setForm({ name: '', category: '', price: '', image: '', stock: '' });
      setShowCreateModal(false);
    } catch (err) {
      setFormError(err.message || 'Thêm sản phẩm thất bại.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>Shop Công Nghệ</h1>
        <div className="toolbar">
          <input
            className="input"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="All">All Categories</option>
            {categories
              .filter((category) => category !== 'All')
              .map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
          </select>
          <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
            + Add Product
          </button>
        </div>
      </header>

      <main className="main">
        {loading ? (
          <p className="loading">Đang tải...</p>
        ) : (
          <div className="grid">
            {filteredProducts.map((product) => (
              <article key={product.id} className="card">
                <div className="card-image">
                  <img src={product.image} alt={product.name} />
                </div>
                <div className="card-body">
                  <h2 className="card-title">{product.name}</h2>
                  <p className="card-price">{formatPrice(product.price)}</p>
                  <p className="card-stock">
                    <span className="stock-dot" />
                    {product.stock} in stock
                  </p>
                  <div className="card-actions">
                    <button
                      className="btn btn-view"
                      onClick={() => handleViewDetail(product.id)}
                    >
                      Chi tiết
                    </button>
                    <button
                      className="btn btn-edit"
                      onClick={() => handleOpenEdit(product.id)}
                    >
                      Sửa
                    </button>
                    <button
                      className="btn btn-delete"
                      onClick={() => handleDelete(product.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {!loading && filteredProducts.length === 0 && (
          <p className="empty">Không có sản phẩm nào.</p>
        )}
      </main>

      {showCreateModal && (
        <div className="modal-backdrop" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="section-title">Add Product</h3>
            <form className="create-form" onSubmit={handleCreate}>
              <input
                className="input"
                placeholder="Name"
                value={form.name}
                onChange={(e) => handleChangeForm('name', e.target.value)}
              />
              <input
                className="input"
                placeholder="Category"
                value={form.category}
                onChange={(e) => handleChangeForm('category', e.target.value)}
              />
              <input
                className="input"
                type="number"
                min="0"
                step="0.01"
                placeholder="Price"
                value={form.price}
                onChange={(e) => handleChangeForm('price', e.target.value)}
              />
              <input
                className="input"
                placeholder="Image URL"
                value={form.image}
                onChange={(e) => handleChangeForm('image', e.target.value)}
              />
              <input
                className="input"
                type="number"
                min="0"
                step="1"
                placeholder="Stock"
                value={form.stock}
                onChange={(e) => handleChangeForm('stock', e.target.value)}
              />
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </button>
                <button className="btn btn-primary" type="submit" disabled={creating}>
                  {creating ? 'Creating...' : 'Add Product'}
                </button>
              </div>
            </form>
            {formError ? <p className="form-error">{formError}</p> : null}
          </div>
        </div>
      )}

      {showEditModal && (
        <div className="modal-backdrop" onClick={() => setShowEditModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="section-title">Edit Product</h3>
            <form className="create-form" onSubmit={handleEditSubmit}>
              <input
                className="input"
                placeholder="Name"
                value={editForm.name}
                onChange={(e) => handleChangeEditForm('name', e.target.value)}
              />
              <input
                className="input"
                placeholder="Category"
                value={editForm.category}
                onChange={(e) =>
                  handleChangeEditForm('category', e.target.value)
                }
              />
              <input
                className="input"
                type="number"
                min="0"
                step="0.01"
                placeholder="Price"
                value={editForm.price}
                onChange={(e) => handleChangeEditForm('price', e.target.value)}
              />
              <input
                className="input"
                placeholder="Image URL"
                value={editForm.image}
                onChange={(e) => handleChangeEditForm('image', e.target.value)}
              />
              <input
                className="input"
                type="number"
                min="0"
                step="1"
                placeholder="Stock"
                value={editForm.stock}
                onChange={(e) => handleChangeEditForm('stock', e.target.value)}
              />
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setShowEditModal(false)}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-primary"
                  type="submit"
                  disabled={editing}
                >
                  {editing ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
            {editError ? <p className="form-error">{editError}</p> : null}
          </div>
        </div>
      )}

      {(detailsLoading || selectedProduct) && (
        <div className="modal-backdrop" onClick={() => setSelectedProduct(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            {detailsLoading ? (
              <p className="loading">Đang tải chi tiết...</p>
            ) : (
              <>
                <h3 className="section-title" style={{ marginBottom: '0.75rem' }}>
                  {selectedProduct.name}
                </h3>
                <div className="detail-image">
                  <img src={selectedProduct.image} alt={selectedProduct.name} />
                </div>
                <p>
                  Danh mục: <strong>{selectedProduct.category}</strong>
                </p>
                <p>
                  Giá: <strong>{formatPrice(selectedProduct.price)}</strong>
                </p>
                <p>
                  Tồn kho: <strong>{selectedProduct.stock}</strong>
                </p>
                <div className="modal-actions" style={{ justifyContent: 'flex-end' }}>
                  <button
                    className="btn btn-ghost"
                    onClick={() => setSelectedProduct(null)}
                    type="button"
                  >
                    Đóng
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

export default App;

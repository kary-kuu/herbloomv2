
import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';

const money = (value) =>
  new Intl.NumberFormat('en-US').format(Number(value) || 0) + ' Ks';

const getCost = (product) =>
  Number(product.costPrice ?? product.cost ?? product.purchasePrice ?? 0);

const getPrice = (product) =>
  Number(product.sellingPrice ?? product.price ?? product.salePrice ?? 0);

const getStock = (product) =>
  Number(product.stock ?? product.stockQuantity ?? 0);

const getThreshold = (product) =>
  Number(product.lowStockThreshold ?? product.lowStockAlert ?? 5);

const categoryOptions = [
  'Clothing',
  'Fashion & Accessories',
  'Bags',
  'Beauty & Cosmetics',
  'Food & Beverage',
  'Handmade',
  'Gift & Crafts',
  'Home & Living',
  'Electronics',
  'အခြား',
];

const emptyForm = {
  name: '',
  category: 'Clothing',
  cost: '',
  price: '',
  stock: '',
  threshold: '5',
  description: '',
  material: '',
  color: '',
  size: '',
  features: '',
};

function getStockStatus(product) {
  const stock = getStock(product);
  const threshold = getThreshold(product);

  if (stock <= 0) return 'out';
  if (stock <= threshold) return 'low';
  return 'available';
}

export default function Products() {
  const { data, addRecord, updateRecord, deleteRecord } = useApp();

  const products = data?.products ?? [];
  const orders = data?.orders ?? [];

  const [activeView, setActiveView] = useState('products');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');

  const [showProductModal, setShowProductModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [adjustingProduct, setAdjustingProduct] = useState(null);
  const [adjustmentStock, setAdjustmentStock] = useState('');
  const [adjustmentNote, setAdjustmentNote] = useState('');

  const [formError, setFormError] = useState('');
  const [adjustmentError, setAdjustmentError] = useState('');

  const totalUnits = products.reduce(
    (sum, product) => sum + getStock(product),
    0
  );

  const stockValue = products.reduce(
    (sum, product) => sum + getCost(product) * getStock(product),
    0
  );

  const lowStockProducts = products.filter(
    (product) => getStockStatus(product) === 'low'
  );

  const outOfStockProducts = products.filter(
    (product) => getStockStatus(product) === 'out'
  );

  const categories = useMemo(() => {
    const existing = products
      .map((product) => product.category)
      .filter(Boolean);

    return [...new Set([...categoryOptions, ...existing])].sort((a, b) =>
      a.localeCompare(b)
    );
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return products.filter((product) => {
      const name = (product.name ?? '').toLowerCase();
      const matchesSearch = name.includes(query);

      const matchesCategory =
        categoryFilter === 'all' ||
        product.category === categoryFilter;

      const status = getStockStatus(product);

      const matchesStock =
        stockFilter === 'all' || status === stockFilter;

      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [products, search, categoryFilter, stockFilter]);

  function openAddProduct() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setFormError('');
    setShowProductModal(true);
  }

  function openEditProduct(product) {
    setEditingId(product.id);

    setForm({
      name: product.name ?? '',
      category: product.category ?? 'အခြား',
      cost: String(getCost(product)),
      price: String(getPrice(product)),
      stock: String(getStock(product)),
      threshold: String(getThreshold(product)),
      description: product.description ?? '',
      material: product.material ?? product.materials ?? product.fabric ?? '',
      color: product.color ?? product.colour ?? '',
      size: product.size ?? product.dimensions ?? product.measurement ?? '',
      features: product.features ?? product.specifications ?? product.productFeatures ?? '',
    });

    setFormError('');
    setShowProductModal(true);
  }

  function closeProductModal() {
    setShowProductModal(false);
    setEditingId(null);
    setForm({ ...emptyForm });
    setFormError('');
  }

  function handleFormChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function handleProductSubmit(event) {
    event.preventDefault();

    const name = form.name.trim();
    const cost = Number(form.cost);
    const price = Number(form.price);
    const stock = Number(form.stock);
    const threshold = Number(form.threshold);

    if (!name) {
      setFormError('ကုန်ပစ္စည်းအမည် ဖြည့်သွင်းပါ။');
      return;
    }

    if (
      form.cost === '' ||
      form.price === '' ||
      form.stock === '' ||
      form.threshold === '' ||
      !Number.isFinite(cost) ||
      !Number.isFinite(price) ||
      !Number.isInteger(stock) ||
      !Number.isInteger(threshold) ||
      cost < 0 ||
      price < 0 ||
      stock < 0 ||
      threshold < 0
    ) {
      setFormError('ဈေးနှုန်းနှင့် အရေအတွက်များကို မှန်ကန်စွာ ဖြည့်သွင်းပါ။');
      return;
    }

    const productData = {
      name,
      category: form.category,
      cost,
      costPrice: cost,
      purchasePrice: cost,
      price,
      sellingPrice: price,
      salePrice: price,
      stock,
      stockQuantity: stock,
      lowStockAlert: threshold,
      lowStockThreshold: threshold,
      description: form.description.trim(),
      material: form.material.trim(),
      color: form.color.trim(),
      size: form.size.trim(),
      features: form.features.trim(),
    };

    if (editingId) {
      updateRecord('products', editingId, productData);
    } else {
      addRecord('products', {
        ...productData,
        createdAt: new Date().toISOString().slice(0, 10),
      });
    }

    closeProductModal();
  }

  function handleDeleteProduct(product) {
    const hasOrderHistory = orders.some((order) =>
      (order.items ?? []).some(
        (item) => item.productId === product.id
      )
    );

    const message = hasOrderHistory
      ? `"${product.name}" သည် Order History တွင် အသုံးပြုထားသည်။ ဖျက်လိုက်ပါက Order များထဲရှိ Product Reference များ ပျောက်နိုင်သည်။ ဆက်ဖျက်မှာ သေချာပါသလား။`
      : `"${product.name}" ကို ဖျက်မှာ သေချာပါသလား။`;

    if (window.confirm(message)) {
      deleteRecord('products', product.id);
    }
  }

  function openStockAdjustment(product) {
    setAdjustingProduct(product);
    setAdjustmentStock(String(getStock(product)));
    setAdjustmentNote('');
    setAdjustmentError('');
  }

  function closeStockAdjustment() {
    setAdjustingProduct(null);
    setAdjustmentStock('');
    setAdjustmentNote('');
    setAdjustmentError('');
  }

  function saveStockAdjustment(event) {
    event.preventDefault();

    if (!adjustingProduct || adjustmentStock === '') {
      setAdjustmentError('လက်ကျန်အရေအတွက် ဖြည့်သွင်းပါ။');
      return;
    }

    const nextStock = Number(adjustmentStock);

    if (!Number.isInteger(nextStock) || nextStock < 0) {
      setAdjustmentError('သုည သို့မဟုတ် အပေါင်းကိန်းပြည့်ကိုသာ ထည့်ပါ။');
      return;
    }

    const previousStock = getStock(adjustingProduct);

    updateRecord('products', adjustingProduct.id, {
      stock: nextStock,
      stockQuantity: nextStock,
      lastStockAdjustment: {
        previousQuantity: previousStock,
        newQuantity: nextStock,
        difference: nextStock - previousStock,
        note: adjustmentNote.trim(),
        adjustedAt: new Date().toISOString(),
      },
    });

    closeStockAdjustment();
  }

  function resetFilters() {
    setSearch('');
    setCategoryFilter('all');
    setStockFilter('all');
  }

  return (
    <div className="hb-catalog">
      <style>{`
        .hb-catalog {
          --c-primary:#8064a8;
          --c-primary-dark:#6d5294;
          --c-text:#302b3b;
          --c-muted:#898294;
          --c-border:#eee9f4;
          color:var(--c-text);
          padding:28px 30px;
          font-size:14px;
        }

        .hb-catalog * {
          box-sizing:border-box;
        }

        .hb-catalog button,
        .hb-catalog input,
        .hb-catalog select,
        .hb-catalog textarea {
          font:inherit;
        }

        .hc-header {
          display:flex;
          align-items:center;
          justify-content:space-between;
          gap:16px;
          flex-wrap:wrap;
          margin-bottom:22px;
        }

        .hc-title {
          font-size:25px;
          line-height:1.3;
          font-weight:750;
          letter-spacing:-.5px;
          margin:0 0 5px;
        }

        .hc-subtitle {
          color:var(--c-muted);
          font-size:13px;
          margin:0;
        }

        .hc-primary {
          display:inline-flex;
          align-items:center;
          justify-content:center;
          gap:8px;
          border:0;
          background:var(--c-primary);
          color:white;
          border-radius:9px;
          padding:10px 15px;
          font-weight:650;
          cursor:pointer;
          transition:background .2s;
        }

        .hc-primary:hover {
          background:var(--c-primary-dark);
        }

        .hc-stats {
          display:grid;
          grid-template-columns:repeat(4,minmax(0,1fr));
          gap:13px;
          margin-bottom:21px;
        }

        .hc-stat {
          background:white;
          border:1px solid var(--c-border);
          border-radius:12px;
          padding:16px 17px;
          min-width:0;
        }

        .hc-stat-head {
          display:flex;
          align-items:center;
          justify-content:space-between;
          gap:8px;
        }

        .hc-stat-label {
          color:var(--c-muted);
          font-size:12px;
          font-weight:550;
        }

        .hc-stat-icon {
          width:32px;
          height:32px;
          flex-shrink:0;
          border-radius:9px;
          display:grid;
          place-items:center;
          background:#f3eef9;
          color:var(--c-primary);
          font-size:15px;
        }

        .hc-stat-value {
          font-size:21px;
          font-weight:400;
          margin-top:11px;
          letter-spacing:-.3px;
          overflow-wrap:anywhere;
        }

        .hc-stat-note {
          color:var(--c-muted);
          font-size:11px;
          margin-top:3px;
        }

        .hc-alert {
          display:flex;
          align-items:flex-start;
          gap:12px;
          padding:13px 15px;
          border-radius:10px;
          margin-bottom:18px;
          background:#fff8ef;
          border:1px solid #f2e3d0;
        }

        .hc-alert-icon {
          width:31px;
          height:31px;
          display:grid;
          place-items:center;
          flex-shrink:0;
          border-radius:8px;
          background:#ffedda;
          color:#b47734;
        }

        .hc-alert-title {
          font-size:13px;
          font-weight:700;
          color:#74552e;
          margin-bottom:3px;
        }

        .hc-alert-text {
          font-size:12px;
          color:#947a5d;
          line-height:1.6;
        }

        .hc-tabs {
          display:flex;
          gap:5px;
          border-bottom:1px solid var(--c-border);
          margin-bottom:17px;
        }

        .hc-tab {
          border:0;
          background:transparent;
          color:#81798e;
          padding:11px 15px;
          font-size:13px;
          font-weight:500;
          border-bottom:2px solid transparent;
          margin-bottom:-1px;
          cursor:pointer;
          display:flex;
          align-items:center;
          gap:8px;
        }

        .hc-tab.active {
          color:var(--c-primary);
          border-bottom-color:var(--c-primary);
        }

        .hc-tab-count {
          min-width:20px;
          padding:2px 6px;
          border-radius:20px;
          background:#f1edf6;
          color:#77658e;
          font-size:10px;
          text-align:center;
          font-weight:400;
        }

        .hc-toolbar {
          display:flex;
          align-items:center;
          flex-wrap:wrap;
          gap:9px;
          margin-bottom:13px;
        }

        .hc-search-wrap {
          position:relative;
          flex:1;
          min-width:190px;
        }

        .hc-search-wrap > i {
          position:absolute;
          left:12px;
          top:50%;
          transform:translateY(-50%);
          color:#9a93a5;
        }

        .hc-search,
        .hc-select {
          height:39px;
          border:1px solid #e8e2ef;
          border-radius:8px;
          background:white;
          color:#51495f;
          outline:none;
          padding:0 11px;
        }

        .hc-search {
          width:100%;
          padding-left:34px;
        }

        .hc-select {
          min-width:145px;
        }

        .hc-search:focus,
        .hc-select:focus,
        .hc-input:focus,
        .hc-textarea:focus {
          border-color:#a58bc5;
          box-shadow:0 0 0 3px #8064a81a;
          outline:none;
        }

        .hc-result-count {
          color:var(--c-muted);
          font-size:12px;
          margin-left:auto;
          white-space:nowrap;
        }

        .hc-table-wrap {
          background:white;
          border:1px solid var(--c-border);
          border-radius:12px;
          overflow-x:auto;
        }

        .hc-table {
          width:100%;
          min-width:760px;
          border-collapse:collapse;
        }

        .hc-table th {
          text-align:left;
          color:#898294;
          background:#faf9fc;
          font-size:11px;
          font-weight:500;
          padding:13px 14px;
          white-space:nowrap;
        }

        .hc-table td {
          padding:14px;
          border-top:1px solid #f1eef4;
          font-size:12px;
          vertical-align:middle;
          font-weight:400;
        }

        .hc-table tbody tr:hover {
          background:#fdfcff;
        }

        .hc-product-name {
          font-size:13px;
          font-weight:600;
          color:#393344;
        }

        .hc-product-category {
          font-size:11px;
          color:#9992a2;
          margin-top:4px;
        }

        .hc-money {
          white-space:nowrap;
          font-weight:400;
        }

        .hc-profit {
          white-space:nowrap;
          color:#43845c;
          font-weight:400;
        }

        .hc-stock {
          display:inline-flex;
          align-items:center;
          gap:5px;
          border-radius:20px;
          padding:5px 9px;
          font-size:11px;
          font-weight:400;
          white-space:nowrap;
          background:#edf7f0;
          color:#398052;
        }

        .hc-stock.low {
          background:#fff5e9;
          color:#b47734;
        }

        .hc-stock.out {
          background:#fff0f1;
          color:#b64c5a;
        }

        .hc-actions {
          display:flex;
          gap:6px;
          align-items:center;
        }

        .hc-icon-btn {
          width:30px;
          height:30px;
          display:grid;
          place-items:center;
          border:1px solid #ebe6f0;
          background:white;
          border-radius:7px;
          color:#75658b;
          cursor:pointer;
        }

        .hc-icon-btn:hover {
          background:#f6f2fa;
        }

        .hc-icon-btn.delete {
          color:#b65e6a;
        }

        .hc-adjust-btn {
          display:inline-flex;
          align-items:center;
          gap:6px;
          border:1px solid #e8e2ef;
          background:white;
          color:#67577d;
          padding:7px 10px;
          border-radius:7px;
          font-size:11px;
          font-weight:500;
          cursor:pointer;
          white-space:nowrap;
        }

        .hc-adjust-btn:hover {
          background:#f7f3fb;
        }

        .hc-empty {
          text-align:center;
          padding:42px 16px;
          color:var(--c-muted);
          font-size:13px;
        }

        .hc-empty i {
          display:block;
          font-size:24px;
          margin-bottom:9px;
        }

        .hc-reset {
          border:0;
          background:transparent;
          color:var(--c-primary);
          font-size:12px;
          font-weight:500;
          cursor:pointer;
          padding:5px;
        }

        .hc-modal-backdrop {
          position:fixed;
          inset:0;
          z-index:1200;
          background:#211b2b80;
          display:flex;
          align-items:center;
          justify-content:center;
          padding:18px;
        }

        .hc-modal {
          width:100%;
          max-width:560px;
          max-height:92vh;
          overflow:auto;
          background:white;
          border-radius:15px;
          padding:24px;
          box-shadow:0 20px 70px #211b2b30;
        }

        .hc-modal-head {
          display:flex;
          align-items:flex-start;
          justify-content:space-between;
          gap:10px;
          margin-bottom:20px;
        }

        .hc-modal-title {
          font-size:19px;
          font-weight:600;
          margin:0 0 4px;
        }

        .hc-modal-subtitle {
          color:var(--c-muted);
          font-size:12px;
          margin:0;
        }

        .hc-close {
          width:30px;
          height:30px;
          border:0;
          border-radius:8px;
          background:#f5f2f8;
          color:#776c84;
          cursor:pointer;
        }

        .hc-form-grid {
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:13px;
        }

        .hc-field {
          display:flex;
          flex-direction:column;
          gap:6px;
          min-width:0;
        }

        .hc-field.full {
          grid-column:1/-1;
        }

        .hc-field label {
          font-size:12px;
          font-weight:500;
          color:#554d61;
        }

        .hc-input,
        .hc-textarea {
          width:100%;
          border:1px solid #e8e2ef;
          border-radius:8px;
          padding:10px 11px;
          outline:none;
          color:#393344;
          background:white;
          font-size:13px;
        }

        .hc-input {
          height:40px;
        }

        .hc-textarea {
          min-height:75px;
          resize:vertical;
        }

        .hc-help {
          color:#9a93a5;
          font-size:10px;
          line-height:1.5;
        }

        .hc-error {
          color:#b64c5a;
          background:#fff0f1;
          border:1px solid #f3d9dc;
          border-radius:8px;
          padding:9px 11px;
          font-size:12px;
          margin-top:13px;
        }

        .hc-modal-actions {
          display:flex;
          justify-content:flex-end;
          gap:9px;
          margin-top:21px;
          padding-top:16px;
          border-top:1px solid #f0edf3;
        }

        .hc-cancel {
          border:1px solid #e8e2ef;
          background:white;
          color:#62596f;
          padding:9px 14px;
          border-radius:8px;
          cursor:pointer;
        }

        .hc-current-stock {
          display:flex;
          justify-content:space-between;
          align-items:center;
          background:#f8f6fa;
          border-radius:9px;
          padding:12px 14px;
          margin-bottom:16px;
        }

        .hc-current-stock span {
          color:var(--c-muted);
          font-size:12px;
        }

        .hc-current-stock strong {
          font-size:15px;
          font-weight:400;
        }

        @media(max-width:950px) {
          .hc-stats {
            grid-template-columns:repeat(2,minmax(0,1fr));
          }
        }

        @media(max-width:600px) {
          .hb-catalog {
            padding:20px 14px;
          }

          .hc-title {
            font-size:21px;
          }

          .hc-stats {
            gap:9px;
          }

          .hc-stat {
            padding:13px;
          }

          .hc-stat-value {
            font-size:18px;
          }

          .hc-toolbar {
            align-items:stretch;
          }

          .hc-search-wrap {
            flex-basis:100%;
          }

          .hc-select {
            flex:1;
            min-width:0;
          }

          .hc-result-count {
            width:100%;
            margin:0;
          }

          .hc-tabs {
            overflow-x:auto;
          }

          .hc-tab {
            padding:10px 11px;
            white-space:nowrap;
          }

          .hc-modal {
            padding:19px;
          }

          .hc-form-grid {
            grid-template-columns:1fr;
          }

          .hc-field.full {
            grid-column:auto;
          }
        }
      `}</style>

      <div className="hc-header">
        <div>
          <h1 className="hc-title">Products & Inventory</h1>
          <p className="hc-subtitle">
            ကုန်ပစ္စည်းများ၊ ဈေးနှုန်းများနှင့် လက်ကျန်ပစ္စည်းများကို တစ်နေရာတည်းမှာ စီမံပါ။
          </p>
        </div>

        <button className="hc-primary" type="button" onClick={openAddProduct}>
          <i className="bi bi-plus-lg" />
          ကုန်ပစ္စည်းအသစ်ထည့်ရန်
        </button>
      </div>

      <div className="hc-stats">
        <div className="hc-stat">
          <div className="hc-stat-head">
            <span className="hc-stat-label">ကုန်ပစ္စည်းစုစုပေါင်း</span>
            <span className="hc-stat-icon"><i className="bi bi-box-seam" /></span>
          </div>
          <div className="hc-stat-value">{products.length}</div>
          <div className="hc-stat-note">Product အမျိုးအစား</div>
        </div>

        <div className="hc-stat">
          <div className="hc-stat-head">
            <span className="hc-stat-label">လက်ကျန်တန်ဖိုး</span>
            <span className="hc-stat-icon"><i className="bi bi-wallet2" /></span>
          </div>
          <div className="hc-stat-value">{money(stockValue)}</div>
          <div className="hc-stat-note">ဝယ်ဈေးအရ တွက်ချက်ထားသည်</div>
        </div>

        <div className="hc-stat">
          <div className="hc-stat-head">
            <span className="hc-stat-label">လက်ကျန်နည်းနေ</span>
            <span className="hc-stat-icon"><i className="bi bi-exclamation-circle" /></span>
          </div>
          <div className="hc-stat-value">{lowStockProducts.length}</div>
          <div className="hc-stat-note">ပြန်လည်ဖြည့်တင်းရန် စစ်ဆေးပါ</div>
        </div>

        <div className="hc-stat">
          <div className="hc-stat-head">
            <span className="hc-stat-label">လက်ကျန်မရှိတော့</span>
            <span className="hc-stat-icon"><i className="bi bi-x-circle" /></span>
          </div>
          <div className="hc-stat-value">{outOfStockProducts.length}</div>
          <div className="hc-stat-note">Out of stock products</div>
        </div>
      </div>

      {lowStockProducts.length > 0 && (
        <div className="hc-alert">
          <span className="hc-alert-icon">
            <i className="bi bi-exclamation-triangle-fill" />
          </span>
          <div>
            <div className="hc-alert-title">
              လက်ကျန်နည်းနေသော ပစ္စည်း {lowStockProducts.length} မျိုး ရှိနေသည်။
            </div>
            <div className="hc-alert-text">
              {lowStockProducts.map((product) => product.name).join('၊ ')}
              {' '} — ပြန်လည်ဖြည့်တင်းရန် စစ်ဆေးပါ။
            </div>
          </div>
        </div>
      )}

      <div className="hc-tabs">
        <button
          type="button"
          className={`hc-tab ${activeView === 'products' ? 'active' : ''}`}
          onClick={() => setActiveView('products')}
        >
          <i className="bi bi-grid" />
          Products
          <span className="hc-tab-count">{products.length}</span>
        </button>

        <button
          type="button"
          className={`hc-tab ${activeView === 'inventory' ? 'active' : ''}`}
          onClick={() => setActiveView('inventory')}
        >
          <i className="bi bi-boxes" />
          Inventory
          <span className="hc-tab-count">{totalUnits}</span>
        </button>
      </div>

      <div className="hc-toolbar">
        <div className="hc-search-wrap">
          <i className="bi bi-search" />
          <input
            className="hc-search"
            type="search"
            placeholder="ကုန်ပစ္စည်းအမည်ဖြင့် ရှာရန်..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          className="hc-select"
          value={categoryFilter}
          onChange={(event) => setCategoryFilter(event.target.value)}
        >
          <option value="all">Category အားလုံး</option>
          {categories.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>

        <select
          className="hc-select"
          value={stockFilter}
          onChange={(event) => setStockFilter(event.target.value)}
        >
          <option value="all">Stock အားလုံး</option>
          <option value="available">လက်ကျန်လုံလောက်</option>
          <option value="low">လက်ကျန်နည်း</option>
          <option value="out">လက်ကျန်မရှိ</option>
        </select>

        <span className="hc-result-count">
          {filteredProducts.length} products
        </span>
      </div>

      <div className="hc-table-wrap">
        <table className="hc-table">
          {activeView === 'products' ? (
            <>
              <thead>
                <tr>
                  <th>ကုန်ပစ္စည်း</th>
                  <th>ဝယ်ဈေး</th>
                  <th>ရောင်းဈေး</th>
                  <th>လက်ကျန်</th>
                  <th>တစ်ခုချင်းအမြတ်</th>
                  <th>လုပ်ဆောင်ချက်</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => {
                  const stock = getStock(product);
                  const status = getStockStatus(product);

                  return (
                    <tr key={product.id}>
                      <td>
                        <div className="hc-product-name">{product.name}</div>
                        <div className="hc-product-category">
                          {product.category || 'အမျိုးအစားမသတ်မှတ်ရသေး'}
                        </div>
                      </td>
                      <td className="hc-money">{money(getCost(product))}</td>
                      <td className="hc-money">{money(getPrice(product))}</td>
                      <td>
                        <span className={`hc-stock ${status === 'low' ? 'low' : status === 'out' ? 'out' : ''}`}>
                          {stock} ခု
                          {status === 'low' ? ' · နည်း' : status === 'out' ? ' · မရှိ' : ''}
                        </span>
                      </td>
                      <td className="hc-profit">
                        {money(getPrice(product) - getCost(product))}
                      </td>
                      <td>
                        <div className="hc-actions">
                          <button
                            type="button"
                            className="hc-icon-btn"
                            title="ကုန်ပစ္စည်းပြင်ရန်"
                            onClick={() => openEditProduct(product)}
                          >
                            <i className="bi bi-pencil" />
                          </button>
                          <button
                            type="button"
                            className="hc-icon-btn delete"
                            title="ကုန်ပစ္စည်းဖျက်ရန်"
                            onClick={() => handleDeleteProduct(product)}
                          >
                            <i className="bi bi-trash3" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </>
          ) : (
            <>
              <thead>
                <tr>
                  <th>ကုန်ပစ္စည်း</th>
                  <th>လက်ရှိလက်ကျန်</th>
                  <th>သတိပေးအဆင့်</th>
                  <th>လက်ကျန်တန်ဖိုး</th>
                  <th>အခြေအနေ</th>
                  <th>လုပ်ဆောင်ချက်</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => {
                  const stock = getStock(product);
                  const status = getStockStatus(product);

                  return (
                    <tr key={product.id}>
                      <td>
                        <div className="hc-product-name">{product.name}</div>
                        <div className="hc-product-category">
                          {product.category || 'အမျိုးအစားမသတ်မှတ်ရသေး'}
                        </div>
                      </td>
                      <td><strong>{stock} ခု</strong></td>
                      <td>{getThreshold(product)} ခု</td>
                      <td className="hc-money">
                        {money(getCost(product) * stock)}
                      </td>
                      <td>
                        <span className={`hc-stock ${status === 'low' ? 'low' : status === 'out' ? 'out' : ''}`}>
                          {status === 'out'
                            ? 'လက်ကျန်မရှိ'
                            : status === 'low'
                              ? 'လက်ကျန်နည်း'
                              : 'လုံလောက်'}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="hc-adjust-btn"
                          onClick={() => openStockAdjustment(product)}
                        >
                          <i className="bi bi-sliders" />
                          လက်ကျန်ပြင်ရန်
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </>
          )}
        </table>

        {filteredProducts.length === 0 && (
          <div className="hc-empty">
            <i className="bi bi-search" />
            <div>ကုန်ပစ္စည်း မတွေ့ပါ။</div>
            <button type="button" className="hc-reset" onClick={resetFilters}>
              Filter များ ပြန်လည်ရှင်းလင်းရန်
            </button>
          </div>
        )}
      </div>

      {showProductModal && (
        <div
          className="hc-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeProductModal();
          }}
        >
          <div className="hc-modal">
            <div className="hc-modal-head">
              <div>
                <h2 className="hc-modal-title">
                  {editingId ? 'ကုန်ပစ္စည်းပြင်ဆင်ရန်' : 'ကုန်ပစ္စည်းအသစ်ထည့်ရန်'}
                </h2>
                <p className="hc-modal-subtitle">
                  Product နှင့် Stock အချက်အလက်များကို ဖြည့်သွင်းပါ။
                </p>
              </div>
              <button type="button" className="hc-close" onClick={closeProductModal}>
                <i className="bi bi-x-lg" />
              </button>
            </div>

            <form onSubmit={handleProductSubmit}>
              <div className="hc-form-grid">
                <div className="hc-field full">
                  <label htmlFor="product-name">ကုန်ပစ္စည်းအမည် *</label>
                  <input
                    id="product-name"
                    className="hc-input"
                    name="name"
                    value={form.name}
                    onChange={handleFormChange}
                    placeholder="ဥပမာ - Handmade Tote Bag"
                    required
                  />
                </div>

                <div className="hc-field full">
                  <label htmlFor="product-category">အမျိုးအစား</label>
                  <select
                    id="product-category"
                    className="hc-input"
                    name="category"
                    value={form.category}
                    onChange={handleFormChange}
                  >
                    {categories.map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </div>

                <div className="hc-field">
                  <label htmlFor="product-material">Material / ပစ္စည်းအမျိုးအစား</label>
                  <input
                    id="product-material"
                    className="hc-input"
                    name="material"
                    value={form.material}
                    onChange={handleFormChange}
                    placeholder="ဥပမာ - Canvas, Cotton, PU Leather"
                  />
                </div>

                <div className="hc-field">
                  <label htmlFor="product-color">Colour / အရောင်</label>
                  <input
                    id="product-color"
                    className="hc-input"
                    name="color"
                    value={form.color}
                    onChange={handleFormChange}
                    placeholder="ဥပမာ - Black, Brown, Cream"
                  />
                </div>

                <div className="hc-field">
                  <label htmlFor="product-size">Size / Dimensions</label>
                  <input
                    id="product-size"
                    className="hc-input"
                    name="size"
                    value={form.size}
                    onChange={handleFormChange}
                    placeholder="ဥပမာ - 30 × 25 cm, Free Size"
                  />
                </div>

                <div className="hc-field full">
                  <label htmlFor="product-features">Features / အဓိကအချက်များ</label>
                  <textarea
                    id="product-features"
                    className="hc-textarea"
                    name="features"
                    value={form.features}
                    onChange={handleFormChange}
                    placeholder="ဥပမာ - Zipper closure, inner pocket, adjustable strap"
                  />
                  <span className="hc-help">
                    အတည်ပြုထားတဲ့ Product Features တွေကိုသာ ဖြည့်ပါ။ Marketing Studio က ဒီအချက်တွေကို Post ထဲမှာ အသုံးပြုပါမယ်။
                  </span>
                </div>

                <div className="hc-field">
                  <label htmlFor="product-cost">တစ်ခုဝယ်ဈေး (Ks) *</label>
                  <input
                    id="product-cost"
                    className="hc-input"
                    type="number"
                    min="0"
                    step="1"
                    name="cost"
                    value={form.cost}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                <div className="hc-field">
                  <label htmlFor="product-price">တစ်ခုရောင်းဈေး (Ks) *</label>
                  <input
                    id="product-price"
                    className="hc-input"
                    type="number"
                    min="0"
                    step="1"
                    name="price"
                    value={form.price}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                <div className="hc-field">
                  <label htmlFor="product-stock">လက်ကျန်အရေအတွက် *</label>
                  <input
                    id="product-stock"
                    className="hc-input"
                    type="number"
                    min="0"
                    step="1"
                    name="stock"
                    value={form.stock}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                <div className="hc-field">
                  <label htmlFor="product-threshold">Low-stock Alert အဆင့်</label>
                  <input
                    id="product-threshold"
                    className="hc-input"
                    type="number"
                    min="0"
                    step="1"
                    name="threshold"
                    value={form.threshold}
                    onChange={handleFormChange}
                    required
                  />
                  <span className="hc-help">
                    ဒီအရေအတွက်နှင့် အောက်ရောက်လျှင် သတိပေးမည်။
                  </span>
                </div>

                <div className="hc-field full">
                  <label htmlFor="product-description">အသေးစိတ်ဖော်ပြချက်</label>
                  <textarea
                    id="product-description"
                    className="hc-textarea"
                    name="description"
                    value={form.description}
                    onChange={handleFormChange}
                    placeholder="ကုန်ပစ္စည်းအကြောင်း..."
                  />
                </div>
              </div>

              {formError && <div className="hc-error">{formError}</div>}

              <div className="hc-modal-actions">
                <button type="button" className="hc-cancel" onClick={closeProductModal}>
                  မလုပ်တော့ပါ
                </button>
                <button type="submit" className="hc-primary">
                  <i className="bi bi-check2" />
                  သိမ်းဆည်းရန်
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {adjustingProduct && (
        <div
          className="hc-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeStockAdjustment();
          }}
        >
          <div className="hc-modal">
            <div className="hc-modal-head">
              <div>
                <h2 className="hc-modal-title">Stock Adjustment</h2>
                <p className="hc-modal-subtitle">{adjustingProduct.name}</p>
              </div>
              <button type="button" className="hc-close" onClick={closeStockAdjustment}>
                <i className="bi bi-x-lg" />
              </button>
            </div>

            <div className="hc-current-stock">
              <span>လက်ရှိလက်ကျန်</span>
              <strong>{getStock(adjustingProduct)} ခု</strong>
            </div>

            <form onSubmit={saveStockAdjustment}>
              <div className="hc-field">
                <label htmlFor="adjusted-stock">
                  ပြင်ဆင်ပြီးနောက် လက်ကျန်အရေအတွက်
                </label>
                <input
                  id="adjusted-stock"
                  className="hc-input"
                  type="number"
                  min="0"
                  step="1"
                  value={adjustmentStock}
                  onChange={(event) => setAdjustmentStock(event.target.value)}
                  required
                  autoFocus
                />
              </div>

              <div className="hc-field" style={{ marginTop: 14 }}>
                <label htmlFor="adjustment-note">မှတ်ချက် (မဖြည့်လည်းရသည်)</label>
                <input
                  id="adjustment-note"
                  className="hc-input"
                  type="text"
                  value={adjustmentNote}
                  onChange={(event) => setAdjustmentNote(event.target.value)}
                  placeholder="ဥပမာ - ပစ္စည်းအသစ်ဝင်လာသည်"
                />
              </div>

              {adjustmentError && (
                <div className="hc-error">{adjustmentError}</div>
              )}

              <div className="hc-modal-actions">
                <button type="button" className="hc-cancel" onClick={closeStockAdjustment}>
                  မလုပ်တော့ပါ
                </button>
                <button type="submit" className="hc-primary">
                  <i className="bi bi-check2" />
                  သိမ်းဆည်းရန်
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

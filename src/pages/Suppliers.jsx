
import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../context/AppContext';

const money = (value) =>
  `${new Intl.NumberFormat('en-US').format(Number(value) || 0)} Ks`;

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const emptySupplier = {
  name: '',
  contactPerson: '',
  phone: '',
  email: '',
  address: '',
  notes: '',
};

const emptyItem = () => ({
  productId: '',
  quantity: '1',
  unitCost: '',
});

const getStock = (product) =>
  Number(product?.stock ?? product?.stockQuantity ?? 0);

const getTotal = (purchase) =>
  Number(purchase?.total ?? purchase?.amount ?? 0);

const getPaid = (purchase) => {
  if (purchase?.paidAmount == null) {
    return purchase?.paymentStatus === 'Paid' ? getTotal(purchase) : 0;
  }
  return Number(purchase.paidAmount) || 0;
};

const getBalance = (purchase) =>
  Math.max(0, getTotal(purchase) - getPaid(purchase));

const getStatus = (total, paid) => {
  if (paid <= 0) return 'Unpaid';
  if (paid >= total) return 'Paid';
  return 'Partially Paid';
};

const getHistory = (purchase) =>
  Array.isArray(purchase?.paymentHistory)
    ? purchase.paymentHistory
    : [];

function Modal({ title, children, onClose, wide = false }) {
  return createPortal(
    <div
      className="hb-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className={`hb-modal ${wide ? 'hb-modal-wide' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <header className="hb-modal-header">
          <h3>{title}</h3>
          <button
            type="button"
            className="hb-close-btn"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </header>
        {children}
      </section>
    </div>,
    document.body
  );
}

export default function Suppliers() {
  const { data, addRecord, updateRecord, deleteRecord } = useApp();

  const suppliers = data?.suppliers ?? [];
  const products = data?.products ?? [];
  const transactions = data?.transactions ?? [];

  const purchases = useMemo(
    () =>
      transactions
        .filter(
          (item) =>
            item.source === 'purchase' || item.type === 'purchase'
        )
        .sort(
          (a, b) =>
            new Date(b.purchaseDate || b.date || b.createdAt) -
            new Date(a.purchaseDate || a.date || a.createdAt)
        ),
    [transactions]
  );

  const [tab, setTab] = useState('suppliers');
  const [search, setSearch] = useState('');

  const [supplierModal, setSupplierModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [supplierForm, setSupplierForm] = useState({ ...emptySupplier });

  const [purchaseModal, setPurchaseModal] = useState(false);
  const [purchaseForm, setPurchaseForm] = useState({
    supplierId: '',
    date: today(),
    items: [emptyItem()],
    paidAmount: '0',
    notes: '',
  });

  const [detailsModal, setDetailsModal] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState(null);

  const [paymentModal, setPaymentModal] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    date: today(),
    method: 'Cash',
    notes: '',
  });

  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const filteredSuppliers = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return suppliers;

    return suppliers.filter((supplier) =>
      [
        supplier.name,
        supplier.contactPerson,
        supplier.phone,
        supplier.email,
      ].some((value) =>
        String(value || '').toLowerCase().includes(keyword)
      )
    );
  }, [suppliers, search]);

  const filteredPurchases = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return purchases;

    return purchases.filter((purchase) =>
      [
        purchase.supplierName,
        purchase.description,
        purchase.date,
        purchase.purchaseDate,
      ].some((value) =>
        String(value || '').toLowerCase().includes(keyword)
      )
    );
  }, [purchases, search]);

  const totalPurchases = purchases.reduce(
    (sum, purchase) => sum + getTotal(purchase),
    0
  );

  const totalPaid = purchases.reduce(
    (sum, purchase) => sum + getPaid(purchase),
    0
  );

  const totalOutstanding = purchases.reduce(
    (sum, purchase) => sum + getBalance(purchase),
    0
  );

  const purchaseTotal = purchaseForm.items.reduce(
    (sum, item) =>
      sum +
      (Number(item.quantity) || 0) * (Number(item.unitCost) || 0),
    0
  );

  const purchaseBalance = Math.max(
    0,
    purchaseTotal - (Number(purchaseForm.paidAmount) || 0)
  );

  const updateItem = (index, field, value) => {
    setPurchaseForm((current) => ({
      ...current,
      items: current.items.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const openSupplierModal = (supplier = null) => {
    setError('');
    setEditingSupplier(supplier);

    setSupplierForm(
      supplier
        ? {
            name: supplier.name || '',
            contactPerson: supplier.contactPerson || '',
            phone: supplier.phone || '',
            email: supplier.email || '',
            address: supplier.address || '',
            notes: supplier.notes || '',
          }
        : { ...emptySupplier }
    );

    setSupplierModal(true);
  };

  const saveSupplier = (event) => {
    event.preventDefault();
    setError('');

    const name = supplierForm.name.trim();

    if (!name) {
      setError('Please enter a supplier name.');
      return;
    }

    const duplicate = suppliers.some(
      (supplier) =>
        supplier.name?.trim().toLowerCase() === name.toLowerCase() &&
        supplier.id !== editingSupplier?.id
    );

    if (duplicate) {
      setError('A supplier with this name already exists.');
      return;
    }

    const record = {
      ...supplierForm,
      name,
      contactPerson: supplierForm.contactPerson.trim(),
      phone: supplierForm.phone.trim(),
      email: supplierForm.email.trim(),
      address: supplierForm.address.trim(),
      notes: supplierForm.notes.trim(),
    };

    if (editingSupplier) {
      updateRecord('suppliers', editingSupplier.id, record);
    } else {
      addRecord('suppliers', record);
    }

    setSupplierModal(false);
  };

  const removeSupplier = (supplier) => {
    const hasPurchases = purchases.some(
      (purchase) => purchase.supplierId === supplier.id
    );

    if (hasPurchases) {
      window.alert(
        'This supplier has purchase records and cannot be deleted.'
      );
      return;
    }

    if (!window.confirm(`Delete "${supplier.name}"?`)) return;

    deleteRecord('suppliers', supplier.id);
  };

  const openPurchaseModal = () => {
    setError('');
    setPurchaseForm({
      supplierId: suppliers[0]?.id || '',
      date: today(),
      items: [emptyItem()],
      paidAmount: '0',
      notes: '',
    });
    setPurchaseModal(true);
  };

  const savePurchase = (event) => {
    event.preventDefault();
    setError('');

    if (!purchaseForm.supplierId) {
      setError('Please select a supplier.');
      return;
    }

    if (!purchaseForm.date) {
      setError('Please select a purchase date.');
      return;
    }

    const supplier = suppliers.find(
      (item) => item.id === purchaseForm.supplierId
    );

    if (!supplier) {
      setError('Selected supplier was not found.');
      return;
    }

    const normalizedItems = [];

    for (const item of purchaseForm.items) {
      const product = products.find(
        (entry) => entry.id === item.productId
      );

      const quantity = Number(item.quantity);
      const unitCost = Number(item.unitCost);

      if (!product) {
        setError('Please select a product for every item.');
        return;
      }

      if (!Number.isInteger(quantity) || quantity <= 0) {
        setError('Quantity must be a positive whole number.');
        return;
      }

      if (!Number.isFinite(unitCost) || unitCost < 0) {
        setError('Please enter a valid unit cost.');
        return;
      }

      normalizedItems.push({
        productId: product.id,
        productName: product.name,
        quantity,
        unitCost,
        lineTotal: quantity * unitCost,
      });
    }

    const productIds = normalizedItems.map((item) => item.productId);

    if (new Set(productIds).size !== productIds.length) {
      setError('Each product should appear only once. Combine duplicate rows.');
      return;
    }

    const total = normalizedItems.reduce(
      (sum, item) => sum + item.lineTotal,
      0
    );

    const paidAmount = Number(purchaseForm.paidAmount);

    if (
      !Number.isFinite(paidAmount) ||
      paidAmount < 0 ||
      paidAmount > total
    ) {
      setError('Paid amount must be between zero and the purchase total.');
      return;
    }

    setSaving(true);

    try {
      const paymentHistory =
        paidAmount > 0
          ? [
              {
                id: `payment-${Date.now()}`,
                amount: paidAmount,
                date: purchaseForm.date,
                method: 'Cash',
                notes: 'Initial payment at purchase creation',
              },
            ]
          : [];

      addRecord('transactions', {
        type: 'expense',
        source: 'purchase',
        category: 'Inventory Purchase',
        description: `Purchase from ${supplier.name}`,
        supplierId: supplier.id,
        supplierName: supplier.name,
        items: normalizedItems,
        amount: total,
        total,
        paidAmount,
        paymentStatus: getStatus(total, paidAmount),
        paymentHistory,
        date: purchaseForm.date,
        purchaseDate: purchaseForm.date,
        notes: purchaseForm.notes.trim(),
      });

      normalizedItems.forEach((item) => {
        const product = products.find(
          (entry) => entry.id === item.productId
        );

        if (!product) return;

        const oldStock = getStock(product);
        const newStock = oldStock + item.quantity;
        const oldCost = Number(product.costPrice ?? product.cost ?? 0);

        const newCost =
          newStock > 0
            ? (
                oldStock * oldCost +
                item.quantity * item.unitCost
              ) / newStock
            : item.unitCost;

        updateRecord('products', product.id, {
          stock: newStock,
          stockQuantity: newStock,
          costPrice: Math.round(newCost),
        });
      });

      setPurchaseModal(false);
    } catch (err) {
      setError(err?.message || 'Unable to save purchase.');
    } finally {
      setSaving(false);
    }
  };

  const openDetails = (purchase) => {
    setSelectedPurchase(purchase);
    setError('');
    setDetailsModal(true);
  };

  const openPayment = (purchase) => {
    setSelectedPurchase(purchase);
    setPaymentForm({
      amount: String(getBalance(purchase)),
      date: today(),
      method: 'Cash',
      notes: '',
    });
    setError('');
    setPaymentModal(true);
  };

  const savePayment = (event) => {
    event.preventDefault();
    setError('');

    if (!selectedPurchase) {
      setError('Purchase record not found.');
      return;
    }

    const amount = Number(paymentForm.amount);
    const balance = getBalance(selectedPurchase);

    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Payment must be greater than zero.');
      return;
    }

    if (amount > balance) {
      setError('Payment cannot exceed the outstanding balance.');
      return;
    }

    if (!paymentForm.date) {
      setError('Please select a payment date.');
      return;
    }

    setSaving(true);

    try {
      const newPaid = getPaid(selectedPurchase) + amount;
      const total = getTotal(selectedPurchase);

      const updatedHistory = [
        ...getHistory(selectedPurchase),
        {
          id: `payment-${Date.now()}`,
          amount,
          date: paymentForm.date,
          method: paymentForm.method,
          notes: paymentForm.notes.trim(),
        },
      ];

      updateRecord('transactions', selectedPurchase.id, {
        paidAmount: newPaid,
        paymentStatus: getStatus(total, newPaid),
        paymentHistory: updatedHistory,
      });

      setSelectedPurchase((current) => ({
        ...current,
        paidAmount: newPaid,
        paymentStatus: getStatus(total, newPaid),
        paymentHistory: updatedHistory,
      }));

      setPaymentModal(false);
    } catch (err) {
      setError(err?.message || 'Unable to record payment.');
    } finally {
      setSaving(false);
    }
  };

  const statusClass = (status) => {
    if (status === 'Paid') return 'paid';
    if (status === 'Partially Paid') return 'partial';
    return 'unpaid';
  };

  return (
    <div className="hb-suppliers">
      <style>{`
        .hb-suppliers {
          width: 100%;
          min-width: 0;
          padding: 24px 30px 40px;
          color: #302b3b;
          font-size: 13px;
        }

        .hb-suppliers *,
        .hb-modal-backdrop *,
        .hb-modal-backdrop *::before,
        .hb-modal-backdrop *::after {
          box-sizing: border-box;
        }

        .hb-suppliers button,
        .hb-modal-backdrop button,
        .hb-modal-backdrop input,
        .hb-modal-backdrop select,
        .hb-modal-backdrop textarea {
          font: inherit;
        }

        .hb-suppliers .page-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 18px;
          margin-bottom: 25px;
        }

        .hb-suppliers .page-heading h2 {
          margin: 0 0 6px;
          font-size: 21px;
          line-height: 1.3;
          font-weight: 750;
          letter-spacing: -.45px;
        }

        .hb-suppliers .page-heading p {
          margin: 0;
          color: #918a9d;
          font-size: 12px;
        }

        .hb-suppliers .primary-btn,
        .hb-suppliers .secondary-btn,
        .hb-suppliers .danger-btn,
        .hb-modal-backdrop .primary-btn,
        .hb-modal-backdrop .secondary-btn {
          border: 0;
          border-radius: 8px;
          padding: 10px 15px;
          font-size: 12px;
          font-weight: 650;
          cursor: pointer;
          transition: background .18s ease, transform .18s ease;
        }

        .hb-suppliers .primary-btn,
        .hb-modal-backdrop .primary-btn {
          color: #fff;
          background: #8064b5;
        }

        .hb-suppliers .primary-btn:hover,
        .hb-modal-backdrop .primary-btn:hover {
          background: #6d529f;
        }

        .hb-suppliers .secondary-btn,
        .hb-modal-backdrop .secondary-btn {
          color: #70568f;
          background: #f0ebf7;
        }

        .hb-suppliers .secondary-btn:hover,
        .hb-modal-backdrop .secondary-btn:hover {
          background: #e7def2;
        }

        .hb-suppliers .danger-btn {
          color: #b44c5b;
          background: #fff0f1;
        }

        .hb-suppliers button:disabled,
        .hb-modal-backdrop button:disabled {
          opacity: .55;
          cursor: not-allowed;
        }

        .hb-suppliers .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
          margin-bottom: 25px;
        }

        .hb-suppliers .stat-card {
          min-width: 0;
          padding: 19px 20px;
          border: 1px solid #eeeaf3;
          border-radius: 12px;
          background: #fff;
          box-shadow: 0 2px 8px rgba(46, 33, 67, .025);
        }

        .hb-suppliers .stat-label {
          margin-bottom: 10px;
          color: #8d8698;
          font-size: 11px;
        }

        .hb-suppliers .stat-value {
          color: #302a3d;
          font-size: 19px;
          font-weight: 750;
          letter-spacing: -.4px;
          overflow-wrap: anywhere;
        }

        .hb-suppliers .stat-note {
          margin-top: 7px;
          color: #a19aaa;
          font-size: 10px;
        }

        .hb-suppliers .content-card {
          overflow: hidden;
          border: 1px solid #eeeaf3;
          border-radius: 12px;
          background: #fff;
          box-shadow: 0 2px 9px rgba(46, 33, 67, .025);
        }

        .hb-suppliers .content-toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          padding: 18px 20px;
          border-bottom: 1px solid #f0edf4;
        }

        .hb-suppliers .tabs {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .hb-suppliers .tab-btn {
          padding: 9px 13px;
          border: 0;
          border-radius: 7px;
          color: #817a8e;
          background: transparent;
          font-size: 12px;
          font-weight: 650;
          cursor: pointer;
        }

        .hb-suppliers .tab-btn.active {
          color: #70539f;
          background: #f1ecf8;
        }

        .hb-suppliers .search-input {
          width: 240px;
          max-width: 100%;
          padding: 10px 12px;
          border: 1px solid #e9e5ee;
          border-radius: 8px;
          outline: none;
          color: #383344;
          background: white;
          font-size: 12px;
        }

        .hb-suppliers .search-input:focus,
        .hb-modal-backdrop .field:focus {
          border-color: #a994ce;
          box-shadow: 0 0 0 3px rgba(128, 100, 181, .09);
        }

        .hb-suppliers .table-wrap {
          width: 100%;
          overflow-x: auto;
        }

        .hb-suppliers table {
          width: 100%;
          min-width: 700px;
          border-collapse: collapse;
        }

        .hb-suppliers th {
          padding: 13px 17px;
          border-bottom: 1px solid #f0edf4;
          color: #918b9c;
          background: #fcfbfd;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: .45px;
          text-align: left;
          text-transform: uppercase;
          white-space: nowrap;
        }

        .hb-suppliers td {
          padding: 15px 17px;
          border-bottom: 1px solid #f3f0f6;
          color: #514b5e;
          font-size: 12px;
          vertical-align: middle;
        }

        .hb-suppliers tbody tr:last-child td {
          border-bottom: 0;
        }

        .hb-suppliers tbody tr:hover {
          background: #fdfcff;
        }

        .hb-suppliers .supplier-name {
          color: #332d40;
          font-weight: 700;
        }

        .hb-suppliers .muted {
          margin-top: 4px;
          color: #9892a1;
          font-size: 10px;
        }

        .hb-suppliers .action-group {
          display: flex;
          align-items: center;
          gap: 7px;
          white-space: nowrap;
        }

        .hb-suppliers .small-action {
          padding: 7px 10px;
          border: 1px solid #ece7f1;
          border-radius: 6px;
          color: #74658d;
          background: #fff;
          font-size: 10px;
          font-weight: 650;
          cursor: pointer;
        }

        .hb-suppliers .small-action:hover {
          background: #f6f2fa;
        }

        .hb-suppliers .small-action.delete {
          color: #b94c5c;
        }

        .hb-suppliers .status {
          display: inline-flex;
          padding: 5px 9px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 700;
          white-space: nowrap;
        }

        .hb-suppliers .status.paid {
          color: #32815d;
          background: #eaf6ef;
        }

        .hb-suppliers .status.partial {
          color: #a4772d;
          background: #fff5df;
        }

        .hb-suppliers .status.unpaid {
          color: #b45361;
          background: #fff0f1;
        }

        .hb-suppliers .empty-state {
          padding: 48px 20px;
          color: #938d9d;
          text-align: center;
        }

        .hb-suppliers .empty-state strong {
          display: block;
          margin-bottom: 6px;
          color: #4d465b;
          font-size: 13px;
        }

        .hb-suppliers .page-note {
          margin-top: 16px;
          padding: 0 3px;
          color: #96909f;
          font-size: 11px;
          line-height: 1.7;
        }

        /* Modal: rendered directly under document.body */
        .hb-modal-backdrop {
          position: fixed !important;
          inset: 0 !important;
          z-index: 99999 !important;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          overflow-y: auto;
          background: rgba(31, 25, 42, .52);
          backdrop-filter: blur(3px);
        }

        .hb-modal {
          position: relative;
          width: 100%;
          max-width: 560px;
          max-height: calc(100vh - 48px);
          margin: auto;
          overflow-y: auto;
          border: 1px solid rgba(255,255,255,.7);
          border-radius: 14px;
          background: #fff;
          box-shadow: 0 24px 75px rgba(25, 17, 40, .25);
          animation: hb-modal-in .18s ease-out;
        }

        .hb-modal-wide {
          max-width: 780px;
        }

        @keyframes hb-modal-in {
          from {
            opacity: 0;
            transform: translateY(9px) scale(.99);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .hb-modal-header {
          position: sticky;
          top: 0;
          z-index: 2;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 19px 23px;
          border-bottom: 1px solid #f0edf4;
          background: #fff;
        }

        .hb-modal-header h3 {
          margin: 0;
          color: #332d40;
          font-size: 15px;
          font-weight: 750;
        }

        .hb-close-btn {
          display: grid;
          width: 31px;
          height: 31px;
          place-items: center;
          border: 0;
          border-radius: 7px;
          color: #777080;
          background: #f5f2f8;
          cursor: pointer;
          font-size: 19px;
        }

        .hb-close-btn:hover {
          background: #ece6f4;
        }

        .hb-modal-body {
          padding: 23px;
        }

        .hb-modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 9px;
          padding: 16px 23px;
          border-top: 1px solid #f0edf4;
          background: #fff;
        }

        .hb-modal .form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 17px;
        }

        .hb-modal .form-group {
          min-width: 0;
        }

        .hb-modal .form-group.full {
          grid-column: 1 / -1;
        }

        .hb-modal .form-label {
          display: block;
          margin-bottom: 7px;
          color: #5e576b;
          font-size: 11px;
          font-weight: 650;
        }

        .hb-modal .field {
          display: block;
          width: 100%;
          min-width: 0;
          padding: 11px 12px;
          border: 1px solid #e9e5ee;
          border-radius: 8px;
          outline: none;
          color: #383344;
          background: white;
          font-size: 12px;
        }

        .hb-modal textarea.field {
          min-height: 85px;
          resize: vertical;
        }

        .hb-modal .error-message {
          margin-top: 15px;
          padding: 11px 13px;
          border-radius: 8px;
          color: #a83e50;
          background: #fff0f1;
          font-size: 11px;
          line-height: 1.6;
        }

        .hb-modal .section-title {
          margin: 23px 0 12px;
          color: #4b435a;
          font-size: 12px;
          font-weight: 750;
        }

        .hb-modal .purchase-item {
          display: grid;
          grid-template-columns: minmax(0, 2fr) minmax(85px, .7fr) minmax(120px, 1fr) 32px;
          align-items: end;
          gap: 12px;
          padding: 14px;
          margin-bottom: 11px;
          border: 1px solid #eeeaf3;
          border-radius: 9px;
          background: #fdfcfe;
        }

        .hb-modal .remove-item {
          width: 32px;
          height: 36px;
          border: 0;
          border-radius: 7px;
          color: #b94c5c;
          background: #fff0f1;
          cursor: pointer;
          font-size: 17px;
        }

        .hb-modal .purchase-summary {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 16px;
          margin-top: 17px;
          border-radius: 9px;
          background: #f5f1fa;
        }

        .hb-modal .purchase-summary strong {
          color: #6d529f;
          font-size: 16px;
        }

        .hb-modal .detail-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 13px;
          margin-bottom: 22px;
        }

        .hb-modal .detail-box {
          min-width: 0;
          padding: 15px;
          border: 1px solid #eeeaf3;
          border-radius: 9px;
          background: #fff;
        }

        .hb-modal .detail-box span {
          display: block;
          margin-bottom: 7px;
          color: #918b9c;
          font-size: 10px;
        }

        .hb-modal .detail-box strong {
          color: #40394e;
          font-size: 13px;
          overflow-wrap: anywhere;
        }

        .hb-modal .detail-table-wrap {
          width: 100%;
          overflow-x: auto;
        }

        .hb-modal .detail-table {
          width: 100%;
          min-width: 450px;
          border-collapse: collapse;
        }

        .hb-modal .detail-table th {
          padding: 11px;
          color: #918b9c;
          background: #fcfbfd;
          border-bottom: 1px solid #f0edf4;
          font-size: 10px;
          text-align: left;
        }

        .hb-modal .detail-table td {
          padding: 12px 11px;
          color: #514b5e;
          border-bottom: 1px solid #f3f0f6;
          font-size: 11px;
        }

        .hb-modal .history-item {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 15px;
          padding: 13px 0;
          border-bottom: 1px solid #f0edf4;
        }

        .hb-modal .history-item:last-child {
          border-bottom: 0;
        }

        .hb-modal .history-item strong {
          display: block;
          color: #4a4357;
          font-size: 12px;
        }

        .hb-modal .history-item span {
          display: block;
          margin-top: 5px;
          color: #938d9d;
          font-size: 10px;
          line-height: 1.6;
        }

        .hb-modal .history-empty {
          padding: 20px;
          border-radius: 8px;
          color: #898394;
          background: #faf9fc;
          font-size: 11px;
          line-height: 1.7;
        }

        @media (max-width: 1050px) {
          .hb-suppliers {
            padding: 22px 22px 35px;
          }

          .hb-suppliers .stats-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 600px) {
          .hb-suppliers {
            padding: 18px 14px 30px;
          }

          .hb-suppliers .page-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .hb-suppliers .page-heading .primary-btn {
            width: 100%;
          }

          .hb-suppliers .stats-grid {
            gap: 10px;
          }

          .hb-suppliers .stat-card {
            padding: 14px;
          }

          .hb-suppliers .stat-value {
            font-size: 16px;
          }

          .hb-suppliers .content-toolbar {
            align-items: stretch;
            padding: 14px;
          }

          .hb-suppliers .search-input {
            width: 100%;
          }

          .hb-modal-backdrop {
            align-items: flex-start;
            padding: 12px;
          }

          .hb-modal {
            max-height: calc(100vh - 24px);
          }

          .hb-modal-header {
            padding: 16px;
          }

          .hb-modal-body {
            padding: 16px;
          }

          .hb-modal-footer {
            padding: 14px 16px;
          }

          .hb-modal .form-grid {
            grid-template-columns: 1fr;
            gap: 13px;
          }

          .hb-modal .form-group.full {
            grid-column: auto;
          }

          .hb-modal .purchase-item {
            grid-template-columns: 1fr 1fr;
            gap: 11px;
          }

          .hb-modal .purchase-item .product-field {
            grid-column: 1 / -1;
          }

          .hb-modal .remove-item {
            justify-self: end;
          }

          .hb-modal .detail-grid {
            grid-template-columns: 1fr 1fr;
            gap: 9px;
          }

          .hb-modal .detail-box {
            padding: 12px;
          }
        }

        @media (max-width: 360px) {
          .hb-suppliers .stats-grid {
            grid-template-columns: 1fr;
          }

          .hb-modal .detail-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="page-heading">
        <div>
          <h2>Suppliers & Purchases</h2>
          <p>Manage suppliers, inventory purchases and payments.</p>
        </div>

        {tab === 'suppliers' ? (
          <button
            className="primary-btn"
            onClick={() => openSupplierModal()}
          >
            + Add Supplier
          </button>
        ) : (
          <button
            className="primary-btn"
            onClick={openPurchaseModal}
            disabled={!suppliers.length || !products.length}
          >
            + Record Purchase
          </button>
        )}
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Suppliers</div>
          <div className="stat-value">{suppliers.length}</div>
          <div className="stat-note">Registered suppliers</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Total Purchases</div>
          <div className="stat-value">{money(totalPurchases)}</div>
          <div className="stat-note">{purchases.length} purchase records</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Total Paid</div>
          <div className="stat-value">{money(totalPaid)}</div>
          <div className="stat-note">Payments recorded</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Outstanding Balance</div>
          <div className="stat-value">{money(totalOutstanding)}</div>
          <div className="stat-note">Remaining supplier payments</div>
        </div>
      </div>

      <div className="content-card">
        <div className="content-toolbar">
          <div className="tabs">
            <button
              className={`tab-btn ${tab === 'suppliers' ? 'active' : ''}`}
              onClick={() => {
                setTab('suppliers');
                setSearch('');
              }}
            >
              Suppliers ({suppliers.length})
            </button>

            <button
              className={`tab-btn ${tab === 'purchases' ? 'active' : ''}`}
              onClick={() => {
                setTab('purchases');
                setSearch('');
              }}
            >
              Purchase History ({purchases.length})
            </button>
          </div>

          <input
            className="search-input"
            placeholder={
              tab === 'suppliers'
                ? 'Search suppliers...'
                : 'Search purchases...'
            }
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {tab === 'suppliers' ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Supplier</th>
                  <th>Contact Person</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Purchases</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredSuppliers.map((supplier) => (
                  <tr key={supplier.id}>
                    <td>
                      <div className="supplier-name">{supplier.name}</div>
                      <div className="muted">
                        {supplier.address || 'No address provided'}
                      </div>
                    </td>
                    <td>{supplier.contactPerson || '—'}</td>
                    <td>{supplier.phone || '—'}</td>
                    <td>{supplier.email || '—'}</td>
                    <td>
                      {
                        purchases.filter(
                          (purchase) => purchase.supplierId === supplier.id
                        ).length
                      }
                    </td>
                    <td>
                      <div className="action-group">
                        <button
                          className="small-action"
                          onClick={() => openSupplierModal(supplier)}
                        >
                          Edit
                        </button>
                        <button
                          className="small-action delete"
                          onClick={() => removeSupplier(supplier)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {!filteredSuppliers.length && (
              <div className="empty-state">
                <strong>
                  {search ? 'No suppliers found' : 'No suppliers yet'}
                </strong>
                {search
                  ? 'Try another search term.'
                  : 'Add your first supplier to get started.'}
              </div>
            )}
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Purchase Date</th>
                  <th>Supplier</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Paid</th>
                  <th>Outstanding</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredPurchases.map((purchase) => {
                  const status = getStatus(
                    getTotal(purchase),
                    getPaid(purchase)
                  );

                  return (
                    <tr key={purchase.id}>
                      <td>
                        {purchase.purchaseDate || purchase.date || '—'}
                      </td>
                      <td>
                        <div className="supplier-name">
                          {purchase.supplierName || 'Unknown supplier'}
                        </div>
                      </td>
                      <td>{purchase.items?.length || 0} items</td>
                      <td>{money(getTotal(purchase))}</td>
                      <td>{money(getPaid(purchase))}</td>
                      <td>{money(getBalance(purchase))}</td>
                      <td>
                        <span className={`status ${statusClass(status)}`}>
                          {status}
                        </span>
                      </td>
                      <td>
                        <div className="action-group">
                          <button
                            className="small-action"
                            onClick={() => openDetails(purchase)}
                          >
                            Details
                          </button>

                          {getBalance(purchase) > 0 && (
                            <button
                              className="small-action"
                              onClick={() => openPayment(purchase)}
                            >
                              Pay
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {!filteredPurchases.length && (
              <div className="empty-state">
                <strong>
                  {search ? 'No purchases found' : 'No purchases recorded'}
                </strong>
                {search
                  ? 'Try another search term.'
                  : 'Record your first inventory purchase.'}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="page-note">
        Recording a purchase increases product stock and recalculates its
        average cost price. Supplier payments update the original purchase
        record rather than creating a second expense.
      </div>

      {/* Add / Edit Supplier */}
      {supplierModal && (
        <Modal
          title={editingSupplier ? 'Edit Supplier' : 'Add Supplier'}
          onClose={() => setSupplierModal(false)}
        >
          <form onSubmit={saveSupplier}>
            <div className="hb-modal-body">
              <div className="form-grid">
                <div className="form-group full">
                  <label className="form-label">Supplier Name *</label>
                  <input
                    className="field"
                    value={supplierForm.name}
                    onChange={(event) =>
                      setSupplierForm({
                        ...supplierForm,
                        name: event.target.value,
                      })
                    }
                    placeholder="Enter supplier name"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Contact Person</label>
                  <input
                    className="field"
                    value={supplierForm.contactPerson}
                    onChange={(event) =>
                      setSupplierForm({
                        ...supplierForm,
                        contactPerson: event.target.value,
                      })
                    }
                    placeholder="Contact person"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input
                    className="field"
                    value={supplierForm.phone}
                    onChange={(event) =>
                      setSupplierForm({
                        ...supplierForm,
                        phone: event.target.value,
                      })
                    }
                    placeholder="Phone number"
                  />
                </div>

                <div className="form-group full">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="field"
                    value={supplierForm.email}
                    onChange={(event) =>
                      setSupplierForm({
                        ...supplierForm,
                        email: event.target.value,
                      })
                    }
                    placeholder="Email address"
                  />
                </div>

                <div className="form-group full">
                  <label className="form-label">Address</label>
                  <input
                    className="field"
                    value={supplierForm.address}
                    onChange={(event) =>
                      setSupplierForm({
                        ...supplierForm,
                        address: event.target.value,
                      })
                    }
                    placeholder="Supplier address"
                  />
                </div>

                <div className="form-group full">
                  <label className="form-label">Notes</label>
                  <textarea
                    className="field"
                    value={supplierForm.notes}
                    onChange={(event) =>
                      setSupplierForm({
                        ...supplierForm,
                        notes: event.target.value,
                      })
                    }
                    placeholder="Additional notes..."
                  />
                </div>
              </div>

              {error && <div className="error-message">{error}</div>}
            </div>

            <div className="hb-modal-footer">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setSupplierModal(false)}
              >
                Cancel
              </button>
              <button type="submit" className="primary-btn">
                {editingSupplier ? 'Save Changes' : 'Add Supplier'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* New Purchase */}
      {purchaseModal && (
        <Modal
          title="Record Inventory Purchase"
          wide
          onClose={() => !saving && setPurchaseModal(false)}
        >
          <form onSubmit={savePurchase}>
            <div className="hb-modal-body">
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Supplier *</label>
                  <select
                    className="field"
                    value={purchaseForm.supplierId}
                    onChange={(event) =>
                      setPurchaseForm({
                        ...purchaseForm,
                        supplierId: event.target.value,
                      })
                    }
                    required
                  >
                    <option value="">Select supplier</option>
                    {suppliers.map((supplier) => (
                      <option key={supplier.id} value={supplier.id}>
                        {supplier.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Purchase Date *</label>
                  <input
                    type="date"
                    className="field"
                    value={purchaseForm.date}
                    onChange={(event) =>
                      setPurchaseForm({
                        ...purchaseForm,
                        date: event.target.value,
                      })
                    }
                    required
                  />
                </div>
              </div>

              <div className="section-title">Purchase Items</div>

              {purchaseForm.items.map((item, index) => (
                <div className="purchase-item" key={index}>
                  <div className="form-group product-field">
                    <label className="form-label">Product *</label>
                    <select
                      className="field"
                      value={item.productId}
                      onChange={(event) =>
                        updateItem(index, 'productId', event.target.value)
                      }
                      required
                    >
                      <option value="">Select product</option>
                      {products.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Quantity *</label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      className="field"
                      value={item.quantity}
                      onChange={(event) =>
                        updateItem(index, 'quantity', event.target.value)
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Unit Cost (Ks) *</label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      className="field"
                      value={item.unitCost}
                      onChange={(event) =>
                        updateItem(index, 'unitCost', event.target.value)
                      }
                      placeholder="0"
                      required
                    />
                  </div>

                  <button
                    type="button"
                    className="remove-item"
                    onClick={() =>
                      setPurchaseForm((current) => ({
                        ...current,
                        items:
                          current.items.length > 1
                            ? current.items.filter((_, i) => i !== index)
                            : current.items,
                      }))
                    }
                    disabled={purchaseForm.items.length === 1}
                    aria-label="Remove item"
                  >
                    ×
                  </button>
                </div>
              ))}

              <button
                type="button"
                className="secondary-btn"
                onClick={() =>
                  setPurchaseForm((current) => ({
                    ...current,
                    items: [...current.items, emptyItem()],
                  }))
                }
              >
                + Add Another Product
              </button>

              <div className="section-title">Payment</div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Amount Paid (Ks)</label>
                  <input
                    type="number"
                    min="0"
                    max={purchaseTotal}
                    step="1"
                    className="field"
                    value={purchaseForm.paidAmount}
                    onChange={(event) =>
                      setPurchaseForm({
                        ...purchaseForm,
                        paidAmount: event.target.value,
                      })
                    }
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Outstanding Balance</label>
                  <div
                    className="field"
                    style={{
                      background: '#f8f6fb',
                      color: '#6d529f',
                      fontWeight: 700,
                    }}
                  >
                    {money(purchaseBalance)}
                  </div>
                </div>

                <div className="form-group full">
                  <label className="form-label">Notes</label>
                  <textarea
                    className="field"
                    value={purchaseForm.notes}
                    onChange={(event) =>
                      setPurchaseForm({
                        ...purchaseForm,
                        notes: event.target.value,
                      })
                    }
                    placeholder="Purchase details..."
                  />
                </div>
              </div>

              <div className="purchase-summary">
                <span>Purchase Total</span>
                <strong>{money(purchaseTotal)}</strong>
              </div>

              {error && <div className="error-message">{error}</div>}
            </div>

            <div className="hb-modal-footer">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setPurchaseModal(false)}
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="primary-btn"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Purchase'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Purchase Details */}
      {detailsModal && selectedPurchase && (
        <Modal
          title="Purchase Details"
          wide
          onClose={() => setDetailsModal(false)}
        >
          <div className="hb-modal-body">
            <div className="detail-grid">
              <div className="detail-box">
                <span>Supplier</span>
                <strong>
                  {selectedPurchase.supplierName || 'Unknown supplier'}
                </strong>
              </div>

              <div className="detail-box">
                <span>Purchase Date</span>
                <strong>
                  {selectedPurchase.purchaseDate ||
                    selectedPurchase.date ||
                    '—'}
                </strong>
              </div>

              <div className="detail-box">
                <span>Total Amount</span>
                <strong>{money(getTotal(selectedPurchase))}</strong>
              </div>

              <div className="detail-box">
                <span>Payment Status</span>
                <strong>
                  {getStatus(
                    getTotal(selectedPurchase),
                    getPaid(selectedPurchase)
                  )}
                </strong>
              </div>

              <div className="detail-box">
                <span>Paid Amount</span>
                <strong>{money(getPaid(selectedPurchase))}</strong>
              </div>

              <div className="detail-box">
                <span>Outstanding Balance</span>
                <strong>{money(getBalance(selectedPurchase))}</strong>
              </div>
            </div>

            <div className="section-title">Purchased Products</div>

            <div className="detail-table-wrap">
              <table className="detail-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Quantity</th>
                    <th>Unit Cost</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {(selectedPurchase.items || []).map((item, index) => (
                    <tr key={item.productId || index}>
                      <td>{item.productName || 'Product'}</td>
                      <td>{item.quantity}</td>
                      <td>{money(item.unitCost)}</td>
                      <td>
                        {money(
                          item.lineTotal ??
                            Number(item.quantity) * Number(item.unitCost)
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {selectedPurchase.notes && (
              <>
                <div className="section-title">Notes</div>
                <p style={{ color: '#777080', fontSize: 12, lineHeight: 1.7 }}>
                  {selectedPurchase.notes}
                </p>
              </>
            )}

            <div className="section-title">Payment History</div>

            {getHistory(selectedPurchase).length ? (
              getHistory(selectedPurchase).map((payment, index) => (
                <div className="history-item" key={payment.id || index}>
                  <div>
                    <strong>{payment.method || 'Payment'}</strong>
                    <span>
                      {payment.date || 'Date unavailable'}
                      {payment.notes ? ` · ${payment.notes}` : ''}
                    </span>
                  </div>
                  <strong>{money(payment.amount)}</strong>
                </div>
              ))
            ) : (
              <div className="history-empty">
                No detailed payment history is available for this purchase.
                New payments will be listed here.
              </div>
            )}
          </div>

          <div className="hb-modal-footer">
            {getBalance(selectedPurchase) > 0 && (
              <button
                className="primary-btn"
                onClick={() => openPayment(selectedPurchase)}
              >
                + Record Payment
              </button>
            )}
            <button
              className="secondary-btn"
              onClick={() => setDetailsModal(false)}
            >
              Close
            </button>
          </div>
        </Modal>
      )}

      {/* Record Payment */}
      {paymentModal && selectedPurchase && (
        <Modal
          title="Record Supplier Payment"
          onClose={() => !saving && setPaymentModal(false)}
        >
          <form onSubmit={savePayment}>
            <div className="hb-modal-body">
              <div className="detail-box" style={{ marginBottom: 20 }}>
                <span>Outstanding Balance</span>
                <strong>{money(getBalance(selectedPurchase))}</strong>
              </div>

              <div className="form-grid">
                <div className="form-group full">
                  <label className="form-label">Payment Amount (Ks) *</label>
                  <input
                    type="number"
                    min="1"
                    max={getBalance(selectedPurchase)}
                    step="1"
                    className="field"
                    value={paymentForm.amount}
                    onChange={(event) =>
                      setPaymentForm({
                        ...paymentForm,
                        amount: event.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Payment Date *</label>
                  <input
                    type="date"
                    className="field"
                    value={paymentForm.date}
                    onChange={(event) =>
                      setPaymentForm({
                        ...paymentForm,
                        date: event.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Payment Method</label>
                  <select
                    className="field"
                    value={paymentForm.method}
                    onChange={(event) =>
                      setPaymentForm({
                        ...paymentForm,
                        method: event.target.value,
                      })
                    }
                  >
                    <option>Cash</option>
                    <option>Mobile Banking</option>
                    <option>KBZPay</option>
                    <option>WavePay</option>
                    <option>Bank Transfer</option>
                    <option>Other</option>
                  </select>
                </div>

                <div className="form-group full">
                  <label className="form-label">Notes</label>
                  <textarea
                    className="field"
                    value={paymentForm.notes}
                    onChange={(event) =>
                      setPaymentForm({
                        ...paymentForm,
                        notes: event.target.value,
                      })
                    }
                    placeholder="Optional payment notes..."
                  />
                </div>
              </div>

              {error && <div className="error-message">{error}</div>}
            </div>

            <div className="hb-modal-footer">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setPaymentModal(false)}
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="primary-btn"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Payment'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

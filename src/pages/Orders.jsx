
import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';

const money = (value) =>
  `${new Intl.NumberFormat('en-US').format(Number(value) || 0)} Ks`;

const orderStatuses = [
  'Pending',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const stockRequiredStatuses = ['Processing', 'Shipped', 'Delivered'];

const statusClass = (status) => {
  const map = {
    Pending: 'pending',
    Processing: 'processing',
    Shipped: 'shipped',
    Delivered: 'delivered',
    Cancelled: 'cancelled',
    Unpaid: 'unpaid',
    'Partially Paid': 'partial',
    Paid: 'paid',
    Refunded: 'refunded',
  };

  return map[status] || 'pending';
};

const getStock = (product) =>
  Number(product.stock ?? product.stockQuantity ?? 0);

const getPrice = (product) =>
  Number(product.sellingPrice ?? product.price ?? product.salePrice ?? 0);

const getCost = (product) =>
  Number(product.costPrice ?? product.cost ?? product.purchasePrice ?? 0);

const getOrderTotal = (order) =>
  Number(order.total ?? order.subtotal ?? 0);

const getPaidAmount = (order) =>
  Number(order.paidAmount ?? 0);

const makeOrderNumber = () =>
  `HB-${Date.now().toString().slice(-8)}`;

const makeEmptyItem = () => ({
  productId: '',
  quantity: '1',
});

export default function Orders() {
  const { data, addRecord, updateRecord } = useApp();

  const products = data?.products ?? [];
  const customers = data?.customers ?? [];
  const orders = data?.orders ?? [];

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const [customerName, setCustomerName] = useState('');
  const [customerSuggestions, setCustomerSuggestions] = useState(false);
  const [orderDate, setOrderDate] = useState(
    new Date().toISOString().slice(0, 10)
  );

  const [items, setItems] = useState([makeEmptyItem()]);
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const [paymentInput, setPaymentInput] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [saving, setSaving] = useState(false);

  const sortedOrders = useMemo(() => {
    return [...orders].sort((a, b) =>
      String(b.orderDate ?? '').localeCompare(String(a.orderDate ?? ''))
    );
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return sortedOrders.filter((order) => {
      const matchesSearch =
        String(order.orderNumber ?? '').toLowerCase().includes(query) ||
        String(order.customerName ?? '').toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === 'All' || order.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [sortedOrders, search, statusFilter]);

  const activeOrders = orders.filter(
    (order) => !['Cancelled', 'Delivered'].includes(order.status)
  );

  const deliveredOrders = orders.filter(
    (order) => order.status === 'Delivered'
  );

  const pendingPayments = orders.reduce((sum, order) => {
    if (
      order.status === 'Cancelled' ||
      order.paymentStatus === 'Refunded'
    ) {
      return sum;
    }

    return sum + Math.max(
      0,
      getOrderTotal(order) - getPaidAmount(order)
    );
  }, 0);

  const totalOrderValue = deliveredOrders.reduce(
    (sum, order) => sum + getOrderTotal(order),
    0
  );

  const matchingCustomers = customers.filter((customer) =>
    String(customer.name ?? '')
      .toLowerCase()
      .includes(customerName.trim().toLowerCase())
  );

  function resetCreateForm() {
    setCustomerName('');
    setCustomerSuggestions(false);
    setOrderDate(new Date().toISOString().slice(0, 10));
    setItems([makeEmptyItem()]);
    setNotes('');
    setFormError('');
  }

  function openCreateModal() {
    resetCreateForm();
    setShowCreateModal(true);
  }

  function closeCreateModal() {
    setShowCreateModal(false);
    resetCreateForm();
  }

  function updateItem(index, field, value) {
    setItems((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [field]: value }
          : item
      )
    );
  }

  function addItemRow() {
    setItems((current) => [...current, makeEmptyItem()]);
  }

  function removeItemRow(index) {
    setItems((current) => {
      if (current.length === 1) return current;

      return current.filter((_, itemIndex) => itemIndex !== index);
    });
  }

  const preparedItems = items
    .filter((item) => item.productId)
    .map((item) => {
      const product = products.find(
        (entry) => entry.id === item.productId
      );

      if (!product) return null;

      const quantity = Number(item.quantity);

      return {
        productId: product.id,
        productName: product.name,
        quantity,
        price: getPrice(product),
        cost: getCost(product),
        lineTotal: getPrice(product) * quantity,
      };
    })
    .filter(Boolean);

  const createTotal = preparedItems.reduce(
    (sum, item) => sum + item.lineTotal,
    0
  );

  function handleCreateOrder(event) {
    event.preventDefault();

    if (saving) return;

    const cleanName = customerName.trim();

    if (!cleanName) {
      setFormError('Customer အမည် ဖြည့်သွင်းပါ။');
      return;
    }

    if (!orderDate) {
      setFormError('Order Date ကို ရွေးချယ်ပါ။');
      return;
    }

    if (
      items.some(
        (item) =>
          !item.productId ||
          !Number.isInteger(Number(item.quantity)) ||
          Number(item.quantity) <= 0
      )
    ) {
      setFormError('Product နှင့် Quantity များကို မှန်ကန်စွာ ဖြည့်ပါ။');
      return;
    }

    if (preparedItems.length === 0) {
      setFormError('အနည်းဆုံး Product တစ်ခု ထည့်ပါ။');
      return;
    }

    const matchedCustomer = customers.find(
      (customer) =>
        String(customer.name ?? '').trim().toLowerCase() ===
        cleanName.toLowerCase()
    );

    setSaving(true);

    try {
      const order = {
        orderNumber: makeOrderNumber(),

        customerId: matchedCustomer?.id ?? null,
        customerName: matchedCustomer?.name ?? cleanName,

        items: preparedItems,
        subtotal: createTotal,
        total: createTotal,

        paidAmount: 0,
        status: 'Pending',
        paymentStatus: 'Unpaid',

        orderDate,
        notes: notes.trim(),

        stockDeducted: false,
        stockDeductedAt: null,
      };

      addRecord('orders', order);
      closeCreateModal();
    } catch (error) {
      console.error('Create order error:', error);
      setFormError('Order သိမ်းဆည်းရာတွင် အမှားဖြစ်နေသည်။');
    } finally {
      setSaving(false);
    }
  }

  function changeOrderStatus(order, nextStatus) {
    if (order.status === nextStatus) return true;

    const currentlyDeducted = order.stockDeducted === true;
    const shouldDeduct = stockRequiredStatuses.includes(nextStatus);

    if (!currentlyDeducted && shouldDeduct) {
      const quantities = new Map();

      for (const item of order.items ?? []) {
        quantities.set(
          item.productId,
          (quantities.get(item.productId) ?? 0) + Number(item.quantity)
        );
      }

      for (const [productId, quantity] of quantities) {
        const product = products.find(
          (entry) => entry.id === productId
        );

        if (!product) {
          window.alert('Order ထဲရှိ Product တစ်ခုကို ရှာမတွေ့ပါ။');
          return false;
        }

        if (getStock(product) < quantity) {
          window.alert(
            `${product.name} အတွက် လက်ကျန်မလုံလောက်ပါ။ လိုအပ်ချက် ${quantity} ခု၊ လက်ကျန် ${getStock(product)} ခု။`
          );
          return false;
        }
      }

      for (const [productId, quantity] of quantities) {
        const product = products.find(
          (entry) => entry.id === productId
        );

        const nextStock = getStock(product) - quantity;

        updateRecord('products', productId, {
          stock: nextStock,
          stockQuantity: nextStock,
        });
      }

      updateRecord('orders', order.id, {
        status: nextStatus,
        stockDeducted: true,
        stockDeductedAt: new Date().toISOString(),
      });

      return true;
    }

    if (currentlyDeducted && !shouldDeduct) {
      const quantities = new Map();

      for (const item of order.items ?? []) {
        quantities.set(
          item.productId,
          (quantities.get(item.productId) ?? 0) + Number(item.quantity)
        );
      }

      for (const [productId] of quantities) {
        const product = products.find(
          (entry) => entry.id === productId
        );

        if (!product) {
          window.alert(
            'Product တစ်ခုကို ရှာမတွေ့ပါ။ Stock ကို အလိုအလျောက် ပြန်မပေါင်းနိုင်ပါ။'
          );
          return false;
        }
      }

      for (const [productId, quantity] of quantities) {
        const product = products.find(
          (entry) => entry.id === productId
        );

        const nextStock = getStock(product) + quantity;

        updateRecord('products', productId, {
          stock: nextStock,
          stockQuantity: nextStock,
        });
      }

      updateRecord('orders', order.id, {
        status: nextStatus,
        stockDeducted: false,
        stockRestoredAt: new Date().toISOString(),
      });

      return true;
    }

    updateRecord('orders', order.id, {
      status: nextStatus,
    });

    return true;
  }

  function savePayment(order) {
    if (paymentInput === '') {
      setPaymentError('ရရှိထားသော ငွေပမာဏကို ဖြည့်ပါ။');
      return;
    }

    const amount = Number(paymentInput);
    const total = getOrderTotal(order);

    if (
      !Number.isFinite(amount) ||
      amount < 0 ||
      amount > total
    ) {
      setPaymentError('ငွေပမာဏကို မှန်ကန်စွာ ဖြည့်ပါ။');
      return;
    }

    let paymentStatus = 'Unpaid';

    if (amount >= total && total > 0) {
      paymentStatus = 'Paid';
    } else if (amount > 0) {
      paymentStatus = 'Partially Paid';
    }

    updateRecord('orders', order.id, {
      paidAmount: amount,
      paymentStatus,
    });

    setSelectedOrder((current) =>
      current
        ? { ...current, paidAmount: amount, paymentStatus }
        : null
    );

    setPaymentError('');
  }

  function markRefunded(order) {
    if (
      !window.confirm(
        'ဒီ Order ကို Refunded အဖြစ် သတ်မှတ်မှာ သေချာပါသလား။'
      )
    ) {
      return;
    }

    updateRecord('orders', order.id, {
      paymentStatus: 'Refunded',
      paidAmount: 0,
    });

    setSelectedOrder((current) =>
      current
        ? {
            ...current,
            paymentStatus: 'Refunded',
            paidAmount: 0,
          }
        : null
    );
  }

  function openOrderDetails(order) {
    setSelectedOrder(order);
    setPaymentInput(String(getPaidAmount(order)));
    setPaymentError('');
  }

  function closeOrderDetails() {
    setSelectedOrder(null);
    setPaymentInput('');
    setPaymentError('');
  }

  function handleDetailStatusChange(nextStatus) {
    if (!selectedOrder) return;

    const success = changeOrderStatus(selectedOrder, nextStatus);

    if (success) {
      setSelectedOrder((current) =>
        current
          ? {
              ...current,
              status: nextStatus,
              stockDeducted: stockRequiredStatuses.includes(nextStatus)
                ? true
                : false,
            }
          : null
      );
    }
  }

  return (
    <div className="hb-orders">
      <style>{`
        .hb-orders {
          --o-primary:#8064a8;
          --o-text:#302b3b;
          --o-muted:#898294;
          --o-border:#eee9f4;
          padding:28px 30px;
          color:var(--o-text);
          font-size:14px;
        }
        .hb-orders * { box-sizing:border-box; }
        .hb-orders button,
        .hb-orders input,
        .hb-orders select,
        .hb-orders textarea { font:inherit; }

        .ho-header {
          display:flex;
          align-items:center;
          justify-content:space-between;
          flex-wrap:wrap;
          gap:14px;
          margin-bottom:22px;
        }
        .ho-title {
          font-size:25px;
          font-weight:750;
          letter-spacing:-.5px;
          margin:0 0 5px;
        }
        .ho-subtitle { color:var(--o-muted); font-size:13px; margin:0; }
        .ho-primary {
          display:inline-flex;
          align-items:center;
          justify-content:center;
          gap:8px;
          background:var(--o-primary);
          color:white;
          border:0;
          border-radius:9px;
          padding:10px 15px;
          font-weight:650;
          cursor:pointer;
        }
        .ho-primary:hover { background:#6d5294; }
        .ho-primary:disabled { opacity:.6; cursor:not-allowed; }

        .ho-stats {
          display:grid;
          grid-template-columns:repeat(4,minmax(0,1fr));
          gap:13px;
          margin-bottom:22px;
        }
        .ho-stat {
          background:white;
          border:1px solid var(--o-border);
          border-radius:12px;
          padding:16px;
        }
        .ho-stat-label { font-size:12px; color:var(--o-muted); }
        .ho-stat-value {
          font-size:21px;
          font-weight:750;
          margin-top:10px;
          letter-spacing:-.4px;
          overflow-wrap:anywhere;
        }
        .ho-stat-note { color:var(--o-muted); font-size:11px; margin-top:4px; }

        .ho-toolbar {
          display:flex;
          align-items:center;
          flex-wrap:wrap;
          gap:10px;
          margin-bottom:14px;
        }
        .ho-search-wrap { position:relative; flex:1; min-width:190px; }
        .ho-search-wrap i {
          position:absolute;
          left:12px;
          top:50%;
          transform:translateY(-50%);
          color:#9a93a5;
        }
        .ho-search, .ho-filter {
          height:39px;
          border:1px solid #e8e2ef;
          border-radius:8px;
          background:white;
          outline:none;
          color:#51495f;
          padding:0 11px;
        }
        .ho-search { width:100%; padding-left:34px; }
        .ho-filter { min-width:150px; }
        .ho-search:focus, .ho-filter:focus,
        .ho-input:focus, .ho-select:focus, .ho-textarea:focus {
          border-color:#a58bc5;
          box-shadow:0 0 0 3px #8064a81a;
          outline:none;
        }
        .ho-count { color:var(--o-muted); font-size:12px; margin-left:auto; }

        .ho-table-wrap {
          background:white;
          border:1px solid var(--o-border);
          border-radius:12px;
          overflow-x:auto;
        }
        .ho-table { width:100%; min-width:850px; border-collapse:collapse; }
        .ho-table th {
          background:#faf9fc;
          color:#898294;
          text-align:left;
          font-size:11px;
          font-weight:700;
          padding:13px 14px;
          white-space:nowrap;
        }
        .ho-table td {
          border-top:1px solid #f1eef4;
          padding:13px 14px;
          font-size:12px;
          vertical-align:middle;
        }
        .ho-table tbody tr:hover { background:#fdfcff; }
        .ho-order-number { font-size:12px; font-weight:700; color:#514366; }
        .ho-customer { font-size:12px; font-weight:650; }
        .ho-total { font-weight:700; white-space:nowrap; }
        .ho-badge {
          display:inline-flex;
          align-items:center;
          padding:5px 9px;
          border-radius:20px;
          font-size:10px;
          font-weight:700;
          white-space:nowrap;
        }
        .ho-badge.pending { background:#fff5e9; color:#ad7838; }
        .ho-badge.processing { background:#f0ebfa; color:#8064a8; }
        .ho-badge.shipped { background:#edf2ff; color:#5978ba; }
        .ho-badge.delivered { background:#eaf6ee; color:#398052; }
        .ho-badge.cancelled { background:#fff0f1; color:#b64c5a; }
        .ho-badge.unpaid { background:#fff0f1; color:#b64c5a; }
        .ho-badge.partial { background:#fff5e9; color:#ad7838; }
        .ho-badge.paid { background:#eaf6ee; color:#398052; }
        .ho-badge.refunded { background:#f0edf3; color:#756b80; }

        .ho-view {
          width:31px;
          height:31px;
          border:1px solid #ebe6f0;
          background:white;
          border-radius:7px;
          color:#75658b;
          cursor:pointer;
        }
        .ho-view:hover { background:#f6f2fa; }
        .ho-empty { padding:45px 15px; text-align:center; color:var(--o-muted); }
        .ho-empty i { display:block; font-size:25px; margin-bottom:9px; }

        .ho-modal-backdrop {
          position:fixed;
          inset:0;
          z-index:1200;
          background:#211b2b80;
          display:flex;
          align-items:center;
          justify-content:center;
          padding:18px;
        }
        .ho-modal {
          width:100%;
          max-width:650px;
          max-height:92vh;
          overflow:auto;
          background:white;
          border-radius:15px;
          padding:24px;
          box-shadow:0 20px 70px #211b2b30;
        }
        .ho-modal-head {
          display:flex;
          justify-content:space-between;
          align-items:flex-start;
          gap:12px;
          margin-bottom:20px;
        }
        .ho-modal-title { font-size:19px; font-weight:750; margin:0 0 4px; }
        .ho-modal-subtitle { font-size:12px; color:var(--o-muted); margin:0; }
        .ho-close {
          width:31px;
          height:31px;
          border:0;
          border-radius:8px;
          background:#f5f2f8;
          color:#776c84;
          cursor:pointer;
          flex-shrink:0;
        }
        .ho-field { display:flex; flex-direction:column; gap:6px; min-width:0; }
        .ho-field label { font-size:12px; font-weight:650; color:#554d61; }
        .ho-input, .ho-select, .ho-textarea {
          width:100%;
          border:1px solid #e8e2ef;
          border-radius:8px;
          background:white;
          padding:10px 11px;
          color:#393344;
          outline:none;
          font-size:13px;
        }
        .ho-input, .ho-select { height:40px; }
        .ho-textarea { min-height:65px; resize:vertical; }
        .ho-section-title {
          font-size:13px;
          font-weight:750;
          margin:20px 0 11px;
        }
        .ho-create-grid {
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:13px;
        }
        .ho-full { grid-column:1/-1; }

        .ho-customer-wrap { position:relative; }
        .ho-customer-suggestions {
          position:absolute;
          top:calc(100% + 5px);
          left:0;
          right:0;
          z-index:30;
          background:white;
          border:1px solid #e8e2ef;
          border-radius:9px;
          box-shadow:0 8px 24px #211b2b12;
          max-height:190px;
          overflow-y:auto;
        }
        .ho-customer-suggestions button {
          width:100%;
          display:flex;
          flex-direction:column;
          align-items:flex-start;
          gap:3px;
          padding:10px 12px;
          border:0;
          border-bottom:1px solid #f1eef4;
          background:white;
          cursor:pointer;
          text-align:left;
        }
        .ho-customer-suggestions button:hover { background:#f8f5fb; }
        .ho-customer-suggestions strong { font-size:12px; color:#393344; }
        .ho-customer-suggestions span { font-size:11px; color:#898294; }
        .ho-customer-hint { font-size:10px; color:#898294; margin-top:3px; }

        .ho-item-head {
          display:grid;
          grid-template-columns:minmax(0,1fr) 85px 32px;
          gap:8px;
          color:var(--o-muted);
          font-size:11px;
          margin-bottom:6px;
        }
        .ho-item-row {
          display:grid;
          grid-template-columns:minmax(0,1fr) 85px 32px;
          gap:8px;
          margin-bottom:9px;
          align-items:center;
        }
        .ho-remove {
          width:32px;
          height:36px;
          border:1px solid #f0dfe1;
          color:#b65e6a;
          background:white;
          border-radius:7px;
          cursor:pointer;
        }
        .ho-add-item {
          border:0;
          background:transparent;
          color:var(--o-primary);
          font-size:12px;
          font-weight:700;
          cursor:pointer;
          padding:7px 0;
        }
        .ho-total-box {
          display:flex;
          align-items:center;
          justify-content:space-between;
          background:#f8f6fa;
          padding:13px 14px;
          border-radius:9px;
          margin-top:12px;
        }
        .ho-total-box span { color:var(--o-muted); font-size:12px; }
        .ho-total-box strong { font-size:17px; }
        .ho-error {
          color:#b64c5a;
          background:#fff0f1;
          border:1px solid #f3d9dc;
          border-radius:8px;
          padding:9px 11px;
          font-size:12px;
          margin-top:12px;
        }
        .ho-modal-actions {
          display:flex;
          justify-content:flex-end;
          gap:9px;
          margin-top:20px;
          padding-top:15px;
          border-top:1px solid #f0edf3;
        }
        .ho-cancel {
          border:1px solid #e8e2ef;
          background:white;
          color:#62596f;
          padding:9px 14px;
          border-radius:8px;
          cursor:pointer;
        }
        .ho-detail-list {
          border:1px solid var(--o-border);
          border-radius:10px;
          overflow:hidden;
        }
        .ho-detail-row {
          display:flex;
          justify-content:space-between;
          gap:12px;
          padding:12px 13px;
          border-bottom:1px solid #f1eef4;
          font-size:12px;
        }
        .ho-detail-row:last-child { border-bottom:0; }
        .ho-detail-muted { color:var(--o-muted); }
        .ho-status-control {
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:12px;
          margin-top:18px;
        }
        .ho-payment-box {
          margin-top:18px;
          padding:14px;
          background:#faf9fc;
          border:1px solid var(--o-border);
          border-radius:10px;
        }
        .ho-payment-box h3 { font-size:13px; margin:0 0 12px; }
        .ho-payment-input-row { display:flex; gap:8px; }
        .ho-payment-input-row .ho-input { flex:1; min-width:0; }
        .ho-payment-input-row .ho-primary { white-space:nowrap; }
        .ho-note {
          color:var(--o-muted);
          font-size:11px;
          margin-top:8px;
          line-height:1.5;
        }

        @media(max-width:900px) {
          .ho-stats { grid-template-columns:repeat(2,minmax(0,1fr)); }
        }
        @media(max-width:600px) {
          .hb-orders { padding:20px 14px; }
          .ho-title { font-size:21px; }
          .ho-stats { gap:9px; }
          .ho-stat { padding:13px; }
          .ho-stat-value { font-size:18px; }
          .ho-toolbar { align-items:stretch; }
          .ho-search-wrap { flex-basis:100%; }
          .ho-filter { flex:1; min-width:0; }
          .ho-count { width:100%; margin:0; }
          .ho-modal { padding:18px; }
          .ho-create-grid { grid-template-columns:1fr; }
          .ho-full { grid-column:auto; }
          .ho-status-control { grid-template-columns:1fr; }
          .ho-payment-input-row { flex-direction:column; }
        }
          /* Font size and weight adjustments only */

.hb-orders {
  font-size: 15px;
}

.ho-title {
  font-size: 28px;
  font-weight: 600;
}

.ho-subtitle {
  font-size: 14px;
  font-weight: 400;
}

.ho-primary {
  font-weight: 500;
}

.ho-stat-label {
  font-size: 13px;
  font-weight: 400;
}

.ho-stat-value {
  font-size: 23px;
  font-weight: 600;
}

.ho-stat-note {
  font-size: 12px;
  font-weight: 400;
}

.ho-search,
.ho-filter {
  font-size: 14px;
  font-weight: 400;
}

.ho-count {
  font-size: 13px;
  font-weight: 400;
}

.ho-table th {
  font-size: 12px;
  font-weight: 500;
}

.ho-table td {
  font-size: 13px;
  font-weight: 400;
}

.ho-order-number,
.ho-customer {
  font-size: 13px;
  font-weight: 500;
}

.ho-total {
  font-weight: 600;
}

.ho-badge {
  font-size: 11px;
  font-weight: 500;
}

.ho-modal-title {
  font-size: 21px;
  font-weight: 600;
}

.ho-modal-subtitle {
  font-size: 13px;
  font-weight: 400;
}

.ho-field label {
  font-size: 13px;
  font-weight: 500;
}

.ho-input,
.ho-select,
.ho-textarea {
  font-size: 14px;
  font-weight: 400;
}

.ho-section-title {
  font-size: 15px;
  font-weight: 600;
}

.ho-item-head {
  font-size: 12px;
  font-weight: 500;
}

.ho-add-item {
  font-size: 13px;
  font-weight: 500;
}

.ho-total-box span {
  font-size: 13px;
  font-weight: 400;
}

.ho-total-box strong {
  font-size: 18px;
  font-weight: 600;
}

.ho-detail-row {
  font-size: 13px;
  font-weight: 400;
}

.ho-payment-box h3 {
  font-size: 14px;
  font-weight: 600;
}

.ho-note,
.ho-customer-hint {
  font-size: 12px;
  font-weight: 400;
}
      `}</style>

      <div className="ho-header">
        <div>
          <h1 className="ho-title">Orders</h1>
          <p className="ho-subtitle">
            Customer Orders၊ ပို့ဆောင်မှုနှင့် ငွေပေးချေမှုများကို စီမံပါ။
          </p>
        </div>

        <button className="ho-primary" type="button" onClick={openCreateModal}>
          <i className="bi bi-plus-lg" />
          Create Order
        </button>
      </div>

      <div className="ho-stats">
        <div className="ho-stat">
          <div className="ho-stat-label">Total Orders</div>
          <div className="ho-stat-value">{orders.length}</div>
          <div className="ho-stat-note">Order အားလုံး</div>
        </div>

        <div className="ho-stat">
          <div className="ho-stat-label">Active Orders</div>
          <div className="ho-stat-value">{activeOrders.length}</div>
          <div className="ho-stat-note">ဆောင်ရွက်ဆဲ Order များ</div>
        </div>

        <div className="ho-stat">
          <div className="ho-stat-label">Delivered Sales</div>
          <div className="ho-stat-value">{money(totalOrderValue)}</div>
          <div className="ho-stat-note">Delivered Orders တန်ဖိုး</div>
        </div>

        <div className="ho-stat">
          <div className="ho-stat-label">Outstanding Payments</div>
          <div className="ho-stat-value">{money(pendingPayments)}</div>
          <div className="ho-stat-note">ရရှိရန်ကျန်ရှိသော ငွေ</div>
        </div>
      </div>

      <div className="ho-toolbar">
        <div className="ho-search-wrap">
          <i className="bi bi-search" />
          <input
            className="ho-search"
            type="search"
            placeholder="Order ID သို့မဟုတ် Customer ရှာရန်..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          className="ho-filter"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="All">Status အားလုံး</option>
          {orderStatuses.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>

        <span className="ho-count">{filteredOrders.length} orders</span>
      </div>

      <div className="ho-table-wrap">
        <table className="ho-table">
          <thead>
            <tr>
              <th>ORDER</th>
              <th>CUSTOMER</th>
              <th>DATE</th>
              <th>TOTAL</th>
              <th>ORDER STATUS</th>
              <th>PAYMENT</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            {filteredOrders.map((order) => (
              <tr key={order.id}>
                <td>
                  <div className="ho-order-number">
                    {order.orderNumber ?? 'Order'}
                  </div>
                </td>

                <td>
                  <div className="ho-customer">
                    {order.customerName ?? 'Unknown Customer'}
                  </div>
                </td>

                <td>{order.orderDate ?? '—'}</td>

                <td className="ho-total">{money(getOrderTotal(order))}</td>

                <td>
                  <span className={`ho-badge ${statusClass(order.status)}`}>
                    {order.status ?? 'Pending'}
                  </span>
                </td>

                <td>
                  <span className={`ho-badge ${statusClass(order.paymentStatus)}`}>
                    {order.paymentStatus ?? 'Unpaid'}
                  </span>
                </td>

                <td>
                  <button
                    type="button"
                    className="ho-view"
                    title="View Order"
                    onClick={() => openOrderDetails(order)}
                  >
                    <i className="bi bi-arrow-up-right" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredOrders.length === 0 && (
          <div className="ho-empty">
            <i className="bi bi-receipt" />
            Order မတွေ့ပါ။
          </div>
        )}
      </div>

      {showCreateModal && (
        <div
          className="ho-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeCreateModal();
          }}
        >
          <div className="ho-modal">
            <div className="ho-modal-head">
              <div>
                <h2 className="ho-modal-title">Create New Order</h2>
                <p className="ho-modal-subtitle">
                  Customer နှင့် ဝယ်ယူမည့် Product များကို ရွေးချယ်ပါ။
                </p>
              </div>

              <button
                type="button"
                className="ho-close"
                onClick={closeCreateModal}
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>

            <form onSubmit={handleCreateOrder}>
              <div className="ho-create-grid">
                <div className="ho-field">
                  <label>Customer Name *</label>

                  <div className="ho-customer-wrap">
                    <input
                      className="ho-input"
                      type="text"
                      placeholder="Customer name ရိုက်ထည့်ပါ..."
                      value={customerName}
                      onChange={(event) => {
                        setCustomerName(event.target.value);
                        setCustomerSuggestions(true);
                      }}
                      onFocus={() => setCustomerSuggestions(true)}
                      onBlur={() => {
                        setTimeout(
                          () => setCustomerSuggestions(false),
                          150
                        );
                      }}
                      autoComplete="off"
                      required
                    />

                    {customerSuggestions &&
                      customerName.trim() &&
                      matchingCustomers.length > 0 && (
                        <div className="ho-customer-suggestions">
                          {matchingCustomers.map((customer) => (
                            <button
                              type="button"
                              key={customer.id}
                              onMouseDown={(event) => event.preventDefault()}
                              onClick={() => {
                                setCustomerName(customer.name);
                                setCustomerSuggestions(false);
                              }}
                            >
                              <strong>{customer.name}</strong>
                              <span>
                                {customer.phone || 'Existing customer'}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                  </div>

                  <span className="ho-customer-hint">
                    ရှိပြီးသား Customer ကို ရွေးနိုင်သလို နာမည်အသစ်လည်း ရိုက်ထည့်နိုင်ပါတယ်။
                  </span>
                </div>

                <div className="ho-field">
                  <label>Order Date *</label>
                  <input
                    className="ho-input"
                    type="date"
                    value={orderDate}
                    onChange={(event) => setOrderDate(event.target.value)}
                    required
                  />
                </div>
              </div>

              <h3 className="ho-section-title">Order Items</h3>

              <div className="ho-item-head">
                <span>PRODUCT</span>
                <span>QUANTITY</span>
                <span></span>
              </div>

              {items.map((item, index) => (
                <div className="ho-item-row" key={index}>
                  <select
                    className="ho-select"
                    value={item.productId}
                    onChange={(event) =>
                      updateItem(index, 'productId', event.target.value)
                    }
                  >
                    <option value="">Product ရွေးပါ</option>
                    {products.map((product) => (
                      <option
                        key={product.id}
                        value={product.id}
                        disabled={getStock(product) <= 0}
                      >
                        {product.name} — {money(getPrice(product))}
                        {' '}({getStock(product)} in stock)
                      </option>
                    ))}
                  </select>

                  <input
                    className="ho-input"
                    type="number"
                    min="1"
                    step="1"
                    value={item.quantity}
                    onChange={(event) =>
                      updateItem(index, 'quantity', event.target.value)
                    }
                  />

                  <button
                    type="button"
                    className="ho-remove"
                    title="Remove item"
                    onClick={() => removeItemRow(index)}
                  >
                    <i className="bi bi-trash3" />
                  </button>
                </div>
              ))}

              <button
                type="button"
                className="ho-add-item"
                onClick={addItemRow}
              >
                <i className="bi bi-plus-circle" /> Add another product
              </button>

              <div className="ho-total-box">
                <span>Order Total</span>
                <strong>{money(createTotal)}</strong>
              </div>

              <div className="ho-field" style={{ marginTop: 15 }}>
                <label>Notes (Optional)</label>
                <textarea
                  className="ho-textarea"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Order အတွက် မှတ်ချက်..."
                />
              </div>

              {formError && <div className="ho-error">{formError}</div>}

              <div className="ho-modal-actions">
                <button
                  type="button"
                  className="ho-cancel"
                  onClick={closeCreateModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="ho-primary"
                  disabled={saving}
                >
                  <i className="bi bi-check2" />
                  {saving ? 'Saving...' : 'Create Order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedOrder && (
        <div
          className="ho-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeOrderDetails();
          }}
        >
          <div className="ho-modal">
            <div className="ho-modal-head">
              <div>
                <h2 className="ho-modal-title">
                  {selectedOrder.orderNumber}
                </h2>
                <p className="ho-modal-subtitle">
                  {selectedOrder.customerName} · {selectedOrder.orderDate}
                </p>
              </div>

              <button
                type="button"
                className="ho-close"
                onClick={closeOrderDetails}
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>

            <h3 className="ho-section-title" style={{ marginTop: 0 }}>
              Order Items
            </h3>

            <div className="ho-detail-list">
              {(selectedOrder.items ?? []).map((item, index) => (
                <div
                  className="ho-detail-row"
                  key={`${item.productId}-${index}`}
                >
                  <div>
                    <strong>{item.productName}</strong>
                    <div className="ho-detail-muted">
                      {item.quantity} × {money(item.price)}
                    </div>
                  </div>
                  <strong>
                    {money(item.lineTotal ?? item.quantity * item.price)}
                  </strong>
                </div>
              ))}

              <div className="ho-detail-row">
                <strong>Total</strong>
                <strong>{money(getOrderTotal(selectedOrder))}</strong>
              </div>

              <div className="ho-detail-row">
                <span className="ho-detail-muted">Paid Amount</span>
                <strong>{money(getPaidAmount(selectedOrder))}</strong>
              </div>

              <div className="ho-detail-row">
                <span className="ho-detail-muted">Remaining</span>
                <strong>
                  {money(Math.max(
                    0,
                    getOrderTotal(selectedOrder) - getPaidAmount(selectedOrder)
                  ))}
                </strong>
              </div>
            </div>

            {selectedOrder.notes && (
              <div className="ho-note">
                <strong>Notes:</strong> {selectedOrder.notes}
              </div>
            )}

            <div className="ho-status-control">
              <div className="ho-field">
                <label>Order Status</label>
                <select
                  className="ho-select"
                  value={selectedOrder.status ?? 'Pending'}
                  onChange={(event) =>
                    handleDetailStatusChange(event.target.value)
                  }
                >
                  {orderStatuses.map((status) => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>

              <div className="ho-field">
                <label>Payment Status</label>
                <div style={{ display: 'flex', alignItems: 'center', minHeight: 40 }}>
                  <span className={`ho-badge ${statusClass(selectedOrder.paymentStatus)}`}>
                    {selectedOrder.paymentStatus ?? 'Unpaid'}
                  </span>
                </div>
              </div>
            </div>

            <div className="ho-payment-box">
              <h3>Payment Tracking</h3>

              <div className="ho-payment-input-row">
                <input
                  className="ho-input"
                  type="number"
                  min="0"
                  max={getOrderTotal(selectedOrder)}
                  step="1"
                  value={paymentInput}
                  onChange={(event) => setPaymentInput(event.target.value)}
                  placeholder="Amount received (Ks)"
                />

                <button
                  type="button"
                  className="ho-primary"
                  onClick={() => savePayment(selectedOrder)}
                >
                  Update Payment
                </button>
              </div>

              {paymentError && (
                <div className="ho-error">{paymentError}</div>
              )}

              <div className="ho-note">
                ရရှိထားသော ငွေပမာဏအလိုက် Payment Status ကို အလိုအလျောက် သတ်မှတ်မည်။
              </div>

              {selectedOrder.paymentStatus !== 'Refunded' && (
                <button
                  type="button"
                  className="ho-add-item"
                  style={{ color: '#b65e6a', marginTop: 8 }}
                  onClick={() => markRefunded(selectedOrder)}
                >
                  Mark as Refunded
                </button>
              )}
            </div>

            <div className="ho-modal-actions">
              <button
                type="button"
                className="ho-cancel"
                onClick={closeOrderDetails}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

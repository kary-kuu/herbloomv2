
import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../context/AppContext';

const money = (value) =>
  `${new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)} Ks`;

const today = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getDate = (record) =>
  record?.date || record?.orderDate || record?.purchaseDate || '';

const getOrderTotal = (order) =>
  Number(order?.total ?? order?.grandTotal ?? order?.subtotal ?? 0);

const getPaidAmount = (record, total) => {
  if (record?.paidAmount !== undefined && record?.paidAmount !== null) {
    return Math.max(0, Number(record.paidAmount) || 0);
  }

  if (
    ['paid', 'completed'].includes(
      String(record?.paymentStatus || '').toLowerCase()
    )
  ) {
    return total;
  }

  return 0;
};

const getOrderCost = (order) =>
  (order?.items || []).reduce((sum, item) => {
    const quantity = Number(item?.quantity) || 0;
    const unitCost = Number(
      item?.cost ?? item?.unitCost ?? item?.costPrice ?? 0
    );

    return sum + quantity * unitCost;
  }, 0);

const isCompletedOrder = (order) =>
  ['delivered', 'completed'].includes(
    String(order?.status || '').toLowerCase()
  );

const categories = [
  'Packaging',
  'Delivery',
  'Marketing',
  'Utilities',
  'Rent',
  'Equipment',
  'Transportation',
  'Internet & Phone',
  'Other',
];

const emptyExpense = {
  description: '',
  category: 'Other',
  amount: '',
  paidAmount: '',
  date: today(),
  paymentMethod: 'Cash',
  notes: '',
};

const styles = `
.finance-page {
  width: 100%;
  max-width: 1500px;
  margin: 0 auto;
  padding: 26px 28px 40px;
  color: #302b3d;
  font-family: inherit;
}
.finance-page * { box-sizing: border-box; }
.finance-page button,
.finance-page input,
.finance-page select,
.finance-page textarea { font: inherit; }
.finance-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
}
.finance-eyebrow {
  color: #8b79a8;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1.3px;
  text-transform: uppercase;
  margin-bottom: 7px;
}
.finance-title {
  margin: 0;
  font-size: 25px;
  line-height: 1.25;
  font-weight: 750;
  letter-spacing: -.6px;
  color: #30283d;
}
.finance-subtitle {
  margin: 7px 0 0;
  color: #898293;
  font-size: 13px;
  line-height: 1.6;
}
.finance-primary {
  border: 0;
  border-radius: 9px;
  padding: 11px 16px;
  color: #fff;
  background: #8066a5;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition: background .2s, transform .2s;
}
.finance-primary:hover { background: #6d548f; transform: translateY(-1px); }
.finance-secondary {
  border: 1px solid #e8e2ee;
  background: #fff;
  color: #62566f;
  border-radius: 8px;
  padding: 9px 13px;
  font-size: 12px;
  font-weight: 650;
  cursor: pointer;
}
.finance-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 20px;
}
.finance-stat {
  min-width: 0;
  background: #fff;
  border: 1px solid #eeeaf2;
  border-radius: 13px;
  padding: 17px 18px;
  box-shadow: 0 3px 12px rgba(49, 36, 65, .025);
}
.finance-stat-label {
  color: #898293;
  font-size: 11px;
  font-weight: 650;
  margin-bottom: 12px;
}
.finance-stat-value {
  color: #342b42;
  font-size: clamp(17px, 2vw, 23px);
  line-height: 1.2;
  font-weight: 750;
  overflow-wrap: anywhere;
}
.finance-stat-note {
  color: #a29aaa;
  font-size: 10px;
  margin-top: 8px;
  line-height: 1.6;
}
.finance-stat-icon {
  width: 29px;
  height: 29px;
  display: grid;
  place-items: center;
  border-radius: 9px;
  margin-bottom: 12px;
  font-size: 14px;
  background: #f1edf6;
  color: #8066a5;
}
.finance-stat.income .finance-stat-icon { background: #eaf5ee; color: #528a67; }
.finance-stat.expense .finance-stat-icon { background: #fbefef; color: #b86c6c; }
.finance-stat.profit .finance-stat-icon { background: #f0edf8; color: #8066a5; }
.finance-stat.cash .finance-stat-icon { background: #edf3f8; color: #6689a6; }
.finance-main-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(270px, .85fr);
  gap: 16px;
  margin-bottom: 20px;
}
.finance-panel {
  background: #fff;
  border: 1px solid #eeeaf2;
  border-radius: 13px;
  padding: 19px;
  min-width: 0;
}
.finance-panel-heading {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 18px;
}
.finance-panel-title {
  margin: 0;
  font-size: 14px;
  font-weight: 750;
  color: #3c3349;
}
.finance-panel-description {
  margin: 5px 0 0;
  color: #a098a8;
  font-size: 11px;
  line-height: 1.6;
}
.finance-chart {
  height: 205px;
  display: flex;
  align-items: flex-end;
  gap: 12px;
  padding: 8px 4px 0;
  border-bottom: 1px solid #eeeaf2;
}
.finance-chart-item {
  flex: 1;
  min-width: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  gap: 8px;
}
.finance-bars {
  width: 100%;
  max-width: 42px;
  flex: 1;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 4px;
}
.finance-bar {
  width: 42%;
  min-height: 2px;
  border-radius: 5px 5px 0 0;
}
.finance-bar.revenue { background: #a18bbd; }
.finance-bar.expenses { background: #e6b5b5; }
.finance-chart-label {
  color: #938b9d;
  font-size: 10px;
  padding-bottom: 9px;
}
.finance-legend {
  display: flex;
  gap: 17px;
  margin-top: 15px;
  color: #81798b;
  font-size: 10px;
}
.finance-legend span { display: flex; align-items: center; gap: 6px; }
.finance-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  display: inline-block;
}
.finance-breakdown {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.finance-breakdown-row {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 10px;
  align-items: center;
}
.finance-breakdown-name {
  color: #665e70;
  font-size: 11px;
  font-weight: 600;
}
.finance-breakdown-value {
  color: #443a50;
  font-size: 11px;
  font-weight: 700;
}
.finance-track {
  grid-column: 1 / -1;
  height: 6px;
  background: #f1eef4;
  border-radius: 20px;
  overflow: hidden;
  margin-top: -4px;
}
.finance-track-fill {
  height: 100%;
  border-radius: 20px;
  background: #a18bbd;
}
.finance-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 15px;
}
.finance-toolbar-left {
  display: flex;
  align-items: center;
  gap: 9px;
  flex-wrap: wrap;
}
.finance-filter,
.finance-search {
  height: 36px;
  border: 1px solid #e9e4ee;
  background: #fff;
  border-radius: 8px;
  padding: 0 10px;
  outline: none;
  color: #554b61;
  font-size: 11px;
}
.finance-filter:focus,
.finance-search:focus,
.finance-form-control:focus {
  border-color: #aa96c5;
  box-shadow: 0 0 0 3px rgba(128, 102, 165, .09);
}
.finance-search { width: 210px; }
.finance-table-wrap { overflow-x: auto; }
.finance-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 650px;
}
.finance-table th {
  text-align: left;
  padding: 11px 12px;
  color: #9a92a2;
  font-size: 10px;
  font-weight: 700;
  border-bottom: 1px solid #f0edf3;
  white-space: nowrap;
}
.finance-table td {
  padding: 13px 12px;
  border-bottom: 1px solid #f4f1f6;
  color: #655d70;
  font-size: 11px;
  vertical-align: middle;
}
.finance-table tbody tr:last-child td { border-bottom: 0; }
.finance-table strong { color: #43394f; font-weight: 700; }
.finance-category {
  display: inline-block;
  border-radius: 20px;
  padding: 5px 9px;
  background: #f3eff7;
  color: #8066a5;
  font-size: 10px;
  font-weight: 650;
}
.finance-status {
  display: inline-block;
  border-radius: 20px;
  padding: 5px 9px;
  font-size: 10px;
  font-weight: 650;
}
.finance-status.paid { color: #548665; background: #edf6ef; }
.finance-status.partial { color: #a27b43; background: #faf4e9; }
.finance-status.unpaid { color: #ad6868; background: #fbefef; }
.finance-actions { display: flex; gap: 6px; }
.finance-action {
  border: 1px solid #ebe6f0;
  border-radius: 7px;
  background: #fff;
  color: #746783;
  padding: 6px 9px;
  cursor: pointer;
  font-size: 10px;
}
.finance-action.delete { color: #b56d6d; }
.finance-empty {
  text-align: center;
  padding: 35px 12px;
  color: #a39baa;
  font-size: 12px;
}
.finance-footnote {
  margin-top: 14px;
  color: #9b93a2;
  font-size: 10px;
  line-height: 1.8;
}
.finance-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: rgba(35, 27, 44, .42);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 18px;
}
.finance-modal {
  width: 100%;
  max-width: 510px;
  max-height: 90vh;
  overflow-y: auto;
  background: #fff;
  border-radius: 15px;
  padding: 22px;
  box-shadow: 0 20px 60px rgba(30, 20, 40, .18);
}
.finance-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 19px;
}
.finance-modal-title {
  margin: 0;
  color: #3a3047;
  font-size: 17px;
  font-weight: 750;
}
.finance-modal-subtitle {
  margin: 5px 0 0;
  color: #9a92a2;
  font-size: 11px;
}
.finance-close {
  border: 0;
  background: #f5f2f7;
  color: #756b80;
  border-radius: 8px;
  width: 30px;
  height: 30px;
  cursor: pointer;
  font-size: 17px;
}
.finance-form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 13px;
}
.finance-form-group { min-width: 0; }
.finance-form-group.full { grid-column: 1 / -1; }
.finance-form-label {
  display: block;
  margin-bottom: 6px;
  color: #655b70;
  font-size: 11px;
  font-weight: 700;
}
.finance-form-control {
  width: 100%;
  min-height: 38px;
  border: 1px solid #e8e3ed;
  border-radius: 8px;
  padding: 9px 10px;
  background: #fff;
  color: #443a50;
  font-size: 12px;
  outline: none;
}
.finance-form-control.textarea {
  min-height: 75px;
  resize: vertical;
}
.finance-form-hint {
  color: #9d95a5;
  font-size: 10px;
  margin-top: 5px;
}
.finance-form-error {
  color: #b85d5d;
  font-size: 11px;
  margin-top: 11px;
}
.finance-modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 19px;
}
@media (max-width: 1050px) {
  .finance-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .finance-main-grid { grid-template-columns: 1fr; }
}
@media (max-width: 650px) {
  .finance-page { padding: 18px 14px 30px; }
  .finance-header { flex-direction: column; align-items: stretch; }
  .finance-header .finance-primary { align-self: flex-start; }
  .finance-title { font-size: 22px; }
  .finance-stats { gap: 9px; }
  .finance-stat { padding: 13px; }
  .finance-stat-value { font-size: 17px; }
  .finance-panel { padding: 14px; }
  .finance-toolbar { align-items: stretch; }
  .finance-toolbar-left { width: 100%; }
  .finance-search { width: 100%; }
  .finance-filter { flex: 1; }
  .finance-form-grid { grid-template-columns: 1fr; }
  .finance-form-group.full { grid-column: auto; }
  .finance-modal { padding: 17px; }
}
`;

function ExpenseModal({ initialValue, onClose, onSave }) {
  const [form, setForm] = useState(() => ({
    ...emptyExpense,
    ...initialValue,
    paidAmount:
      initialValue?.paidAmount ??
      (initialValue?.amount !== undefined ? initialValue.amount : ''),
  }));
  const [error, setError] = useState('');

  const change = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setError('');
  };

  const submit = (event) => {
    event.preventDefault();

    const amount = Number(form.amount);
    const paidAmount =
      form.paidAmount === '' ? amount : Number(form.paidAmount);

    if (!form.description.trim()) {
      setError('အသုံးစရိတ်အကြောင်းအရာ ဖြည့်ပေးပါ။');
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setError('မှန်ကန်တဲ့ ငွေပမာဏ ထည့်ပေးပါ။');
      return;
    }

    if (
      !Number.isFinite(paidAmount) ||
      paidAmount < 0 ||
      paidAmount > amount
    ) {
      setError('ပေးချေပြီးငွေဟာ စုစုပေါင်းငွေထက် မများရပါ။');
      return;
    }

    if (!form.date) {
      setError('ရက်စွဲ ရွေးပေးပါ။');
      return;
    }

    onSave({
      description: form.description.trim(),
      category: form.category,
      amount,
      paidAmount,
      date: form.date,
      paymentMethod: form.paymentMethod,
      notes: form.notes.trim(),
      type: 'expense',
      source: 'manual',
      paymentStatus:
        paidAmount >= amount
          ? 'Paid'
          : paidAmount > 0
            ? 'Partially Paid'
            : 'Unpaid',
    });
  };

  return createPortal(
    <div className="finance-modal-backdrop" onMouseDown={onClose}>
      <div
        className="finance-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="finance-expense-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="finance-modal-header">
          <div>
            <h2 className="finance-modal-title" id="finance-expense-title">
              {initialValue?.id ? 'အသုံးစရိတ် ပြင်ဆင်ရန်' : 'အသုံးစရိတ် အသစ်ထည့်ရန်'}
            </h2>
            <p className="finance-modal-subtitle">
              လုပ်ငန်းအတွက် ကုန်ကျတဲ့ငွေတွေကို မှတ်တမ်းတင်ပါ။
            </p>
          </div>
          <button className="finance-close" onClick={onClose} type="button">
            ×
          </button>
        </div>

        <form onSubmit={submit}>
          <div className="finance-form-grid">
            <div className="finance-form-group full">
              <label className="finance-form-label">အကြောင်းအရာ *</label>
              <input
                className="finance-form-control"
                value={form.description}
                onChange={(e) => change('description', e.target.value)}
                placeholder="ဥပမာ - Packaging ပစ္စည်းဝယ်ယူခြင်း"
                autoFocus
              />
            </div>

            <div className="finance-form-group">
              <label className="finance-form-label">Category *</label>
              <select
                className="finance-form-control"
                value={form.category}
                onChange={(e) => change('category', e.target.value)}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="finance-form-group">
              <label className="finance-form-label">ရက်စွဲ *</label>
              <input
                className="finance-form-control"
                type="date"
                value={form.date}
                onChange={(e) => change('date', e.target.value)}
              />
            </div>

            <div className="finance-form-group">
              <label className="finance-form-label">စုစုပေါင်းငွေ (Ks) *</label>
              <input
                className="finance-form-control"
                type="number"
                min="1"
                step="1"
                value={form.amount}
                onChange={(e) => {
                  const nextAmount = e.target.value;
                  setForm((current) => ({
                    ...current,
                    amount: nextAmount,
                    paidAmount:
                      current.paidAmount === '' ||
                      Number(current.paidAmount) > Number(nextAmount)
                        ? nextAmount
                        : current.paidAmount,
                  }));
                  setError('');
                }}
                placeholder="0"
              />
            </div>

            <div className="finance-form-group">
              <label className="finance-form-label">ပေးချေပြီးငွေ (Ks)</label>
              <input
                className="finance-form-control"
                type="number"
                min="0"
                step="1"
                max={form.amount || undefined}
                value={form.paidAmount}
                onChange={(e) => change('paidAmount', e.target.value)}
                placeholder="0"
              />
              <div className="finance-form-hint">
                မပေးချေရသေးရင် 0 ထည့်ပါ။
              </div>
            </div>

            <div className="finance-form-group">
              <label className="finance-form-label">Payment Method</label>
              <select
                className="finance-form-control"
                value={form.paymentMethod}
                onChange={(e) => change('paymentMethod', e.target.value)}
              >
                <option>Cash</option>
                <option>KBZPay</option>
                <option>WavePay</option>
                <option>Bank Transfer</option>
                <option>Other</option>
              </select>
            </div>

            <div className="finance-form-group full">
              <label className="finance-form-label">မှတ်ချက်</label>
              <textarea
                className="finance-form-control textarea"
                value={form.notes}
                onChange={(e) => change('notes', e.target.value)}
                placeholder="ထပ်မံမှတ်သားလိုတာရှိရင် ရေးနိုင်ပါတယ်..."
              />
            </div>
          </div>

          {error && <div className="finance-form-error">{error}</div>}

          <div className="finance-modal-footer">
            <button
              className="finance-secondary"
              type="button"
              onClick={onClose}
            >
              မလုပ်တော့ပါ
            </button>
            <button className="finance-primary" type="submit">
              သိမ်းဆည်းမည်
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}

export default function Finance() {
  const { data, addRecord, updateRecord, deleteRecord } = useApp();

  const orders = data?.orders || [];
  const transactions = data?.transactions || [];

  const [period, setPeriod] = useState('all');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);

  const expenses = useMemo(
    () =>
      transactions.filter(
        (transaction) =>
          String(transaction?.type || '').toLowerCase() === 'expense' &&
          transaction?.source !== 'purchase'
      ),
    [transactions]
  );

  const purchases = useMemo(
    () =>
      transactions.filter(
        (transaction) =>
          transaction?.source === 'purchase' ||
          transaction?.category === 'Inventory Purchase'
      ),
    [transactions]
  );

  const getPeriodStart = (selectedPeriod) => {
    if (selectedPeriod === 'all') return '';

    const date = new Date();
    if (selectedPeriod === 'month') {
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-01`;
    }

    return `${date.getFullYear()}-01-01`;
  };

  const periodStart = getPeriodStart(period);

  const inPeriod = (record) => {
    if (period === 'all') return true;
    const recordDate = getDate(record);
    return Boolean(recordDate && recordDate >= periodStart);
  };

  const completedOrders = useMemo(
    () => orders.filter(isCompletedOrder),
    [orders]
  );

  const periodOrders = useMemo(
    () => completedOrders.filter(inPeriod),
    [completedOrders, period, periodStart]
  );

  const periodExpenses = useMemo(
    () => expenses.filter(inPeriod),
    [expenses, period, periodStart]
  );

  const periodPurchases = useMemo(
    () => purchases.filter(inPeriod),
    [purchases, period, periodStart]
  );

  const revenue = periodOrders.reduce(
    (sum, order) => sum + getOrderTotal(order),
    0
  );

  const cashReceived = orders
    .filter(inPeriod)
    .reduce((sum, order) => {
      const total = getOrderTotal(order);
      return sum + getPaidAmount(order, total);
    }, 0);

  const operatingExpenses = periodExpenses.reduce(
    (sum, expense) => sum + (Number(expense.amount) || 0),
    0
  );

  const paidOperatingExpenses = periodExpenses.reduce((sum, expense) => {
    const total = Number(expense.amount) || 0;
    return sum + getPaidAmount(expense, total);
  }, 0);

  const purchaseCashOutflow = periodPurchases.reduce((sum, purchase) => {
    const total = Number(purchase.amount ?? purchase.total) || 0;
    return sum + getPaidAmount(purchase, total);
  }, 0);

  const costOfGoodsSold = periodOrders.reduce(
    (sum, order) => sum + getOrderCost(order),
    0
  );

  const grossProfit = revenue - costOfGoodsSold;
  const netProfit = grossProfit - operatingExpenses;
  const cashOutflow = paidOperatingExpenses + purchaseCashOutflow;
  const netCashFlow = cashReceived - cashOutflow;

  const categoryTotals = useMemo(() => {
    const totals = {};

    periodExpenses.forEach((expense) => {
      const category = expense.category || 'Other';
      totals[category] =
        (totals[category] || 0) + (Number(expense.amount) || 0);
    });

    return Object.entries(totals)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);
  }, [periodExpenses]);

  const maxCategoryAmount = Math.max(
    1,
    ...categoryTotals.map((item) => item.amount)
  );

  const monthlyData = useMemo(() => {
    const result = [];

    for (let offset = 5; offset >= 0; offset -= 1) {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - offset);

      const key = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, '0')}`;

      const monthRevenue = completedOrders
        .filter((order) => getDate(order).startsWith(key))
        .reduce((sum, order) => sum + getOrderTotal(order), 0);

      const monthExpense = expenses
        .filter((expense) => getDate(expense).startsWith(key))
        .reduce((sum, expense) => sum + (Number(expense.amount) || 0), 0);

      result.push({
        label: date.toLocaleDateString('en-US', { month: 'short' }),
        revenue: monthRevenue,
        expenses: monthExpense,
      });
    }

    return result;
  }, [completedOrders, expenses]);

  const maxChartValue = Math.max(
    1,
    ...monthlyData.flatMap((item) => [item.revenue, item.expenses])
  );

  const filteredExpenses = useMemo(() => {
    const query = search.trim().toLowerCase();

    return periodExpenses
      .filter((expense) => {
        const matchesCategory =
          categoryFilter === 'all' || expense.category === categoryFilter;

        const matchesSearch =
          !query ||
          String(expense.description || '').toLowerCase().includes(query) ||
          String(expense.category || '').toLowerCase().includes(query);

        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => getDate(b).localeCompare(getDate(a)));
  }, [periodExpenses, search, categoryFilter]);

  const openAddModal = () => {
    setEditingExpense(null);
    setShowModal(true);
  };

  const openEditModal = (expense) => {
    setEditingExpense(expense);
    setShowModal(true);
  };

  const saveExpense = (expenseData) => {
    if (editingExpense?.id) {
      updateRecord('transactions', editingExpense.id, expenseData);
    } else {
      addRecord('transactions', expenseData);
    }

    setShowModal(false);
    setEditingExpense(null);
  };

  const removeExpense = (expense) => {
    const confirmed = window.confirm(
      `"${expense.description || 'ဒီအသုံးစရိတ်'}" ကို ဖျက်မှာ သေချာပါသလား။`
    );

    if (!confirmed) return;
    deleteRecord('transactions', expense.id);
  };

  const formatDate = (date) => {
    if (!date) return '—';

    const parsed = new Date(`${date}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const paymentStatus = (expense) => {
    const total = Number(expense.amount) || 0;
    const paid = getPaidAmount(expense, total);

    if (paid >= total) return 'Paid';
    if (paid > 0) return 'Partial';
    return 'Unpaid';
  };

  return (
    <>
      <style>{styles}</style>

      <main className="finance-page">
        <header className="finance-header">
          <div>
            <div className="finance-eyebrow">Finance & Growth</div>
            <h1 className="finance-title">ငွေကြေးအခြေအနေ</h1>
            <p className="finance-subtitle">
              လုပ်ငန်းရဲ့ ဝင်ငွေ၊ အသုံးစရိတ်နဲ့ ငွေသားစီးဆင်းမှုကို စီမံခန့်ခွဲပါ။
            </p>
          </div>

          <button className="finance-primary" onClick={openAddModal}>
            + အသုံးစရိတ်ထည့်ရန်
          </button>
        </header>

        <section className="finance-stats">
          <div className="finance-stat income">
            <div className="finance-stat-icon">↗</div>
            <div className="finance-stat-label">စုစုပေါင်းရောင်းရငွေ</div>
            <div className="finance-stat-value">{money(revenue)}</div>
            <div className="finance-stat-note">
              ပို့ဆောင်ပြီးသော Order များမှ ရရှိငွေ
            </div>
          </div>

          <div className="finance-stat expense">
            <div className="finance-stat-icon">↙</div>
            <div className="finance-stat-label">လုပ်ငန်းအသုံးစရိတ်</div>
            <div className="finance-stat-value">
              {money(operatingExpenses)}
            </div>
            <div className="finance-stat-note">
              မှတ်တမ်းတင်ထားသော လုပ်ငန်းကုန်ကျစရိတ်
            </div>
          </div>

          <div className="finance-stat profit">
            <div className="finance-stat-icon">◇</div>
            <div className="finance-stat-label">ခန့်မှန်းအသားတင်အမြတ်</div>
            <div className="finance-stat-value">{money(netProfit)}</div>
            <div className="finance-stat-note">
              ရောင်းရငွေ − ကုန်ပစ္စည်းတန်ဖိုး − လုပ်ငန်းအသုံးစရိတ်
            </div>
          </div>

          <div className="finance-stat cash">
            <div className="finance-stat-icon">◷</div>
            <div className="finance-stat-label">အသားတင်ငွေသားစီးဆင်းမှု</div>
            <div className="finance-stat-value">{money(netCashFlow)}</div>
            <div className="finance-stat-note">
              လက်ခံရရှိငွေ − ပေးချေထားသော အသုံးစရိတ်နှင့် ဝယ်ယူမှု
            </div>
          </div>
        </section>

        <div className="finance-toolbar" style={{ marginBottom: 18 }}>
          <div>
            <strong style={{ fontSize: 12, color: '#51465e' }}>
              အချိန်ကာလ ရွေးချယ်ရန်
            </strong>
            <div className="finance-panel-description">
              ရွေးချယ်ထားတဲ့ ကာလအလိုက် Finance အချက်အလက်တွေ ပြောင်းလဲပြသပေးပါမယ်။
            </div>
          </div>

          <div className="finance-toolbar-left">
            <select
              className="finance-filter"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              aria-label="Financial period"
            >
              <option value="all">ကာလအားလုံး</option>
              <option value="month">ဒီလ</option>
              <option value="year">ဒီနှစ်</option>
            </select>
          </div>
        </div>

        <section className="finance-main-grid">
          <div className="finance-panel">
            <div className="finance-panel-heading">
              <div>
                <h2 className="finance-panel-title">
                  ဝင်ငွေနှင့် အသုံးစရိတ်
                </h2>
                <p className="finance-panel-description">
                  ပြီးခဲ့တဲ့ ၆ လအတွင်း လစဉ်ဝင်ငွေနဲ့ အသုံးစရိတ် နှိုင်းယှဉ်ချက်
                </p>
              </div>
            </div>

            <div className="finance-chart">
              {monthlyData.map((item) => (
                <div className="finance-chart-item" key={item.label}>
                  <div className="finance-bars">
                    <div
                      className="finance-bar revenue"
                      title={`Revenue: ${money(item.revenue)}`}
                      style={{
                        height: `${(item.revenue / maxChartValue) * 100}%`,
                      }}
                    />
                    <div
                      className="finance-bar expenses"
                      title={`Expenses: ${money(item.expenses)}`}
                      style={{
                        height: `${(item.expenses / maxChartValue) * 100}%`,
                      }}
                    />
                  </div>
                  <div className="finance-chart-label">{item.label}</div>
                </div>
              ))}
            </div>

            <div className="finance-legend">
              <span>
                <i className="finance-dot" style={{ background: '#a18bbd' }} />
                Revenue (ရောင်းရငွေ)
              </span>
              <span>
                <i className="finance-dot" style={{ background: '#e6b5b5' }} />
                Expenses (အသုံးစရိတ်)
              </span>
            </div>
          </div>

          <div className="finance-panel">
            <div className="finance-panel-heading">
              <div>
                <h2 className="finance-panel-title">အသုံးစရိတ် အမျိုးအစားများ</h2>
                <p className="finance-panel-description">
                  Category အလိုက် ကုန်ကျငွေ ခွဲခြမ်းပြသချက်
                </p>
              </div>
            </div>

            {categoryTotals.length > 0 ? (
              <div className="finance-breakdown">
                {categoryTotals.slice(0, 6).map((item) => (
                  <div className="finance-breakdown-row" key={item.category}>
                    <div className="finance-breakdown-name">
                      {item.category}
                    </div>
                    <div className="finance-breakdown-value">
                      {money(item.amount)}
                    </div>
                    <div className="finance-track">
                      <div
                        className="finance-track-fill"
                        style={{
                          width: `${(item.amount / maxCategoryAmount) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="finance-empty">
                ဒီကာလအတွက် အသုံးစရိတ်မှတ်တမ်း မရှိသေးပါ။
              </div>
            )}
          </div>
        </section>

        <section className="finance-panel">
          <div className="finance-panel-heading">
            <div>
              <h2 className="finance-panel-title">အသုံးစရိတ် စီမံခန့်ခွဲမှု</h2>
              <p className="finance-panel-description">
                နေ့စဉ်လုပ်ငန်းကုန်ကျစရိတ်တွေကို မှတ်တမ်းတင်ပြီး စီမံနိုင်ပါတယ်။
              </p>
            </div>
            <button className="finance-primary" onClick={openAddModal}>
              + အသုံးစရိတ်ထည့်ရန်
            </button>
          </div>

          <div className="finance-toolbar">
            <div className="finance-toolbar-left">
              <input
                className="finance-search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="အသုံးစရိတ် ရှာဖွေရန်..."
                aria-label="Search expenses"
              />

              <select
                className="finance-filter"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter by category"
              >
                <option value="all">Category အားလုံး</option>
                {categories.map((category) => (
                  <option value={category} key={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <span style={{ color: '#9a92a2', fontSize: 11 }}>
              မှတ်တမ်း {filteredExpenses.length} ခု
            </span>
          </div>

          <div className="finance-table-wrap">
            <table className="finance-table">
              <thead>
                <tr>
                  <th>အကြောင်းအရာ</th>
                  <th>CATEGORY</th>
                  <th>ရက်စွဲ</th>
                  <th>စုစုပေါင်း</th>
                  <th>ပေးချေပြီး</th>
                  <th>အခြေအနေ</th>
                  <th>လုပ်ဆောင်ချက်</th>
                </tr>
              </thead>

              <tbody>
                {filteredExpenses.map((expense) => {
                  const total = Number(expense.amount) || 0;
                  const paid = getPaidAmount(expense, total);
                  const status = paymentStatus(expense);

                  return (
                    <tr key={expense.id}>
                      <td>
                        <strong>
                          {expense.description || 'အမည်မသိအသုံးစရိတ်'}
                        </strong>
                        {expense.notes && (
                          <div
                            style={{
                              color: '#a39baa',
                              fontSize: 10,
                              marginTop: 4,
                            }}
                          >
                            {expense.notes}
                          </div>
                        )}
                      </td>
                      <td>
                        <span className="finance-category">
                          {expense.category || 'Other'}
                        </span>
                      </td>
                      <td>{formatDate(getDate(expense))}</td>
                      <td><strong>{money(total)}</strong></td>
                      <td>{money(paid)}</td>
                      <td>
                        <span
                          className={`finance-status ${
                            status === 'Paid'
                              ? 'paid'
                              : status === 'Partial'
                                ? 'partial'
                                : 'unpaid'
                          }`}
                        >
                          {status === 'Paid'
                            ? 'Paid'
                            : status === 'Partial'
                              ? 'Partial'
                              : 'Unpaid'}
                        </span>
                      </td>
                      <td>
                        <div className="finance-actions">
                          <button
                            className="finance-action"
                            onClick={() => openEditModal(expense)}
                            type="button"
                          >
                            ပြင်ရန်
                          </button>
                          <button
                            className="finance-action delete"
                            onClick={() => removeExpense(expense)}
                            type="button"
                          >
                            ဖျက်ရန်
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filteredExpenses.length === 0 && (
                  <tr>
                    <td colSpan="7">
                      <div className="finance-empty">
                        အသုံးစရိတ်မှတ်တမ်း မတွေ့ပါ။ အသုံးစရိတ်အသစ် ထည့်နိုင်ပါတယ်။
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="finance-panel" style={{ marginTop: 16 }}>
          <div className="finance-panel-heading">
            <div>
              <h2 className="finance-panel-title">Cash Flow အကျဉ်းချုပ်</h2>
              <p className="finance-panel-description">
                အမှန်တကယ် လက်ခံရရှိပြီး ပေးချေထားတဲ့ ငွေကြေးမှတ်တမ်းများ
              </p>
            </div>
          </div>

          <div className="finance-stats" style={{ marginBottom: 0 }}>
            <div className="finance-stat income">
              <div className="finance-stat-label">Customer Payments Received</div>
              <div className="finance-stat-value">{money(cashReceived)}</div>
              <div className="finance-stat-note">Customer များထံမှ ရရှိငွေ</div>
            </div>

            <div className="finance-stat expense">
              <div className="finance-stat-label">Expense Payments</div>
              <div className="finance-stat-value">
                {money(paidOperatingExpenses)}
              </div>
              <div className="finance-stat-note">လုပ်ငန်းအသုံးစရိတ် ပေးချေမှု</div>
            </div>

            <div className="finance-stat expense">
              <div className="finance-stat-label">Purchase Payments</div>
              <div className="finance-stat-value">
                {money(purchaseCashOutflow)}
              </div>
              <div className="finance-stat-note">Supplier များထံ ပေးချေမှု</div>
            </div>

            <div className="finance-stat cash">
              <div className="finance-stat-label">Total Cash Outflow</div>
              <div className="finance-stat-value">{money(cashOutflow)}</div>
              <div className="finance-stat-note">စုစုပေါင်း ထွက်ငွေ</div>
            </div>
          </div>
        </section>

        <p className="finance-footnote">
          မှတ်ချက် - Finance တွက်ချက်မှုများသည် HerBloom ထဲတွင် သိမ်းဆည်းထားသော
          Data များကို အခြေခံထားပါသည်။ Revenue တွင် Delivered နှင့် Completed
          Order များကိုသာ ထည့်တွက်ထားပါသည်။ Net Profit သည် Product Cost နှင့်
          Operating Expenses မှတ်တမ်းများအပေါ် မူတည်သော ခန့်မှန်းတန်ဖိုးဖြစ်သည်။
          Product Cost များ မပြည့်စုံပါက အမြတ်တွက်ချက်မှုလည်း မပြည့်စုံနိုင်ပါ။
          Purchase Payment များကို Cash Flow တွင်သာ ထည့်တွက်ထားပြီး
          Operating Expenses အဖြစ် ထပ်မံမတွက်ထားပါ။
        </p>
      </main>

      {showModal && (
        <ExpenseModal
          initialValue={editingExpense}
          onClose={() => {
            setShowModal(false);
            setEditingExpense(null);
          }}
          onSave={saveExpense}
        />
      )}
    </>
  );
}


import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';

const money = (value) =>
  new Intl.NumberFormat('en-US').format(Number(value) || 0) + ' Ks';

const getTotal = (order) =>
  Number(
    order?.grandTotal ??
    order?.total ??
    order?.subtotal ??
    order?.amount ??
    0
  );

const getCustomerName = (order) =>
  order?.customerName ||
  order?.customer?.name ||
  (typeof order?.customer === 'string' ? order.customer : '') ||
  order?.name ||
  'အမည်မသိ Customer';

const getPaid = (order) => {
  const total = getTotal(order);
  const status = String(order?.paymentStatus || '').toLowerCase();

  if (order?.paidAmount !== undefined && order?.paidAmount !== null) {
    return Math.min(total, Math.max(0, Number(order.paidAmount) || 0));
  }

  if (['paid', 'completed', 'complete', 'fully paid'].includes(status)) {
    return total;
  }

  return 0;
};

const getDate = (order) =>
  order?.orderDate || order?.date || order?.createdAt || '';

const formatDate = (value) => {
  if (!value) return 'ရက်စွဲမရှိ';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'ရက်စွဲမရှိ';

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export default function Reports() {
  const { data } = useApp();

  const orders = data?.orders || [];
  const customers = data?.customers || [];

  const [activeTab, setActiveTab] = useState('payments');
  const [search, setSearch] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [selectedCustomer, setSelectedCustomer] = useState('');

  const paymentRecords = useMemo(() => {
    return orders
      .map((order) => {
        const total = getTotal(order);
        const paid = getPaid(order);
        const outstanding = Math.max(0, total - paid);

        let status = 'unpaid';

        if (total > 0 && outstanding <= 0) {
          status = 'paid';
        } else if (paid > 0) {
          status = 'partial';
        }

        return {
          id: order.id,
          customer: getCustomerName(order),
          customerId: order.customerId || order.customer?.id || '',
          date: getDate(order),
          total,
          paid,
          outstanding,
          status,
        };
      })
      .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
  }, [orders]);

  const summary = useMemo(
    () =>
      paymentRecords.reduce(
        (result, record) => ({
          total: result.total + record.total,
          paid: result.paid + record.paid,
          outstanding: result.outstanding + record.outstanding,
        }),
        { total: 0, paid: 0, outstanding: 0 }
      ),
    [paymentRecords]
  );

  const filteredPayments = paymentRecords.filter((record) => {
    const matchesSearch =
      record.customer.toLowerCase().includes(search.toLowerCase()) ||
      String(record.id || '').toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      paymentFilter === 'all' || record.status === paymentFilter;

    return matchesSearch && matchesStatus;
  });

  const customerOptions = useMemo(() => {
    const map = new Map();

    customers.forEach((customer) => {
      const name =
        customer.name ||
        customer.customerName ||
        customer.fullName ||
        '';

      if (!name) return;

      const id = String(customer.id || name);

      map.set(id, {
        id,
        name,
        phone: customer.phone || customer.phoneNumber || '',
      });
    });

    paymentRecords.forEach((record) => {
      const id = String(record.customerId || record.customer);

      if (!map.has(id)) {
        map.set(id, {
          id,
          name: record.customer,
          phone: '',
        });
      }
    });

    return Array.from(map.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, [customers, paymentRecords]);

  const selectedInfo = customerOptions.find(
    (customer) => customer.id === selectedCustomer
  );

  const customerRecords = useMemo(() => {
    if (!selectedInfo) return [];

    return paymentRecords
      .filter(
        (record) =>
          (record.customerId &&
            String(record.customerId) === String(selectedInfo.id)) ||
          record.customer === selectedInfo.name
      )
      .sort((a, b) => new Date(a.date || 0) - new Date(b.date || 0));
  }, [paymentRecords, selectedInfo]);

  const customerSummary = customerRecords.reduce(
    (result, record) => ({
      total: result.total + record.total,
      paid: result.paid + record.paid,
      outstanding: result.outstanding + record.outstanding,
    }),
    { total: 0, paid: 0, outstanding: 0 }
  );

  const statusLabel = {
    paid: 'ငွေပေးပြီး',
    partial: 'တစ်စိတ်တစ်ပိုင်းပေးပြီး',
    unpaid: 'ငွေမပေးရသေး',
  };

  return (
    <div className="reports-page">
      <style>{`
        .reports-page {
          width: 100%;
          max-width: 1500px;
          margin: 0 auto;
          padding: 28px 32px 48px;
          color: #302b3d;
        }

        .reports-header { margin-bottom: 25px; }
        .reports-label {
          color: #8b78b8;
          font-size: 11px;
          font-weight: 750;
          letter-spacing: 1px;
          margin-bottom: 8px;
        }
        .reports-header h1 {
          font-size: 25px;
          font-weight: 750;
          margin: 0 0 7px;
        }
        .reports-header p {
          margin: 0;
          color: #898397;
          font-size: 14px;
          line-height: 1.7;
        }

        .reports-summary {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
          margin-bottom: 27px;
        }
        .reports-stat {
          background: #fff;
          border: 1px solid #eeeaf4;
          border-radius: 15px;
          padding: 20px;
          min-width: 0;
        }
        .reports-stat-label {
          font-size: 13px;
          color: #817b8d;
          font-weight: 600;
          margin-bottom: 13px;
        }
        .reports-stat-value {
          font-size: clamp(19px, 2vw, 25px);
          font-weight: 750;
          overflow-wrap: anywhere;
        }
        .reports-stat-note {
          font-size: 12px;
          color: #a19aaa;
          margin-top: 7px;
        }

        .reports-tabs {
          display: flex;
          gap: 8px;
          border-bottom: 1px solid #eeeaf3;
          margin-bottom: 22px;
          overflow-x: auto;
        }
        .reports-tab {
          background: transparent;
          border: 0;
          border-bottom: 2px solid transparent;
          color: #898397;
          padding: 12px 15px;
          white-space: nowrap;
          font-size: 13px;
          font-weight: 650;
          cursor: pointer;
          margin-bottom: -1px;
        }
        .reports-tab.active {
          color: #755eaa;
          border-bottom-color: #8b75bd;
        }

        .reports-panel {
          background: #fff;
          border: 1px solid #eeeaf4;
          border-radius: 16px;
          padding: 22px;
        }
        .reports-panel-heading {
          margin-bottom: 20px;
        }
        .reports-panel-heading h2 {
          font-size: 16px;
          font-weight: 750;
          margin: 0 0 6px;
        }
        .reports-panel-heading p {
          color: #928c9e;
          font-size: 12px;
          margin: 0;
          line-height: 1.6;
        }

        .reports-controls {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 17px;
        }
        .reports-input, .reports-select {
          min-height: 42px;
          border: 1px solid #e9e5ef;
          border-radius: 9px;
          padding: 0 12px;
          background: #fff;
          color: #494354;
          outline: none;
          font-size: 13px;
        }
        .reports-input {
          flex: 1;
          min-width: 190px;
        }
        .reports-select { min-width: 180px; }
        .reports-input:focus, .reports-select:focus {
          border-color: #a795ce;
          box-shadow: 0 0 0 3px #f4f0fa;
        }

        .reports-table-wrap {
          width: 100%;
          overflow-x: auto;
        }
        .reports-table {
          width: 100%;
          border-collapse: collapse;
          min-width: 650px;
        }
        .reports-table th {
          text-align: left;
          color: #9690a1;
          font-size: 11px;
          font-weight: 700;
          padding: 13px;
          background: #faf9fc;
          white-space: nowrap;
        }
        .reports-table td {
          padding: 15px 13px;
          border-bottom: 1px solid #f1eef5;
          font-size: 13px;
          color: #514b5d;
          white-space: nowrap;
        }
        .reports-table tr:last-child td { border-bottom: 0; }
        .reports-table .primary-cell {
          color: #393344;
          font-weight: 650;
        }

        .reports-status {
          display: inline-flex;
          padding: 5px 9px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 700;
        }
        .reports-status.paid {
          color: #43866b;
          background: #eaf6ef;
        }
        .reports-status.partial {
          color: #a87932;
          background: #fff5e5;
        }
        .reports-status.unpaid {
          color: #b45f6a;
          background: #fff0f1;
        }

        .reports-empty {
          text-align: center;
          padding: 45px 15px;
          color: #9992a4;
          font-size: 13px;
          line-height: 1.8;
        }
        .reports-empty-icon {
          font-size: 27px;
          margin-bottom: 10px;
        }

        .reports-customer-card {
          background: #faf9fc;
          border: 1px solid #eeeaf4;
          border-radius: 13px;
          padding: 20px;
          margin: 18px 0 25px;
        }
        .reports-customer-name {
          font-size: 17px;
          font-weight: 750;
          margin-bottom: 4px;
        }
        .reports-customer-phone {
          font-size: 12px;
          color: #9690a1;
        }
        .reports-customer-totals {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px;
          margin-top: 19px;
        }
        .reports-customer-total {
          background: #fff;
          border-radius: 10px;
          padding: 14px;
          min-width: 0;
        }
        .reports-customer-total span {
          display: block;
          color: #928c9e;
          font-size: 11px;
          margin-bottom: 8px;
        }
        .reports-customer-total strong {
          font-size: 15px;
          overflow-wrap: anywhere;
        }

        @media (max-width: 900px) {
          .reports-page { padding: 22px 20px 40px; }
          .reports-summary { gap: 11px; }
          .reports-stat { padding: 16px; }
        }
        @media (max-width: 620px) {
          .reports-page { padding: 18px 14px 32px; }
          .reports-header h1 { font-size: 21px; }
          .reports-summary { grid-template-columns: 1fr; }
          .reports-stat { padding: 16px 17px; }
          .reports-panel { padding: 16px 13px; }
          .reports-customer-totals { grid-template-columns: 1fr; }
          .reports-controls { flex-direction: column; }
          .reports-input, .reports-select { width: 100%; }
        }
      `}</style>

      <header className="reports-header">
        <div className="reports-label">လုပ်ငန်းမှတ်တမ်းများ</div>
        <h1>စာရင်းမှတ်တမ်းဌာန</h1>
        <p>
          Customer များရဲ့ ငွေပေးချေမှုနဲ့ ဝယ်ယူမှုမှတ်တမ်းတွေကို
          တစ်နေရာတည်းမှာ စီမံကြည့်ရှုနိုင်ပါတယ်။
        </p>
      </header>

      <div className="reports-summary">
        <div className="reports-stat">
          <div className="reports-stat-label">စုစုပေါင်း ရောင်းချငွေ</div>
          <div className="reports-stat-value">{money(summary.total)}</div>
          <div className="reports-stat-note">မှတ်တမ်းတင်ထားသော Order များ</div>
        </div>

        <div className="reports-stat">
          <div className="reports-stat-label">လက်ခံရရှိပြီးငွေ</div>
          <div className="reports-stat-value">{money(summary.paid)}</div>
          <div className="reports-stat-note">Customer များထံမှ ရရှိထားသောငွေ</div>
        </div>

        <div className="reports-stat">
          <div className="reports-stat-label">မရရှိသေးသောငွေ</div>
          <div className="reports-stat-value">{money(summary.outstanding)}</div>
          <div className="reports-stat-note">ကောက်ခံရန် ကျန်ရှိနေသောငွေ</div>
        </div>
      </div>

      <div className="reports-tabs">
        <button
          className={`reports-tab ${activeTab === 'payments' ? 'active' : ''}`}
          onClick={() => setActiveTab('payments')}
        >
          ငွေပေးချေမှုမှတ်တမ်း
        </button>

        <button
          className={`reports-tab ${activeTab === 'customers' ? 'active' : ''}`}
          onClick={() => setActiveTab('customers')}
        >
          Customer စာရင်းရှင်းတမ်း
        </button>
      </div>

      {activeTab === 'payments' && (
        <section className="reports-panel">
          <div className="reports-panel-heading">
            <h2>ငွေပေးချေမှုမှတ်တမ်း</h2>
            <p>
              Order တစ်ခုချင်းစီအလိုက် ရရှိပြီးငွေနဲ့ ကျန်ရှိငွေကို ကြည့်နိုင်ပါတယ်။
            </p>
          </div>

          <div className="reports-controls">
            <input
              className="reports-input"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Customer အမည် သို့မဟုတ် Order ID ရှာရန်..."
            />

            <select
              className="reports-select"
              value={paymentFilter}
              onChange={(event) => setPaymentFilter(event.target.value)}
            >
              <option value="all">ငွေပေးချေမှု အားလုံး</option>
              <option value="paid">ငွေအပြည့်ပေးပြီး</option>
              <option value="partial">တစ်စိတ်တစ်ပိုင်းပေးပြီး</option>
              <option value="unpaid">ငွေမပေးရသေး</option>
            </select>
          </div>

          <div className="reports-table-wrap">
            <table className="reports-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>ရက်စွဲ</th>
                  <th>စုစုပေါင်း</th>
                  <th>ပေးပြီးငွေ</th>
                  <th>ကျန်ငွေ</th>
                  <th>အခြေအနေ</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map((record, index) => (
                  <tr key={record.id || index}>
                    <td className="primary-cell">{record.id || '—'}</td>
                    <td className="primary-cell">{record.customer}</td>
                    <td>{formatDate(record.date)}</td>
                    <td>{money(record.total)}</td>
                    <td>{money(record.paid)}</td>
                    <td>{money(record.outstanding)}</td>
                    <td>
                      <span className={`reports-status ${record.status}`}>
                        {statusLabel[record.status]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredPayments.length === 0 && (
              <div className="reports-empty">
                <div className="reports-empty-icon">▤</div>
                ကိုက်ညီတဲ့ ငွေပေးချေမှုမှတ်တမ်း မရှိသေးပါ။
              </div>
            )}
          </div>
        </section>
      )}

      {activeTab === 'customers' && (
        <section className="reports-panel">
          <div className="reports-panel-heading">
            <h2>Customer စာရင်းရှင်းတမ်း</h2>
            <p>
              Customer တစ်ဦးချင်းစီရဲ့ ဝယ်ယူမှုနဲ့ ငွေပေးချေမှုမှတ်တမ်းကို ကြည့်နိုင်ပါတယ်။
            </p>
          </div>

          <div className="reports-controls">
            <select
              className="reports-select"
              style={{ flex: 1, minWidth: 220 }}
              value={selectedCustomer}
              onChange={(event) => setSelectedCustomer(event.target.value)}
            >
              <option value="">Customer တစ်ဦး ရွေးချယ်ပါ</option>
              {customerOptions.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name}
                </option>
              ))}
            </select>
          </div>

          {!selectedCustomer ? (
            <div className="reports-empty">
              <div className="reports-empty-icon">♙</div>
              စာရင်းကြည့်လိုတဲ့ Customer ကို အပေါ်ကနေ ရွေးချယ်ပါ။
            </div>
          ) : (
            <>
              <div className="reports-customer-card">
                <div className="reports-customer-name">
                  {selectedInfo?.name}
                </div>
                <div className="reports-customer-phone">
                  {selectedInfo?.phone || 'ဖုန်းနံပါတ် မရှိသေးပါ'}
                </div>

                <div className="reports-customer-totals">
                  <div className="reports-customer-total">
                    <span>စုစုပေါင်း ဝယ်ယူငွေ</span>
                    <strong>{money(customerSummary.total)}</strong>
                  </div>
                  <div className="reports-customer-total">
                    <span>ပေးချေပြီးငွေ</span>
                    <strong>{money(customerSummary.paid)}</strong>
                  </div>
                  <div className="reports-customer-total">
                    <span>ပေးရန်ကျန်ငွေ</span>
                    <strong>{money(customerSummary.outstanding)}</strong>
                  </div>
                </div>
              </div>

              <div className="reports-panel-heading">
                <h2>ဝယ်ယူမှုမှတ်တမ်း</h2>
                <p>ရွေးချယ်ထားတဲ့ Customer ရဲ့ Order များ</p>
              </div>

              <div className="reports-table-wrap">
                <table className="reports-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>ရက်စွဲ</th>
                      <th>စုစုပေါင်း</th>
                      <th>ပေးပြီးငွေ</th>
                      <th>ကျန်ငွေ</th>
                      <th>အခြေအနေ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customerRecords.map((record, index) => (
                      <tr key={record.id || index}>
                        <td className="primary-cell">{record.id || '—'}</td>
                        <td>{formatDate(record.date)}</td>
                        <td>{money(record.total)}</td>
                        <td>{money(record.paid)}</td>
                        <td>{money(record.outstanding)}</td>
                        <td>
                          <span className={`reports-status ${record.status}`}>
                            {statusLabel[record.status]}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {customerRecords.length === 0 && (
                  <div className="reports-empty">
                    ဒီ Customer အတွက် Order မှတ်တမ်း မရှိသေးပါ။
                  </div>
                )}
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}

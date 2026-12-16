
import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';

const money = (value) =>
  `${new Intl.NumberFormat('en-US').format(Number(value) || 0)} Ks`;

const emptyForm = {
  name: '',
  phone: '',
  email: '',
  address: '',
  notes: '',
};

export default function Customers() {
  const { data, addRecord, updateRecord, deleteRecord } = useApp();

  const customers = data?.customers ?? [];
  const orders = data?.orders ?? [];

  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  const getCustomerOrders = (customer) =>
    orders.filter((order) => {
      if (order.customerId && customer.id) {
        return order.customerId === customer.id;
      }

      return (
        !order.customerId &&
        String(order.customerName ?? '').trim().toLowerCase() ===
          String(customer.name ?? '').trim().toLowerCase()
      );
    });

  const customerStats = useMemo(() => {
    const activeOrders = orders.filter(
      (order) => order.status !== 'Cancelled'
    );

    return {
      total: customers.length,
      withOrders: customers.filter((customer) =>
        orders.some(
          (order) =>
            order.customerId === customer.id ||
            (
              !order.customerId &&
              String(order.customerName ?? '').trim().toLowerCase() ===
                String(customer.name ?? '').trim().toLowerCase()
            )
        )
      ).length,
      totalSales: activeOrders.reduce(
        (sum, order) => sum + Number(order.total ?? order.subtotal ?? 0),
        0
      ),
    };
  }, [customers, orders]);

  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return [...customers]
      .filter((customer) => {
        return (
          String(customer.name ?? '').toLowerCase().includes(query) ||
          String(customer.phone ?? '').toLowerCase().includes(query) ||
          String(customer.email ?? '').toLowerCase().includes(query)
        );
      })
      .sort((a, b) =>
        String(a.name ?? '').localeCompare(String(b.name ?? ''))
      );
  }, [customers, search]);

  function openCreateModal() {
    setEditingCustomer(null);
    setForm(emptyForm);
    setError('');
    setShowModal(true);
  }

  function openEditModal(customer) {
    setEditingCustomer(customer);
    setForm({
      name: customer.name ?? '',
      phone: customer.phone ?? '',
      email: customer.email ?? '',
      address: customer.address ?? '',
      notes: customer.notes ?? '',
    });
    setError('');
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setEditingCustomer(null);
    setForm(emptyForm);
    setError('');
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const cleanName = form.name.trim();

    if (!cleanName) {
      setError('Customer name ဖြည့်သွင်းပါ။');
      return;
    }

    const duplicate = customers.find(
      (customer) =>
        String(customer.name ?? '').trim().toLowerCase() ===
          cleanName.toLowerCase() &&
        customer.id !== editingCustomer?.id
    );

    if (duplicate) {
      setError('ဒီ Customer နာမည်နဲ့ Record ရှိပြီးသားပါ။');
      return;
    }

    const customerData = {
      name: cleanName,
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
      notes: form.notes.trim(),
    };

    if (editingCustomer) {
      updateRecord('customers', editingCustomer.id, customerData);
    } else {
      addRecord('customers', {
        ...customerData,
        totalOrders: 0,
      });
    }

    closeModal();
  }

  function handleDelete(customer) {
    const linkedOrders = getCustomerOrders(customer);

    if (linkedOrders.length > 0) {
      window.alert(
        'ဒီ Customer မှာ Order History ရှိနေတဲ့အတွက် မဖျက်နိုင်ပါ။ Historical Records မပျောက်စေရန် Customer ကို ဆက်လက်ထိန်းသိမ်းထားပါ။'
      );
      return;
    }

    if (
      !window.confirm(
        `${customer.name} ကို Customers List မှ ဖျက်မှာ သေချာပါသလား။`
      )
    ) {
      return;
    }

    deleteRecord('customers', customer.id);
    setSelectedCustomer(null);
  }

  function getCustomerTotal(customer) {
    return getCustomerOrders(customer)
      .filter((order) => order.status !== 'Cancelled')
      .reduce(
        (sum, order) =>
          sum + Number(order.total ?? order.subtotal ?? 0),
        0
      );
  }

  function getInitials(name) {
    return String(name ?? '?')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');
  }

  return (
    <div className="hb-customers">
      <style>{`
        .hb-customers {
          --c-primary:#8064a8;
          --c-text:#302b3b;
          --c-muted:#898294;
          --c-border:#eee9f4;
          padding:28px 30px;
          color:var(--c-text);
          font-size:14px;
        }
        .hb-customers * { box-sizing:border-box; }
        .hb-customers button,
        .hb-customers input,
        .hb-customers textarea { font:inherit; }

        .hc-header {
          display:flex;
          align-items:center;
          justify-content:space-between;
          flex-wrap:wrap;
          gap:14px;
          margin-bottom:23px;
        }
        .hc-title {
          font-size:25px;
          font-weight:750;
          letter-spacing:-.5px;
          margin:0 0 5px;
        }
        .hc-subtitle { color:var(--c-muted); font-size:13px; margin:0; }
        .hc-primary {
          display:inline-flex;
          align-items:center;
          justify-content:center;
          gap:8px;
          background:var(--c-primary);
          color:white;
          border:0;
          border-radius:9px;
          padding:10px 15px;
          font-weight:650;
          cursor:pointer;
        }
        .hc-primary:hover { background:#6d5294; }

        .hc-stats {
          display:grid;
          grid-template-columns:repeat(3,minmax(0,1fr));
          gap:13px;
          margin-bottom:22px;
        }
        .hc-stat {
          background:white;
          border:1px solid var(--c-border);
          border-radius:12px;
          padding:17px;
        }
        .hc-stat-label { color:var(--c-muted); font-size:12px; }
        .hc-stat-value {
          font-size:22px;
          font-weight:750;
          margin-top:10px;
          letter-spacing:-.4px;
        }
        .hc-stat-note { color:var(--c-muted); font-size:11px; margin-top:4px; }

        .hc-toolbar {
          display:flex;
          align-items:center;
          gap:12px;
          margin-bottom:15px;
        }
        .hc-search-wrap { position:relative; flex:1; max-width:400px; }
        .hc-search-wrap i {
          position:absolute;
          left:12px;
          top:50%;
          transform:translateY(-50%);
          color:#9a93a5;
        }
        .hc-search {
          width:100%;
          height:40px;
          border:1px solid #e8e2ef;
          border-radius:8px;
          background:white;
          outline:none;
          padding:0 12px 0 35px;
          color:var(--c-text);
        }
        .hc-search:focus,
        .hc-input:focus,
        .hc-textarea:focus {
          border-color:#a58bc5;
          box-shadow:0 0 0 3px #8064a81a;
          outline:none;
        }
        .hc-count { color:var(--c-muted); font-size:12px; margin-left:auto; }

        .hc-table-wrap {
          background:white;
          border:1px solid var(--c-border);
          border-radius:12px;
          overflow-x:auto;
        }
        .hc-table { width:100%; min-width:700px; border-collapse:collapse; }
        .hc-table th {
          background:#faf9fc;
          color:#898294;
          text-align:left;
          font-size:11px;
          font-weight:700;
          padding:13px 15px;
          white-space:nowrap;
        }
        .hc-table td {
          border-top:1px solid #f1eef4;
          padding:13px 15px;
          font-size:12px;
          vertical-align:middle;
        }
        .hc-table tbody tr:hover { background:#fdfcff; }
        .hc-person {
          display:flex;
          align-items:center;
          gap:10px;
          min-width:180px;
        }
        .hc-avatar {
          width:35px;
          height:35px;
          border-radius:10px;
          display:flex;
          align-items:center;
          justify-content:center;
          background:#f0eafa;
          color:#755b9a;
          font-size:11px;
          font-weight:750;
          flex-shrink:0;
        }
        .hc-person-name { font-weight:700; font-size:12px; }
        .hc-person-caption { color:var(--c-muted); font-size:10px; margin-top:3px; }
        .hc-value { font-weight:700; white-space:nowrap; }
        .hc-action-group { display:flex; gap:6px; }
        .hc-icon-button {
          width:31px;
          height:31px;
          display:flex;
          align-items:center;
          justify-content:center;
          border:1px solid #ebe6f0;
          background:white;
          border-radius:7px;
          color:#75658b;
          cursor:pointer;
        }
        .hc-icon-button:hover { background:#f6f2fa; }
        .hc-icon-button.delete { color:#b65e6a; }
        .hc-empty { text-align:center; padding:45px 15px; color:var(--c-muted); }
        .hc-empty i { display:block; font-size:26px; margin-bottom:9px; }

        .hc-backdrop {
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
          max-width:540px;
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
          gap:12px;
          margin-bottom:20px;
        }
        .hc-modal-title { font-size:19px; font-weight:750; margin:0 0 4px; }
        .hc-modal-subtitle { font-size:12px; color:var(--c-muted); margin:0; }
        .hc-close {
          width:31px;
          height:31px;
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
        .hc-field { display:flex; flex-direction:column; gap:6px; min-width:0; }
        .hc-field.full { grid-column:1/-1; }
        .hc-field label { font-size:12px; font-weight:650; color:#554d61; }
        .hc-input, .hc-textarea {
          width:100%;
          border:1px solid #e8e2ef;
          border-radius:8px;
          background:white;
          padding:10px 11px;
          color:#393344;
          outline:none;
          font-size:13px;
        }
        .hc-input { height:40px; }
        .hc-textarea { min-height:75px; resize:vertical; }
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
          margin-top:20px;
          padding-top:15px;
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

        .hc-detail-avatar {
          width:52px;
          height:52px;
          border-radius:14px;
          display:flex;
          align-items:center;
          justify-content:center;
          background:#f0eafa;
          color:#755b9a;
          font-size:16px;
          font-weight:750;
        }
        .hc-detail-profile {
          display:flex;
          align-items:center;
          gap:13px;
          margin-bottom:19px;
        }
        .hc-detail-name { font-size:17px; font-weight:750; }
        .hc-detail-caption { color:var(--c-muted); font-size:11px; margin-top:4px; }
        .hc-detail-stats {
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:10px;
          margin-bottom:18px;
        }
        .hc-detail-stat {
          background:#faf9fc;
          border:1px solid var(--c-border);
          border-radius:9px;
          padding:12px;
        }
        .hc-detail-stat span { display:block; color:var(--c-muted); font-size:11px; }
        .hc-detail-stat strong { display:block; margin-top:6px; font-size:16px; }
        .hc-info-list {
          border:1px solid var(--c-border);
          border-radius:10px;
          overflow:hidden;
        }
        .hc-info-row {
          display:flex;
          justify-content:space-between;
          gap:15px;
          padding:11px 13px;
          border-bottom:1px solid #f1eef4;
          font-size:12px;
        }
        .hc-info-row:last-child { border-bottom:0; }
        .hc-info-label { color:var(--c-muted); flex-shrink:0; }
        .hc-history-title { font-size:13px; font-weight:750; margin:20px 0 10px; }
        .hc-history-item {
          display:flex;
          justify-content:space-between;
          gap:12px;
          padding:11px 12px;
          border:1px solid var(--c-border);
          border-radius:8px;
          margin-bottom:7px;
          font-size:12px;
        }
        .hc-history-item strong { display:block; }
        .hc-history-item span { color:var(--c-muted); font-size:10px; display:block; margin-top:4px; }

        @media(max-width:800px) {
          .hc-stats { grid-template-columns:repeat(2,minmax(0,1fr)); }
          .hc-stats .hc-stat:last-child { grid-column:1/-1; }
        }
        @media(max-width:600px) {
          .hb-customers { padding:20px 14px; }
          .hc-title { font-size:21px; }
          .hc-stat { padding:13px; }
          .hc-stat-value { font-size:18px; }
          .hc-toolbar { flex-wrap:wrap; }
          .hc-search-wrap { max-width:none; flex-basis:100%; }
          .hc-count { width:100%; margin:0; }
          .hc-modal { padding:18px; }
          .hc-form-grid { grid-template-columns:1fr; }
          .hc-field.full { grid-column:auto; }
        }
      `}</style>

      <div className="hc-header">
        <div>
          <h1 className="hc-title">Customers</h1>
          <p className="hc-subtitle">
            Customer information နှင့် ဝယ်ယူမှုမှတ်တမ်းများကို စီမံပါ။
          </p>
        </div>

        <button className="hc-primary" onClick={openCreateModal}>
          <i className="bi bi-plus-lg" />
          Add Customer
        </button>
      </div>

      <div className="hc-stats">
        <div className="hc-stat">
          <div className="hc-stat-label">Total Customers</div>
          <div className="hc-stat-value">{customerStats.total}</div>
          <div className="hc-stat-note">သိမ်းဆည်းထားသော Customer များ</div>
        </div>

        <div className="hc-stat">
          <div className="hc-stat-label">Customers with Orders</div>
          <div className="hc-stat-value">{customerStats.withOrders}</div>
          <div className="hc-stat-note">Order History ရှိသူများ</div>
        </div>

        <div className="hc-stat">
          <div className="hc-stat-label">Total Order Value</div>
          <div className="hc-stat-value">{money(customerStats.totalSales)}</div>
          <div className="hc-stat-note">Cancelled မဟုတ်သော Orders များ၏ တန်ဖိုး</div>
        </div>
      </div>

      <div className="hc-toolbar">
        <div className="hc-search-wrap">
          <i className="bi bi-search" />
          <input
            className="hc-search"
            type="search"
            placeholder="Name, phone, email ဖြင့် ရှာရန်..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <span className="hc-count">
          {filteredCustomers.length} customers
        </span>
      </div>

      <div className="hc-table-wrap">
        <table className="hc-table">
          <thead>
            <tr>
              <th>CUSTOMER</th>
              <th>PHONE</th>
              <th>LOCATION</th>
              <th>ORDERS</th>
              <th>TOTAL PURCHASES</th>
              <th>ACTIONS</th>
            </tr>
          </thead>

          <tbody>
            {filteredCustomers.map((customer) => {
              const customerOrders = getCustomerOrders(customer);

              return (
                <tr key={customer.id}>
                  <td>
                    <div className="hc-person">
                      <div className="hc-avatar">
                        {getInitials(customer.name)}
                      </div>
                      <div>
                        <div className="hc-person-name">{customer.name}</div>
                        <div className="hc-person-caption">
                          {customer.email || 'No email provided'}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td>{customer.phone || '—'}</td>
                  <td>{customer.address || '—'}</td>
                  <td>{customerOrders.length}</td>
                  <td className="hc-value">
                    {money(getCustomerTotal(customer))}
                  </td>

                  <td>
                    <div className="hc-action-group">
                      <button
                        className="hc-icon-button"
                        title="View customer"
                        onClick={() => setSelectedCustomer(customer)}
                      >
                        <i className="bi bi-eye" />
                      </button>

                      <button
                        className="hc-icon-button"
                        title="Edit customer"
                        onClick={() => openEditModal(customer)}
                      >
                        <i className="bi bi-pencil" />
                      </button>

                      <button
                        className="hc-icon-button delete"
                        title="Delete customer"
                        onClick={() => handleDelete(customer)}
                      >
                        <i className="bi bi-trash3" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredCustomers.length === 0 && (
          <div className="hc-empty">
            <i className="bi bi-people" />
            Customer မတွေ့ပါ။
          </div>
        )}
      </div>

      {showModal && (
        <div
          className="hc-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="hc-modal">
            <div className="hc-modal-head">
              <div>
                <h2 className="hc-modal-title">
                  {editingCustomer ? 'Edit Customer' : 'Add Customer'}
                </h2>
                <p className="hc-modal-subtitle">
                  Customer ရဲ့ အချက်အလက်တွေကို ဖြည့်သွင်းပါ။
                </p>
              </div>

              <button className="hc-close" onClick={closeModal}>
                <i className="bi bi-x-lg" />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="hc-form-grid">
                <div className="hc-field full">
                  <label>Customer Name *</label>
                  <input
                    className="hc-input"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Customer name"
                    required
                  />
                </div>

                <div className="hc-field">
                  <label>Phone Number</label>
                  <input
                    className="hc-input"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="09..."
                  />
                </div>

                <div className="hc-field">
                  <label>Email Address</label>
                  <input
                    className="hc-input"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                  />
                </div>

                <div className="hc-field full">
                  <label>Address / Township</label>
                  <input
                    className="hc-input"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Yangon, Mandalay..."
                  />
                </div>

                <div className="hc-field full">
                  <label>Notes</label>
                  <textarea
                    className="hc-textarea"
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    placeholder="Customer အကြောင်း မှတ်သားရန်..."
                  />
                </div>
              </div>

              {error && <div className="hc-error">{error}</div>}

              <div className="hc-modal-actions">
                <button
                  type="button"
                  className="hc-cancel"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button type="submit" className="hc-primary">
                  <i className="bi bi-check2" />
                  {editingCustomer ? 'Save Changes' : 'Add Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedCustomer && (
        <div
          className="hc-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedCustomer(null);
            }
          }}
        >
          <div className="hc-modal">
            <div className="hc-modal-head">
              <div>
                <h2 className="hc-modal-title">Customer Details</h2>
                <p className="hc-modal-subtitle">
                  Customer profile နှင့် Order History
                </p>
              </div>

              <button
                className="hc-close"
                onClick={() => setSelectedCustomer(null)}
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>

            <div className="hc-detail-profile">
              <div className="hc-detail-avatar">
                {getInitials(selectedCustomer.name)}
              </div>
              <div>
                <div className="hc-detail-name">
                  {selectedCustomer.name}
                </div>
                <div className="hc-detail-caption">
                  Customer since{' '}
                  {selectedCustomer.createdAt
                    ? new Date(selectedCustomer.createdAt).toLocaleDateString()
                    : '—'}
                </div>
              </div>
            </div>

            <div className="hc-detail-stats">
              <div className="hc-detail-stat">
                <span>Total Orders</span>
                <strong>
                  {getCustomerOrders(selectedCustomer).length}
                </strong>
              </div>

              <div className="hc-detail-stat">
                <span>Total Purchases</span>
                <strong>
                  {money(getCustomerTotal(selectedCustomer))}
                </strong>
              </div>
            </div>

            <div className="hc-info-list">
              <div className="hc-info-row">
                <span className="hc-info-label">Phone</span>
                <strong>{selectedCustomer.phone || 'Not provided'}</strong>
              </div>

              <div className="hc-info-row">
                <span className="hc-info-label">Email</span>
                <strong>{selectedCustomer.email || 'Not provided'}</strong>
              </div>

              <div className="hc-info-row">
                <span className="hc-info-label">Address</span>
                <strong>{selectedCustomer.address || 'Not provided'}</strong>
              </div>

              <div className="hc-info-row">
                <span className="hc-info-label">Notes</span>
                <strong>{selectedCustomer.notes || 'No notes'}</strong>
              </div>
            </div>

            <h3 className="hc-history-title">Order History</h3>

            {getCustomerOrders(selectedCustomer).length > 0 ? (
              getCustomerOrders(selectedCustomer)
                .slice()
                .sort((a, b) =>
                  String(b.orderDate ?? '').localeCompare(
                    String(a.orderDate ?? '')
                  )
                )
                .map((order) => (
                  <div className="hc-history-item" key={order.id}>
                    <div>
                      <strong>{order.orderNumber ?? 'Order'}</strong>
                      <span>
                        {order.orderDate ?? '—'} · {order.status ?? 'Pending'}
                      </span>
                    </div>
                    <strong>
                      {money(order.total ?? order.subtotal ?? 0)}
                    </strong>
                  </div>
                ))
            ) : (
              <div className="hc-empty" style={{ padding: 22 }}>
                ဒီ Customer မှာ Order History မရှိသေးပါ။
              </div>
            )}

            <div className="hc-modal-actions">
              <button
                className="hc-cancel"
                onClick={() => setSelectedCustomer(null)}
              >
                Close
              </button>

              <button
                className="hc-primary"
                onClick={() => {
                  const customer = selectedCustomer;
                  setSelectedCustomer(null);
                  openEditModal(customer);
                }}
              >
                <i className="bi bi-pencil" />
                Edit Customer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

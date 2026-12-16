
import { useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CalendarDays,
  ChartNoAxesCombined,
  CircleAlert,
  ClipboardList,
  Package,
  ShoppingBag,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import './Dashboard.css';

const money = (value) =>
  `${Number(value || 0).toLocaleString('en-US')} Ks`;

const getOrderTotal = (order) => {
  const directTotal =
    order.totalAmount ??
    order.total ??
    order.amount ??
    order.grandTotal;

  if (directTotal !== undefined && directTotal !== null) {
    return Number(directTotal) || 0;
  }

  if (Array.isArray(order.items)) {
    return order.items.reduce((sum, item) => {
      const price = Number(
        item.price ?? item.sellingPrice ?? item.unitPrice ?? 0
      );
      const quantity = Number(item.quantity ?? item.qty ?? 1);
      return sum + price * quantity;
    }, 0);
  }

  return 0;
};

const getOrderDate = (order) =>
  order.orderDate ?? order.date ?? order.createdAt ?? '';

const isCompleted = (status) =>
  ['completed', 'delivered', 'complete'].includes(
    String(status || '').toLowerCase()
  );

const formatDate = (date) => {
  if (!date) return '—';

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return String(date);

  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

function MetricCard({ title, value, description, icon: Icon, tone }) {
  return (
    <article className="hb-metric-card">
      <div className="hb-metric-top">
        <div className="min-w-0">
          <p className="hb-metric-label">{title}</p>
          <h2 className="hb-metric-value">{value}</h2>
        </div>

        <div className={`hb-metric-icon ${tone || ''}`}>
          <Icon size={19} strokeWidth={1.8} />
        </div>
      </div>

      <p className="hb-metric-description">{description}</p>
    </article>
  );
}

function SectionHeading({ title, subtitle, action, to }) {
  return (
    <div className="hb-section-heading">
      <div>
        <h3>{title}</h3>
        {subtitle && <p>{subtitle}</p>}
      </div>

      {action && (
        <NavLink to={to} className="hb-section-link">
          {action}
          <ArrowRight size={14} />
        </NavLink>
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  const normalized = String(status || 'Pending').toLowerCase();

  const statusClass = {
    completed: 'completed',
    delivered: 'completed',
    processing: 'processing',
    pending: 'pending',
    cancelled: 'cancelled',
  }[normalized] || 'pending';

  return (
    <span className={`hb-status ${statusClass}`}>
      {status || 'Pending'}
    </span>
  );
}

export default function Dashboard() {
  const { data, businessProfile } = useApp();

  const products = data?.products || [];
  const orders = data?.orders || [];
  const customers = data?.customers || [];
  const transactions = data?.transactions || [];

  const stats = useMemo(() => {
    const completedOrders = orders.filter((order) =>
      isCompleted(order.status)
    );

    const revenue = completedOrders.reduce(
      (sum, order) => sum + getOrderTotal(order),
      0
    );

    const expenses = transactions
      .filter((transaction) =>
        ['expense', 'expenses'].includes(
          String(transaction.type || '').toLowerCase()
        )
      )
      .reduce(
        (sum, transaction) =>
          sum +
          Number(
            transaction.amount ??
              transaction.total ??
              transaction.value ??
              0
          ),
        0
      );

    const lowStockProducts = products.filter((product) => {
      const stock = Number(product.stock ?? product.quantity ?? 0);
      const threshold = Number(
        product.lowStockThreshold ?? product.lowStock ?? 5
      );
      return stock <= threshold;
    });

    const pendingOrders = orders.filter((order) =>
      ['pending', 'processing'].includes(
        String(order.status || '').toLowerCase()
      )
    );

    return {
      revenue,
      expenses,
      profit: revenue - expenses,
      totalOrders: orders.length,
      lowStockProducts,
      pendingOrders,
      completedOrders,
    };
  }, [orders, products, transactions]);

  const monthlyData = useMemo(() => {
    const now = new Date();
    const months = [];

    for (let offset = 5; offset >= 0; offset -= 1) {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - offset,
        1
      );

      months.push({
        key: `${date.getFullYear()}-${date.getMonth()}`,
        month: date.toLocaleDateString('en-US', {
          month: 'short',
        }),
        revenue: 0,
      });
    }

    const monthMap = new Map(
      months.map((month) => [month.key, month])
    );

    stats.completedOrders.forEach((order) => {
      const date = new Date(getOrderDate(order));
      if (Number.isNaN(date.getTime())) return;

      const key = `${date.getFullYear()}-${date.getMonth()}`;
      const month = monthMap.get(key);

      if (month) {
        month.revenue += getOrderTotal(order);
      }
    });

    return months;
  }, [stats.completedOrders]);

  const recentOrders = useMemo(() => {
    return [...orders]
      .sort((a, b) => {
        const dateA = new Date(getOrderDate(a)).getTime() || 0;
        const dateB = new Date(getOrderDate(b)).getTime() || 0;
        return dateB - dateA;
      })
      .slice(0, 5);
  }, [orders]);

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const businessName =
    businessProfile?.businessName ??
    businessProfile?.name ??
    'My Little Business';

  return (
    <div className="dashboard-page">
      {/* Header */}
      <header className="hb-dashboard-header">
        <div>
          <span className="hb-eyebrow">BUSINESS OVERVIEW</span>
          <h1>Dashboard</h1>
          <p>
            {businessName} ရဲ့ လုပ်ငန်းအခြေအနေကို တစ်နေရာတည်းမှာ
            စီမံခန့်ခွဲနိုင်ပါတယ်။
          </p>
        </div>

        <div className="hb-date">
          <CalendarDays size={15} />
          <span>{today}</span>
        </div>
      </header>

      {/* Metrics */}
      <section className="hb-metrics-grid">
        <MetricCard
          title="Total Revenue"
          value={money(stats.revenue)}
          description="Completed and delivered orders"
          icon={Wallet}
          tone="purple"
        />

        <MetricCard
          title="Total Expenses"
          value={money(stats.expenses)}
          description="Recorded business expenses"
          icon={ChartNoAxesCombined}
          tone="rose"
        />

        <MetricCard
          title="Net Profit"
          value={money(stats.profit)}
          description="Revenue minus expenses"
          icon={ArrowUpRight}
          tone="green"
        />

        <MetricCard
          title="Total Orders"
          value={stats.totalOrders.toLocaleString()}
          description={`${stats.pendingOrders.length} orders need attention`}
          icon={ShoppingBag}
          tone="blue"
        />
      </section>

      {/* Main content */}
      <section className="hb-main-grid">
        <article className="hb-panel hb-chart-panel">
          <SectionHeading
            title="Revenue Overview"
            subtitle="ပြီးခဲ့တဲ့ ၆ လအတွင်း ဝင်ငွေ"
          />

          <div className="hb-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={monthlyData}
                margin={{ top: 10, right: 10, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="hbRevenueGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#8065B5"
                      stopOpacity={0.2}
                    />
                    <stop
                      offset="100%"
                      stopColor="#8065B5"
                      stopOpacity={0.01}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  stroke="#F0ECF4"
                  strokeDasharray="3 4"
                  vertical={false}
                />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#91899D', fontSize: 11 }}
                  dy={8}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#91899D', fontSize: 10 }}
                  tickFormatter={(value) =>
                    value >= 1000 ? `${value / 1000}k` : value
                  }
                />

                <Tooltip
                  formatter={(value) => [money(value), 'Revenue']}
                  contentStyle={{
                    border: '1px solid #ECE6F4',
                    borderRadius: '9px',
                    fontSize: '12px',
                    boxShadow: '0 4px 14px rgba(48,40,61,0.06)',
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#8065B5"
                  strokeWidth={2.5}
                  fill="url(#hbRevenueGradient)"
                  activeDot={{
                    r: 4,
                    fill: '#8065B5',
                    stroke: '#FFFFFF',
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="hb-panel">
          <SectionHeading
            title="Business Overview"
            subtitle="လုပ်ငန်းအချက်အလက် အကျဉ်းချုပ်"
          />

          <div className="hb-overview-list">
            <div className="hb-overview-item">
              <div className="hb-overview-icon purple">
                <Package size={17} />
              </div>
              <div className="hb-overview-copy">
                <strong>Total Products</strong>
                <span>စာရင်းသွင်းထားသော ကုန်ပစ္စည်းများ</span>
              </div>
              <b>{products.length}</b>
            </div>

            <div className="hb-overview-item">
              <div className="hb-overview-icon blue">
                <ClipboardList size={17} />
              </div>
              <div className="hb-overview-copy">
                <strong>Total Customers</strong>
                <span>မှတ်တမ်းတင်ထားသော ဖောက်သည်များ</span>
              </div>
              <b>{customers.length}</b>
            </div>

            <div className="hb-overview-item">
              <div className="hb-overview-icon amber">
                <Boxes size={17} />
              </div>
              <div className="hb-overview-copy">
                <strong>Low Stock Items</strong>
                <span>လက်ကျန်နည်းနေသော ပစ္စည်းများ</span>
              </div>
              <b className="hb-warning-number">
                {stats.lowStockProducts.length}
              </b>
            </div>

            <div className="hb-overview-item">
              <div className="hb-overview-icon rose">
                <ShoppingBag size={17} />
              </div>
              <div className="hb-overview-copy">
                <strong>Pending Orders</strong>
                <span>ဆောင်ရွက်ရန် ကျန်ရှိသော အော်ဒါများ</span>
              </div>
              <b className="hb-warning-number">
                {stats.pendingOrders.length}
              </b>
            </div>
          </div>

          <NavLink to="/inventory" className="hb-outline-button">
            Manage Inventory
            <ArrowRight size={14} />
          </NavLink>
        </article>
      </section>

      {/* Bottom content */}
      <section className="hb-bottom-grid">
        <article className="hb-panel">
          <SectionHeading
            title="Recent Orders"
            subtitle="နောက်ဆုံးရရှိထားသော အော်ဒါများ"
            action="View all"
            to="/orders"
          />

          {recentOrders.length === 0 ? (
            <div className="hb-empty">
              <ShoppingBag size={24} />
              <p>အော်ဒါမှတ်တမ်း မရှိသေးပါ။</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="hb-orders-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {recentOrders.map((order, index) => (
                    <tr
                      key={order.id ?? order.orderNumber ?? index}
                    >
                      <td className="hb-order-id">
                        {order.orderNumber ??
                          order.id ??
                          `Order ${index + 1}`}
                      </td>
                      <td>
                        {order.customerName ??
                          order.customer?.name ??
                          'Customer'}
                      </td>
                      <td>{formatDate(getOrderDate(order))}</td>
                      <td className="hb-order-amount">
                        {money(getOrderTotal(order))}
                      </td>
                      <td>
                        <StatusBadge status={order.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </article>

        <article className="hb-panel">
          <SectionHeading
            title="Inventory Alerts"
            subtitle="လက်ကျန်နည်းနေသော ကုန်ပစ္စည်းများ"
            action="View all"
            to="/inventory"
          />

          {stats.lowStockProducts.length === 0 ? (
            <div className="hb-empty">
              <Package size={24} />
              <p>လက်ကျန်နည်းနေသော ပစ္စည်း မရှိပါ။</p>
            </div>
          ) : (
            <div className="hb-alert-list">
              {stats.lowStockProducts.slice(0, 5).map(
                (product, index) => {
                  const stock = Number(
                    product.stock ?? product.quantity ?? 0
                  );

                  return (
                    <div
                      className="hb-alert-item"
                      key={product.id ?? index}
                    >
                      <div className="hb-alert-icon">
                        <CircleAlert size={17} />
                      </div>

                      <div className="hb-alert-copy">
                        <strong>{product.name ?? 'Unnamed product'}</strong>
                        <span>လက်ကျန် {stock} ခု</span>
                      </div>

                      <span className="hb-low-stock">Low stock</span>
                    </div>
                  );
                }
              )}
            </div>
          )}

          <NavLink to="/products" className="hb-outline-button">
            Manage Products
            <ArrowRight size={14} />
          </NavLink>
        </article>
      </section>
    </div>
  );
}

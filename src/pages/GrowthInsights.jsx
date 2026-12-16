
import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';

const money = (value) =>
  `${new Intl.NumberFormat('en-US').format(Math.round(Number(value) || 0))} Ks`;

const number = (value) =>
  new Intl.NumberFormat('en-US').format(Number(value) || 0);

const getStock = (product) =>
  Number(product.stock ?? product.stockQuantity ?? 0);

const getPrice = (product) =>
  Number(product.sellingPrice ?? product.price ?? product.salePrice ?? 0);

const getCost = (product) =>
  Number(product.costPrice ?? product.cost ?? product.purchasePrice ?? 0);

const getOrderTotal = (order) =>
  Number(order.total ?? order.subtotal ?? 0);

const getPaid = (order) =>
  Number(order.paidAmount ?? 0);

const isActiveOrder = (order) =>
  !['Cancelled', 'Refunded'].includes(order.status) &&
  order.paymentStatus !== 'Refunded';

const isDelivered = (order) =>
  order.status === 'Delivered' && order.paymentStatus !== 'Refunded';

const getItemQuantity = (item) => Number(item.quantity ?? 0);

const getItemRevenue = (item) =>
  Number(item.lineTotal ?? getItemQuantity(item) * Number(item.price ?? 0));

const getItemCost = (item) =>
  Number(item.cost ?? 0) * getItemQuantity(item);

const getOrderItems = (order) => {
  if (Array.isArray(order.items) && order.items.length > 0) {
    return order.items;
  }

  if (order.productName) {
    return [{
      productName: order.productName,
      productId: order.productId,
      quantity: Number(order.quantity ?? 1),
      price: Number(order.price ?? order.total ?? 0),
      cost: Number(order.cost ?? 0),
      lineTotal: Number(order.total ?? order.price ?? 0),
    }];
  }

  return [];
};

const getDate = (order) =>
  order.orderDate ?? order.createdAt ?? new Date().toISOString();

const getDemoData = () => {
  const products = [
    {
      id: 'demo-1',
      name: 'Handmade Tote Bag',
      sellingPrice: 45000,
      costPrice: 27000,
      stock: 3,
      category: 'Bags',
    },
    {
      id: 'demo-2',
      name: 'Classic Wallet',
      sellingPrice: 25000,
      costPrice: 14000,
      stock: 12,
      category: 'Accessories',
    },
    {
      id: 'demo-3',
      name: 'Floral Gift Box',
      sellingPrice: 35000,
      costPrice: 18000,
      stock: 2,
      category: 'Gifts',
    },
    {
      id: 'demo-4',
      name: 'Minimal Shoulder Bag',
      sellingPrice: 65000,
      costPrice: 39000,
      stock: 18,
      category: 'Bags',
    },
    {
      id: 'demo-5',
      name: 'Pearl Hair Clip Set',
      sellingPrice: 18000,
      costPrice: 12000,
      stock: 0,
      category: 'Accessories',
    },
  ];

  const monthsAgo = (months, day = 12) => {
    const date = new Date();
    date.setMonth(date.getMonth() - months);
    date.setDate(day);
    return date.toISOString().slice(0, 10);
  };

  const makeOrder = (
    id,
    months,
    customerName,
    productIndex,
    quantity,
    status,
    paidAmount,
  ) => {
    const product = products[productIndex];
    const total = product.sellingPrice * quantity;

    return {
      id,
      orderNumber: `HB-${String(id).padStart(4, '0')}`,
      customerName,
      items: [{
        productId: product.id,
        productName: product.name,
        quantity,
        price: product.sellingPrice,
        cost: product.costPrice,
        lineTotal: total,
      }],
      subtotal: total,
      total,
      paidAmount,
      status,
      paymentStatus:
        paidAmount >= total
          ? 'Paid'
          : paidAmount > 0
            ? 'Partially Paid'
            : 'Unpaid',
      orderDate: monthsAgo(months),
    };
  };

  const orders = [
    makeOrder(1001, 5, 'May Thiri', 0, 2, 'Delivered', 90000),
    makeOrder(1002, 5, 'Su Mon', 1, 2, 'Delivered', 50000),
    makeOrder(1003, 4, 'Ei Ei', 3, 1, 'Delivered', 65000),
    makeOrder(1004, 4, 'Hnin Pwint', 0, 3, 'Delivered', 135000),
    makeOrder(1005, 3, 'May Thiri', 2, 2, 'Delivered', 70000),
    makeOrder(1006, 3, 'Nwe Nwe', 1, 3, 'Delivered', 75000),
    makeOrder(1007, 2, 'Su Mon', 3, 2, 'Delivered', 130000),
    makeOrder(1008, 2, 'Thiri Aung', 0, 2, 'Delivered', 90000),
    makeOrder(1009, 1, 'Ei Ei', 2, 3, 'Delivered', 105000),
    makeOrder(1010, 1, 'May Thiri', 1, 2, 'Delivered', 50000),
    makeOrder(1011, 0, 'Su Mon', 3, 1, 'Processing', 30000),
    makeOrder(1012, 0, 'Hnin Pwint', 4, 2, 'Pending', 0),
  ];

  return { products, orders };
};

export default function GrowthInsights() {
  const { data } = useApp();

  const [demoMode, setDemoMode] = useState(true);

  const demoData = useMemo(() => getDemoData(), []);

  const realProducts = data?.products ?? [];
  const realOrders = data?.orders ?? [];

  const products = demoMode ? demoData.products : realProducts;
  const orders = demoMode ? demoData.orders : realOrders;

  const analysis = useMemo(() => {
    const deliveredOrders = orders.filter(isDelivered);
    const activeOrders = orders.filter(isActiveOrder);

    const revenue = deliveredOrders.reduce(
      (sum, order) => sum + getOrderTotal(order),
      0,
    );

    const estimatedProfit = deliveredOrders.reduce((sum, order) => {
      const items = getOrderItems(order);

      return sum + items.reduce((itemSum, item) => {
        return itemSum + getItemRevenue(item) - getItemCost(item);
      }, 0);
    }, 0);

    const paymentsReceived = activeOrders.reduce(
      (sum, order) => sum + getPaid(order),
      0,
    );

    const outstanding = activeOrders.reduce(
      (sum, order) => sum + Math.max(0, getOrderTotal(order) - getPaid(order)),
      0,
    );

    const inventoryCost = products.reduce(
      (sum, product) => sum + getStock(product) * getCost(product),
      0,
    );

    const salesByProduct = {};

    deliveredOrders.forEach((order) => {
      getOrderItems(order).forEach((item) => {
        const name = item.productName ?? 'Unknown product';
        const quantity = getItemQuantity(item);
        const itemRevenue = getItemRevenue(item);

        if (!salesByProduct[name]) {
          salesByProduct[name] = {
            name,
            quantity: 0,
            revenue: 0,
          };
        }

        salesByProduct[name].quantity += quantity;
        salesByProduct[name].revenue += itemRevenue;
      });
    });

    const topProducts = Object.values(salesByProduct)
      .sort((a, b) => b.revenue - a.revenue);

    const monthlyData = Array.from({ length: 6 }, (_, index) => {
      const date = new Date();
      date.setMonth(date.getMonth() - (5 - index));

      const month = date.getMonth();
      const year = date.getFullYear();

      const monthRevenue = deliveredOrders.reduce((sum, order) => {
        const orderDate = new Date(getDate(order));

        if (
          orderDate.getMonth() === month &&
          orderDate.getFullYear() === year
        ) {
          return sum + getOrderTotal(order);
        }

        return sum;
      }, 0);

      return {
        label: date.toLocaleDateString('en-US', { month: 'short' }),
        revenue: monthRevenue,
      };
    });

    const currentMonthRevenue = monthlyData[5]?.revenue ?? 0;
    const previousMonthRevenue = monthlyData[4]?.revenue ?? 0;

    const revenueChange = previousMonthRevenue > 0
      ? ((currentMonthRevenue - previousMonthRevenue) / previousMonthRevenue) * 100
      : null;

    const totalProductSales = topProducts.reduce(
      (sum, product) => sum + product.revenue,
      0,
    );

    const leadingProduct = topProducts[0] ?? null;

    const leadingProductShare = totalProductSales > 0 && leadingProduct
      ? (leadingProduct.revenue / totalProductSales) * 100
      : 0;

    const customers = [
      ...new Set(
        deliveredOrders
          .map((order) => order.customerName)
          .filter(Boolean),
      ),
    ];

    const customerOrderCounts = {};

    deliveredOrders.forEach((order) => {
      const name = order.customerName;
      if (!name) return;

      customerOrderCounts[name] = (customerOrderCounts[name] ?? 0) + 1;
    });

    const repeatCustomers = Object.values(customerOrderCounts)
      .filter((count) => count > 1).length;

    const pendingOrders = orders.filter((order) =>
      ['Pending', 'Processing', 'Shipped'].includes(order.status),
    );

    const cancelledOrders = orders.filter(
      (order) => order.status === 'Cancelled',
    );

    const lowStockProducts = products.filter(
      (product) => getStock(product) <= 5,
    );

    const outOfStockProducts = products.filter(
      (product) => getStock(product) <= 0,
    );

    const unsoldProducts = products.filter((product) => {
      const sold = salesByProduct[product.name]?.quantity ?? 0;
      return getStock(product) >= 8 && sold === 0;
    });

    const lowMarginProducts = products.filter((product) => {
      const price = getPrice(product);
      const cost = getCost(product);

      if (price <= 0 || cost <= 0) return false;

      return ((price - cost) / price) * 100 < 25;
    });

    const averageOrderValue = deliveredOrders.length > 0
      ? revenue / deliveredOrders.length
      : 0;

    const grossMargin = revenue > 0
      ? (estimatedProfit / revenue) * 100
      : 0;

    return {
      revenue,
      estimatedProfit,
      paymentsReceived,
      outstanding,
      inventoryCost,
      deliveredOrders,
      activeOrders,
      monthlyData,
      currentMonthRevenue,
      previousMonthRevenue,
      revenueChange,
      topProducts,
      leadingProduct,
      leadingProductShare,
      customers,
      repeatCustomers,
      pendingOrders,
      cancelledOrders,
      lowStockProducts,
      outOfStockProducts,
      unsoldProducts,
      lowMarginProducts,
      averageOrderValue,
      grossMargin,
    };
  }, [orders, products]);

  const insights = useMemo(() => {
    const results = [];

    if (analysis.leadingProduct && analysis.leadingProductShare >= 45) {
      results.push({
        type: 'warning',
        priority: 1,
        icon: 'bi-exclamation-triangle',
        title: 'အရောင်းတစ်မျိုးတည်းအပေါ် အလွန်မှီခိုနေနိုင်ပါတယ်',
        description:
          `${analysis.leadingProduct.name} က သင့်ရဲ့ recorded product sales ရဲ့ ${analysis.leadingProductShare.toFixed(0)}% ခန့်ကို ရရှိနေပါတယ်။ ဒီပစ္စည်းရောင်းအားကျသွားရင် စုစုပေါင်းဝင်ငွေကို ထိခိုက်နိုင်ပါတယ်။`,
        action:
          'ဒီပစ္စည်းရဲ့ အရောင်းကောင်းရတဲ့အကြောင်းရင်းကို လေ့လာပြီး ဆက်စပ်ပစ္စည်းတစ်မျိုးကို bundle အဖြစ် စမ်းရောင်းကြည့်ပါ။',
      });
    }

    if (analysis.outOfStockProducts.length > 0) {
      const names = analysis.outOfStockProducts
        .map((product) => product.name)
        .join(', ');

      results.push({
        type: 'danger',
        priority: 1,
        icon: 'bi-box-seam',
        title: 'Customer တွေ ဝယ်ချင်တဲ့အချိန်မှာ ပစ္စည်းမရှိလို့ အရောင်းဆုံးရှုံးနေနိုင်ပါတယ်',
        description:
          `${names} တို့မှာ လက်ကျန် stock မရှိတော့ပါဘူး။ ဒီပစ္စည်းတွေကို Customer တွေ ဆက်လက်မေးမြန်းနေတယ်ဆိုရင် အော်ဒါရနိုင်မယ့်အခွင့်အရေး ဆုံးရှုံးနိုင်ပါတယ်။`,
        action:
          'အရင်ဆုံး ဝယ်လိုအားရှိနေတဲ့ပစ္စည်းကို ဦးစားပေးပြီး Supplier နဲ့ ပြန်လည်မှာယူနိုင်မယ့်အချိန်နဲ့ အရင်းအနှီးကို စစ်ဆေးပါ။',
      });
    } else if (analysis.lowStockProducts.length > 0) {
      results.push({
        type: 'warning',
        priority: 2,
        icon: 'bi-box-seam',
        title: 'ပစ္စည်းလက်ကျန် နည်းလာနေပါတယ်',
        description:
          `${analysis.lowStockProducts.length} မျိုးမှာ လက်ကျန် ၅ ခု သို့မဟုတ် အောက်သာ ရှိပါတယ်။ ရောင်းအားဆက်ရှိနေပါက မကြာခင် stock ပြတ်နိုင်ပါတယ်။`,
        action:
          'အရောင်းမြန်တဲ့ပစ္စည်းတွေကို ဦးစားပေးပြီး reorder လုပ်ဖို့ စီစဉ်ပါ။ အရောင်းနှေးတဲ့ပစ္စည်းတွေကိုတော့ အလွန်အကျွံ မမှာယူပါနဲ့။',
      });
    }

    if (analysis.unsoldProducts.length > 0) {
      const names = analysis.unsoldProducts
        .map((product) => product.name)
        .join(', ');

      results.push({
        type: 'warning',
        priority: 2,
        icon: 'bi-hourglass-split',
        title: 'ရောင်းအားမရှိသေးတဲ့ ပစ္စည်းတွေမှာ အရင်းအနှီး ပိတ်မိနေနိုင်ပါတယ်',
        description:
          `${names} တို့မှာ stock အနည်းဆုံး ၈ ခု ရှိပေမယ့် recorded delivered orders ထဲမှာ အရောင်းမတွေ့ရသေးပါဘူး။`,
        action:
          'ဒီပစ္စည်းတွေကို ထပ်မမှာယူခင် Customer စိတ်ဝင်စားမှုကို စမ်းသပ်ပါ။ Product photo အသစ်၊ bundle offer သို့မဟုတ် limited promotion တစ်ခု စမ်းကြည့်ပါ။',
      });
    }

    if (analysis.lowMarginProducts.length > 0) {
      const names = analysis.lowMarginProducts
        .map((product) => product.name)
        .join(', ');

      results.push({
        type: 'warning',
        priority: 2,
        icon: 'bi-calculator',
        title: 'အမြတ်နှုန်း နည်းနေတဲ့ ပစ္စည်းတွေ ရှိပါတယ်',
        description:
          `${names} တို့ရဲ့ recorded selling price နဲ့ cost price ကို နှိုင်းယှဉ်ရာမှာ gross margin 25% အောက် ရှိနေပါတယ်။`,
        action:
          'Packaging၊ delivery၊ platform fees နဲ့ အခြားကုန်ကျစရိတ်တွေကိုပါ ထည့်တွက်ပြီး ဈေးနှုန်းပြန်လည်သုံးသပ်ပါ။',
      });
    }

    if (analysis.outstanding > 0) {
      results.push({
        type: 'warning',
        priority: 2,
        icon: 'bi-cash-coin',
        title: 'လက်ခံရရှိရန် ကျန်နေတဲ့ငွေ ရှိနေပါတယ်',
        description:
          `လက်ရှိ recorded orders တွေအရ ${money(analysis.outstanding)} ကို Customer တွေဆီက လက်ခံရရှိဖို့ ကျန်နေပါတယ်။ အော်ဒါရရှိထားပေမယ့် ငွေသားလက်ကျန် မလုံလောက်နိုင်တဲ့ အခြေအနေ ဖြစ်နိုင်ပါတယ်။`,
        action:
          'မပေးချေရသေးတဲ့ Customer တွေကို စာရင်းပြုစုပါ။ Payment deadline သတ်မှတ်ပြီး ယဉ်ကျေးစွာ follow-up လုပ်ပါ။',
      });
    }

    if (analysis.pendingOrders.length >= 2) {
      results.push({
        type: 'info',
        priority: 3,
        icon: 'bi-truck',
        title: 'ဆောင်ရွက်ရန် ကျန်နေတဲ့ အော်ဒါတွေ ရှိပါတယ်',
        description:
          `${analysis.pendingOrders.length} ခုသော အော်ဒါတွေက Pending, Processing သို့မဟုတ် Shipped အခြေအနေမှာ ရှိနေပါတယ်။ ကြာမြင့်သွားရင် Customer ယုံကြည်မှုကို ထိခိုက်နိုင်ပါတယ်။`,
        action:
          'အော်ဒါတစ်ခုချင်းစီရဲ့ payment၊ product availability နဲ့ delivery အခြေအနေကို စစ်ဆေးပြီး status ကို အချိန်မီ update လုပ်ပါ။',
      });
    }

    if (analysis.cancelledOrders.length >= 2) {
      results.push({
        type: 'warning',
        priority: 3,
        icon: 'bi-x-circle',
        title: 'အော်ဒါဖျက်သိမ်းမှုတွေကို စစ်ဆေးသင့်ပါတယ်',
        description:
          `${analysis.cancelledOrders.length} ခုသော အော်ဒါတွေကို Cancelled လုပ်ထားပါတယ်။ အကြောင်းရင်းကို မသိရင် ထပ်တလဲလဲ ဖြစ်နေတဲ့ ပြဿနာကို ဖြေရှင်းဖို့ ခက်ခဲနိုင်ပါတယ်။`,
        action:
          'Stock မရှိခြင်း၊ ဈေးနှုန်း၊ ငွေပေးချေမှုနဲ့ delivery ကြန့်ကြာမှုတွေထဲက ဘယ်အကြောင်းရင်းကြောင့်လဲ မှတ်တမ်းတင်ပါ။',
      });
    }

    if (
      analysis.customers.length >= 3 &&
      analysis.repeatCustomers === 0
    ) {
      results.push({
        type: 'info',
        priority: 3,
        icon: 'bi-people',
        title: 'Customer အဟောင်းတွေ ပြန်ဝယ်လာအောင် လုပ်ဆောင်နိုင်ပါတယ်',
        description:
          `Delivered orders တွေမှာ Customer ${analysis.customers.length} ဦး ရှိပေမယ့် repeat purchase မတွေ့ရသေးပါဘူး။ Customer အသစ်ရှာဖွေတာထက် ရှိပြီးသား Customer တွေကို ပြန်လည်ထိတွေ့တာက ကုန်ကျစရိတ်သက်သာနိုင်ပါတယ်။`,
        action:
          'အရင်ဝယ်ဖူးတဲ့ Customer တွေကို product အသစ်၊ restock သတင်းနဲ့ သက်ဆိုင်ရာ offer တွေ ပို့ပေးပါ။',
      });
    }

    if (
      analysis.revenueChange !== null &&
      analysis.revenueChange < -20
    ) {
      results.push({
        type: 'warning',
        priority: 1,
        icon: 'bi-graph-down-arrow',
        title: 'လစဉ်ရောင်းအား ကျဆင်းနေပါတယ်',
        description:
          `ယခင်လနဲ့ နှိုင်းယှဉ်ရင် ယခုလ recorded revenue က ${Math.abs(analysis.revenueChange).toFixed(0)}% ခန့် လျော့ကျနေပါတယ်။`,
        action:
          'အရောင်းကျတဲ့အကြောင်းရင်းကို Product၊ Marketing activity နဲ့ Customer demand အလိုက် ခွဲခြမ်းစိတ်ဖြာပါ။',
      });
    }

    if (results.length === 0) {
      results.push({
        type: 'success',
        priority: 4,
        icon: 'bi-lightbulb',
        title: 'လက်ရှိစာရင်းအရ အရေးပေါ်ပြဿနာ မတွေ့ရသေးပါ',
        description:
          'လက်ရှိရရှိထားတဲ့ Product နဲ့ Order data တွေထဲမှာ သတိထားရမယ့် အဓိကအချက် မတွေ့ရသေးပါဘူး။',
        action:
          'Customer feedback စုဆောင်းခြင်း၊ repeat purchase တိုးမြှင့်ခြင်းနဲ့ profit margin စစ်ဆေးခြင်းတို့ကို ဆက်လက်လုပ်ဆောင်ပါ။',
      });
    }

    return results.sort((a, b) => a.priority - b.priority);
  }, [analysis]);

  const priorityInsight = insights[0];

  const maxRevenue = Math.max(
    ...analysis.monthlyData.map((month) => month.revenue),
    1,
  );

  const hasRealData = realProducts.length > 0 || realOrders.length > 0;

  if (!demoMode && !hasRealData) {
    return (
      <div className="gi-page">
        <style>{styles}</style>

        <div className="gi-header">
          <div>
            <div className="gi-eyebrow">BUSINESS INTELLIGENCE</div>
            <h1>Growth Insights</h1>
            <p>သင့်လုပ်ငန်းရဲ့ အခြေအနေကို လေ့လာပြီး ပိုမိုကောင်းမွန်တဲ့ ဆုံးဖြတ်ချက်တွေ ချနိုင်ဖို့။</p>
          </div>

          <button
            className="gi-demo-button"
            onClick={() => setDemoMode(true)}
          >
            <i className="bi bi-bar-chart-line" />
            Explore with Demo Data
          </button>
        </div>

        <div className="gi-empty">
          <div className="gi-empty-icon">
            <i className="bi bi-graph-up-arrow" />
          </div>
          <h2>သုံးသပ်ရန် Business Data မရှိသေးပါ</h2>
          <p>
            Products နဲ့ Orders တွေ ထည့်သွင်းပြီးတဲ့အခါ ဒီနေရာမှာ သင့်လုပ်ငန်းရဲ့
            အရောင်းပုံစံ၊ အမြတ်နှုန်းနဲ့ တိုးတက်နိုင်မယ့် အခွင့်အလမ်းတွေကို
            လေ့လာနိုင်ပါမယ်။
          </p>
          <button
            className="gi-primary-button"
            onClick={() => setDemoMode(true)}
          >
            Demo Data နဲ့ စမ်းကြည့်မယ်
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="gi-page">
      <style>{styles}</style>

      <div className="gi-header">
        <div>
          <div className="gi-eyebrow">BUSINESS INTELLIGENCE</div>
          <h1>Growth Insights</h1>
          <p>
            စာရင်းကိန်းဂဏန်းတွေထက် ပိုတဲ့ Business Analysis နဲ့
            လုပ်ငန်းတိုးတက်ဖို့ လုပ်ဆောင်သင့်တဲ့ အချက်တွေ။
          </p>
        </div>

        <div className="gi-demo-control">
          <div className="gi-demo-label">
            <span>Demo Mode</span>
            <small>{demoMode ? 'Sample data' : 'Your business data'}</small>
          </div>

          <button
            type="button"
            className={`gi-toggle ${demoMode ? 'active' : ''}`}
            onClick={() => setDemoMode((value) => !value)}
            aria-label="Toggle demo mode"
            aria-pressed={demoMode}
          >
            <span />
          </button>
        </div>
      </div>

      {demoMode && (
        <div className="gi-demo-notice">
          <i className="bi bi-info-circle" />
          Demo Mode ဖွင့်ထားပါတယ်။ ဒီစာမျက်နှာမှာ Sample Data ကိုသာ အသုံးပြုထားပြီး
          သင့်ရဲ့ တကယ့် Products နဲ့ Orders တွေကို မပြောင်းလဲပါဘူး။
        </div>
      )}

      {!demoMode && (
        <div className="gi-real-notice">
          <i className="bi bi-database-check" />
          သင့်ရဲ့ လက်ရှိ Business Data တွေကို အသုံးပြုပြီး သုံးသပ်ထားပါတယ်။
        </div>
      )}

      <section className="gi-priority">
        <div className="gi-priority-top">
          <span className="gi-priority-tag">
            <i className="bi bi-stars" /> PRIORITY BUSINESS INSIGHT
          </span>
          <span className="gi-priority-count">
            {insights.length} insights found
          </span>
        </div>

        <div className="gi-priority-content">
          <div className="gi-priority-icon">
            <i className={`bi ${priorityInsight.icon}`} />
          </div>

          <div className="gi-priority-text">
            <h2>{priorityInsight.title}</h2>
            <p>{priorityInsight.description}</p>

            <div className="gi-priority-action">
              <strong><i className="bi bi-lightbulb" /> လုပ်ဆောင်သင့်တာ</strong>
              <span>{priorityInsight.action}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="gi-section">
        <div className="gi-section-heading">
          <div>
            <span className="gi-section-kicker">WHAT YOUR DATA TELLS YOU</span>
            <h2>Business Insights & Opportunities</h2>
            <p>စာရင်းထဲက တွေ့ရှိချက်တွေ၊ ဖြစ်နိုင်တဲ့အန္တရာယ်တွေနဲ့ လုပ်ဆောင်နိုင်မယ့် နည်းလမ်းတွေ။</p>
          </div>
          <span className="gi-count">{insights.length} findings</span>
        </div>

        <div className="gi-insight-grid">
          {insights.map((insight, index) => (
            <article className={`gi-insight-card ${insight.type}`} key={`${insight.title}-${index}`}>
              <div className="gi-insight-top">
                <div className="gi-insight-icon">
                  <i className={`bi ${insight.icon}`} />
                </div>
                <span className={`gi-status ${insight.type}`}>
                  {insight.type === 'danger'
                    ? 'Urgent'
                    : insight.type === 'warning'
                      ? 'Attention'
                      : insight.type === 'success'
                        ? 'Good'
                        : 'Opportunity'}
                </span>
              </div>

              <h3>{insight.title}</h3>
              <p>{insight.description}</p>

              <div className="gi-action">
                <strong>Recommended action</strong>
                <span>{insight.action}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="gi-section">
        <div className="gi-section-heading">
          <div>
            <span className="gi-section-kicker">SALES PERFORMANCE</span>
            <h2>Revenue Pattern</h2>
            <p>ပြီးခဲ့တဲ့ ၆ လအတွင်း Delivered Orders တွေရဲ့ ရောင်းရငွေ။</p>
          </div>
        </div>

        <div className="gi-panel">
          <div className="gi-chart-summary">
            <div>
              <span>ယခုလ ရောင်းရငွေ</span>
              <strong>{money(analysis.currentMonthRevenue)}</strong>
            </div>

            {analysis.revenueChange !== null && (
              <div className={`gi-change ${analysis.revenueChange >= 0 ? 'positive' : 'negative'}`}>
                <i className={`bi ${analysis.revenueChange >= 0 ? 'bi-arrow-up-right' : 'bi-arrow-down-right'}`} />
                {Math.abs(analysis.revenueChange).toFixed(1)}%
                <small>vs previous month</small>
              </div>
            )}
          </div>

          <div className="gi-chart">
            {analysis.monthlyData.map((month) => {
              const height = month.revenue > 0
                ? Math.max((month.revenue / maxRevenue) * 100, 5)
                : 3;

              return (
                <div className="gi-chart-column" key={month.label}>
                  <span className="gi-chart-value">
                    {month.revenue > 0
                      ? `${(month.revenue / 1000).toFixed(0)}k`
                      : '—'}
                  </span>
                  <div className="gi-bar-track">
                    <div
                      className="gi-bar"
                      style={{ height: `${height}%` }}
                    />
                  </div>
                  <span className="gi-chart-month">{month.label}</span>
                </div>
              );
            })}
          </div>

          <div className="gi-chart-footnote">
            <i className="bi bi-info-circle" />
            Revenue ကို Delivered Orders များမှသာ တွက်ချက်ထားပါတယ်။ Pending နဲ့
            Processing Orders တွေ မပါဝင်ပါဘူး။
          </div>
        </div>
      </section>

      <div className="gi-two-columns">
        <section className="gi-section">
          <div className="gi-section-heading">
            <div>
              <span className="gi-section-kicker">PRODUCT PERFORMANCE</span>
              <h2>Best-selling Products</h2>
              <p>ရောင်းအားအကောင်းဆုံး ပစ္စည်းများ။</p>
            </div>
          </div>

          <div className="gi-panel gi-product-panel">
            {analysis.topProducts.length > 0 ? (
              analysis.topProducts.slice(0, 5).map((product, index) => {
                const percentage = analysis.topProducts[0].revenue > 0
                  ? (product.revenue / analysis.topProducts[0].revenue) * 100
                  : 0;

                return (
                  <div className="gi-product-row" key={product.name}>
                    <div className="gi-product-rank">{index + 1}</div>
                    <div className="gi-product-info">
                      <div className="gi-product-name">{product.name}</div>
                      <div className="gi-product-meta">
                        {number(product.quantity)} units sold
                      </div>
                      <div className="gi-product-track">
                        <div style={{ width: `${percentage}%` }} />
                      </div>
                    </div>
                    <strong>{money(product.revenue)}</strong>
                  </div>
                );
              })
            ) : (
              <div className="gi-no-data">Delivered order data မရှိသေးပါ။</div>
            )}
          </div>
        </section>

        <section className="gi-section">
          <div className="gi-section-heading">
            <div>
              <span className="gi-section-kicker">INVENTORY MANAGEMENT</span>
              <h2>Inventory Decisions</h2>
              <p>Stock အခြေအနေအလိုက် ဆုံးဖြတ်သင့်တဲ့အချက်များ။</p>
            </div>
          </div>

          <div className="gi-panel gi-inventory-panel">
            <div className="gi-inventory-stat">
              <div className="gi-inventory-icon danger">
                <i className="bi bi-exclamation-circle" />
              </div>
              <div>
                <strong>{analysis.outOfStockProducts.length}</strong>
                <span>Stock ပြတ်နေသောပစ္စည်း</span>
              </div>
            </div>

            <div className="gi-inventory-stat">
              <div className="gi-inventory-icon warning">
                <i className="bi bi-box-seam" />
              </div>
              <div>
                <strong>{analysis.lowStockProducts.length}</strong>
                <span>Stock နည်းနေသောပစ္စည်း</span>
              </div>
            </div>

            <div className="gi-inventory-stat">
              <div className="gi-inventory-icon neutral">
                <i className="bi bi-hourglass-split" />
              </div>
              <div>
                <strong>{analysis.unsoldProducts.length}</strong>
                <span>အရောင်းမတွေ့ရသေးသောပစ္စည်း</span>
              </div>
            </div>

            <div className="gi-inventory-divider" />

            <div className="gi-inventory-note">
              <strong>အကြံပြုချက်</strong>
              <p>
                Stock ပြတ်နေတဲ့ပစ္စည်းတွေကို အရောင်းမှတ်တမ်းနဲ့ တွဲကြည့်ပြီး
                ပြန်မှာယူသင့်၊ မသင့် ဆုံးဖြတ်ပါ။ အရောင်းမရှိတဲ့ပစ္စည်းတွေကိုတော့
                ထပ်မမှာယူခင် Customer demand ကို စမ်းသပ်ပါ။
              </p>
            </div>
          </div>
        </section>
      </div>

      <section className="gi-section">
        <div className="gi-section-heading">
          <div>
            <span className="gi-section-kicker">MONEY & CASH FLOW</span>
            <h2>ငွေကြေးအခြေအနေ သုံးသပ်ချက်</h2>
            <p>ရောင်းရငွေ၊ လက်ခံရရှိငွေနဲ့ ခန့်မှန်းအမြတ်တို့ရဲ့ ကွာခြားချက်ကို လေ့လာပါ။</p>
          </div>
        </div>

        <div className="gi-financial-grid">
          <div className="gi-financial-card">
            <div className="gi-financial-icon purple">
              <i className="bi bi-graph-up-arrow" />
            </div>
            <span>ခန့်မှန်းအမြတ် (Estimated Gross Profit)</span>
            <strong>{money(analysis.estimatedProfit)}</strong>
            <small>ရောင်းရငွေထဲမှ ကုန်ပစ္စည်းအရင်းကျစရိတ်ကို နုတ်ထားခြင်း</small>
          </div>

          <div className="gi-financial-card">
            <div className="gi-financial-icon green">
              <i className="bi bi-wallet2" />
            </div>
            <span>လက်ခံရရှိပြီးငွေ (Payments Received)</span>
            <strong>{money(analysis.paymentsReceived)}</strong>
            <small>Customer များထံမှ အမှန်တကယ် လက်ခံရရှိထားသောငွေ</small>
          </div>

          <div className="gi-financial-card">
            <div className="gi-financial-icon orange">
              <i className="bi bi-clock-history" />
            </div>
            <span>မကောက်ခံရသေးသောငွေ (Outstanding Payments)</span>
            <strong>{money(analysis.outstanding)}</strong>
            <small>Customer များထံမှ လက်ခံရရှိရန် ကျန်ရှိနေသောငွေ</small>
          </div>

          <div className="gi-financial-card">
            <div className="gi-financial-icon blue">
              <i className="bi bi-boxes" />
            </div>
            <span>လက်ကျန်ပစ္စည်းအရင်းတန်ဖိုး (Inventory Cost Value)</span>
            <strong>{money(analysis.inventoryCost)}</strong>
            <small>လက်ကျန်ပစ္စည်းအရေအတွက် × တစ်ခုချင်းစီ၏ အရင်းဈေး</small>
          </div>
        </div>

        <div className="gi-financial-note">
          <i className="bi bi-info-circle" />
          <span>
            Estimated Gross Profit သည် Net Profit မဟုတ်ပါ။ Packaging၊
            delivery၊ advertising နဲ့ အခြားလုပ်ငန်းကုန်ကျစရိတ်များကို
            မနုတ်ရသေးပါ။ မှတ်တမ်းမရှိတဲ့ ကုန်ကျစရိတ်တွေကိုလည်း
            ဒီတွက်ချက်မှုမှာ ထည့်မတွက်ထားပါဘူး။
          </span>
        </div>
      </section>

      <section className="gi-section">
        <div className="gi-section-heading">
          <div>
            <span className="gi-section-kicker">BUSINESS OVERVIEW</span>
            <h2>Business at a Glance</h2>
            <p>လက်ရှိလုပ်ငန်းအခြေအနေကို အကျဉ်းချုပ်ကြည့်ရှုပါ။</p>
          </div>
        </div>

        <div className="gi-overview-grid">
          <div className="gi-overview-card">
            <span>Total Revenue</span>
            <strong>{money(analysis.revenue)}</strong>
            <small>Delivered orders only</small>
          </div>

          <div className="gi-overview-card">
            <span>Delivered Orders</span>
            <strong>{number(analysis.deliveredOrders.length)}</strong>
            <small>Completed sales</small>
          </div>

          <div className="gi-overview-card">
            <span>Average Order Value</span>
            <strong>{money(analysis.averageOrderValue)}</strong>
            <small>Revenue per delivered order</small>
          </div>

          <div className="gi-overview-card">
            <span>Gross Margin</span>
            <strong>{analysis.grossMargin.toFixed(1)}%</strong>
            <small>Estimated product margin</small>
          </div>

          <div className="gi-overview-card">
            <span>Repeat Customers</span>
            <strong>{number(analysis.repeatCustomers)}</strong>
            <small>Customers with multiple delivered orders</small>
          </div>

          <div className="gi-overview-card">
            <span>Orders to Process</span>
            <strong>{number(analysis.pendingOrders.length)}</strong>
            <small>Pending, Processing or Shipped</small>
          </div>
        </div>
      </section>

      <div className="gi-footer-note">
        <i className="bi bi-shield-check" />
        <span>
          ဒီ Insights တွေဟာ မှတ်တမ်းတင်ထားတဲ့ Products နဲ့ Orders အပေါ်
          အခြေခံတဲ့ rule-based analysis ဖြစ်ပါတယ်။ လုပ်ငန်းဆုံးဖြတ်ချက်ချရာမှာ
          အထောက်အကူပြုရန် ရည်ရွယ်ထားပြီး အမှန်တကယ်ရလဒ်ကို အာမမခံပါဘူး။
        </span>
      </div>
    </div>
  );
}

const styles = `
.gi-page {
  width: 100%;
  max-width: 1500px;
  margin: 0 auto;
  padding: 28px 30px 50px;
  color: #302b3d;
  font-family: inherit;
}

.gi-page * {
  box-sizing: border-box;
}

.gi-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24px;
  margin-bottom: 24px;
}

.gi-eyebrow,
.gi-section-kicker {
  display: block;
  color: #9278b4;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1.5px;
  margin-bottom: 8px;
}

.gi-header h1 {
  font-size: 30px;
  font-weight: 800;
  letter-spacing: -0.8px;
  margin: 0 0 8px;
  color: #30283d;
}

.gi-header p {
  font-size: 14px;
  line-height: 1.7;
  color: #81798d;
  margin: 0;
  max-width: 650px;
}

.gi-demo-control {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 12px 15px;
  border: 1px solid #e9e2f0;
  border-radius: 13px;
  background: #fff;
  flex-shrink: 0;
}

.gi-demo-label {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.gi-demo-label span {
  font-size: 13px;
  font-weight: 750;
  color: #41374f;
}

.gi-demo-label small {
  color: #9990a4;
  font-size: 11px;
}

.gi-toggle {
  width: 43px;
  height: 24px;
  border: 0;
  border-radius: 20px;
  padding: 3px;
  background: #d9d3df;
  cursor: pointer;
  transition: background .2s;
}

.gi-toggle span {
  display: block;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #fff;
  transition: transform .2s;
}

.gi-toggle.active {
  background: #8c70b1;
}

.gi-toggle.active span {
  transform: translateX(19px);
}

.gi-demo-notice,
.gi-real-notice {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 13px 16px;
  border-radius: 10px;
  font-size: 12px;
  line-height: 1.7;
  margin-bottom: 23px;
}

.gi-demo-notice {
  color: #76608e;
  background: #f2edf8;
  border: 1px solid #e9dff2;
}

.gi-real-notice {
  color: #477d66;
  background: #edf7f0;
  border: 1px solid #d9eddf;
}

.gi-demo-notice i,
.gi-real-notice i {
  font-size: 16px;
  margin-top: 1px;
}

.gi-priority {
  position: relative;
  overflow: hidden;
  padding: 23px 25px 25px;
  border-radius: 17px;
  color: #fff;
  background: linear-gradient(120deg, #514064 0%, #735b91 100%);
  margin-bottom: 38px;
}

.gi-priority::after {
  content: '';
  position: absolute;
  width: 260px;
  height: 260px;
  border-radius: 50%;
  border: 1px solid rgba(255,255,255,.09);
  right: -80px;
  top: -130px;
  pointer-events: none;
}

.gi-priority-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 22px;
}

.gi-priority-tag {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.2px;
  color: #e8d9fa;
}

.gi-priority-tag i {
  margin-right: 5px;
}

.gi-priority-count {
  font-size: 11px;
  color: #d4c7e1;
}

.gi-priority-content {
  display: flex;
  align-items: flex-start;
  gap: 17px;
  position: relative;
  z-index: 1;
}

.gi-priority-icon {
  width: 43px;
  height: 43px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: rgba(255,255,255,.14);
  font-size: 19px;
}

.gi-priority-text {
  flex: 1;
  min-width: 0;
}

.gi-priority-text h2 {
  color: #fff;
  font-size: 20px;
  line-height: 1.5;
  font-weight: 750;
  margin: 0 0 9px;
}

.gi-priority-text > p {
  color: #e6ddec;
  font-size: 13px;
  line-height: 1.8;
  margin: 0;
}

.gi-priority-action {
  margin-top: 18px;
  padding: 13px 15px;
  border-radius: 10px;
  background: rgba(255,255,255,.11);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.gi-priority-action strong {
  font-size: 12px;
  color: #f1e6ff;
}

.gi-priority-action span {
  font-size: 12px;
  line-height: 1.8;
  color: #eee5f5;
}

.gi-section {
  margin-bottom: 36px;
  min-width: 0;
}

.gi-section-heading {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 15px;
  margin-bottom: 17px;
}

.gi-section-heading h2 {
  color: #352d42;
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -.3px;
  margin: 0 0 5px;
}

.gi-section-heading p {
  color: #898194;
  font-size: 13px;
  line-height: 1.65;
  margin: 0;
}

.gi-section-kicker {
  font-size: 10px;
  margin-bottom: 7px;
}

.gi-count {
  padding: 6px 10px;
  border-radius: 20px;
  color: #80689c;
  background: #f0eaf6;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}

.gi-insight-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 15px;
}

.gi-insight-card {
  padding: 20px;
  border: 1px solid #ece7f0;
  border-radius: 14px;
  background: #fff;
  min-width: 0;
}

.gi-insight-card.danger {
  border-color: #f0dada;
}

.gi-insight-card.warning {
  border-color: #eee4d1;
}

.gi-insight-card.success {
  border-color: #dcece1;
}

.gi-insight-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.gi-insight-icon {
  width: 37px;
  height: 37px;
  display: grid;
  place-items: center;
  border-radius: 11px;
  color: #846ca2;
  background: #f0ebf6;
  font-size: 17px;
}

.gi-insight-card.danger .gi-insight-icon {
  color: #b65d5d;
  background: #faeeee;
}

.gi-insight-card.warning .gi-insight-icon {
  color: #a27b3d;
  background: #f9f2e7;
}

.gi-insight-card.success .gi-insight-icon {
  color: #4d8a65;
  background: #edf6ef;
}

.gi-status {
  padding: 5px 9px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 750;
}

.gi-status.danger {
  color: #ae5656;
  background: #faeeee;
}

.gi-status.warning {
  color: #98743e;
  background: #f9f2e7;
}

.gi-status.info {
  color: #78649a;
  background: #f1edf7;
}

.gi-status.success {
  color: #4d8963;
  background: #edf6ef;
}

.gi-insight-card h3 {
  color: #393044;
  font-size: 15px;
  line-height: 1.55;
  font-weight: 750;
  margin: 0 0 9px;
}

.gi-insight-card > p {
  color: #81798b;
  font-size: 12px;
  line-height: 1.85;
  margin: 0;
}

.gi-action {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-top: 16px;
  padding: 12px 13px;
  border-radius: 9px;
  background: #f8f6fa;
}

.gi-action strong {
  color: #82699f;
  font-size: 11px;
}

.gi-action span {
  color: #635a6d;
  font-size: 11px;
  line-height: 1.8;
}

.gi-panel {
  background: #fff;
  border: 1px solid #ece7f0;
  border-radius: 15px;
  padding: 22px;
  min-width: 0;
}

.gi-chart-summary {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
}

.gi-chart-summary > div:first-child {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.gi-chart-summary span {
  color: #8b8294;
  font-size: 12px;
}

.gi-chart-summary strong {
  color: #3b3049;
  font-size: 25px;
  font-weight: 800;
}

.gi-change {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 800;
}

.gi-change small {
  color: #948b9c;
  font-size: 10px;
  font-weight: 500;
  margin-left: 3px;
}

.gi-change.positive {
  color: #4b9870;
}

.gi-change.negative {
  color: #c16c6c;
}

.gi-chart {
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  gap: 14px;
  height: 220px;
  padding: 22px 5px 0;
  margin-top: 20px;
  border-bottom: 1px solid #eee9f1;
}

.gi-chart-column {
  flex: 1;
  min-width: 0;
  height: 100%;
  display: flex;
  align-items: center;
  flex-direction: column;
  justify-content: flex-end;
  gap: 7px;
}

.gi-chart-value {
  min-height: 14px;
  color: #93879f;
  font-size: 10px;
  font-weight: 650;
}

.gi-bar-track {
  width: min(45px, 75%);
  flex: 1;
  display: flex;
  align-items: flex-end;
  background: #f5f1f8;
  border-radius: 7px 7px 0 0;
  overflow: hidden;
}

.gi-bar {
  width: 100%;
  min-height: 3px;
  border-radius: 7px 7px 0 0;
  background: linear-gradient(180deg, #a88dc6, #79619b);
  transition: height .3s;
}

.gi-chart-month {
  color: #847b8e;
  font-size: 11px;
  padding-bottom: 9px;
}

.gi-chart-footnote {
  display: flex;
  gap: 8px;
  color: #91889a;
  font-size: 11px;
  line-height: 1.7;
  margin-top: 15px;
}

.gi-chart-footnote i {
  flex-shrink: 0;
  color: #947db0;
}

.gi-two-columns {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 22px;
  align-items: start;
}

.gi-two-columns .gi-section {
  min-width: 0;
}

.gi-product-panel {
  padding: 8px 19px;
}

.gi-product-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 15px 0;
  border-bottom: 1px solid #f0edf2;
}

.gi-product-row:last-child {
  border-bottom: 0;
}

.gi-product-rank {
  width: 27px;
  height: 27px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 8px;
  color: #80689b;
  background: #f1edf6;
  font-size: 12px;
  font-weight: 800;
}

.gi-product-info {
  flex: 1;
  min-width: 0;
}

.gi-product-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #43394f;
  font-size: 12px;
  font-weight: 750;
}

.gi-product-meta {
  color: #9991a1;
  font-size: 10px;
  margin-top: 3px;
}

.gi-product-row > strong {
  flex-shrink: 0;
  color: #554665;
  font-size: 11px;
}

.gi-product-track {
  height: 5px;
  background: #f0edf3;
  border-radius: 5px;
  overflow: hidden;
  margin-top: 8px;
}

.gi-product-track > div {
  height: 100%;
  border-radius: 5px;
  background: #a48abb;
}

.gi-inventory-panel {
  padding: 18px 20px;
}

.gi-inventory-stat {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 0;
}

.gi-inventory-icon {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  border-radius: 10px;
  font-size: 16px;
}

.gi-inventory-icon.danger {
  color: #b96363;
  background: #faeeee;
}

.gi-inventory-icon.warning {
  color: #a27b3d;
  background: #f9f2e7;
}

.gi-inventory-icon.neutral {
  color: #816a9d;
  background: #f1edf7;
}

.gi-inventory-stat > div:last-child {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.gi-inventory-stat strong {
  color: #44394f;
  font-size: 17px;
  font-weight: 800;
}

.gi-inventory-stat span {
  color: #898092;
  font-size: 11px;
}

.gi-inventory-divider {
  height: 1px;
  background: #eeeaf1;
  margin: 12px 0;
}

.gi-inventory-note strong {
  color: #80689b;
  font-size: 11px;
}

.gi-inventory-note p {
  color: #81798b;
  font-size: 11px;
  line-height: 1.8;
  margin: 6px 0 0;
}

.gi-financial-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 13px;
}

.gi-financial-card {
  min-width: 0;
  padding: 18px;
  background: #fff;
  border: 1px solid #ece7f0;
  border-radius: 13px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 9px;
}

.gi-financial-icon {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  font-size: 16px;
}

.gi-financial-icon.purple {
  color: #856aa5;
  background: #f1edf7;
}

.gi-financial-icon.green {
  color: #4e9069;
  background: #edf6ef;
}

.gi-financial-icon.orange {
  color: #ad8147;
  background: #faf3e9;
}

.gi-financial-icon.blue {
  color: #6586a9;
  background: #eef3f8;
}

.gi-financial-card > span {
  color: #766d80;
  font-size: 11px;
  line-height: 1.6;
  font-weight: 650;
}

.gi-financial-card > strong {
  color: #3c3248;
  font-size: 19px;
  line-height: 1.35;
  font-weight: 800;
  overflow-wrap: anywhere;
}

.gi-financial-card > small {
  color: #9991a1;
  font-size: 10px;
  line-height: 1.7;
}

.gi-financial-note {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  color: #8a8193;
  font-size: 11px;
  line-height: 1.8;
  margin-top: 14px;
  padding: 12px 14px;
  background: #f8f6fa;
  border-radius: 9px;
}

.gi-financial-note i {
  color: #8c75a8;
  flex-shrink: 0;
  margin-top: 2px;
}

.gi-overview-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 13px;
}

.gi-overview-card {
  padding: 18px;
  border-radius: 13px;
  border: 1px solid #ece7f0;
  background: #fff;
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
}

.gi-overview-card span {
  color: #8a8193;
  font-size: 11px;
  font-weight: 650;
}

.gi-overview-card strong {
  color: #42364f;
  font-size: 20px;
  font-weight: 800;
  overflow-wrap: anywhere;
}

.gi-overview-card small {
  color: #a29aa9;
  font-size: 10px;
  line-height: 1.5;
}

.gi-footer-note {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 14px 16px;
  border-radius: 10px;
  background: #f4f1f7;
  color: #8a8193;
  font-size: 11px;
  line-height: 1.8;
}

.gi-footer-note i {
  color: #8a73a6;
  flex-shrink: 0;
  margin-top: 2px;
}

.gi-empty {
  min-height: 350px;
  border: 1px dashed #ded5e8;
  border-radius: 16px;
  background: #fff;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  padding: 35px;
}

.gi-empty-icon {
  width: 60px;
  height: 60px;
  display: grid;
  place-items: center;
  border-radius: 17px;
  background: #f1edf7;
  color: #856da2;
  font-size: 25px;
  margin-bottom: 18px;
}

.gi-empty h2 {
  color: #3d3348;
  font-size: 19px;
  font-weight: 800;
  margin: 0 0 9px;
}

.gi-empty p {
  max-width: 500px;
  color: #898092;
  font-size: 13px;
  line-height: 1.8;
  margin: 0 0 20px;
}

.gi-primary-button,
.gi-demo-button {
  border: 0;
  border-radius: 9px;
  padding: 11px 16px;
  background: #826a9f;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: background .2s, transform .2s;
}

.gi-primary-button:hover,
.gi-demo-button:hover {
  background: #705789;
  transform: translateY(-1px);
}

.gi-demo-button {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.gi-no-data {
  color: #92899a;
  font-size: 12px;
  padding: 22px 5px;
  text-align: center;
}

@media (max-width: 1100px) {
  .gi-financial-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 800px) {
  .gi-page {
    padding: 22px 18px 40px;
  }

  .gi-two-columns {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .gi-overview-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .gi-page {
    padding: 18px 13px 35px;
  }

  .gi-header {
    flex-direction: column;
  }

  .gi-header h1 {
    font-size: 25px;
  }

  .gi-demo-control {
    align-self: flex-start;
  }

  .gi-insight-grid {
    grid-template-columns: 1fr;
  }

  .gi-priority {
    padding: 19px;
  }

  .gi-priority-content {
    gap: 12px;
  }

  .gi-priority-text h2 {
    font-size: 17px;
  }

  .gi-section-heading h2 {
    font-size: 18px;
  }

  .gi-financial-grid {
    grid-template-columns: 1fr;
  }

  .gi-overview-grid {
    grid-template-columns: 1fr 1fr;
  }

  .gi-overview-card {
    padding: 14px;
  }

  .gi-overview-card strong {
    font-size: 17px;
  }

  .gi-chart {
    gap: 7px;
    height: 190px;
  }

  .gi-chart-value {
    font-size: 9px;
  }

  .gi-chart-month {
    font-size: 10px;
  }

  .gi-product-row {
    gap: 8px;
  }

  .gi-product-row > strong {
    font-size: 10px;
  }
}
`;

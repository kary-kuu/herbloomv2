
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

const AppContext = createContext(null);

const DATA_KEY = 'herbloom_data_v1';
const USER_KEY = 'herbloom_user_v1';

const COLLECTIONS = [
  'products',
  'customers',
  'suppliers',
  'orders',
  'transactions',
  'marketingPosts',
  'growthPlans',
  'tasks',
  'purchases',
];

const daysAgo = (days) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
};

const createInitialData = () => ({
  businessProfile: {
    businessName: 'Bloom & Beyond',
    ownerName: 'May Thiri',
    currency: 'MMK',
    phone: '09 765 432 100',
    address: 'Yangon, Myanmar',
    businessType: 'Fashion & Lifestyle',
  },

  products: [
    {
      id: 'p1',
      name: 'Classic Leather Wallet',
      category: 'Accessories',
      description: 'Minimal everyday wallet with a timeless design.',
      price: 45000,
      sellingPrice: 45000,
      cost: 25000,
      costPrice: 25000,
      stock: 24,
      stockQuantity: 24,
      lowStockAlert: 5,
      lowStockThreshold: 5,
      status: 'Active',
      createdAt: daysAgo(60),
    },
    {
      id: 'p2',
      name: 'Everyday Tote Bag',
      category: 'Bags',
      description: 'Spacious handmade tote bag for daily use.',
      price: 38000,
      sellingPrice: 38000,
      cost: 19000,
      costPrice: 19000,
      stock: 12,
      stockQuantity: 12,
      lowStockAlert: 5,
      lowStockThreshold: 5,
      status: 'Active',
      createdAt: daysAgo(45),
    },
    {
      id: 'p3',
      name: 'Floral Gift Box',
      category: 'Gifts',
      description: 'A curated gift box for special occasions.',
      price: 25000,
      sellingPrice: 25000,
      cost: 14000,
      costPrice: 14000,
      stock: 8,
      stockQuantity: 8,
      lowStockAlert: 5,
      lowStockThreshold: 5,
      status: 'Active',
      createdAt: daysAgo(30),
    },
    {
      id: 'p4',
      name: 'Minimalist Crossbody Bag',
      category: 'Bags',
      description: 'Compact crossbody bag with adjustable straps.',
      price: 55000,
      sellingPrice: 55000,
      cost: 31000,
      costPrice: 31000,
      stock: 3,
      stockQuantity: 3,
      lowStockAlert: 5,
      lowStockThreshold: 5,
      status: 'Active',
      createdAt: daysAgo(20),
    },
    {
      id: 'p5',
      name: 'Custom Floral Dress',
      category: 'Clothing',
      description: 'Made-to-order floral dress.',
      price: 65000,
      sellingPrice: 65000,
      cost: 35000,
      costPrice: 35000,
      stock: 5,
      stockQuantity: 5,
      lowStockAlert: 3,
      lowStockThreshold: 3,
      status: 'Active',
      createdAt: daysAgo(15),
    },
    {
      id: 'p6',
      name: 'Pearl Hair Clip Set',
      category: 'Accessories',
      description: 'Elegant handmade pearl hair accessories.',
      price: 12000,
      sellingPrice: 12000,
      cost: 5000,
      costPrice: 5000,
      stock: 0,
      stockQuantity: 0,
      lowStockAlert: 5,
      lowStockThreshold: 5,
      status: 'Out of Stock',
      createdAt: daysAgo(10),
    },
  ],

  customers: [
    {
      id: 'c1',
      name: 'May Thiri',
      phone: '09 450 111 222',
      email: 'may@example.com',
      address: 'Sanchaung, Yangon',
      totalOrders: 4,
      totalSpent: 173000,
      notes: 'Regular customer. Prefers neutral colors.',
      createdAt: daysAgo(50),
    },
    {
      id: 'c2',
      name: 'Su Mon',
      phone: '09 450 222 333',
      email: 'sumon@example.com',
      address: 'Kamayut, Yangon',
      totalOrders: 3,
      totalSpent: 108000,
      notes: 'Interested in bags and accessories.',
      createdAt: daysAgo(42),
    },
    {
      id: 'c3',
      name: 'Ei Ei',
      phone: '09 450 333 444',
      email: 'eiei@example.com',
      address: 'Bahan, Yangon',
      totalOrders: 5,
      totalSpent: 215000,
      notes: 'Often orders gifts for special occasions.',
      createdAt: daysAgo(35),
    },
    {
      id: 'c4',
      name: 'Hnin Pwint',
      phone: '09 450 444 555',
      email: 'hnin@example.com',
      address: 'Thingangyun, Yangon',
      totalOrders: 2,
      totalSpent: 93000,
      notes: 'Prefers custom designs.',
      createdAt: daysAgo(25),
    },
    {
      id: 'c5',
      name: 'Thazin',
      phone: '09 450 555 666',
      email: 'thazin@example.com',
      address: 'Tamwe, Yangon',
      totalOrders: 2,
      totalSpent: 77000,
      notes: 'New customer.',
      createdAt: daysAgo(12),
    },
    {
      id: 'c6',
      name: 'Nandar',
      phone: '09 450 666 777',
      email: 'nandar@example.com',
      address: 'Hlaing, Yangon',
      totalOrders: 1,
      totalSpent: 55000,
      notes: 'Interested in minimalist bags.',
      createdAt: daysAgo(5),
    },
  ],

  suppliers: [
    {
      id: 's1',
      name: 'Golden Fabric House',
      contactPerson: 'U Aung',
      phone: '09 500 111 222',
      category: 'Fabric',
      address: 'Bogyoke Market, Yangon',
      notes: 'Main fabric supplier.',
      createdAt: daysAgo(90),
    },
    {
      id: 's2',
      name: 'Myanmar Leather Supply',
      contactPerson: 'Daw Hla',
      phone: '09 500 222 333',
      category: 'Leather & Materials',
      address: 'Mingalar Market, Yangon',
      notes: 'Leather and bag materials.',
      createdAt: daysAgo(75),
    },
    {
      id: 's3',
      name: 'Pretty Packaging MM',
      contactPerson: 'Su Su',
      phone: '09 500 333 444',
      category: 'Packaging',
      address: 'Latha Township, Yangon',
      notes: 'Gift boxes and packaging.',
      createdAt: daysAgo(40),
    },
    {
      id: 's4',
      name: 'Craft Accessories',
      contactPerson: 'Ko Min',
      phone: '09 500 444 555',
      category: 'Accessories',
      address: 'Yangon, Myanmar',
      notes: 'Small accessories and decorative items.',
      createdAt: daysAgo(20),
    },
  ],

  orders: [
    {
      id: 'o1',
      orderNumber: 'HB-1001',
      customerId: 'c1',
      customerName: 'May Thiri',
      productId: 'p1',
      productName: 'Classic Leather Wallet',
      items: [
        {
          productId: 'p1',
          productName: 'Classic Leather Wallet',
          quantity: 2,
          price: 45000,
        },
      ],
      quantity: 2,
      unitPrice: 45000,
      subtotal: 90000,
      total: 90000,
      status: 'Completed',
      orderStatus: 'Completed',
      paymentStatus: 'Paid',
      orderDate: daysAgo(2),
      notes: 'Delivered successfully.',
    },
    {
      id: 'o2',
      orderNumber: 'HB-1002',
      customerId: 'c2',
      customerName: 'Su Mon',
      productId: 'p2',
      productName: 'Everyday Tote Bag',
      items: [
        {
          productId: 'p2',
          productName: 'Everyday Tote Bag',
          quantity: 1,
          price: 38000,
        },
      ],
      quantity: 1,
      unitPrice: 38000,
      subtotal: 38000,
      total: 38000,
      status: 'Pending',
      orderStatus: 'Pending',
      paymentStatus: 'Unpaid',
      orderDate: daysAgo(1),
      notes: 'Waiting for payment confirmation.',
    },
    {
      id: 'o3',
      orderNumber: 'HB-1003',
      customerId: 'c3',
      customerName: 'Ei Ei',
      productId: 'p3',
      productName: 'Floral Gift Box',
      items: [
        {
          productId: 'p3',
          productName: 'Floral Gift Box',
          quantity: 2,
          price: 25000,
        },
      ],
      quantity: 2,
      unitPrice: 25000,
      subtotal: 50000,
      total: 50000,
      status: 'Completed',
      orderStatus: 'Completed',
      paymentStatus: 'Paid',
      orderDate: daysAgo(4),
      notes: 'Customer requested gift wrapping.',
    },
    {
      id: 'o4',
      orderNumber: 'HB-1004',
      customerId: 'c4',
      customerName: 'Hnin Pwint',
      productId: 'p5',
      productName: 'Custom Floral Dress',
      items: [
        {
          productId: 'p5',
          productName: 'Custom Floral Dress',
          quantity: 1,
          price: 65000,
        },
      ],
      quantity: 1,
      unitPrice: 65000,
      subtotal: 65000,
      total: 65000,
      status: 'Processing',
      orderStatus: 'Processing',
      paymentStatus: 'Paid',
      orderDate: daysAgo(3),
      notes: 'Custom size order.',
    },
    {
      id: 'o5',
      orderNumber: 'HB-1005',
      customerId: 'c1',
      customerName: 'May Thiri',
      productId: 'p2',
      productName: 'Everyday Tote Bag',
      items: [
        {
          productId: 'p2',
          productName: 'Everyday Tote Bag',
          quantity: 1,
          price: 38000,
        },
      ],
      quantity: 1,
      unitPrice: 38000,
      subtotal: 38000,
      total: 38000,
      status: 'Completed',
      orderStatus: 'Completed',
      paymentStatus: 'Paid',
      orderDate: daysAgo(8),
      notes: 'Repeat purchase.',
    },
    {
      id: 'o6',
      orderNumber: 'HB-1006',
      customerId: 'c5',
      customerName: 'Thazin',
      productId: 'p4',
      productName: 'Minimalist Crossbody Bag',
      items: [
        {
          productId: 'p4',
          productName: 'Minimalist Crossbody Bag',
          quantity: 1,
          price: 55000,
        },
      ],
      quantity: 1,
      unitPrice: 55000,
      subtotal: 55000,
      total: 55000,
      status: 'Completed',
      orderStatus: 'Completed',
      paymentStatus: 'Paid',
      orderDate: daysAgo(12),
      notes: 'Delivered.',
    },
    {
      id: 'o7',
      orderNumber: 'HB-1007',
      customerId: 'c6',
      customerName: 'Nandar',
      productId: 'p4',
      productName: 'Minimalist Crossbody Bag',
      items: [
        {
          productId: 'p4',
          productName: 'Minimalist Crossbody Bag',
          quantity: 1,
          price: 55000,
        },
      ],
      quantity: 1,
      unitPrice: 55000,
      subtotal: 55000,
      total: 55000,
      status: 'Processing',
      orderStatus: 'Processing',
      paymentStatus: 'Paid',
      orderDate: daysAgo(5),
      notes: 'Preparing for dispatch.',
    },
    {
      id: 'o8',
      orderNumber: 'HB-1008',
      customerId: 'c3',
      customerName: 'Ei Ei',
      productId: 'p1',
      productName: 'Classic Leather Wallet',
      items: [
        {
          productId: 'p1',
          productName: 'Classic Leather Wallet',
          quantity: 1,
          price: 45000,
        },
      ],
      quantity: 1,
      unitPrice: 45000,
      subtotal: 45000,
      total: 45000,
      status: 'Pending',
      orderStatus: 'Pending',
      paymentStatus: 'Unpaid',
      orderDate: daysAgo(0),
      notes: 'New order.',
    },
  ],

  transactions: [
    {
      id: 't1',
      type: 'income',
      category: 'Sales',
      description: 'Wallet order HB-1001',
      amount: 90000,
      date: daysAgo(2),
    },
    {
      id: 't2',
      type: 'income',
      category: 'Sales',
      description: 'Gift box order HB-1003',
      amount: 50000,
      date: daysAgo(4),
    },
    {
      id: 't3',
      type: 'income',
      category: 'Sales',
      description: 'Tote bag order HB-1005',
      amount: 38000,
      date: daysAgo(8),
    },
    {
      id: 't4',
      type: 'income',
      category: 'Sales',
      description: 'Crossbody bag order HB-1006',
      amount: 55000,
      date: daysAgo(12),
    },
    {
      id: 't5',
      type: 'income',
      category: 'Sales',
      description: 'Custom dress order HB-1004',
      amount: 65000,
      date: daysAgo(3),
    },
    {
      id: 't6',
      type: 'expense',
      category: 'Inventory',
      description: 'Fabric and leather materials',
      amount: 125000,
      date: daysAgo(6),
    },
    {
      id: 't7',
      type: 'expense',
      category: 'Packaging',
      description: 'Gift boxes and packaging supplies',
      amount: 35000,
      date: daysAgo(9),
    },
    {
      id: 't8',
      type: 'expense',
      category: 'Marketing',
      description: 'Facebook page promotion',
      amount: 20000,
      date: daysAgo(11),
    },
    {
      id: 't9',
      type: 'expense',
      category: 'Operations',
      description: 'Delivery and transportation',
      amount: 18000,
      date: daysAgo(3),
    },
    {
      id: 't10',
      type: 'expense',
      category: 'Utilities',
      description: 'Internet and electricity',
      amount: 25000,
      date: daysAgo(15),
    },
  ],

  purchases: [
    {
      id: 'pu1',
      supplierId: 's1',
      supplierName: 'Golden Fabric House',
      description: 'Fabric materials',
      category: 'Fabric',
      amount: 80000,
      quantity: 20,
      purchaseDate: daysAgo(15),
      date: daysAgo(15),
      status: 'Received',
    },
    {
      id: 'pu2',
      supplierId: 's2',
      supplierName: 'Myanmar Leather Supply',
      description: 'Leather materials',
      category: 'Leather & Materials',
      amount: 45000,
      quantity: 10,
      purchaseDate: daysAgo(8),
      date: daysAgo(8),
      status: 'Received',
    },
    {
      id: 'pu3',
      supplierId: 's3',
      supplierName: 'Pretty Packaging MM',
      description: 'Gift packaging',
      category: 'Packaging',
      amount: 35000,
      quantity: 25,
      purchaseDate: daysAgo(4),
      date: daysAgo(4),
      status: 'Received',
    },
  ],

  marketingPosts: [
    {
      id: 'm1',
      title: 'Everyday Tote Bag Launch',
      platform: 'Facebook',
      content:
        'Looking for a bag that is both practical and beautiful? 🌷 Our Everyday Tote Bag is designed for your daily essentials, from university days to weekend outings. Spacious, lightweight and easy to style. Available now for 38,000 Ks. Message our page to order!',
      status: 'Published',
      createdAt: daysAgo(3),
    },
    {
      id: 'm2',
      title: 'Classic Wallet Promotion',
      platform: 'TikTok',
      content:
        'A simple wallet that goes with everything. 🤎 Our Classic Leather Wallet is made for everyday use, with a clean design and practical storage. Available for 45,000 Ks. Send us a message to order yours!',
      status: 'Draft',
      createdAt: daysAgo(1),
    },
    {
      id: 'm3',
      title: 'Gift Box Collection',
      platform: 'Facebook',
      content:
        'A little gift can make someone feel truly special. 🎁 Our Floral Gift Box is thoughtfully arranged for birthdays, celebrations and just-because moments. Starting at 25,000 Ks. Contact us for details and custom requests!',
      status: 'Scheduled',
      createdAt: daysAgo(0),
    },
  ],

  growthPlans: [
    {
      id: 'g1',
      title: 'Improve Repeat Purchases',
      goal: 'Increase repeat customer orders',
      description: 'Follow up with previous customers and introduce a returning-customer offer.',
      status: 'In Progress',
      progress: 45,
      createdAt: daysAgo(10),
    },
    {
      id: 'g2',
      title: 'Improve Inventory Planning',
      goal: 'Reduce stock shortages',
      description: 'Review fast-moving products and prepare small restocks before stock runs out.',
      status: 'In Progress',
      progress: 65,
      createdAt: daysAgo(7),
    },
  ],

  tasks: [
    {
      id: 'task1',
      title: 'Restock Minimalist Crossbody Bags',
      description: 'Contact the leather supplier and confirm the next material order.',
      category: 'Inventory',
      priority: 'High',
      status: 'Pending',
      dueDate: daysAgo(-1),
      createdAt: daysAgo(2),
    },
    {
      id: 'task2',
      title: 'Reply to pending customer orders',
      description: 'Confirm payment and delivery details for new orders.',
      category: 'Orders',
      priority: 'High',
      status: 'In Progress',
      dueDate: daysAgo(0),
      createdAt: daysAgo(1),
    },
    {
      id: 'task3',
      title: 'Publish the new tote bag content',
      description: 'Prepare photos and publish the Facebook promotional post.',
      category: 'Marketing',
      priority: 'Medium',
      status: 'Pending',
      dueDate: daysAgo(-2),
      createdAt: daysAgo(1),
    },
    {
      id: 'task4',
      title: 'Review monthly expenses',
      description: 'Check inventory, packaging and delivery expenses.',
      category: 'Finance',
      priority: 'Medium',
      status: 'Completed',
      dueDate: daysAgo(3),
      createdAt: daysAgo(8),
    },
    {
      id: 'task5',
      title: 'Follow up with repeat customers',
      description: 'Send a friendly message to customers who purchased previously.',
      category: 'Customers',
      priority: 'Low',
      status: 'Pending',
      dueDate: daysAgo(-4),
      createdAt: daysAgo(1),
    },
  ],
});

function loadStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function hasExistingRecords(saved) {
  return COLLECTIONS.some(
    (collection) =>
      Array.isArray(saved?.[collection]) &&
      saved[collection].length > 0
  );
}

function createId() {
  return globalThis.crypto?.randomUUID?.()
    ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function AppProvider({ children }) {
  const [data, setData] = useState(() => {
    const saved = loadStorage(DATA_KEY, null);

    if (!saved || !hasExistingRecords(saved)) {
      return createInitialData();
    }

    return {
      ...createInitialData(),
      ...saved,
    };
  });

  const [currentUser, setCurrentUser] = useState(() =>
    loadStorage(USER_KEY, null)
  );

  const [isDemoMode, setIsDemoMode] = useState(true);

  useEffect(() => {
    localStorage.setItem(DATA_KEY, JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(USER_KEY, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  }, [currentUser]);

  const addRecord = useCallback((collection, record) => {
    if (!COLLECTIONS.includes(collection)) return null;

    const now = new Date().toISOString();

    const newRecord = {
      ...record,
      id: record.id ?? createId(),
      createdAt: record.createdAt ?? now,
      updatedAt: now,
    };

    setData((previous) => ({
      ...previous,
      [collection]: [
        ...(previous[collection] ?? []),
        newRecord,
      ],
    }));

    return newRecord;
  }, []);

  const updateRecord = useCallback((collection, id, updates) => {
    if (!COLLECTIONS.includes(collection) || id == null) {
      return false;
    }

    setData((previous) => {
      const records = previous[collection] ?? [];
      const exists = records.some(
        (record) => String(record.id) === String(id)
      );

      if (!exists) return previous;

      return {
        ...previous,
        [collection]: records.map((record) =>
          String(record.id) === String(id)
            ? {
                ...record,
                ...updates,
                id: record.id,
                updatedAt: new Date().toISOString(),
              }
            : record
        ),
      };
    });

    return true;
  }, []);

  const deleteRecord = useCallback((collection, id) => {
    if (!COLLECTIONS.includes(collection) || id == null) return;

    setData((previous) => ({
      ...previous,
      [collection]: (previous[collection] ?? []).filter(
        (record) => String(record.id) !== String(id)
      ),
    }));
  }, []);

  const updateBusinessProfile = useCallback((updates) => {
    setData((previous) => ({
      ...previous,
      businessProfile: {
        ...(previous.businessProfile ?? {}),
        ...updates,
      },
    }));
  }, []);

  const login = useCallback(({ name, email }) => {
    const user = {
      id: createId(),
      name: name?.trim() || 'Business Owner',
      email: email?.trim() || '',
    };

    setCurrentUser(user);
    return user;
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
  }, []);

  const resetDemoData = useCallback(() => {
    setData(createInitialData());
    setIsDemoMode(true);
  }, []);

  const value = useMemo(() => ({
    data,
    currentUser,
    isAuthenticated: Boolean(currentUser),
    isDemoMode,

    businessProfile: data.businessProfile ?? {},
    products: data.products ?? [],
    customers: data.customers ?? [],
    suppliers: data.suppliers ?? [],
    orders: data.orders ?? [],
    transactions: data.transactions ?? [],
    marketingPosts: data.marketingPosts ?? [],
    growthPlans: data.growthPlans ?? [],
    tasks: data.tasks ?? [],
    purchases: data.purchases ?? [],

    addRecord,
    updateRecord,
    deleteRecord,
    updateBusinessProfile,
    login,
    logout,
    resetDemoData,
  }), [
    data,
    currentUser,
    isDemoMode,
    addRecord,
    updateRecord,
    deleteRecord,
    updateBusinessProfile,
    login,
    logout,
    resetDemoData,
  ]);

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useApp must be used inside AppProvider');
  }

  return context;
}

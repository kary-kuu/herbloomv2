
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

function createInitialData() {
  return {
    businessProfile: {
      businessName: 'My Little Business',
      ownerName: '',
      currency: 'MMK',
    },
    products: [],
    customers: [],
    suppliers: [],
    orders: [],
    transactions: [],
    marketingPosts: [],
    growthPlans: [],
    tasks: [],
    purchases: [],
  };
}

function loadStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function createId() {
  return globalThis.crypto?.randomUUID?.()
    ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function AppProvider({ children }) {
  const [data, setData] = useState(() => {
    const saved = loadStorage(DATA_KEY, null);

    if (!saved) return createInitialData();

    return {
      ...createInitialData(),
      ...saved,
    };
  });

  const [currentUser, setCurrentUser] = useState(() =>
    loadStorage(USER_KEY, null)
  );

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
  }, []);

  const value = useMemo(() => ({
    data,
    currentUser,
    isAuthenticated: Boolean(currentUser),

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

import type { AppState, Action, PendingSyncAction, User, Item, Transaction } from '../types';

export const defaultInitialState: AppState = {
  items: [],
  transactions: [],
  categories: [
    { id: 'c1', name: 'Benih', syncStatus: 'synced' },
    { id: 'c2', name: 'Alat', syncStatus: 'synced' },
  ],
  warehouses: [
    { id: 'w1', name: 'Gudang Utama', capacity: 1000, syncStatus: 'synced' }
  ],
  currentWarehouseId: 'w1',
  user: {
    name: '',
    storeCode: '',
    role: 'Staff',
  },
  notifications: [],
  isLoggedIn: false,
  isOnline: navigator.onLine,
  theme: 'dark',
  pendingQueue: [],
};

// Helper untuk memuat data dari localStorage berdasarkan Kode Toko
export const loadStateForStore = (storeCode: string): Partial<AppState> => {
    try {
        const key = `bakulTani_store_${storeCode}`;
        const stored = localStorage.getItem(key);
        if (stored) {
            return JSON.parse(stored);
        }
    } catch (e) {
        console.error("Error loading store state", e);
    }
    return {};
};

// Helper untuk membuat item antrian
const createPendingAction = (
    actionType: 'CREATE' | 'UPDATE' | 'DELETE',
    entity: 'ITEM' | 'TRANSACTION' | 'CATEGORY' | 'WAREHOUSE',
    data: any
): PendingSyncAction => ({
    id: `sync_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    actionType,
    entity,
    data,
    timestamp: Date.now()
});

export const appReducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case 'ADD_ITEM': {
        const { item, transaction } = action.payload;
        const pendingItem = createPendingAction('CREATE', 'ITEM', item);
        const pendingTrans = createPendingAction('CREATE', 'TRANSACTION', transaction);
        
        return {
            ...state,
            items: [...state.items, item],
            transactions: [...state.transactions, transaction],
            pendingQueue: [...state.pendingQueue, pendingItem, pendingTrans]
        };
    }
    case 'UPDATE_STOCK': {
        const { itemId, quantityChange, transaction } = action.payload;
        const oldItem = state.items.find(item => item.id === itemId);
        const newItems = state.items.map(item =>
            item.id === itemId ? { ...item, quantity: item.quantity + quantityChange } : item
        );
        const updatedItem = newItems.find(item => item.id === itemId);
        let newNotifications = [...state.notifications];

        if (updatedItem && oldItem && transaction.type === 'out' && updatedItem.lowStockThreshold > 0) {
            const oldQuantity = oldItem.quantity;
            const newQuantity = updatedItem.quantity;

            if (newQuantity <= updatedItem.lowStockThreshold && oldQuantity > updatedItem.lowStockThreshold) {
                const hasExistingNotification = state.notifications.some(n => n.message.includes(`"${updatedItem.name}"`));
                if (!hasExistingNotification) {
                    newNotifications.push({
                        id: `notif_${Date.now()}`,
                        message: `Stok untuk "${updatedItem.name}" rendah! Sisa ${newQuantity} ${updatedItem.unit}.`,
                        type: 'warning'
                    });
                }
            }
        }
        
        const pendingStockUpdate = createPendingAction('UPDATE', 'ITEM', { id: itemId, quantityChange });
        const pendingTrans = createPendingAction('CREATE', 'TRANSACTION', transaction);

        return {
            ...state,
            items: newItems,
            transactions: [...state.transactions, transaction],
            notifications: newNotifications,
            pendingQueue: [...state.pendingQueue, pendingStockUpdate, pendingTrans]
        };
    }
    case 'UPDATE_ITEM_DETAILS':
        const pendingUpdate = createPendingAction('UPDATE', 'ITEM', action.payload);
        return {
            ...state,
            items: state.items.map(item =>
            item.id === action.payload.id ? action.payload : item
            ),
            pendingQueue: [...state.pendingQueue, pendingUpdate]
        };
    case 'ADD_CATEGORY':
        const newCategory = {
            ...action.payload,
            syncStatus: state.isOnline ? ('synced' as const) : ('pending' as const)
        };
        const pendingCat = createPendingAction('CREATE', 'CATEGORY', newCategory);
        return {
            ...state,
            categories: [...state.categories, newCategory],
            pendingQueue: [...state.pendingQueue, pendingCat]
        };
    case 'UPDATE_CATEGORY':
        const updatedCategory = {
            ...action.payload,
            syncStatus: state.isOnline ? ('synced' as const) : ('pending' as const)
        };
        const pendingCatUpdate = createPendingAction('UPDATE', 'CATEGORY', updatedCategory);
        return {
            ...state,
            categories: state.categories.map(cat =>
            cat.id === action.payload.id ? updatedCategory : cat
            ),
            pendingQueue: [...state.pendingQueue, pendingCatUpdate]
        };
    case 'DELETE_CATEGORY':
        const pendingCatDelete = createPendingAction('DELETE', 'CATEGORY', { id: action.payload.id });
        return {
            ...state,
            categories: state.categories.filter(cat => cat.id !== action.payload.id),
            items: state.items.map(item => 
            item.categoryId === action.payload.id 
                ? { ...item, categoryId: '' } 
                : item
            ),
            pendingQueue: [...state.pendingQueue, pendingCatDelete]
        };
    case 'ADD_WAREHOUSE':
        const newWarehouse = {
            ...action.payload,
            syncStatus: state.isOnline ? ('synced' as const) : ('pending' as const)
        };
        const pendingWh = createPendingAction('CREATE', 'WAREHOUSE', newWarehouse);
        return {
            ...state,
            warehouses: [...state.warehouses, newWarehouse],
            pendingQueue: [...state.pendingQueue, pendingWh]
        };
    case 'UPDATE_WAREHOUSE':
        const updatedWarehouse = {
            ...action.payload,
            syncStatus: state.isOnline ? ('synced' as const) : ('pending' as const)
        };
        const pendingWhUpdate = createPendingAction('UPDATE', 'WAREHOUSE', updatedWarehouse);
        return {
            ...state,
            warehouses: state.warehouses.map(wh =>
            wh.id === action.payload.id ? updatedWarehouse : wh
            ),
            pendingQueue: [...state.pendingQueue, pendingWhUpdate]
        };
    case 'DELETE_WAREHOUSE':
        const isDeletingCurrent = state.currentWarehouseId === action.payload.id;
        const remainingWarehouses = state.warehouses.filter(wh => wh.id !== action.payload.id);
        const pendingWhDelete = createPendingAction('DELETE', 'WAREHOUSE', { id: action.payload.id });
        
        return {
            ...state,
            warehouses: remainingWarehouses,
            currentWarehouseId: isDeletingCurrent && remainingWarehouses.length > 0 ? remainingWarehouses[0].id : state.currentWarehouseId,
            pendingQueue: [...state.pendingQueue, pendingWhDelete]
        };
    case 'SELECT_WAREHOUSE':
        return {
            ...state,
            currentWarehouseId: action.payload
        };
    case 'UPDATE_USER':
      return {
        ...state,
        user: action.payload,
      };
    case 'RESET_DATA':
        return { ...defaultInitialState, user: state.user, isLoggedIn: true, isOnline: state.isOnline, theme: state.theme };
    case 'RESTORE_DATA':
        return { ...action.payload, notifications: [], isOnline: state.isOnline, isLoggedIn: true };
    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [...state.notifications, action.payload],
      };
    case 'REMOVE_NOTIFICATION': {
        return {
            ...state,
            notifications: state.notifications.filter(n => n.id !== action.payload.id)
        }
    }
    case 'LOGIN': {
        const newUser = action.payload;
        const storeSpecificData = loadStateForStore(newUser.storeCode);
        
        const newState = {
            ...defaultInitialState,
            ...storeSpecificData,
            user: newUser,
            isLoggedIn: true,
            isOnline: state.isOnline,
            theme: state.theme,
        };

        // Ensure arrays exist in case of legacy data
        newState.items = Array.isArray(newState.items) ? newState.items : [];
        newState.transactions = Array.isArray(newState.transactions) ? newState.transactions : [];
        newState.pendingQueue = Array.isArray(newState.pendingQueue) ? newState.pendingQueue : [];
        
        return newState;
    }
    case 'LOGOUT':
        return {
            ...state,
            isLoggedIn: false,
            user: defaultInitialState.user
        };
    case 'SET_ONLINE_STATUS':
        return {
            ...state,
            isOnline: action.payload
        };
    case 'SYNC_DATA':
        return {
            ...state,
            categories: state.categories.map(c => ({ ...c, syncStatus: 'synced' })),
            warehouses: state.warehouses.map(w => ({ ...w, syncStatus: 'synced' }))
        };
    case 'PROCESS_QUEUE':
        return {
            ...state,
            pendingQueue: []
        };
    case 'SET_THEME':
        return {
            ...state,
            theme: action.payload
        };
    default:
      return state;
  }
};
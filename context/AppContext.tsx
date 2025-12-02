import React, { createContext, useReducer, useContext, useEffect } from 'react';
import type { AppState, Action } from '../types';
import { appReducer, defaultInitialState, loadStateForStore } from './appReducer';

const AppContext = createContext<{ state: AppState; dispatch: React.Dispatch<Action> }>({
  state: defaultInitialState,
  dispatch: () => null,
});

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    
    const [state, dispatch] = useReducer(appReducer, defaultInitialState, (initial) => {
        const lastStoreCode = localStorage.getItem('bakulTani_last_code');
        const lastUserName = localStorage.getItem('bakulTani_last_username') || 'Pengguna';
        
        if (lastStoreCode) {
            const storeData = loadStateForStore(lastStoreCode);
            if (storeData) {
                 return { 
                    ...initial, 
                    ...storeData, 
                    user: { name: lastUserName, storeCode: lastStoreCode, role: 'Staff' as const },
                    isLoggedIn: true, 
                    isOnline: navigator.onLine 
                };
            }
        }
        return initial;
    });

    // Apply Theme Side Effect
    useEffect(() => {
        const root = window.document.documentElement;
        if (state.theme === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
    }, [state.theme]);

    // Online/Offline Status Listeners
    useEffect(() => {
        const handleOnline = () => {
            dispatch({ type: 'SET_ONLINE_STATUS', payload: true });
        };

        const handleOffline = () => {
             dispatch({ type: 'SET_ONLINE_STATUS', payload: false });
             dispatch({ type: 'ADD_NOTIFICATION', payload: { id: `notif_offline_${Date.now()}`, message: 'Mode Offline Aktif. Perubahan disimpan di perangkat.', type: 'warning' } });
        };

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    // Queue Processing Side Effect (Simulation)
    useEffect(() => {
        if (state.isOnline && state.pendingQueue.length > 0) {
            const timer = setTimeout(() => {
                console.log(`[Sync Manager] Uploading ${state.pendingQueue.length} items for Store: ${state.user.storeCode}...`);
                
                dispatch({ type: 'PROCESS_QUEUE' });
                dispatch({ type: 'SYNC_DATA' });
                dispatch({ 
                    type: 'ADD_NOTIFICATION', 
                    payload: { 
                        id: `notif_sync_${Date.now()}`, 
                        message: `Sinkronisasi Selesai. Data terhubung ke toko ${state.user.storeCode}.`, 
                        type: 'success' 
                    } 
                });
            }, 2000); 

            return () => clearTimeout(timer);
        }
    }, [state.isOnline, state.pendingQueue.length, state.user.storeCode]);

    // Persistence Side Effect
    useEffect(() => {
        if (state.isLoggedIn && state.user.storeCode) {
            const key = `bakulTani_store_${state.user.storeCode}`;
            // Destructure to exclude notifications from persistence
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { notifications, ...stateToSave } = state;
            localStorage.setItem(key, JSON.stringify(stateToSave));
            localStorage.setItem('bakulTani_last_code', state.user.storeCode);
            localStorage.setItem('bakulTani_last_username', state.user.name);
        } else if (!state.isLoggedIn) {
             localStorage.removeItem('bakulTani_last_code');
        }
    }, [state]);

    return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
};

export const useAppContext = () => useContext(AppContext);
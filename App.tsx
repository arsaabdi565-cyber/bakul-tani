import React from 'react';
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import BottomNav from './components/BottomNav';
import SideNav from './components/SideNav';
import Home from './pages/Home';
import Reports from './pages/Reports';
import Profile from './pages/Profile';
import AddStock from './pages/AddStock';
import RemoveStock from './pages/RemoveStock';
import CurrentStock from './pages/CurrentStock';
import Settings from './pages/Settings';
import NotificationContainer from './components/NotificationContainer';
import ItemDetail from './pages/ItemDetail';
import EditStock from './pages/EditStock';
import { useAppContext } from './context/AppContext';
import ConnectionStatus from './components/common/ConnectionStatus';

const AppContent: React.FC = () => {
    const location = useLocation();
    const { state } = useAppContext();
    const showBottomNav = ['/', '/reports', '/profile'].includes(location.pathname);

    return (
        <div className="flex h-screen bg-gray-50 dark:bg-gray-900 overflow-hidden text-gray-900 dark:text-white transition-colors duration-300">
            <SideNav />
            <div className="flex-1 flex flex-col min-w-0 relative h-full">
                
                <ConnectionStatus isOnline={state.isOnline} />

                <NotificationContainer />
                <div className="max-w-md md:max-w-none mx-auto w-full h-full bg-gray-50 dark:bg-gray-900 md:bg-gray-100 md:dark:bg-gray-900 text-gray-900 dark:text-white flex flex-col relative shadow-2xl overflow-hidden transition-colors duration-300">
                    <main className="flex-grow pb-20 md:pb-0 overflow-y-auto scrollbar-hide">
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/reports" element={<Reports />} />
                            <Route path="/profile" element={<Profile />} />
                            <Route path="/add-stock" element={<AddStock />} />
                            <Route path="/remove-stock" element={<RemoveStock />} />
                            <Route path="/current-stock" element={<CurrentStock />} />
                            <Route path="/stock/:itemId" element={<ItemDetail />} />
                            <Route path="/edit-stock/:itemId" element={<EditStock />} />
                            <Route path="/settings" element={<Settings />} />
                        </Routes>
                    </main>
                    {showBottomNav && <BottomNav />}
                </div>
            </div>
        </div>
    );
};


const App: React.FC = () => {
    return (
        <HashRouter>
            <AppContent />
        </HashRouter>
    );
};

export default App;
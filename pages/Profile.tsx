
import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { 
    Cog6ToothIcon, 
    ChevronRightIcon, 
    ArrowRightOnRectangleIcon, 
    WifiIcon, 
    SignalSlashIcon, 
    SunIcon, 
    MoonIcon,
    BuildingStorefrontIcon,
    CheckIcon
} from '../components/icons/Icons';
import type { User } from '../types';

// Import refactored components
import AuthView from '../components/auth/AuthView';
import WarehouseManager from '../components/profile/WarehouseManager';
import CategoryManager from '../components/profile/CategoryManager';

const Profile: React.FC = () => {
    const { state, dispatch } = useAppContext();
    const [userForm, setUserForm] = useState<User>(state.user);
    const [isEditingUser, setIsEditingUser] = useState(false);
    const [copied, setCopied] = useState(false);
    
    // Jika belum login, tampilkan halaman Auth
    if (!state.isLoggedIn) {
        return (
            <div className="p-4 md:p-8">
                <AuthView />
            </div>
        );
    }

    const handleUserUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        dispatch({ type: 'UPDATE_USER', payload: userForm });
        
        setIsEditingUser(false);
        dispatch({
            type: 'ADD_NOTIFICATION',
            payload: {
                id: `notif_${Date.now()}`,
                message: 'Profil berhasil diperbarui.',
                type: 'success'
            }
        });
    };

    const handleLogout = () => {
        if(window.confirm('Keluar dari toko? Anda perlu memasukkan Kode Toko lagi untuk masuk.')) {
            dispatch({ type: 'LOGOUT' });
        }
    };

    const toggleTheme = (theme: 'light' | 'dark') => {
        dispatch({ type: 'SET_THEME', payload: theme });
    };

    const copyCode = () => {
        navigator.clipboard.writeText(state.user.storeCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="p-4 md:p-8">
            <div className="max-w-3xl mx-auto">
                <div className="text-center mb-8 relative">
                    <div className="absolute top-0 right-0">
                         <button onClick={handleLogout} className="text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 flex items-center gap-1 text-sm bg-red-100 dark:bg-red-900/20 px-3 py-1 rounded-full border border-red-200 dark:border-red-500/30">
                            <ArrowRightOnRectangleIcon className="w-4 h-4" />
                            Keluar
                        </button>
                    </div>
                    
                    <div className="relative w-24 h-24 rounded-full bg-green-100 dark:bg-green-900/30 mx-auto mb-4 flex items-center justify-center text-4xl font-bold overflow-hidden border-4 border-white dark:border-gray-800 shadow-xl text-green-600 dark:text-green-400">
                        {state.user.name.charAt(0).toUpperCase()}
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{state.user.name}</h2>
                    <p className="text-gray-500 dark:text-gray-400 text-sm">{state.user.role}</p>

                    {/* Store Code Display */}
                    <div className="mt-4 bg-gray-100 dark:bg-gray-800 inline-flex flex-col items-center p-3 rounded-xl border border-dashed border-gray-300 dark:border-gray-600">
                        <span className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide font-semibold mb-1">Kode Toko Anda</span>
                        <div className="flex items-center gap-2">
                            <span className="text-2xl font-mono font-bold text-gray-800 dark:text-white tracking-wider">{state.user.storeCode}</span>
                            <button 
                                onClick={copyCode}
                                className="bg-white dark:bg-gray-700 p-1.5 rounded-lg shadow-sm border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 transition"
                                title="Salin Kode"
                            >
                                {copied ? <CheckIcon className="w-4 h-4 text-green-500"/> : <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-gray-500"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-1.281-.912-2.374-2.09-2.501m-3.75 12.5c-1.036 0-1.875 0-1.875-2.5m3.75 12.5V21m0-1.125V18m0 4.125h-2.25M6.75 7.5H4.875c-.621 0-1.125.504-1.125 1.125v12c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V16.875m-9-3.375h.008v.008h-.008v-.008z" /></svg>}
                            </button>
                        </div>
                        <span className="text-[10px] text-gray-400 mt-1">Gunakan kode ini untuk masuk di perangkat lain</span>
                    </div>
                    
                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mt-3 ${state.isOnline ? 'bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-400' : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'}`}>
                        {state.isOnline ? <WifiIcon className="w-3 h-3"/> : <SignalSlashIcon className="w-3 h-3"/>}
                        {state.isOnline ? 'Terhubung' : 'Mode Offline'}
                    </div>
                </div>

                {/* Edit Profile Section */}
                <div className="bg-white dark:bg-gray-800/50 p-4 rounded-xl mb-6 shadow-sm border border-gray-100 dark:border-gray-700 transition-colors">
                    <h3 className="font-semibold mb-4 text-lg text-gray-900 dark:text-white">Identitas Anda</h3>
                    {isEditingUser ? (
                        <form onSubmit={handleUserUpdate} className="space-y-4">
                            <div>
                                <label className="text-sm text-gray-500 dark:text-gray-400">Nama Tampilan</label>
                                <input type="text" value={userForm.name} onChange={(e) => setUserForm({...userForm, name: e.target.value})} className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded-md mt-1 focus:outline-none focus:ring-2 focus:ring-green-500 text-gray-900 dark:text-white border border-gray-200 dark:border-transparent"/>
                            </div>
                            <div className="flex gap-4 pt-2">
                                <button type="button" onClick={() => { setIsEditingUser(false); setUserForm(state.user); }} className="w-full bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-white p-3 rounded-lg font-semibold hover:bg-gray-300 dark:hover:bg-gray-500 transition">Batal</button>
                                <button type="submit" className="w-full bg-green-500 text-white p-3 rounded-lg font-semibold hover:bg-green-600 transition">Simpan</button>
                            </div>
                        </form>
                    ) : (
                        <div className="space-y-2 text-gray-600 dark:text-gray-300">
                            <p className="flex justify-between border-b border-gray-100 dark:border-gray-700 pb-2"><span className="font-semibold text-gray-900 dark:text-white">Nama:</span> {state.user.name}</p>
                            <button onClick={() => setIsEditingUser(true)} className="w-full mt-4 bg-green-50 dark:bg-green-500/20 text-green-700 dark:text-green-300 p-3 rounded-lg font-semibold hover:bg-green-100 dark:hover:bg-green-500/40 transition">Ganti Nama</button>
                        </div>
                    )}
                </div>

                {/* Theme Selection */}
                <div className="bg-white dark:bg-gray-800/50 p-4 rounded-xl mb-6 shadow-sm border border-gray-100 dark:border-gray-700 transition-colors">
                    <h3 className="font-semibold mb-4 text-lg text-gray-900 dark:text-white">Tampilan Aplikasi</h3>
                    <div className="flex bg-gray-100 dark:bg-gray-700 p-1 rounded-lg">
                        <button 
                            onClick={() => toggleTheme('light')}
                            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-all ${state.theme === 'light' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}
                        >
                            <SunIcon className="w-5 h-5" />
                            Mode Terang
                        </button>
                        <button 
                            onClick={() => toggleTheme('dark')}
                            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-all ${state.theme === 'dark' ? 'bg-gray-600 text-white shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}
                        >
                            <MoonIcon className="w-5 h-5" />
                            Mode Gelap
                        </button>
                    </div>
                </div>
                
                {/* Modularized Components */}
                <WarehouseManager />
                <CategoryManager />

                <Link to="/settings" className="bg-white dark:bg-gray-800/50 p-4 rounded-xl flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/80 transition shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-4">
                        <Cog6ToothIcon className="w-6 h-6 text-green-500 dark:text-green-400"/>
                        <div>
                            <h3 className="font-semibold text-lg text-gray-900 dark:text-white">Pengaturan Aplikasi</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Backup, restore, dan reset data.</p>
                        </div>
                    </div>
                    <ChevronRightIcon className="w-5 h-5 text-gray-400"/>
                </Link>
            </div>
        </div>
    );
};

export default Profile;

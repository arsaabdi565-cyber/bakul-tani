
import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { 
    BuildingStorefrontIcon,
    ArrowRightOnRectangleIcon,
    PlusIcon
} from '../icons/Icons';
import type { User } from '../../types';

const AuthView: React.FC = () => {
    const { dispatch } = useAppContext();
    const [isLoading, setIsLoading] = useState(false);
    const [mode, setMode] = useState<'join' | 'create'>('join');
    const [inputCode, setInputCode] = useState('');
    const [inputName, setInputName] = useState('');

    const generateCode = () => {
        // Generate kode acak 6 karakter (Misal: BT-A1B2)
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Hilangkan I, O, 1, 0 biar tidak bingung
        let result = '';
        for (let i = 0; i < 4; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return `BT-${result}`;
    };

    const handleCreateStore = (e: React.FormEvent) => {
        e.preventDefault();
        if(!inputName) return;

        setIsLoading(true);
        setTimeout(() => {
            const newCode = generateCode();
            const newUser: User = {
                name: inputName,
                storeCode: newCode,
                role: 'Owner'
            };
            dispatch({ type: 'LOGIN', payload: newUser });
            dispatch({
                type: 'ADD_NOTIFICATION',
                payload: { id: `notif_${Date.now()}`, message: `Toko dibuat! Kode Anda: ${newCode}`, type: 'success' }
            });
            setIsLoading(false);
        }, 800);
    };

    const handleJoinStore = (e: React.FormEvent) => {
        e.preventDefault();
        if(!inputCode || !inputName) return;

        setIsLoading(true);
        setTimeout(() => {
            const newUser: User = {
                name: inputName,
                storeCode: inputCode.toUpperCase(),
                role: 'Staff'
            };
            dispatch({ type: 'LOGIN', payload: newUser });
            dispatch({
                type: 'ADD_NOTIFICATION',
                payload: { id: `notif_${Date.now()}`, message: `Berhasil masuk ke toko: ${newUser.storeCode}`, type: 'success' }
            });
            setIsLoading(false);
        }, 800);
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] p-4">
            <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700 max-w-md w-full animate-fade-in-right">
                
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-green-100 dark:bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <BuildingStorefrontIcon className="w-8 h-8 text-green-600 dark:text-green-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Selamat Datang</h2>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">
                        Kelola stok gudang Anda dengan sistem Kode Toko yang mudah dan terintegrasi.
                    </p>
                </div>

                <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1 mb-6">
                    <button 
                        onClick={() => setMode('join')}
                        className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${mode === 'join' ? 'bg-white dark:bg-gray-600 text-green-600 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400'}`}
                    >
                        Gabung Toko
                    </button>
                    <button 
                        onClick={() => setMode('create')}
                        className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${mode === 'create' ? 'bg-white dark:bg-gray-600 text-green-600 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400'}`}
                    >
                        Buat Baru
                    </button>
                </div>

                {isLoading ? (
                    <div className="py-10 flex justify-center">
                        <div className="w-10 h-10 border-4 border-gray-200 border-t-green-500 rounded-full animate-spin"></div>
                    </div>
                ) : (
                    <form onSubmit={mode === 'join' ? handleJoinStore : handleCreateStore} className="space-y-4">
                        <div>
                            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 ml-1">Nama Anda</label>
                            <input 
                                type="text" 
                                placeholder="Contoh: Budi Santoso"
                                className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none transition mt-1"
                                value={inputName}
                                onChange={e => setInputName(e.target.value)}
                                required
                            />
                        </div>
                        
                        {mode === 'join' && (
                            <div>
                                <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 ml-1">Kode Toko</label>
                                <input 
                                    type="text" 
                                    placeholder="Contoh: BT-A1B2"
                                    className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none transition mt-1 uppercase font-mono tracking-wider"
                                    value={inputCode}
                                    onChange={e => setInputCode(e.target.value.toUpperCase())}
                                    required
                                />
                            </div>
                        )}

                        <button 
                            type="submit"
                            className="w-full bg-green-600 text-white px-6 py-3.5 rounded-xl font-bold shadow-lg shadow-green-500/30 hover:bg-green-700 transition flex items-center justify-center gap-2 mt-2"
                        >
                            {mode === 'join' ? (
                                <>
                                    <ArrowRightOnRectangleIcon className="w-5 h-5" />
                                    Masuk ke Toko
                                </>
                            ) : (
                                <>
                                    <PlusIcon className="w-5 h-5" />
                                    Buat Toko Baru
                                </>
                            )}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default AuthView;

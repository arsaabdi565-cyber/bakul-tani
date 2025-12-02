
import React, { useRef } from 'react';
import Header from '../components/Header';
import { useAppContext } from '../context/AppContext';
import { ArrowDownTrayIcon, ArrowUpTrayIcon, CloudArrowUpIcon, CheckCircleIcon, SignalSlashIcon } from '../components/icons/Icons';
import type { AppState } from '../types';

const Settings: React.FC = () => {
    const { state, dispatch } = useAppContext();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleBackup = () => {
        const dataStr = JSON.stringify(state, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `bakul_tani_backup_${new Date().toISOString().slice(0, 10)}.json`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
    };
    
    const handleRestore = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const text = e.target?.result;
                if (typeof text === 'string') {
                    const restoredState: AppState = JSON.parse(text);
                    // Basic validation
                    if (restoredState.items && restoredState.transactions && restoredState.user && restoredState.categories) {
                        dispatch({ type: 'RESTORE_DATA', payload: restoredState });
                        alert('Data berhasil dipulihkan!');
                    } else {
                        throw new Error('Invalid backup file format');
                    }
                }
            } catch (error) {
                console.error("Failed to restore data:", error);
                alert('Gagal memulihkan data. File backup tidak valid.');
            }
        };
        reader.readAsText(file);
    };

    const handleReset = () => {
        if (window.confirm('Apakah Anda yakin ingin mereset semua data? Tindakan ini tidak dapat diurungkan.')) {
            dispatch({ type: 'RESET_DATA' });
            alert('Aplikasi berhasil direset.');
        }
    };

    return (
        <div>
            <Header title="Pengaturan Aplikasi" />
            <div className="p-4 md:p-8 space-y-6 pb-24">
                
                {/* Sync Status Section */}
                <div className="max-w-2xl mx-auto">
                    <h2 className="font-semibold text-lg mb-2 text-gray-900 dark:text-white">Status Sinkronisasi</h2>
                    <div className="bg-white dark:bg-gray-800 p-5 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className={`p-3 rounded-full ${state.isOnline ? 'bg-green-100 dark:bg-green-500/20 text-green-600 dark:text-green-400' : 'bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400'}`}>
                                    {state.isOnline ? <CloudArrowUpIcon className="w-6 h-6" /> : <SignalSlashIcon className="w-6 h-6" />}
                                </div>
                                <div>
                                    <p className="font-bold text-gray-900 dark:text-white">
                                        {state.isOnline ? 'Terhubung ke Server' : 'Mode Offline'}
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        {state.isOnline ? 'Data tersinkronisasi otomatis.' : 'Data disimpan lokal sementara.'}
                                    </p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{state.pendingQueue?.length || 0}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Antrian Upload</p>
                            </div>
                        </div>

                        {state.pendingQueue && state.pendingQueue.length > 0 ? (
                            <div className="bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-lg p-3 text-sm text-amber-800 dark:text-amber-200">
                                <p className="font-semibold mb-1">Menunggu Koneksi:</p>
                                <ul className="list-disc list-inside space-y-1 opacity-80 text-xs">
                                    {state.pendingQueue.slice(0, 3).map((item) => (
                                        <li key={item.id}>
                                            {item.actionType} {item.entity} - {new Date(item.timestamp).toLocaleTimeString()}
                                        </li>
                                    ))}
                                    {state.pendingQueue.length > 3 && <li>...dan {state.pendingQueue.length - 3} lainnya</li>}
                                </ul>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 text-green-600 dark:text-green-400 text-sm bg-green-50 dark:bg-green-500/10 p-3 rounded-lg border border-green-200 dark:border-green-500/30">
                                <CheckCircleIcon className="w-5 h-5" />
                                Semua data telah tersinkronisasi.
                            </div>
                        )}
                    </div>
                </div>

                <div className="max-w-2xl mx-auto">
                    <h2 className="font-semibold text-lg mb-2 text-gray-900 dark:text-white">Backup & Data</h2>
                    <div className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-700">
                        <div onClick={handleBackup} className="flex justify-between items-center p-4 border-b border-gray-100 dark:border-gray-700/50 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition">
                            <div>
                                <p className="font-medium text-gray-900 dark:text-white">Backup Data Lokal</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Unduh file JSON berisi semua data.</p>
                            </div>
                            <ArrowDownTrayIcon className="w-6 h-6 text-gray-400"/>
                        </div>
                        <div onClick={() => fileInputRef.current?.click()} className="flex justify-between items-center p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition">
                            <div>
                                <p className="font-medium text-gray-900 dark:text-white">Restore Data Lokal</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Pulihkan data dari file backup JSON.</p>
                            </div>
                            <ArrowUpTrayIcon className="w-6 h-6 text-gray-400"/>
                            <input 
                                type="file" 
                                ref={fileInputRef} 
                                onChange={handleRestore}
                                className="hidden" 
                                accept=".json"
                            />
                        </div>
                    </div>
                </div>

                <div className="max-w-2xl mx-auto border-2 border-red-500/20 bg-red-50 dark:bg-red-900/10 p-5 rounded-xl text-center">
                    <div className="w-12 h-12 mx-auto bg-red-100 dark:bg-red-500/20 rounded-full flex items-center justify-center mb-3">
                        <span className="text-2xl">⚠️</span>
                    </div>
                    <h3 className="font-bold text-red-600 dark:text-red-400 text-lg">Zona Berbahaya</h3>
                    <p className="text-sm text-red-600/70 dark:text-red-300/70 mt-1 mb-4">Menghapus semua data dari perangkat ini. Pastikan Anda sudah melakukan backup.</p>
                    <button onClick={handleReset} className="w-full bg-red-600 text-white font-bold py-3 rounded-lg hover:bg-red-700 transition shadow-lg shadow-red-500/20">
                        Reset Aplikasi
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Settings;

import React from 'react';
import { BuildingStorefrontIcon, ChevronDownIcon, CheckIcon, CloudArrowUpIcon } from '../icons/Icons';
import type { Warehouse } from '../../types';

interface WarehouseModalProps {
    isOpen: boolean;
    onClose: () => void;
    warehouses: Warehouse[];
    currentWarehouseId: string;
    onSelect: (id: string) => void;
}

const WarehouseModal: React.FC<WarehouseModalProps> = ({ 
    isOpen, 
    onClose, 
    warehouses, 
    currentWarehouseId, 
    onSelect 
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={onClose}></div>
            <div className="bg-white dark:bg-gray-900 w-full sm:w-96 rounded-t-2xl sm:rounded-2xl p-6 relative z-10 border-t sm:border border-gray-200 dark:border-gray-700 max-h-[80vh] overflow-y-auto animate-fade-in-right shadow-2xl">
                <div className="w-12 h-1.5 bg-gray-300 dark:bg-gray-700 rounded-full mx-auto mb-6 sm:hidden"></div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <BuildingStorefrontIcon className="w-6 h-6 text-green-600 dark:text-green-400"/>
                    Pilih Gudang Aktif
                </h3>
                <div className="space-y-2">
                    {warehouses.map(wh => (
                        <button
                            key={wh.id}
                            onClick={() => onSelect(wh.id)}
                            className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${
                                currentWarehouseId === wh.id 
                                ? 'bg-green-50 dark:bg-green-500/20 border-green-500 text-green-800 dark:text-white ring-1 ring-green-500' 
                                : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                            }`}
                        >
                            <div className="text-left">
                                <div className="font-bold flex items-center gap-2">
                                    {wh.name}
                                    {wh.syncStatus === 'pending' && (
                                        <span className="text-[10px] bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded-full border border-amber-200 dark:border-amber-500/30 flex items-center gap-1 font-normal">
                                            <CloudArrowUpIcon className="w-3 h-3" />
                                        </span>
                                    )}
                                </div>
                                {wh.capacity && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Kapasitas: {wh.capacity}</p>}
                            </div>
                            {currentWarehouseId === wh.id && <CheckIcon className="w-6 h-6 text-green-600 dark:text-green-400"/>}
                        </button>
                    ))}
                </div>
                <button 
                    onClick={onClose}
                    className="w-full mt-6 bg-gray-100 dark:bg-gray-800 py-3 rounded-xl font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                >
                    Tutup
                </button>
            </div>
        </div>
    );
};

export default WarehouseModal;
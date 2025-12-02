import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { 
    BuildingStorefrontIcon, 
    CheckIcon, 
    PlusIcon, 
    XMarkIcon, 
    PencilIcon, 
    TrashIcon, 
    CloudArrowUpIcon 
} from '../icons/Icons';
import type { Warehouse } from '../../types';

const WarehouseManager: React.FC = () => {
    const { state, dispatch } = useAppContext();
    const [warehouseForm, setWarehouseForm] = useState({ name: '', capacity: '' });
    const [editingWarehouse, setEditingWarehouse] = useState<Warehouse | null>(null);

    const handleWarehouseSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!warehouseForm.name.trim()) return;

        const capacityVal = warehouseForm.capacity ? parseInt(warehouseForm.capacity) : undefined;

        if (editingWarehouse) {
            dispatch({
                type: 'UPDATE_WAREHOUSE',
                payload: { ...editingWarehouse, name: warehouseForm.name.trim(), capacity: capacityVal }
            });
            dispatch({
                type: 'ADD_NOTIFICATION',
                payload: { id: `notif_${Date.now()}`, message: 'Data gudang diperbarui.', type: 'success' }
            });
            setEditingWarehouse(null);
        } else {
            dispatch({
                type: 'ADD_WAREHOUSE',
                payload: { 
                    id: 'w' + Date.now().toString(), 
                    name: warehouseForm.name.trim(), 
                    capacity: capacityVal 
                }
            });
            dispatch({
                type: 'ADD_NOTIFICATION',
                payload: { id: `notif_${Date.now()}`, message: 'Gudang baru ditambahkan.', type: 'success' }
            });
        }
        setWarehouseForm({ name: '', capacity: '' });
    };

    const startEditingWarehouse = (wh: Warehouse) => {
        setEditingWarehouse(wh);
        setWarehouseForm({ name: wh.name, capacity: wh.capacity ? wh.capacity.toString() : '' });
    };

    const cancelEditingWarehouse = () => {
        setEditingWarehouse(null);
        setWarehouseForm({ name: '', capacity: '' });
    };

    const handleDeleteWarehouse = (id: string, name: string) => {
        if (window.confirm(`Apakah Anda yakin ingin menghapus gudang "${name}"?`)) {
            dispatch({ type: 'DELETE_WAREHOUSE', payload: { id } });
            dispatch({
                type: 'ADD_NOTIFICATION',
                payload: { id: `notif_${Date.now()}`, message: `Gudang "${name}" telah dihapus.`, type: 'success' }
            });
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800/50 p-4 rounded-xl mb-6 shadow-sm border-l-4 border-emerald-500 border-t border-r border-b border-gray-100 dark:border-gray-700/50 transition-colors">
            <div className="flex items-center gap-2 mb-4">
                <BuildingStorefrontIcon className="w-6 h-6 text-emerald-500 dark:text-emerald-400" />
                <h3 className="font-semibold text-lg text-gray-900 dark:text-white">{editingWarehouse ? `Edit Gudang: ${editingWarehouse.name}` : 'Manajemen Gudang'}</h3>
            </div>
            
            <form onSubmit={handleWarehouseSubmit} className="flex gap-2 mb-4 items-start">
                <div className="flex-grow grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input 
                        type="text" 
                        value={warehouseForm.name}
                        onChange={(e) => setWarehouseForm({...warehouseForm, name: e.target.value})}
                        placeholder={editingWarehouse ? 'Ubah nama gudang' : 'Nama gudang baru'}
                        className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 text-gray-900 dark:text-white border border-gray-200 dark:border-transparent"
                        required
                    />
                        <input 
                        type="number" 
                        value={warehouseForm.capacity}
                        onChange={(e) => setWarehouseForm({...warehouseForm, capacity: e.target.value})}
                        placeholder="Kapasitas (Opsional)"
                        className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 text-gray-900 dark:text-white border border-gray-200 dark:border-transparent"
                        min="0"
                    />
                </div>
                    <button type="submit" className="bg-emerald-500 text-white p-2 rounded-md hover:bg-emerald-600 transition flex-shrink-0 h-10 mt-0.5">
                    {editingWarehouse ? <CheckIcon className="w-6 h-6"/> : <PlusIcon className="w-6 h-6"/>}
                </button>
                {editingWarehouse && (
                    <button type="button" onClick={cancelEditingWarehouse} className="bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-white p-2 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 transition flex-shrink-0 h-10 mt-0.5">
                        <XMarkIcon className="w-6 h-6"/>
                    </button>
                )}
            </form>
            
            <div className="space-y-2">
                {state.warehouses?.map(wh => (
                    <div key={wh.id} className="flex items-center justify-between bg-gray-50 dark:bg-gray-700/50 p-3 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700/80 transition-colors border border-gray-100 dark:border-transparent">
                        <div className="flex flex-col">
                            <div className="flex items-center gap-2">
                                <span className="font-medium text-gray-900 dark:text-white">{wh.name}</span>
                                {wh.syncStatus === 'pending' && (
                                    <span className="text-[10px] bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded-full border border-amber-200 dark:border-amber-500/30 flex items-center gap-1">
                                        <CloudArrowUpIcon className="w-3 h-3" />
                                        Pending
                                    </span>
                                )}
                            </div>
                            {wh.capacity && <span className="text-xs text-gray-500 dark:text-gray-400">Kapasitas: {wh.capacity} unit</span>}
                        </div>
                        <div className="flex items-center gap-2">
                            <button onClick={() => startEditingWarehouse(wh)} className="p-1 text-gray-400 hover:text-green-500" aria-label={`Edit ${wh.name}`}>
                                <PencilIcon className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDeleteWarehouse(wh.id, wh.name)} className="p-1 text-gray-400 hover:text-red-500" aria-label={`Hapus ${wh.name}`}>
                                <TrashIcon className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                ))}
                    {(!state.warehouses || state.warehouses.length === 0) && (
                    <p className="text-sm text-gray-500 text-center italic">Belum ada data gudang.</p>
                )}
            </div>
        </div>
    );
};

export default WarehouseManager;
import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { 
    PencilIcon, 
    TrashIcon, 
    CheckIcon, 
    PlusIcon, 
    XMarkIcon, 
    CloudArrowUpIcon 
} from '../icons/Icons';
import type { Category } from '../../types';

const CategoryManager: React.FC = () => {
    const { state, dispatch } = useAppContext();
    const [categoryInput, setCategoryInput] = useState('');
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);

    const handleCategorySubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!categoryInput.trim()) return;

        if (editingCategory) {
            dispatch({
                type: 'UPDATE_CATEGORY',
                payload: { ...editingCategory, name: categoryInput.trim() }
            });
            dispatch({
                type: 'ADD_NOTIFICATION',
                payload: { id: `notif_${Date.now()}`, message: 'Kategori berhasil diperbarui.', type: 'success' }
            });
            setEditingCategory(null);
        } else {
            dispatch({
                type: 'ADD_CATEGORY',
                payload: { id: Date.now().toString(), name: categoryInput.trim() }
            });
             dispatch({
                type: 'ADD_NOTIFICATION',
                payload: { id: `notif_${Date.now()}`, message: 'Kategori baru ditambahkan.', type: 'success' }
            });
        }
        setCategoryInput('');
    };

    const startEditingCategory = (category: Category) => {
        setEditingCategory(category);
        setCategoryInput(category.name);
    };

    const cancelEditingCategory = () => {
        setEditingCategory(null);
        setCategoryInput('');
    };

    const handleDeleteCategory = (id: string, name: string) => {
        if (window.confirm(`Apakah Anda yakin ingin menghapus kategori "${name}"? Semua barang dalam kategori ini akan menjadi "Tanpa Kategori".`)) {
            dispatch({ type: 'DELETE_CATEGORY', payload: { id } });
            dispatch({
                type: 'ADD_NOTIFICATION',
                payload: { id: `notif_${Date.now()}`, message: `Kategori "${name}" telah dihapus.`, type: 'success' }
            });
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800/50 p-4 rounded-xl mb-6 shadow-sm border border-gray-100 dark:border-gray-700 transition-colors">
            <h3 className="font-semibold mb-4 text-lg text-gray-900 dark:text-white">{editingCategory ? `Edit Kategori: ${editingCategory.name}` : 'Pengaturan Kategori'}</h3>
            <form onSubmit={handleCategorySubmit} className="flex gap-2 mb-3">
                <input 
                    type="text" 
                    value={categoryInput}
                    onChange={(e) => setCategoryInput(e.target.value)}
                    placeholder={editingCategory ? 'Ubah nama kategori' : 'Nama kategori baru'}
                    className="flex-grow bg-gray-50 dark:bg-gray-700 p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 text-gray-900 dark:text-white border border-gray-200 dark:border-transparent"
                />
                    <button type="submit" className="bg-green-500 text-white p-2 rounded-md hover:bg-green-600 transition flex-shrink-0">
                    {editingCategory ? <CheckIcon className="w-6 h-6"/> : <PlusIcon className="w-6 h-6"/>}
                </button>
                {editingCategory && (
                    <button type="button" onClick={cancelEditingCategory} className="bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-white p-2 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 transition flex-shrink-0">
                        <XMarkIcon className="w-6 h-6"/>
                    </button>
                )}
            </form>
            <div className="space-y-2">
                {state.categories.map(cat => (
                    <div key={cat.id} className="flex items-center justify-between bg-gray-50 dark:bg-gray-700/50 p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700/80 transition-colors border border-gray-100 dark:border-transparent">
                        <div className="flex items-center">
                            <span className="text-sm text-gray-900 dark:text-white">{cat.name}</span>
                            {cat.syncStatus === 'pending' && (
                                <span className="ml-2 text-[10px] bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded-full border border-amber-200 dark:border-amber-500/30 flex items-center gap-1">
                                    <CloudArrowUpIcon className="w-3 h-3" />
                                    Pending
                                </span>
                            )}
                        </div>
                        <div className="flex items-center gap-2">
                            <button onClick={() => startEditingCategory(cat)} className="p-1 text-gray-400 hover:text-green-500" aria-label={`Edit ${cat.name}`}>
                                <PencilIcon className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDeleteCategory(cat.id, cat.name)} className="p-1 text-gray-400 hover:text-red-500" aria-label={`Hapus ${cat.name}`}>
                                <TrashIcon className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CategoryManager;
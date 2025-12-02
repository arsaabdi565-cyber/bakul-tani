import type { AppState, Warehouse, Transaction } from '../types';

type TimeFilter = '7d' | '30d' | 'this_month' | 'last_month';
type ExportScope = 'all' | 'current';

export const TIME_FILTER_LABELS: Record<TimeFilter, string> = {
    '7d': '7 Hari Terakhir',
    '30d': '30 Hari Terakhir',
    'this_month': 'Bulan Ini',
    'last_month': 'Bulan Lalu',
};

const downloadFile = (content: string, filename: string) => {
    const blob = new Blob([`\uFEFF${content}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

export const generateHistoryCSV = (
    transactions: Transaction[], 
    items: AppState['items'], 
    warehouses: Warehouse[],
    currentWarehouseId: string,
    scope: ExportScope
) => {
    const currentWh = warehouses.find(w => w.id === currentWarehouseId);
    const warehouseLabel = scope === 'current' ? `_${currentWh?.name.replace(/\s/g, '_')}` : '_Semua_Gudang';
    
    let transactionsToExport = [...transactions];
            
    // Filter by warehouse if needed
    if (scope === 'current') {
        transactionsToExport = transactionsToExport.filter(t => {
            const item = items.find(i => i.id === t.itemId);
            return item?.warehouseId === currentWarehouseId;
        });
    }

    transactionsToExport.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    if (transactionsToExport.length === 0) {
        alert("Tidak ada data histori untuk diunduh pada cakupan ini.");
        return;
    }

    const headers = ['Tanggal', 'Gudang', 'Nama Barang', 'SKU', 'Tipe', 'Perubahan Jumlah', 'Catatan'];
    const rows = transactionsToExport.map(t => {
        const item = items.find(i => i.id === t.itemId);
        const warehouse = warehouses.find(w => w.id === item?.warehouseId);
        const sanitizedNotes = t.notes ? `"${t.notes.replace(/"/g, '""')}"` : '""';
        let type = '';
        let change = '';
        switch (t.type) {
            case 'in':
                type = 'Masuk';
                change = `+${t.quantity}`;
                break;
            case 'out':
                type = 'Keluar';
                change = `-${t.quantity}`;
                break;
            case 'adjustment':
                type = 'Koreksi Stok';
                change = `${t.changeDirection === 'up' ? '+' : '-'}${t.quantity}`;
                break;
        }

        return [
            `"${new Date(t.date).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short'})}"`,
            `"${warehouse?.name || 'N/A'}"`,
            `"${item?.name || 'Barang Dihapus'}"`,
            `"${item?.sku || 'N/A'}"`,
            `"${type}"`,
            `"${change}"`,
            sanitizedNotes
        ].join(',');
    });
    
    const csvContent = [headers.join(','), ...rows].join('\n');
    downloadFile(csvContent, `laporan_histori${warehouseLabel}_${new Date().toISOString().slice(0, 10)}.csv`);
};

export const generateDashboardCSV = (
    stats: { stockIn: number; stockOut: number; change: number },
    filteredTransactions: Transaction[],
    items: AppState['items'],
    warehouses: Warehouse[],
    currentWarehouseId: string,
    timeFilter: TimeFilter,
    scope: ExportScope
) => {
    const currentWh = warehouses.find(w => w.id === currentWarehouseId);
    const warehouseLabel = scope === 'current' ? `_${currentWh?.name.replace(/\s/g, '_')}` : '_Semua_Gudang';
    
    // Filter items based on scope for pie data and stats
    let scopeItems = items;
    if (scope === 'current') {
        scopeItems = scopeItems.filter(i => i.warehouseId === currentWarehouseId);
    }

    const csvRows: string[] = [];
    csvRows.push('Laporan Dashboard Bakul Tani');
    csvRows.push(`"Periode","${TIME_FILTER_LABELS[timeFilter]}"`);
    csvRows.push(`"Cakupan Data","${scope === 'current' ? currentWh?.name : 'Semua Gudang'}"`);
    csvRows.push(''); 
    
    // Recalculate basic stats for the CSV based on scope
    let scopeTransactions = filteredTransactions;
    if (scope === 'current') {
        scopeTransactions = filteredTransactions.filter(t => {
                const item = items.find(i => i.id === t.itemId);
                return item?.warehouseId === currentWarehouseId;
        });
    }

    let eStockIn = 0;
    let eStockOut = 0;
    scopeTransactions.forEach(t => {
        if (t.type === 'in') eStockIn += t.quantity;
        else if (t.type === 'out') eStockOut += t.quantity;
        else if (t.type === 'adjustment') {
            if (t.changeDirection === 'up') eStockIn += t.quantity;
            else if (t.changeDirection === 'down') eStockOut += t.quantity;
        }
    });
    const eChange = eStockIn - eStockOut;

    csvRows.push('Statistik Ringkas (Periode Terpilih)');
    csvRows.push(`"Stok Masuk",${eStockIn}`);
    csvRows.push(`"Stok Keluar",${eStockOut}`);
    csvRows.push(`"Perubahan","${eChange >= 0 ? '+' : ''}${eChange}"`);
    csvRows.push(''); 

    csvRows.push('Distribusi Stok Saat Ini (Total)');
    const scopePieData = scopeItems.map(item => ({ 
        name: item.name, 
        value: item.quantity, 
        warehouse: warehouses.find(w => w.id === item.warehouseId)?.name 
    })).filter(d => d.value > 0);
    
    if (scopePieData.length > 0) {
        csvRows.push('"Nama Barang","Gudang","Jumlah Saat Ini"');
        scopePieData.forEach(data => {
            csvRows.push(`"${data.name.replace(/"/g, '""')}","${data.warehouse || ''}",${data.value}`);
        });
    } else {
        csvRows.push('Tidak ada data stok.');
    }
    
    const csvContent = csvRows.join('\n');
    downloadFile(csvContent, `laporan_dashboard${warehouseLabel}_${TIME_FILTER_LABELS[timeFilter].replace(/\s/g, '_')}_${new Date().toISOString().slice(0, 10)}.csv`);
};
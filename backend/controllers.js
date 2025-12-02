import express from 'express';
import { Item, Category, Warehouse, Transaction, User } from './models.js';

const router = express.Router();

// Middleware Dummy Auth (bisa disesuaikan nanti)
const getUserId = async (req) => {
    // Di Vercel, kita bisa kirim header custom atau auth token
    const storeCode = req.headers['x-store-code'];
    
    if (!storeCode) {
        throw new Error('Store Code is required in headers');
    }

    let user = await User.findOne({ storeCode });
    if (!user) {
        // Jika belum ada di DB tapi ada request valid (misal baru sync pertama kali), buat doc
        // Catatan: Di produksi, ini harusnya proses register/login yang proper
        const userName = req.headers['x-user-name'] || 'Owner';
        user = await User.create({ 
            storeCode, 
            name: userName, 
            role: 'Owner' 
        });
    }
    return user._id;
};

// Wrapper untuk handle error async
const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

// --- ITEMS ---

router.get('/items', asyncHandler(async (req, res) => {
    const userId = await getUserId(req);
    const items = await Item.find({ userId }).populate('warehouseId categoryId');
    res.status(200).json({ success: true, data: items });
}));

router.post('/items', asyncHandler(async (req, res) => {
    const userId = await getUserId(req);
    const { item, transaction } = req.body;
    
    const newItem = new Item({ ...item, userId });
    await newItem.save();

    if (transaction) {
        const newTrans = new Transaction({
            ...transaction,
            itemId: newItem._id,
            userId
        });
        await newTrans.save();
    }

    res.status(201).json({ success: true, data: newItem });
}));

router.put('/items/:id/stock', asyncHandler(async (req, res) => {
    const userId = await getUserId(req);
    const { id } = req.params;
    const { quantityChange, transaction } = req.body;

    const item = await Item.findOne({ _id: id, userId });
    if (!item) return res.status(404).json({ message: 'Item not found' });

    item.quantity += quantityChange;
    await item.save();

    if (transaction) {
        await Transaction.create({ ...transaction, itemId: id, userId });
    }

    res.status(200).json({ success: true, data: item });
}));

// --- CATEGORIES ---

router.get('/categories', asyncHandler(async (req, res) => {
    const userId = await getUserId(req);
    const categories = await Category.find({ userId });
    res.status(200).json({ success: true, data: categories });
}));

router.post('/categories', asyncHandler(async (req, res) => {
    const userId = await getUserId(req);
    const newCategory = await Category.create({ ...req.body, userId });
    res.status(201).json({ success: true, data: newCategory });
}));

router.delete('/categories/:id', asyncHandler(async (req, res) => {
    const userId = await getUserId(req);
    await Category.deleteOne({ _id: req.params.id, userId });
    await Item.updateMany({ categoryId: req.params.id, userId }, { categoryId: null });
    res.status(200).json({ success: true });
}));

// --- WAREHOUSES ---

router.get('/warehouses', asyncHandler(async (req, res) => {
    const userId = await getUserId(req);
    const warehouses = await Warehouse.find({ userId });
    res.status(200).json({ success: true, data: warehouses });
}));

router.post('/warehouses', asyncHandler(async (req, res) => {
    const userId = await getUserId(req);
    const newWarehouse = await Warehouse.create({ ...req.body, userId });
    res.status(201).json({ success: true, data: newWarehouse });
}));

export default router;
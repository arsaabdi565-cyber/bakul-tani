import express, { Request as ExpressRequest, Response, NextFunction } from 'express';
import { Item, Category, Warehouse, Transaction, User } from './models';

const router = express.Router();

// Middleware Dummy Auth (bisa disesuaikan nanti)
const getUserId = async (req: ExpressRequest): Promise<string> => {
    // Gunakan req.headers untuk akses properti header yang lebih type-safe
    const storeCode = req.headers['x-store-code'];
    
    if (!storeCode || typeof storeCode !== 'string') {
        throw new Error('Store Code is required in headers');
    }

    let user = await User.findOne({ storeCode });
    if (!user) {
        // Handle kemungkinan header berupa string[]
        const userNameHeader = req.headers['x-user-name'];
        const userName = Array.isArray(userNameHeader) ? userNameHeader[0] : userNameHeader;

        // Jika belum ada di DB tapi ada request valid (misal baru sync pertama kali), buat doc
        user = await User.create({ 
            storeCode, 
            name: userName || 'Owner', 
            role: 'Owner' 
        });
    }
    return user._id.toString();
};

// Wrapper untuk handle error async dengan type safety
const asyncHandler = (fn: (req: ExpressRequest, res: Response, next: NextFunction) => Promise<any>) => 
    (req: ExpressRequest, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

// --- ITEMS ---

router.get('/items', asyncHandler(async (req, res) => {
    const userId = await getUserId(req);
    const items = await Item.find({ userId }).populate('warehouseId categoryId');
    // Casting 'res as any' digunakan untuk menghindari konflik tipe pada lingkungan serverless tertentu
    (res as any).status(200).json({ success: true, data: items });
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

    (res as any).status(201).json({ success: true, data: newItem });
}));

router.put('/items/:id/stock', asyncHandler(async (req, res) => {
    const userId = await getUserId(req);
    const { id } = req.params;
    const { quantityChange, transaction } = req.body;

    const item = await Item.findOne({ _id: id, userId });
    if (!item) {
        (res as any).status(404).json({ message: 'Item not found' });
        return;
    }

    item.quantity += quantityChange;
    await item.save();

    if (transaction) {
        await Transaction.create({ ...transaction, itemId: id, userId });
    }

    (res as any).status(200).json({ success: true, data: item });
}));

// --- CATEGORIES ---

router.get('/categories', asyncHandler(async (req, res) => {
    const userId = await getUserId(req);
    const categories = await Category.find({ userId });
    (res as any).status(200).json({ success: true, data: categories });
}));

router.post('/categories', asyncHandler(async (req, res) => {
    const userId = await getUserId(req);
    const newCategory = await Category.create({ ...req.body, userId });
    (res as any).status(201).json({ success: true, data: newCategory });
}));

router.delete('/categories/:id', asyncHandler(async (req, res) => {
    const userId = await getUserId(req);
    await Category.deleteOne({ _id: req.params.id, userId });
    await Item.updateMany({ categoryId: req.params.id, userId }, { categoryId: null });
    (res as any).status(200).json({ success: true });
}));

// --- WAREHOUSES ---

router.get('/warehouses', asyncHandler(async (req, res) => {
    const userId = await getUserId(req);
    const warehouses = await Warehouse.find({ userId });
    (res as any).status(200).json({ success: true, data: warehouses });
}));

router.post('/warehouses', asyncHandler(async (req, res) => {
    const userId = await getUserId(req);
    const newWarehouse = await Warehouse.create({ ...req.body, userId });
    (res as any).status(201).json({ success: true, data: newWarehouse });
}));

export default router;

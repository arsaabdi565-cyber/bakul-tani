import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
    storeCode: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    role: String,
    createdAt: { type: Date, default: Date.now }
});

const WarehouseSchema = new mongoose.Schema({
    name: { type: String, required: true },
    capacity: Number,
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
});

const CategorySchema = new mongoose.Schema({
    name: { type: String, required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
});

const ItemSchema = new mongoose.Schema({
    name: { type: String, required: true },
    unit: String,
    sku: String,
    quantity: { type: Number, default: 0 },
    lowStockThreshold: { type: Number, default: 0 },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse' },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    createdAt: { type: Date, default: Date.now }
});

const TransactionSchema = new mongoose.Schema({
    itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
    type: { type: String, enum: ['in', 'out', 'adjustment'], required: true },
    quantity: { type: Number, required: true },
    changeDirection: { type: String, enum: ['up', 'down'] },
    notes: String,
    date: { type: Date, default: Date.now },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
});

// Export menggunakan ES Modules syntax
export const User = mongoose.models.User || mongoose.model('User', UserSchema);
export const Warehouse = mongoose.models.Warehouse || mongoose.model('Warehouse', WarehouseSchema);
export const Category = mongoose.models.Category || mongoose.model('Category', CategorySchema);
export const Item = mongoose.models.Item || mongoose.model('Item', ItemSchema);
export const Transaction = mongoose.models.Transaction || mongoose.model('Transaction', TransactionSchema);
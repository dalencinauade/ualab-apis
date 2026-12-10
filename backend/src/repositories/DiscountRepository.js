import Discount from '../models/Discount.js';
import { serializeDiscount } from '../utils/serializers.js';

class MongoDiscountRepository {
    async getAll() {
        const discounts = await Discount.find().sort({ name: 1 });

        return discounts.map(serializeDiscount);
    }

    // Descuentos habilitados y dentro de su ventana de vigencia
    async getEnabled() {
        const now = new Date();
        const discounts = await Discount.find({
            isEnabled: true,
            $and: [
                { $or: [{ validFrom: null }, { validFrom: { $lte: now } }] },
                { $or: [{ validTo: null }, { validTo: { $gte: now } }] }
            ]
        }).sort({ name: 1 });

        return discounts.map(serializeDiscount);
    }

    async getById(id) {
        const discount = await Discount.findById(id);

        return discount ? serializeDiscount(discount) : null;
    }

    async create(data) {
        const discount = await Discount.create(data);

        return serializeDiscount(discount);
    }

    async update(id, data) {
        const discount = await Discount.findByIdAndUpdate(id, data, { returnDocument: 'after', runValidators: true });

        return discount ? serializeDiscount(discount) : null;
    }

    async remove(id) {
        const deleted = await Discount.findByIdAndDelete(id);

        return deleted ? { id } : null;
    }
}

export function getDiscountRepository() {
    return new MongoDiscountRepository();
}

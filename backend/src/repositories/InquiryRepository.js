import Inquiry from '../models/Inquiry.js';
import { serializeInquiry } from '../utils/serializers.js';

const SEARCHABLE_FIELDS = ['name', 'email', 'subject', 'message', 'productName', 'productSku'];

// Escapa caracteres especiales para usar el texto como expresión regular
function escapeRegExp(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Fechas de los cambios de estado (al volver a pendiente se limpian).
// Si el estado no cambia, no se toca ningún timestamp: solo se registra la nota.
function statusTimestamps(current, status, now) {
    if (status === 'read') {
        return { readAt: current?.readAt ?? now, repliedAt: null, closedAt: null };
    }

    if (status === 'replied') {
        return { readAt: current?.readAt ?? now, repliedAt: now, closedAt: null };
    }

    if (status === 'closed') {
        return { readAt: current?.readAt ?? now, repliedAt: current?.repliedAt ?? null, closedAt: now };
    }

    return { readAt: null, repliedAt: null, closedAt: null };
}

class MongoInquiryRepository {
    async getAll({ status, search, productId, page, limit } = {}) {
        const filter = {};

        if (status) {
            filter.status = status;
        }

        if (productId) {
            filter.productId = productId;
        }

        if (search) {
            const regex = new RegExp(escapeRegExp(search), 'i');
            filter.$or = SEARCHABLE_FIELDS.map(field => ({ [field]: regex }));
        }

        const total = await Inquiry.countDocuments(filter);
        const inquiries = await Inquiry.find(filter)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        return { items: inquiries.map(serializeInquiry), total };
    }

    async getById(id) {
        const inquiry = await Inquiry.findById(id);

        return inquiry ? serializeInquiry(inquiry) : null;
    }

    async create(data) {
        const inquiry = await Inquiry.create(data);

        return serializeInquiry(inquiry);
    }

    async setNotified(id, notified) {
        const inquiry = await Inquiry.findByIdAndUpdate(id, { notified }, { returnDocument: 'after' });

        return inquiry ? serializeInquiry(inquiry) : null;
    }

    async updateStatus(id, { status, comment, authorName, authorEmail }) {
        const current = await Inquiry.findById(id);
        if (!current) {
            return null;
        }

        const now = new Date();
        const previousStatus = current.status;
        const statusChanged = status !== previousStatus;

        // Si el estado cambia, se actualizan los timestamps. Si es una nota
        // sobre el mismo estado, se conservan tal cual estaban.
        const timestamps = statusChanged
            ? statusTimestamps(serializeInquiry(current), status, now)
            : {};

        const entry = {
            fromStatus: previousStatus,
            toStatus: status,
            comment,
            authorName,
            authorEmail,
            createdAt: now
        };

        const inquiry = await Inquiry.findByIdAndUpdate(
            id,
            {
                ...(statusChanged ? { status, ...timestamps } : {}),
                $push: { history: entry }
            },
            { returnDocument: 'after', runValidators: true }
        );

        return serializeInquiry(inquiry);
    }

    async remove(id) {
        const deleted = await Inquiry.findByIdAndDelete(id);

        return deleted ? { id } : null;
    }

    async getStats() {
        const now = new Date();
        const last7 = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const last30 = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

        const [total, pending, read, replied, closed, last7Days, last30Days, topProducts] = await Promise.all([
            Inquiry.countDocuments(),
            Inquiry.countDocuments({ status: 'pending' }),
            Inquiry.countDocuments({ status: 'read' }),
            Inquiry.countDocuments({ status: 'replied' }),
            Inquiry.countDocuments({ status: 'closed' }),
            Inquiry.countDocuments({ createdAt: { $gte: last7 } }),
            Inquiry.countDocuments({ createdAt: { $gte: last30 } }),
            Inquiry.aggregate([
                { $match: { productId: { $ne: null } } },
                {
                    $group: {
                        _id: { productId: '$productId', productName: '$productName', productSku: '$productSku' },
                        count: { $sum: 1 }
                    }
                },
                { $sort: { count: -1 } },
                { $limit: 5 }
            ])
        ]);

        return {
            total,
            pending,
            read,
            replied,
            closed,
            last7Days,
            last30Days,
            topProducts: topProducts.map(item => ({
                productId: String(item._id.productId),
                productName: item._id.productName ?? '',
                productSku: item._id.productSku ?? '',
                count: item.count
            }))
        };
    }
}

export function getInquiryRepository() {
    return new MongoInquiryRepository();
}

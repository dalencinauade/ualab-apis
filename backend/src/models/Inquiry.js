import mongoose from 'mongoose';

// Entrada del historial de seguimiento: cada cambio de estado (o nota sobre el
// mismo estado) queda registrado con su comentario, autor y fecha.
const statusLogSchema = new mongoose.Schema(
    {
        fromStatus: { type: String, default: null },
        toStatus: { type: String, required: true },
        comment: {
            type: String,
            required: [true, 'El comentario es obligatorio'],
            trim: true,
            maxlength: [1000, 'El comentario supera el largo máximo permitido']
        },
        authorName: { type: String, default: '' },
        authorEmail: { type: String, default: '' },
        createdAt: { type: Date, default: Date.now }
    },
    { _id: false }
);

const inquirySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'El nombre es obligatorio'],
            trim: true
        },
        email: {
            type: String,
            required: [true, 'El email es obligatorio'],
            lowercase: true,
            trim: true,
            match: [/\S+@\S+\.\S+/, 'El email no es válido']
        },
        phone: { type: String, trim: true, default: '' },
        subject: { type: String, trim: true, default: '' },
        message: {
            type: String,
            required: [true, 'El mensaje es obligatorio'],
            trim: true
        },
        source: {
            type: String,
            enum: {
                values: ['contact', 'product'],
                message: 'El origen debe ser "contact" o "product"'
            },
            default: 'contact'
        },
        productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null },
        productName: { type: String, trim: true, default: '' },
        productSku: { type: String, trim: true, default: '' },
        variantId: { type: mongoose.Schema.Types.ObjectId, default: null },
        variantName: { type: String, trim: true, default: '' },
        variantSku: { type: String, trim: true, default: '' },
        status: {
            type: String,
            enum: {
                values: ['pending', 'read', 'replied', 'closed'],
                message: 'El estado debe ser "pending", "read", "replied" o "closed"'
            },
            default: 'pending',
            index: true
        },
        history: { type: [statusLogSchema], default: [] },
        notified: { type: Boolean, default: false },
        readAt: { type: Date, default: null },
        repliedAt: { type: Date, default: null },
        closedAt: { type: Date, default: null }
    },
    {
        timestamps: true
    }
);

// Índices para la bandeja de consultas y las estadísticas
inquirySchema.index({ createdAt: -1 });
inquirySchema.index({ productId: 1 });

export default mongoose.model('Inquiry', inquirySchema, 'inquiries');

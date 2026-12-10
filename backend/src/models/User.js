import mongoose from 'mongoose';
import { hashPassword, verifyPassword } from '../utils/password.js';

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            trim: true,
            maxlength: [50, 'El nombre no puede superar los 50 caracteres'],
            default: ''
        },
        surname: {
            type: String,
            trim: true,
            maxlength: [50, 'El apellido no puede superar los 50 caracteres'],
            default: ''
        },
        phone: {
            type: String,
            trim: true,
            maxlength: [30, 'El teléfono no puede superar los 30 caracteres'],
            default: ''
        },
        email: {
            type: String,
            required: [true, 'El email es obligatorio'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/\S+@\S+\.\S+/, 'El email no es válido']
        },
        password: {
            type: String,
            required: [true, 'La contraseña es obligatoria'],
            minlength: [6, 'La contraseña debe tener al menos 6 caracteres'],
            select: false // Así evitamos traer la contraseña al hacer una consulta
        }
    },
    {
        timestamps: true
    }
);

// Hash de la contraseña antes de guardar el documento
userSchema.pre('save', async function () {
    // this es el documento. Sólo hasheamos si la contraseña fue modificada
    if (!this.isModified('password'))
        return;

    this.password = await hashPassword(this.password);
});

// Comparador de contraseñas al hacer login
userSchema.methods.comparePassword = function (loginPassword) {
    return verifyPassword(loginPassword, this.password);
};

export default mongoose.model('User', userSchema, 'users');
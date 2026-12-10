import User from '../models/User.js';
import { serializeUser } from '../utils/serializers.js';

class MongoUserRepository {
    async getAll() {
        const users = await User.find();

        return users.map(serializeUser);
    }

    async getById(id) {
        const user = await User.findById(id);

        return user ? serializeUser(user) : null;
    }

    // Se mantiene sin serializar: login necesita acceso a la contraseña para comparar
    getByEmail(email) {
        return User.findOne({ email }).select('+password');
    }

    emailExists(email, excludeId = null) {
        const filter = { email };

        if (excludeId) {
            filter._id = { $ne: excludeId };
        }

        return User.exists(filter);
    }

    async create(data) {
        const user = await User.create(data);

        return serializeUser(user);
    }

    async update(id, data) {
        const user = await User.findById(id);

        if (!user) {
            return null;
        }

        // Se usa save() (y no findByIdAndUpdate) para que el hook pre('save')
        // hashee la contraseña cuando el admin la cambia.
        if (data.password !== undefined) {
            user.password = data.password;
        }

        if (data.email !== undefined) {
            user.email = data.email;
        }

        if (data.name !== undefined) {
            user.name = data.name;
        }

        if (data.surname !== undefined) {
            user.surname = data.surname;
        }

        if (data.phone !== undefined) {
            user.phone = data.phone;
        }

        await user.save();

        return serializeUser(user);
    }

    async remove(id) {
        const deleted = await User.findByIdAndDelete(id);

        return deleted ? { id } : null;
    }

    // Con contraseña incluida (para comparar en el login)
    count() {
        return User.countDocuments();
    }

    // Se usa save() en vez de findByIdAndUpdate para que el hook pre('save') hashee la contraseña
    async updatePassword(id, newPassword) {
        const user = await User.findById(id);

        if (!user) {
            return null;
        }

        user.password = newPassword;
        return user.save();
    }
}

export function getUserRepository() {
    return new MongoUserRepository();
}

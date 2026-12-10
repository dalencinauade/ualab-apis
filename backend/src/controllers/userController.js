import { getUserRepository } from '../repositories/UserRepository.js';
import { isValidId } from '../utils/validators.js';

// Normaliza el email para guardar de forma consistente en la base
function normalizeEmail(rawEmail) {
    return String(rawEmail || '').trim().toLowerCase();
}

// Valida nombre/apellido: obligatorio, recortado y con largo máximo
function cleanName(rawValue, label, max = 50) {
    if (typeof rawValue !== 'string' || !rawValue.trim()) {
        return { error: `${label} es obligatorio` };
    }

    const value = rawValue.trim();
    if (value.length > max) {
        return { error: `${label} no puede superar los ${max} caracteres` };
    }

    return { value };
}

// Valida teléfono: obligatorio y con un formato suelto (dígitos y separadores comunes)
function cleanPhone(rawValue) {
    if (typeof rawValue !== 'string' || !rawValue.trim()) {
        return { error: 'El teléfono es obligatorio' };
    }

    const value = rawValue.trim();
    if (!/^[0-9+()\-./\s]+$/.test(value)) {
        return { error: 'El teléfono tiene un formato inválido' };
    }

    if (value.length > 30) {
        return { error: 'El teléfono no puede superar los 30 caracteres' };
    }

    return { value };
}

// GET /api/users - listar
export async function getAllUsers(req, res) {
    const users = await getUserRepository().getAll();

    res.json(users);
}

// GET /api/users/:id - obtener
export async function getUserById(req, res) {
    if (!isValidId(req.params.id)) {
        return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    const user = await getUserRepository().getById(req.params.id);

    if (!user) {
        return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    res.json(user);
}

// POST /api/users - crear
export async function createUser(req, res) {
    const { password } = req.body;
    const email = normalizeEmail(req.body.email);

    const nameResult = cleanName(req.body.name, 'El nombre');
    const surnameResult = cleanName(req.body.surname, 'El apellido');
    const phoneResult = cleanPhone(req.body.phone);

    if (nameResult.error) {
        return res.status(400).json({ message: nameResult.error });
    }

    if (surnameResult.error) {
        return res.status(400).json({ message: surnameResult.error });
    }

    if (phoneResult.error) {
        return res.status(400).json({ message: phoneResult.error });
    }

    if (!email || !password) {
        return res.status(400).json({ message: 'Email y contraseña son obligatorios' });
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
        return res.status(400).json({ message: 'El email no es válido' });
    }

    if (typeof password !== 'string' || password.length < 6) {
        return res.status(400).json({ message: 'La contraseña debe tener al menos 6 caracteres' });
    }

    const userRepo = getUserRepository();
    if (await userRepo.emailExists(email)) {
        return res.status(400).json({ message: 'El email ya está registrado' });
    }

    const user = await userRepo.create({
        name: nameResult.value,
        surname: surnameResult.value,
        phone: phoneResult.value,
        email,
        password
    });

    res.status(201).json(user);
}

// PUT /api/users/:id - actualizar
// El ABM permite cambiar email y contraseña (la contraseña la hashea el hook del modelo)
export async function updateUser(req, res) {
    if (!isValidId(req.params.id)) {
        return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    const updates = {};

    if (req.body.email !== undefined) {
        const email = normalizeEmail(req.body.email);

        if (!/\S+@\S+\.\S+/.test(email)) {
            return res.status(400).json({ message: 'El email no es válido' });
        }

        updates.email = email;
    }

    if (req.body.name !== undefined) {
        const nameResult = cleanName(req.body.name, 'El nombre');
        if (nameResult.error) {
            return res.status(400).json({ message: nameResult.error });
        }

        updates.name = nameResult.value;
    }

    if (req.body.surname !== undefined) {
        const surnameResult = cleanName(req.body.surname, 'El apellido');
        if (surnameResult.error) {
            return res.status(400).json({ message: surnameResult.error });
        }

        updates.surname = surnameResult.value;
    }

    if (req.body.phone !== undefined) {
        const phoneResult = cleanPhone(req.body.phone);
        if (phoneResult.error) {
            return res.status(400).json({ message: phoneResult.error });
        }

        updates.phone = phoneResult.value;
    }

    if (req.body.password !== undefined) {
        if (typeof req.body.password !== 'string' || req.body.password.length < 6) {
            return res.status(400).json({ message: 'La contraseña debe tener al menos 6 caracteres' });
        }

        updates.password = req.body.password;
    }

    if (Object.keys(updates).length === 0) {
        return res.status(400).json({ message: 'No hay campos para actualizar' });
    }

    const userRepo = getUserRepository();

    if (updates.email !== undefined && await userRepo.emailExists(updates.email, req.params.id)) {
        return res.status(400).json({ message: 'El email ya está registrado' });
    }

    const user = await userRepo.update(req.params.id, updates);
    if (!user) {
        return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    res.json(user);
}

// DELETE /api/users/:id - eliminar
export async function deleteUser(req, res) {
    if (!isValidId(req.params.id)) {
        return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    const userRepo = getUserRepository();
    const existing = await userRepo.getById(req.params.id);

    if (!existing) {
        return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    // No permitir que el admin logueado se elimine a sí mismo
    if (String(req.params.id) === String(req.user.id)) {
        return res.status(400).json({ message: 'No podés eliminar el administrador con el que estás logueado' });
    }

    // Tampoco permitir quedarse sin usuarios
    if (await userRepo.count() <= 1) {
        return res.status(400).json({ message: 'No se puede eliminar al último administrador' });
    }

    await userRepo.remove(req.params.id);

    res.json({ message: 'Usuario eliminado correctamente' });
}
import request from 'supertest';
import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';

let cachedApp = null;

// Conecta la base (una vez para toda la corrida) y expone la instancia de Express
export async function getApp() {
    if (!cachedApp) {
        await connectDB();
        const { default: app } = await import('../src/app.js');

        // Espera a que Mongoose termine de crear los índices (unique, etc.)
        // antes de correr las suites, para que las restricciones ya estén activas.
        await Promise.all(mongoose.modelNames().map(name => mongoose.model(name).init()));

        cachedApp = app;
    }

    return cachedApp;
}

// Espera breve para que el upsert del índice de búsqueda (async) se refleje en /search
export function wait(ms = 150) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

export function uniqueEmail(prefix) {
    return `${prefix}.${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}@test.com`;
}

// Crea un usuario directamente en la base: el registro público ya no existe
export async function createUser(email, password = 'pass1234') {
    const { default: User } = await import('../src/models/User.js');

    return User.create({ email, password });
}

// Inicia sesión y devuelve un agente con la cookie persistente
export async function loginAgent(app, email, password = 'pass1234') {
    const agent = request.agent(app);
    const res = await agent.post('/api/auth/login').send({ email, password });

    if (res.status !== 200) {
        throw new Error('No se pudo autenticar el usuario de test');
    }

    return agent;
}

// Crea un usuario y devuelve su agente autenticado
export async function createFixtures(app) {
    const adminEmail = uniqueEmail('admin');
    await createUser(adminEmail);
    const adminAgent = await loginAgent(app, adminEmail);

    return { adminAgent, adminEmail };
}

import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { getApp, createUser, loginAgent, uniqueEmail } from './helpers.js';

let app;

describe('Auth', () => {
    beforeAll(async () => {
        app = await getApp();
    });

    it('el registro público está deshabilitado', async () => {
        const res = await request(app).post('/api/auth/register')
            .send({ email: uniqueEmail('nuevo'), password: 'pass1234' });

        expect(res.status).toBe(404);
    });

    it('login normaliza el email (mayúsculas y espacios)', async () => {
        const email = uniqueEmail('normaliza');
        await createUser(email);

        const login = await request(app).post('/api/auth/login')
            .send({ email: `  ${email.toUpperCase()}  `, password: 'pass1234' });

        expect(login.status).toBe(200);
        expect(login.headers['set-cookie']).toBeTruthy();
        expect(login.body.user.email).toBe(email);
        expect(login.body.user.role).toBeUndefined();
    });

    it('login falla con credenciales inválidas', async () => {
        const email = uniqueEmail('login');
        await createUser(email);

        const wrongPass = await request(app).post('/api/auth/login').send({ email, password: 'incorrecta' });
        expect(wrongPass.status).toBe(401);

        const noUser = await request(app).post('/api/auth/login').send({ email: uniqueEmail('fantasma'), password: 'pass1234' });
        expect(noUser.status).toBe(401);
    });

    it('logout limpia la cookie', async () => {
        const res = await request(app).post('/api/auth/logout');

        expect(res.status).toBe(200);
        expect(res.headers['set-cookie']).toBeTruthy();
    });

    it('getMe devuelve el usuario autenticado sin role', async () => {
        const email = uniqueEmail('me');
        await createUser(email);
        const agent = await loginAgent(app, email);

        const res = await agent.get('/api/auth/me');
        expect(res.status).toBe(200);
        expect(res.body.user.email).toBe(email);
        expect(res.body.user.role).toBeUndefined();
    });

    it('forgot-password responde 200 sin revelar existencia del email', async () => {
        const res = await request(app).post('/api/auth/forgot-password')
            .send({ email: uniqueEmail('reseteo') });
        expect(res.status).toBe(200);
    });

    it('reset-password rechaza token de sesión (purpose incorrecto)', async () => {
        const email = uniqueEmail('reset');
        const user = await createUser(email);

        // Token de sesión normal firmado igual que un enlace de reset: debe rechazarlo
        const sessionToken = jwt.sign({ id: String(user._id) }, process.env.RESET_SECRET, { expiresIn: '1h' });

        const reset = await request(app).post('/api/auth/reset-password')
            .send({ token: sessionToken, newPassword: 'nueva123' });
        expect(reset.status).toBe(400);
    });

    it('reset-password rechaza token corrupto y contraseña corta', async () => {
        const bad = await request(app).post('/api/auth/reset-password')
            .send({ token: 'no-es-un-token', newPassword: 'nueva123' });
        expect(bad.status).toBe(400);

        const noToken = await request(app).post('/api/auth/reset-password')
            .send({ newPassword: 'nueva123' });
        expect(noToken.status).toBe(400);

        const short = await request(app).post('/api/auth/reset-password')
            .send({ token: 'cualquiera', newPassword: '123' });
        expect(short.status).toBe(400);
    });

    it('responde 401 sin token en rutas protegidas', async () => {
        const res = await request(app).get('/api/users');
        expect(res.status).toBe(401);
    });
});

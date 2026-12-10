import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { getApp, createFixtures, uniqueEmail, loginAgent } from './helpers.js';

let app;
let adminAgent;
let adminEmail;

describe('ABM de usuarios', () => {
    beforeAll(async () => {
        app = await getApp();
        ({ adminAgent, adminEmail } = await createFixtures(app));
    });

    it('crea, lista, actualiza y elimina un usuario', async () => {
        const email = uniqueEmail('creado');

        const create = await adminAgent.post('/api/users').send({ name: 'Test', surname: 'User', phone: '11 0000 0000', email, password: 'pass1234' });
        expect(create.status).toBe(201);
        expect(create.body.email).toBe(email.toLowerCase());
        expect(create.body.name).toBe('Test');
        expect(create.body.surname).toBe('User');
        expect(create.body.phone).toBe('11 0000 0000');
        expect(create.body.role).toBeUndefined();
        const createdId = create.body.id;

        const list = await adminAgent.get('/api/users');
        expect(list.status).toBe(200);
        expect(Array.isArray(list.body)).toBe(true);
        expect(list.body.some(u => u.id === createdId)).toBe(true);

        const update = await adminAgent.put(`/api/users/${createdId}`).send({ email });
        expect(update.status).toBe(200);
        expect(update.body.id).toBe(createdId);

        const single = await adminAgent.get(`/api/users/${createdId}`);
        expect(single.status).toBe(200);
        expect(single.body.id).toBe(createdId);
        expect(single.body._id).toBeUndefined();

        const del = await adminAgent.delete(`/api/users/${createdId}`);
        expect(del.status).toBe(200);

        const gone = await adminAgent.get(`/api/users/${createdId}`);
        expect(gone.status).toBe(404);
    });

    it('valida datos del usuario al crearlo', async () => {
        const badEmail = await adminAgent.post('/api/users').send({ name: 'Test', surname: 'User', phone: '11 0000 0000', email: 'no-valido', password: 'pass1234' });
        expect(badEmail.status).toBe(400);

        const shortPass = await adminAgent.post('/api/users').send({ name: 'Test', surname: 'User', phone: '11 0000 0000', email: uniqueEmail('corta'), password: '123' });
        expect(shortPass.status).toBe(400);

        const noEmail = await adminAgent.post('/api/users').send({ name: 'Test', surname: 'User', phone: '11 0000 0000', password: 'pass1234' });
        expect(noEmail.status).toBe(400);

        const noName = await adminAgent.post('/api/users').send({ surname: 'User', phone: '11 0000 0000', email: uniqueEmail('sin-nombre'), password: 'pass1234' });
        expect(noName.status).toBe(400);

        const noPhone = await adminAgent.post('/api/users').send({ name: 'Test', surname: 'User', email: uniqueEmail('sin-tel'), password: 'pass1234' });
        expect(noPhone.status).toBe(400);
    });

    it('evita emails duplicados (normalizados)', async () => {
        const email = uniqueEmail('dupe');
        await adminAgent.post('/api/users').send({ name: 'Test', surname: 'User', phone: '11 0000 0000', email, password: 'pass1234' });

        const dup = await adminAgent.post('/api/users').send({ name: 'Test', surname: 'User', phone: '11 0000 0000', email: `  ${email.toUpperCase()}  `, password: 'pass1234' });
        expect(dup.status).toBe(400);
    });

    it('no expone contraseñas en el listado', async () => {
        const list = await adminAgent.get('/api/users');
        const serialized = list.body[0];
        expect(serialized.password).toBeUndefined();
        expect(serialized.passwordHash).toBeUndefined();
    });

    it('id inválido responde 404 sin romper el flujo', async () => {
        const res = await adminAgent.get('/api/users/no-es-un-id');
        expect(res.status).toBe(404);

        const del = await adminAgent.delete('/api/users/no-es-un-id');
        expect(del.status).toBe(404);
    });

    it('un usuario creado desde el ABM puede ingresar al panel', async () => {
        const email = uniqueEmail('acceso');
        await adminAgent.post('/api/users').send({ name: 'Test', surname: 'User', phone: '11 0000 0000', email, password: 'pass1234' });

        const agent = await loginAgent(app, email);
        const abm = await agent.get('/api/users');
        expect(abm.status).toBe(200);
    });

    it('el registro público ya no crea usuarios', async () => {
        const res = await request(app).post('/api/auth/register')
            .send({ email: uniqueEmail('independiente'), password: 'pass1234' });
        expect(res.status).toBe(404);
    });

    it('el ABM puede resetear la contraseña de un usuario', async () => {
        const email = uniqueEmail('reseteado');
        const created = await adminAgent.post('/api/users').send({ name: 'Test', surname: 'User', phone: '11 0000 0000', email, password: 'pass1234' });

        const change = await adminAgent.put(`/api/users/${created.body.id}`).send({ password: 'nuevaNueva8' });
        expect(change.status).toBe(200);

        const oldLogin = await request(app).post('/api/auth/login').send({ email, password: 'pass1234' });
        expect(oldLogin.status).toBe(401);

        const newLogin = await request(app).post('/api/auth/login').send({ email, password: 'nuevaNueva8' });
        expect(newLogin.status).toBe(200);
    });

    it('valida PUT: contraseña corta, body vacío y email inválido', async () => {
        const email = uniqueEmail('editable');
        const created = await adminAgent.post('/api/users').send({ name: 'Test', surname: 'User', phone: '11 0000 0000', email, password: 'pass1234' });
        const id = created.body.id;

        expect((await adminAgent.put(`/api/users/${id}`).send({ role: 'x' })).status).toBe(400);
        expect((await adminAgent.put(`/api/users/${id}`).send({ password: '123' })).status).toBe(400);
        expect((await adminAgent.put(`/api/users/${id}`).send({})).status).toBe(400);
        expect((await adminAgent.put(`/api/users/${id}`).send({ email: 'no-valido' })).status).toBe(400);
    });

    it('no se puede eliminar el usuario con el que está logueado', async () => {
        const list = await adminAgent.get('/api/users');
        const admin = list.body.find(u => u.email === adminEmail);
        expect(admin).toBeDefined();

        const del = await adminAgent.delete(`/api/users/${admin.id}`);
        expect(del.status).toBe(400);
        expect(del.body.message).toMatch(/logueado/i);

        const check = await adminAgent.get('/api/users');
        expect(check.body.some(u => u.id === admin.id)).toBe(true);
    });
});

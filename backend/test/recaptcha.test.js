import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import request from 'supertest';
import { getApp } from './helpers.js';
import { verifyRecaptcha } from '../src/utils/recaptcha.js';

// Prueba el comportamiento del reCAPTCHA v2:
//  - fail-open cuando no hay secret configurado (dev/test)
//  - rechazo de token vacío o inválido
//  - fail-open ante error de red (Google caído)
describe('reCAPTCHA', () => {
    let app;
    let originalFetch;

    beforeAll(async () => {
        app = await getApp();
        originalFetch = globalThis.fetch;
    });

    afterEach(() => {
        globalThis.fetch = originalFetch;
        delete process.env.RECAPTCHA_SECRET;
    });

    function mockGoogle(success) {
        globalThis.fetch = async () => ({ ok: true, json: async () => ({ success }) });
    }

    it('sin RECAPTCHA_SECRET se saltea la verificación', async () => {
        delete process.env.RECAPTCHA_SECRET;
        expect(await verifyRecaptcha(undefined)).toBe(true);
        expect(await verifyRecaptcha('')).toBe(true);
    });

    it('con secret configurado rechaza un token vacío', async () => {
        process.env.RECAPTCHA_SECRET = 'test-secret';
        expect(await verifyRecaptcha(undefined)).toBe(false);
        expect(await verifyRecaptcha('   ')).toBe(false);
    });

    it('acepta token válido y rechaza token inválido según Google', async () => {
        process.env.RECAPTCHA_SECRET = 'test-secret';

        mockGoogle(false);
        expect(await verifyRecaptcha('token-invalido')).toBe(false);

        mockGoogle(true);
        expect(await verifyRecaptcha('token-valido')).toBe(true);
    });

    it('hace fail-open si Google no responde (error de red)', async () => {
        process.env.RECAPTCHA_SECRET = 'test-secret';
        globalThis.fetch = async () => {
            throw new Error('red caída');
        };

        expect(await verifyRecaptcha('cualquier-token')).toBe(true);
    });

    it('el login rechaza un token inválido con 400', async () => {
        process.env.RECAPTCHA_SECRET = 'test-secret';
        mockGoogle(false);

        const res = await request(app).post('/api/auth/login')
            .send({ email: 'admin@test.com', password: 'pass1234', recaptchaToken: 'token-invalido' });

        expect(res.status).toBe(400);
        expect(res.body.message).toMatch(/recaptcha/i);
    });

    it('el recupero de contraseña rechaza un token inválido con 400', async () => {
        process.env.RECAPTCHA_SECRET = 'test-secret';
        mockGoogle(false);

        const res = await request(app).post('/api/auth/forgot-password')
            .send({ email: 'test@test.com', recaptchaToken: 'token-invalido' });

        expect(res.status).toBe(400);
        expect(res.body.message).toMatch(/recaptcha/i);
    });

    it('una consulta sin token válido es rechazada con 400', async () => {
        process.env.RECAPTCHA_SECRET = 'test-secret';
        mockGoogle(false);

        const res = await request(app).post('/api/inquiries')
            .send({ name: 'Cliente', email: 'cliente@test.com', message: 'Hola', recaptchaToken: 'token-invalido' });

        expect(res.status).toBe(400);
        expect(res.body.message).toMatch(/recaptcha/i);
    });
});

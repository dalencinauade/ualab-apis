import { describe, it, expect, beforeAll } from 'vitest';
import { getApp, createFixtures } from './helpers.js';

const PNG_1x1 = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64'
);

describe('Subida de archivos', () => {
    let app;
    let adminAgent;

    beforeAll(async () => {
        app = await getApp();
        ({ adminAgent } = await createFixtures(app));
    });

    it('sube imágenes de producto y devuelve sus rutas', async () => {
        const res = await adminAgent.post('/api/products/upload')
            .attach('images', PNG_1x1, 'test.png');

        expect(res.status).toBe(201);
        expect(Array.isArray(res.body.images)).toBe(true);
        expect(res.body.images.length).toBe(1);
        expect(res.body.images[0]).toContain('/uploads/');
    });

    it('rechaza más de 5 imágenes en una subida', async () => {
        const req = adminAgent.post('/api/products/upload');
        for (let i = 0; i < 6; i++) {
            req.attach('images', PNG_1x1, `img${i}.png`);
        }

        const res = await req;
        expect(res.status).toBe(400);
    });

    it('sube un favicon y lo guarda en la información de la tienda', async () => {
        const res = await adminAgent.post('/api/store-info/favicon')
            .attach('favicon', PNG_1x1, 'favicon.png');

        expect(res.status).toBe(200);
        expect(res.body.favicon).toContain('/uploads/');
    });

    it('sube la imagen de una categoría', async () => {
        const res = await adminAgent.post('/api/categories/upload')
            .attach('image', PNG_1x1, 'categoria.png');

        expect(res.status).toBe(201);
        expect(res.body.image).toContain('/uploads/');
    });
});

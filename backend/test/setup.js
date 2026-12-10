// Variables de entorno para los tests, siempre ANTES de importar la app.
// La URI de MongoDB la publica test/global-setup.js (instancia en memoria con replica set).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

process.env.NODE_ENV = 'test';
process.env.DATABASE = readFileSync(fileURLToPath(new URL('./.mongo-uri', import.meta.url)), 'utf8').trim();
process.env.JWT_SECRET = 'test-jwt-secret';
process.env.RESET_SECRET = 'test-reset-secret';
process.env.SITE_URL = 'http://localhost:3000';
process.env.INQUIRY_RATE_LIMIT_MAX = '1000';
process.env.INQUIRY_RATE_LIMIT_WINDOW_MS = '86400000';
process.env.AUTH_RATE_LIMIT_MAX = '1000';
process.env.AUTH_RATE_LIMIT_WINDOW_MS = '86400000';
// Origen fijo de desarrollo para testear la allowlist de CORS en las suites
process.env.CORS_ORIGIN = 'http://localhost:5173,http://localhost:3000';

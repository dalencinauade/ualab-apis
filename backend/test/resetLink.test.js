import { describe, it, expect } from 'vitest';
import { buildPasswordResetLink } from '../src/utils/resetLink.js';

describe('Enlace de recuperación de contraseña', () => {
    it('apunta a la ruta real del frontend', () => {
        expect(buildPasswordResetLink('http://localhost:5173', 'token-123'))
            .toBe('http://localhost:5173/restablecer-clave?token=token-123');
    });

    it('normaliza la barra final de SITE_URL', () => {
        expect(buildPasswordResetLink('https://tienda.example.com/', 'abc.def'))
            .toBe('https://tienda.example.com/restablecer-clave?token=abc.def');
    });

    it('usa localhost:3000 si SITE_URL no está definida', () => {
        expect(buildPasswordResetLink(undefined, 'token'))
            .toBe('http://localhost:3000/restablecer-clave?token=token');
    });
});

// Construye el enlace de recuperación apuntando a la ruta real del frontend.
// Normaliza la barra final de SITE_URL para evitar dobles barras.
export function buildPasswordResetLink(baseUrl, token) {
    const base = String(baseUrl || 'http://localhost:3000').replace(/\/+$/, '');

    return `${base}/restablecer-clave?token=${encodeURIComponent(token)}`;
}

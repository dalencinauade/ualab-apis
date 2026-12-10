// Verificación de tokens de reCAPTCHA v2 contra Google.
// Comportamiento:
//  - Si RECAPTCHA_SECRET no está configurado, se saltea la verificación (dev/test).
//  - Si Google no responde (error de red), se permite (fail-open) para no bloquear
//    a usuarios legítimos por una caída del servicio.
export async function verifyRecaptcha(token) {
    if (!process.env.RECAPTCHA_SECRET) {
        return true;
    }

    if (typeof token !== 'string' || !token.trim()) {
        return false;
    }

    try {
        const res = await fetch('https://www.google.com/recaptcha/api/siteverify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                secret: process.env.RECAPTCHA_SECRET,
                response: token.trim()
            })
        });

        if (!res.ok) {
            return true;
        }

        const data = await res.json();

        return data.success === true;
    } catch (error) {
        console.error('Error al verificar reCAPTCHA:', error.message);

        return true;
    }
}

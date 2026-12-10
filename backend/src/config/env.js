// Configuración centralizada con fail-fast: valida las variables de entorno
// críticas al arrancar y falla con un mensaje claro si falta alguna.

function required(name) {
    const value = process.env[name];
    if (value === undefined || value.trim() === '') {
        throw new Error(
            `Falta la variable de entorno obligatoria "${name}". Definila en el archivo .env (ver .env.example).`
        );
    }

    return value.trim();
}

function optional(name, fallback) {
    const value = process.env[name];
    return value !== undefined && value.trim() !== '' ? value.trim() : fallback;
}

// Se ejecuta al iniciar el servidor (index.js). Si una variable crítica falta,
// el proceso se detiene antes de exponer el puerto.
export function loadConfig() {
    return {
        nodeEnv: optional('NODE_ENV', 'development'),
        host: optional('HOST', '127.0.0.1'),
        port: Number(optional('PORT', '33000')),
        database: required('DATABASE'),
        jwtSecret: required('JWT_SECRET')
    };
}

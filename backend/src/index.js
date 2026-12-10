import 'dotenv/config';
import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { loadConfig } from './config/env.js';

// Fail-fast: valida las variables críticas antes de levantar nada.
const config = loadConfig();

async function startServer() {
    await connectDB();

    const server = app.listen(config.port, config.host, () => {
        console.log(`El servidor Express está corriendo en http://${config.host}:${config.port}`);
    });

    // Graceful shutdown: ante SIGINT (Ctrl+C) o SIGTERM se cierra el server y luego MongoDB
    const shutdown = (signal) => {
        console.log(`\n${signal} recibido. Cerrando el servidor de forma ordenada...`);

        server.close(async () => {
            try {
                await disconnectDB();
                console.log('Conexión a MongoDB cerrada. Proceso finalizado.');
                process.exit(0);
            } catch (error) {
                console.error('Error al cerrar MongoDB:', error.message);
                process.exit(1);
            }
        });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((error) => {
    console.error('Error al iniciar el servidor:', error.message);
    process.exit(1);
});

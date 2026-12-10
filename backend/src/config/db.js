import mongoose from 'mongoose';

export async function connectDB() {
    if (!process.env.DATABASE) {
        console.error('Falta la variable DATABASE con la cadena de conexión de MongoDB');
        process.exit(1);
    }

    try {
        await mongoose.connect(process.env.DATABASE);

        // Deja los índices listos (unique, etc.) antes de aceptar datos o peticiones.
        await Promise.all(Object.values(mongoose.models).map(model => model.init()));

        console.log(`MongoDB conectado correctamente (base: ${mongoose.connection.name})`);
    } catch (error) {
        console.error('Error al conectar con la base de datos: ', error.message);
        process.exit(1);
    }
}

// Cierra la conexión de forma ordenada (usado en el graceful shutdown)
export async function disconnectDB() {
    await mongoose.disconnect();
}

import { MongoMemoryReplSet } from 'mongodb-memory-server';
import { writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Archivo donde se publica la URI para que los workers de Vitest la lean.
const URI_FILE = fileURLToPath(new URL('./.mongo-uri', import.meta.url));
const DB_NAME = 'ualab-test';

let replSet;

// Se ejecuta una vez antes de la suite: levanta un MongoDB en memoria como
// replica set de un nodo (necesario para que funcionen las transacciones).
export default async function globalSetup() {
    replSet = await MongoMemoryReplSet.create({
        replSet: { count: 1, storageEngine: 'wiredTiger' }
    });

    const uri = replSet.getUri(DB_NAME);
    writeFileSync(URI_FILE, uri, 'utf8');
    process.env.DATABASE = uri;

    return async () => {
        rmSync(URI_FILE, { force: true });
        await replSet.stop();
    };
}

import StoreInfo from '../models/StoreInfo.js';
import { serializeStoreInfo } from '../utils/serializers.js';

// Documento único (singleton): siempre usamos el _id fijo 1
const STORE_INFO_ID = 1;

// Directo de fábrica hasta que el administrador guarde sus propios datos
const DEFAULT_STORE_INFO = {
    id: String(STORE_INFO_ID),
    name: 'UALab',
    description: 'Sitio de insumos de laboratorio. Grupo 10. Aplicaciones Interactivas. 2do cuatrimestre 2026',
    address: 'Lima 757, Ciudad Autónoma de Buenos Aires',
    phone: '0800-122-8233',
    email: 'contacto@uade.edu.ar',
    whatsapp: '+54 9 11 7662-5199',
    logo: '',
    favicon: '',
    hours: 'Lunes a Viernes de 9:00 a 20:00',
    social: {
        facebook: 'https://www.facebook.com/UADEOficial',
        instagram: 'https://www.instagram.com/uadeoficial',
        twitter: 'https://x.com/UADEoficial',
        linkedin: 'https://www.linkedin.com/school/uade/'
    }
};

const TEXT_FIELDS = ['name', 'description', 'address', 'phone', 'email', 'whatsapp', 'logo', 'favicon', 'hours'];
const SOCIAL_NETWORKS = ['facebook', 'instagram', 'twitter', 'linkedin'];

// Combina los datos actuales con los recibidos (merge parcial, incluidas las redes)
function mergeStoreInfo(base, data) {
    const merged = {};

    for (const field of TEXT_FIELDS) {
        merged[field] = data[field] !== undefined ? data[field] : base[field];
    }

    merged.social = {};

    for (const network of SOCIAL_NETWORKS) {
        merged.social[network] = data.social?.[network] !== undefined ? data.social[network] : (base.social?.[network] ?? '');
    }

    return merged;
}

function defaultStoreInfo() {
    return { ...DEFAULT_STORE_INFO, social: { ...DEFAULT_STORE_INFO.social } };
}

class MongoStoreInfoRepository {
    async get() {
        const storeInfo = await StoreInfo.findById(STORE_INFO_ID);

        return storeInfo ? serializeStoreInfo(storeInfo) : defaultStoreInfo();
    }

    async update(data) {
        const current = await StoreInfo.findById(STORE_INFO_ID);
        const base = current ? serializeStoreInfo(current) : defaultStoreInfo();
        const merged = mergeStoreInfo(base, data);

        const updated = await StoreInfo.findOneAndUpdate(
            { _id: STORE_INFO_ID },
            { $set: merged },
            { returnDocument: 'after', upsert: true, runValidators: true, setDefaultsOnInsert: true }
        );

        return serializeStoreInfo(updated);
    }
}

export function getStoreInfoRepository() {
    return new MongoStoreInfoRepository();
}

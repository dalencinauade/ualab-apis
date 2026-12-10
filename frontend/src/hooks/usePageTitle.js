import { useEffect } from 'react';
import { useStoreInfo } from '../context/StoreInfoContext';

// Nombre neutro mientras la API responde o si el nombre guardado está vacío.
export const FALLBACK_STORE_NAME = 'UALab';

// Actualiza el título de la pestaña con el nombre editable de la tienda y la
// sección actual: "<Tienda> - <Sección>". Si cambia el nombre desde el panel,
// el título se refresca automáticamente porque depende de storeInfo.name.
export default function usePageTitle(section) {
  const { storeInfo } = useStoreInfo();
  const storeName = storeInfo?.name?.trim() || FALLBACK_STORE_NAME;

  useEffect(() => {
    document.title = section ? `${storeName} - ${section}` : storeName;
  }, [storeName, section]);
}

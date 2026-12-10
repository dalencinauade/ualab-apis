import { Router } from 'express';
import { getStoreInfo, updateStoreInfo, uploadLogo, uploadFavicon } from '../controllers/storeInfoController.js';
import { protect } from '../middlewares/auth.js';
import { uploadSingle } from '../middlewares/upload.js';

const router = Router();

// Sin token: lo consume el footer del frontend
router.get('/', getStoreInfo);

// Con token: solo usuarios autenticados
router.put('/', protect, updateStoreInfo);
router.post('/logo', protect, uploadSingle('logo', 'logo'), uploadLogo);
router.post('/favicon', protect, uploadSingle('favicon', 'favicon'), uploadFavicon);

export default router;

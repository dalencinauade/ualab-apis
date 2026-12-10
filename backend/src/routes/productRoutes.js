import { Router } from 'express';
import {
    getPublicProducts,
    getProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    searchProducts,
    searchAdminProducts,
    getFeaturedProducts,
    getNewProducts,
    uploadProductImages
} from '../controllers/productController.js';
import { protect } from '../middlewares/auth.js';
import { uploadArray } from '../middlewares/upload.js';

const router = Router();

// Sin token
router.get('/public', getPublicProducts);
router.get('/featured', getFeaturedProducts);
router.get('/new', getNewProducts);
router.get('/search', searchProducts);
router.get('/:id', getProduct);

// Con token
router.use(protect);
router.post('/upload', uploadArray('images', 5, 'product'), uploadProductImages);
router.get('/search/all', searchAdminProducts);
router.get('/', getProducts);
router.post('/', createProduct);
router.put('/:id', updateProduct);
router.delete('/:id', deleteProduct);

export default router;
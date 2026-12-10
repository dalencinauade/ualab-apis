import { Router } from 'express';
import {
    getPublicCategories,
    getCategories,
    getCategoryTree,
    getCategory,
    createCategory,
    updateCategory,
    deleteCategory,
    uploadCategoryImage
} from '../controllers/categoryController.js';
import { protect } from '../middlewares/auth.js';
import { uploadSingle } from '../middlewares/upload.js';

const router = Router();

// Sin token
router.get('/public', getPublicCategories);

// Con token
router.use(protect);
router.post('/upload', uploadSingle('image', 'category'), uploadCategoryImage);
router.get('/', getCategories);
router.get('/tree', getCategoryTree);
router.get('/:id', getCategory);
router.post('/', createCategory);
router.put('/:id', updateCategory);
router.delete('/:id', deleteCategory);

export default router;
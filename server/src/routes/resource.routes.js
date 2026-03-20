import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { upload } from '../middleware/upload.middleware.js';
import { getResources, createResource, updateResource, toggleFavorite, deleteResource } from '../controllers/resource.controller.js';

const router = Router();
router.use(protect);

router.get('/', getResources);
router.post('/', upload.single('file'), createResource);
router.put('/:id', updateResource);
router.patch('/:id/favorite', toggleFavorite);
router.delete('/:id', deleteResource);

export default router;

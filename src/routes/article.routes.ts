import { Router } from 'express';
import { list, featured, getById, getBanner, create, update, remove } from '../controllers/article.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { upload } from '../utils/upload';

const router = Router();

router.get('/', list);
router.get('/featured', featured);
router.get('/:id', getById);
router.get('/:id/banner', getBanner);
router.post('/', authMiddleware, upload.single('banner'), create);
router.put('/:id', authMiddleware, upload.single('banner'), update);
router.delete('/:id', authMiddleware, remove);

export default router;

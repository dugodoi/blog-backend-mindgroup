import { Router } from 'express';
import { list, featured, getById, getBanner, create, update, remove } from '../controllers/article.controller';
import { getComments, postComment } from '../controllers/comment.controller';
import { like, bookmark } from '../controllers/interaction.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { upload } from '../utils/upload';

const router = Router();

router.get('/', list);
router.get('/featured', featured);
router.get('/:id', getById);
router.get('/:id/banner', getBanner);
router.get('/:id/comments', getComments);
router.post('/', authMiddleware, upload.single('banner'), create);
router.post('/:id/comments', authMiddleware, postComment);
router.post('/:id/like', authMiddleware, like);
router.post('/:id/bookmark', authMiddleware, bookmark);
router.put('/:id', authMiddleware, upload.single('banner'), update);
router.delete('/:id', authMiddleware, remove);

export default router;

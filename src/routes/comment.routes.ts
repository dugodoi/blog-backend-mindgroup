import { Router } from 'express';
import { removeComment } from '../controllers/comment.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.delete('/:id', authMiddleware, removeComment);

export default router;

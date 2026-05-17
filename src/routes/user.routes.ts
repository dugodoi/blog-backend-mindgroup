import { Router } from 'express';
import { getProfile, updateProfile, myArticles, stats, recentActivity } from '../controllers/user.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/me', getProfile);
router.put('/me', updateProfile);
router.get('/me/articles', myArticles);
router.get('/me/stats', stats);
router.get('/me/recent-activity', recentActivity);

export default router;

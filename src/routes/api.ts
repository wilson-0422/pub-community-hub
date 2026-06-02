import { Router, Request, Response } from 'express';
import * as commentController from '../controllers/commentController';
import * as LikeModel from '../models/like';
import * as PostModel from '../models/post';
import * as TagModel from '../models/tag';
import { requireAuth, optionalAuth, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

router.post('/', requireAuth, commentController.create);
router.post('/:id/delete', requireAuth, commentController.remove);

router.post('/like', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { targetId, targetType } = req.body;
  if (!targetId || !targetType) {
    res.status(400).json({ success: false, error: '参数缺失' });
    return;
  }
  const result = LikeModel.toggleLike(req.userId!, parseInt(targetId), targetType);
  const count = LikeModel.getLikeCount(parseInt(targetId), targetType);
  res.json({ success: true, liked: result.liked, count });
});

router.get('/search', optionalAuth, (req: AuthenticatedRequest, res: Response) => {
  const keyword = (req.query.keyword as string) || '';
  const tagId = req.query.tagId ? parseInt(req.query.tagId as string) : undefined;
  const page = parseInt(req.query.page as string) || 1;
  const { posts, total } = PostModel.getPosts({ keyword, tagId, page, perPage: 10 });
  res.json({ success: true, posts, total });
});

router.get('/tags', (_req: Request, res: Response) => {
  const tags = TagModel.getAllTags();
  res.json({ success: true, tags });
});

export default router;

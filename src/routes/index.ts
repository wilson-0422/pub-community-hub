import { Router, Request, Response } from 'express'
import * as postController from '../controllers/postController'
import * as userController from '../controllers/userController'
import * as commentController from '../controllers/commentController'
import * as LikeModel from '../models/like'
import * as PostModel from '../models/post'
import * as TagModel from '../models/tag'
import {
  requireAuth,
  optionalAuth,
  AuthenticatedRequest,
} from '../middleware/auth'

const router = Router()

router.get('/', optionalAuth, postController.index)

router.get('/posts', optionalAuth, postController.list)
router.get('/posts/create', requireAuth, postController.createForm)
router.post('/posts/create', requireAuth, postController.create)
router.get('/posts/:id', optionalAuth, postController.detail)
router.get('/posts/:id/edit', requireAuth, postController.editForm)
router.post('/posts/:id/edit', requireAuth, postController.update)
router.post('/posts/:id/delete', requireAuth, postController.remove)

router.get('/users/login', userController.loginForm)
router.post('/users/login', userController.login)
router.get('/users/register', userController.registerForm)
router.post('/users/register', userController.register)
router.get('/users/logout', userController.logout)
router.get('/users/:id', optionalAuth, userController.profile)
router.post('/users/profile', requireAuth, userController.updateProfile)

router.post('/comments', requireAuth, commentController.create)
router.post('/comments/:id/delete', requireAuth, commentController.remove)

router.post(
  '/api/like',
  requireAuth,
  (req: AuthenticatedRequest, res: Response) => {
    const { targetId, targetType } = req.body
    if (!targetId || !targetType) {
      res.status(400).json({ success: false, error: '参数缺失' })
      return
    }
    const result = LikeModel.toggleLike(
      req.userId!,
      parseInt(targetId),
      targetType,
    )
    const count = LikeModel.getLikeCount(parseInt(targetId), targetType)
    res.json({ success: true, liked: result.liked, count })
  },
)

router.get(
  '/api/search',
  optionalAuth,
  (req: AuthenticatedRequest, res: Response) => {
    const keyword = (req.query.keyword as string) || ''
    const tagId = req.query.tagId
      ? parseInt(req.query.tagId as string)
      : undefined
    const page = parseInt(req.query.page as string) || 1
    const { posts, total } = PostModel.getPosts({
      keyword,
      tagId,
      page,
      perPage: 10,
    })
    res.json({ success: true, posts, total })
  },
)

router.get('/api/tags', (_req: Request, res: Response) => {
  const tags = TagModel.getAllTags()
  res.json({ success: true, tags })
})

export default router

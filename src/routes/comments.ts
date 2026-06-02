import { Router, Request, Response } from 'express'
import * as commentController from '../controllers/commentController'
import { requireAuth } from '../middleware/auth'

const router = Router()

router.post('/', requireAuth, commentController.create)
router.post('/:id/delete', requireAuth, commentController.remove)

export default router

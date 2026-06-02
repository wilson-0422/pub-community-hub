import { Response } from 'express'
import * as CommentService from '../services/commentService'
import { AuthenticatedRequest } from '../middleware/auth'

export function create(req: AuthenticatedRequest, res: Response): void {
  const { content, postId, parentId } = req.body
  const result = CommentService.addComment(
    content,
    parseInt(postId),
    req.userId!,
    parentId ? parseInt(parentId) : undefined,
  )

  if (!result.success) {
    res.status(400).json({ success: false, error: result.error })
    return
  }

  res.json({ success: true, comment: result.comment })
}

export function remove(req: AuthenticatedRequest, res: Response): void {
  const id = parseInt(req.params.id)
  const result = CommentService.removeComment(id, req.userId!, req.role!)

  if (!result.success) {
    res.status(400).json({ success: false, error: result.error })
    return
  }

  res.json({ success: true })
}

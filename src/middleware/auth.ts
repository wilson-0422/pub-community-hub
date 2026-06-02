import { Request, Response, NextFunction } from 'express'

declare module 'express-session' {
  interface SessionData {
    userId?: number
    username?: string
    role?: string
  }
}

export interface AuthenticatedRequest extends Request {
  userId?: number
  username?: string
  role?: string
}

export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  if (!req.session.userId) {
    res.redirect('/users/login')
    return
  }
  req.userId = req.session.userId
  req.username = req.session.username
  req.role = req.session.role
  next()
}

export function optionalAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
): void {
  if (req.session.userId) {
    req.userId = req.session.userId
    req.username = req.session.username
    req.role = req.session.role
  }
  next()
}

export function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  if (!req.session.userId || req.session.role !== 'admin') {
    res
      .status(403)
      .render('error', { message: '权限不足，需要管理员权限', title: '403' })
    return
  }
  req.userId = req.session.userId
  req.username = req.session.username
  req.role = req.session.role
  next()
}

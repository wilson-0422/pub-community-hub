import { getDb } from '../config/database'

export interface Like {
  id: number
  user_id: number
  target_id: number
  target_type: 'post' | 'comment'
  created_at: string
}

export function toggleLike(
  userId: number,
  targetId: number,
  targetType: 'post' | 'comment',
): { liked: boolean } {
  const db = getDb()
  const existing = db
    .prepare(
      'SELECT id FROM likes WHERE user_id = ? AND target_id = ? AND target_type = ?',
    )
    .get(userId, targetId, targetType) as Like | undefined

  if (existing) {
    db.prepare('DELETE FROM likes WHERE id = ?').run(existing.id)
    return { liked: false }
  } else {
    db.prepare(
      'INSERT INTO likes (user_id, target_id, target_type) VALUES (?, ?, ?)',
    ).run(userId, targetId, targetType)
    return { liked: true }
  }
}

export function getLikeCount(
  targetId: number,
  targetType: 'post' | 'comment',
): number {
  const db = getDb()
  const result = db
    .prepare(
      'SELECT COUNT(*) as count FROM likes WHERE target_id = ? AND target_type = ?',
    )
    .get(targetId, targetType) as any
  return result.count
}

export function hasUserLiked(
  userId: number,
  targetId: number,
  targetType: 'post' | 'comment',
): boolean {
  const db = getDb()
  const result = db
    .prepare(
      'SELECT id FROM likes WHERE user_id = ? AND target_id = ? AND target_type = ?',
    )
    .get(userId, targetId, targetType)
  return !!result
}

import { getDb } from '../config/database'

export interface Comment {
  id: number
  content: string
  post_id: number
  user_id: number
  parent_id: number | null
  created_at: string
  updated_at: string
}

export interface CommentWithUser extends Comment {
  username: string
  author_avatar: string
  like_count: number
  replies?: CommentWithUser[]
}

export function createComment(
  content: string,
  postId: number,
  userId: number,
  parentId: number | null = null,
): Comment {
  const db = getDb()
  const stmt = db.prepare(
    'INSERT INTO comments (content, post_id, user_id, parent_id) VALUES (?, ?, ?, ?)',
  )
  const result = stmt.run(content, postId, userId, parentId)
  return getCommentById(result.lastInsertRowid as number)!
}

export function getCommentById(id: number): Comment | undefined {
  const db = getDb()
  return db.prepare('SELECT * FROM comments WHERE id = ?').get(id) as
    | Comment
    | undefined
}

export function getCommentsByPostId(postId: number): CommentWithUser[] {
  const db = getDb()
  const comments = db
    .prepare(
      `
    SELECT c.*, u.username, u.avatar as author_avatar,
      (SELECT COUNT(*) FROM likes WHERE target_id = c.id AND target_type = 'comment') as like_count
    FROM comments c
    JOIN users u ON c.user_id = u.id
    WHERE c.post_id = ?
    ORDER BY c.created_at ASC
  `,
    )
    .all(postId) as CommentWithUser[]

  const commentMap = new Map<number, CommentWithUser>()
  const rootComments: CommentWithUser[] = []

  for (const comment of comments) {
    comment.replies = []
    commentMap.set(comment.id, comment)
  }

  for (const comment of comments) {
    if (comment.parent_id && commentMap.has(comment.parent_id)) {
      commentMap.get(comment.parent_id)!.replies!.push(comment)
    } else {
      rootComments.push(comment)
    }
  }

  return rootComments
}

export function updateComment(
  id: number,
  content: string,
): Comment | undefined {
  const db = getDb()
  db.prepare(
    "UPDATE comments SET content = ?, updated_at = datetime('now') WHERE id = ?",
  ).run(content, id)
  return getCommentById(id)
}

export function deleteComment(id: number): boolean {
  const db = getDb()
  const result = db.prepare('DELETE FROM comments WHERE id = ?').run(id)
  return result.changes > 0
}

export function getCommentCountByPostId(postId: number): number {
  const db = getDb()
  const result = db
    .prepare('SELECT COUNT(*) as count FROM comments WHERE post_id = ?')
    .get(postId) as any
  return result.count
}

import { getDb } from '../config/database'
import bcrypt from 'bcryptjs'

export interface User {
  id: number
  username: string
  email: string
  password_hash: string
  avatar: string
  bio: string
  role: string
  created_at: string
  updated_at: string
}

export interface UserPublic {
  id: number
  username: string
  email: string
  avatar: string
  bio: string
  role: string
  created_at: string
}

export function createUser(
  username: string,
  email: string,
  password: string,
): UserPublic {
  const db = getDb()
  const passwordHash = bcrypt.hashSync(password, 10)
  const stmt = db.prepare(
    'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
  )
  const result = stmt.run(username, email, passwordHash)
  return getUserById(result.lastInsertRowid as number)!
}

export function getUserById(id: number): UserPublic | undefined {
  const db = getDb()
  const stmt = db.prepare(
    'SELECT id, username, email, avatar, bio, role, created_at FROM users WHERE id = ?',
  )
  return stmt.get(id) as UserPublic | undefined
}

export function getUserByUsername(username: string): User | undefined {
  const db = getDb()
  const stmt = db.prepare('SELECT * FROM users WHERE username = ?')
  return stmt.get(username) as User | undefined
}

export function getUserByEmail(email: string): User | undefined {
  const db = getDb()
  const stmt = db.prepare('SELECT * FROM users WHERE email = ?')
  return stmt.get(email) as User | undefined
}

export function verifyPassword(user: User, password: string): boolean {
  return bcrypt.compareSync(password, user.password_hash)
}

export function updateUser(
  id: number,
  data: { avatar?: string; bio?: string; email?: string },
): UserPublic | undefined {
  const db = getDb()
  const sets: string[] = []
  const values: any[] = []

  if (data.avatar !== undefined) {
    sets.push('avatar = ?')
    values.push(data.avatar)
  }
  if (data.bio !== undefined) {
    sets.push('bio = ?')
    values.push(data.bio)
  }
  if (data.email !== undefined) {
    sets.push('email = ?')
    values.push(data.email)
  }

  if (sets.length === 0) return getUserById(id)

  sets.push("updated_at = datetime('now')")
  values.push(id)

  db.prepare(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`).run(...values)
  return getUserById(id)
}

export function getUserStats(userId: number): {
  postCount: number
  commentCount: number
  likeCount: number
} {
  const db = getDb()
  const postCount = (
    db
      .prepare('SELECT COUNT(*) as count FROM posts WHERE user_id = ?')
      .get(userId) as any
  ).count
  const commentCount = (
    db
      .prepare('SELECT COUNT(*) as count FROM comments WHERE user_id = ?')
      .get(userId) as any
  ).count
  const likeCount = (
    db
      .prepare('SELECT COUNT(*) as count FROM likes WHERE user_id = ?')
      .get(userId) as any
  ).count
  return { postCount, commentCount, likeCount }
}

export function getAllUsers(): UserPublic[] {
  const db = getDb()
  return db
    .prepare(
      'SELECT id, username, email, avatar, bio, role, created_at FROM users ORDER BY created_at DESC',
    )
    .all() as UserPublic[]
}

import { getDb } from '../config/database'

export interface Tag {
  id: number
  name: string
  created_at: string
}

export interface TagWithCount extends Tag {
  post_count: number
}

export function createTag(name: string): Tag {
  const db = getDb()
  const stmt = db.prepare('INSERT INTO tags (name) VALUES (?)')
  const result = stmt.run(name)
  return getTagById(result.lastInsertRowid as number)!
}

export function getTagById(id: number): Tag | undefined {
  const db = getDb()
  return db.prepare('SELECT * FROM tags WHERE id = ?').get(id) as
    | Tag
    | undefined
}

export function getTagByName(name: string): Tag | undefined {
  const db = getDb()
  return db.prepare('SELECT * FROM tags WHERE name = ?').get(name) as
    | Tag
    | undefined
}

export function getAllTags(): TagWithCount[] {
  const db = getDb()
  return db
    .prepare(
      `
    SELECT t.*, COUNT(pt.post_id) as post_count
    FROM tags t
    LEFT JOIN post_tags pt ON t.id = pt.tag_id
    GROUP BY t.id
    ORDER BY post_count DESC, t.name ASC
  `,
    )
    .all() as TagWithCount[]
}

export function getTagsByPostId(postId: number): Tag[] {
  const db = getDb()
  return db
    .prepare(
      `
    SELECT t.* FROM tags t
    JOIN post_tags pt ON t.id = pt.tag_id
    WHERE pt.post_id = ?
  `,
    )
    .all(postId) as Tag[]
}

export function ensureTagsExist(tagNames: string[]): number[] {
  const db = getDb()
  const tagIds: number[] = []
  for (const name of tagNames) {
    let tag = getTagByName(name)
    if (!tag) {
      const result = db.prepare('INSERT INTO tags (name) VALUES (?)').run(name)
      tagIds.push(result.lastInsertRowid as number)
    } else {
      tagIds.push(tag.id)
    }
  }
  return tagIds
}

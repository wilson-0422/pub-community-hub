import { getDb } from '../config/database';

export interface Post {
  id: number;
  title: string;
  content: string;
  user_id: number;
  view_count: number;
  created_at: string;
  updated_at: string;
}

export interface PostWithAuthor extends Post {
  username: string;
  author_avatar: string;
  like_count: number;
  comment_count: number;
  tags: string[];
}

export interface PostDetail extends PostWithAuthor {
  liked_by_current_user: boolean;
}

export function createPost(title: string, content: string, userId: number, tagIds: number[] = []): Post {
  const db = getDb();
  const stmt = db.prepare(
    'INSERT INTO posts (title, content, user_id) VALUES (?, ?, ?)'
  );
  const result = stmt.run(title, content, userId);
  const postId = result.lastInsertRowid as number;

  if (tagIds.length > 0) {
    const tagStmt = db.prepare('INSERT OR IGNORE INTO post_tags (post_id, tag_id) VALUES (?, ?)');
    for (const tagId of tagIds) {
      tagStmt.run(postId, tagId);
    }
  }

  return getPostById(postId)!;
}

export function getPostById(id: number): Post | undefined {
  const db = getDb();
  return db.prepare('SELECT * FROM posts WHERE id = ?').get(id) as Post | undefined;
}

export function getPostDetailById(id: number, currentUserId?: number): PostDetail | undefined {
  const db = getDb();
  const post = db.prepare(`
    SELECT p.*, u.username, u.avatar as author_avatar,
      (SELECT COUNT(*) FROM likes WHERE target_id = p.id AND target_type = 'post') as like_count,
      (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comment_count
    FROM posts p
    JOIN users u ON p.user_id = u.id
    WHERE p.id = ?
  `).get(id) as any;

  if (!post) return undefined;

  const tags = db.prepare(`
    SELECT t.name FROM tags t
    JOIN post_tags pt ON t.id = pt.tag_id
    WHERE pt.post_id = ?
  `).all(id).map((t: any) => t.name);

  let likedByCurrentUser = false;
  if (currentUserId) {
    const like = db.prepare(
      'SELECT id FROM likes WHERE user_id = ? AND target_id = ? AND target_type = ?'
    ).get(currentUserId, id, 'post');
    likedByCurrentUser = !!like;
  }

  return { ...post, tags, liked_by_current_user: likedByCurrentUser };
}

export function getPosts(options: {
  page?: number;
  perPage?: number;
  tagId?: number;
  keyword?: string;
  userId?: number;
}): { posts: PostWithAuthor[]; total: number } {
  const db = getDb();
  const page = options.page || 1;
  const perPage = options.perPage || 10;
  const offset = (page - 1) * perPage;

  let whereClause = '';
  const params: any[] = [];
  const conditions: string[] = [];

  if (options.keyword) {
    conditions.push('(p.title LIKE ? OR p.content LIKE ?)');
    params.push(`%${options.keyword}%`, `%${options.keyword}%`);
  }

  if (options.tagId) {
    conditions.push('p.id IN (SELECT post_id FROM post_tags WHERE tag_id = ?)');
    params.push(options.tagId);
  }

  if (options.userId) {
    conditions.push('p.user_id = ?');
    params.push(options.userId);
  }

  if (conditions.length > 0) {
    whereClause = 'WHERE ' + conditions.join(' AND ');
  }

  const countResult = db.prepare(
    `SELECT COUNT(*) as count FROM posts p ${whereClause}`
  ).get(...params) as any;

  const posts = db.prepare(`
    SELECT p.*, u.username, u.avatar as author_avatar,
      (SELECT COUNT(*) FROM likes WHERE target_id = p.id AND target_type = 'post') as like_count,
      (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comment_count
    FROM posts p
    JOIN users u ON p.user_id = u.id
    ${whereClause}
    ORDER BY p.created_at DESC
    LIMIT ? OFFSET ?
  `).all(...params, perPage, offset) as any[];

  const postsWithTags = posts.map(post => {
    const tags = db.prepare(`
      SELECT t.name FROM tags t
      JOIN post_tags pt ON t.id = pt.tag_id
      WHERE pt.post_id = ?
    `).all(post.id).map((t: any) => t.name);
    return { ...post, tags };
  });

  return { posts: postsWithTags, total: countResult.count };
}

export function updatePost(id: number, title: string, content: string, tagIds: number[] = []): Post | undefined {
  const db = getDb();
  db.prepare("UPDATE posts SET title = ?, content = ?, updated_at = datetime('now') WHERE id = ?")
    .run(title, content, id);

  db.prepare('DELETE FROM post_tags WHERE post_id = ?').run(id);
  if (tagIds.length > 0) {
    const tagStmt = db.prepare('INSERT OR IGNORE INTO post_tags (post_id, tag_id) VALUES (?, ?)');
    for (const tagId of tagIds) {
      tagStmt.run(id, tagId);
    }
  }

  return getPostById(id);
}

export function deletePost(id: number): boolean {
  const db = getDb();
  const result = db.prepare('DELETE FROM posts WHERE id = ?').run(id);
  return result.changes > 0;
}

export function incrementViewCount(id: number): void {
  const db = getDb();
  db.prepare('UPDATE posts SET view_count = view_count + 1 WHERE id = ?').run(id);
}

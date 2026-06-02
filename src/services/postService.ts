import * as UserModel from '../models/user'
import * as PostModel from '../models/post'
import * as TagModel from '../models/tag'

export function searchPosts(
  keyword: string,
  tagId?: number,
  page?: number,
  perPage?: number,
) {
  return PostModel.getPosts({
    keyword,
    tagId,
    page,
    perPage,
  })
}

export function getDashboardData() {
  const users = UserModel.getAllUsers()
  const { posts: recentPosts } = PostModel.getPosts({ page: 1, perPage: 5 })
  const tags = TagModel.getAllTags()
  const { total: totalPosts } = PostModel.getPosts({})
  return {
    recentPosts,
    tags,
    totalUsers: users.length,
    totalPosts,
  }
}

export function getUserProfile(userId: number, currentUserId?: number) {
  const user = UserModel.getUserById(userId)
  if (!user) return null

  const stats = UserModel.getUserStats(userId)
  const { posts } = PostModel.getPosts({ userId, page: 1, perPage: 10 })

  return { user, stats, posts, isOwner: currentUserId === userId }
}

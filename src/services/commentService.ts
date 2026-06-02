import * as CommentModel from '../models/comment';
import * as PostModel from '../models/post';

export function addComment(content: string, postId: number, userId: number, parentId?: number) {
  const post = PostModel.getPostById(postId);
  if (!post) {
    return { success: false, error: '帖子不存在' };
  }

  if (!content || content.trim().length === 0) {
    return { success: false, error: '评论内容不能为空' };
  }

  if (parentId) {
    const parentComment = CommentModel.getCommentById(parentId);
    if (!parentComment || parentComment.post_id !== postId) {
      return { success: false, error: '回复的评论不存在' };
    }
  }

  const comment = CommentModel.createComment(content.trim(), postId, userId, parentId || null);
  return { success: true, comment };
}

export function getPostComments(postId: number) {
  return CommentModel.getCommentsByPostId(postId);
}

export function removeComment(commentId: number, userId: number, userRole: string) {
  const comment = CommentModel.getCommentById(commentId);
  if (!comment) {
    return { success: false, error: '评论不存在' };
  }

  if (comment.user_id !== userId && userRole !== 'admin') {
    return { success: false, error: '没有权限删除此评论' };
  }

  CommentModel.deleteComment(commentId);
  return { success: true };
}

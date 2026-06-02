import { Request, Response } from 'express';
import * as PostModel from '../models/post';
import * as TagModel from '../models/tag';
import * as PostService from '../services/postService';
import { AuthenticatedRequest } from '../middleware/auth';

export function index(req: AuthenticatedRequest, res: Response): void {
  const data = PostService.getDashboardData();
  res.render('index', {
    title: '首页',
    ...data,
    currentUser: req.userId ? { id: req.userId, username: req.username, role: req.role } : null,
  });
}

export function list(req: AuthenticatedRequest, res: Response): void {
  const page = parseInt(req.query.page as string) || 1;
  const keyword = (req.query.keyword as string) || '';
  const tagId = req.query.tagId ? parseInt(req.query.tagId as string) : undefined;

  const { posts, total } = PostService.searchPosts(keyword, tagId, page, 10);
  const tags = TagModel.getAllTags();
  const totalPages = Math.ceil(total / 10);

  res.render('posts/list', {
    title: '帖子列表',
    posts,
    tags,
    keyword,
    tagId,
    page,
    totalPages,
    total,
    currentUser: req.userId ? { id: req.userId, username: req.username, role: req.role } : null,
  });
}

export function detail(req: AuthenticatedRequest, res: Response): void {
  const id = parseInt(req.params.id);
  const post = PostModel.getPostDetailById(id, req.userId);

  if (!post) {
    res.status(404).render('error', { message: '帖子不存在', title: '404' });
    return;
  }

  PostModel.incrementViewCount(id);

  const comments = PostModel.getPostDetailById(id, req.userId)
    ? require('../models/comment').getCommentsByPostId(id)
    : [];

  res.render('posts/detail', {
    title: post.title,
    post,
    comments,
    currentUser: req.userId ? { id: req.userId, username: req.username, role: req.role } : null,
  });
}

export function createForm(req: AuthenticatedRequest, res: Response): void {
  const tags = TagModel.getAllTags();
  res.render('posts/create', {
    title: '发布帖子',
    tags,
    currentUser: { id: req.userId!, username: req.username!, role: req.role! },
  });
}

export function create(req: AuthenticatedRequest, res: Response): void {
  const { title, content, tagIds } = req.body;
  const parsedTagIds = tagIds ? (Array.isArray(tagIds) ? tagIds.map(Number) : [Number(tagIds)]) : [];

  const post = PostModel.createPost(title, content, req.userId!, parsedTagIds);
  res.redirect(`/posts/${post.id}`);
}

export function editForm(req: AuthenticatedRequest, res: Response): void {
  const id = parseInt(req.params.id);
  const post = PostModel.getPostById(id);

  if (!post) {
    res.status(404).render('error', { message: '帖子不存在', title: '404' });
    return;
  }

  if (post.user_id !== req.userId && req.role !== 'admin') {
    res.status(403).render('error', { message: '没有权限编辑此帖子', title: '403' });
    return;
  }

  const tags = TagModel.getAllTags();
  const postTags = TagModel.getTagsByPostId(id);
  const selectedTagIds = postTags.map(t => t.id);

  res.render('posts/edit', {
    title: '编辑帖子',
    post,
    tags,
    selectedTagIds,
    currentUser: { id: req.userId!, username: req.username!, role: req.role! },
  });
}

export function update(req: AuthenticatedRequest, res: Response): void {
  const id = parseInt(req.params.id);
  const { title, content, tagIds } = req.body;
  const post = PostModel.getPostById(id);

  if (!post) {
    res.status(404).render('error', { message: '帖子不存在', title: '404' });
    return;
  }

  if (post.user_id !== req.userId && req.role !== 'admin') {
    res.status(403).render('error', { message: '没有权限编辑此帖子', title: '403' });
    return;
  }

  const parsedTagIds = tagIds ? (Array.isArray(tagIds) ? tagIds.map(Number) : [Number(tagIds)]) : [];
  PostModel.updatePost(id, title, content, parsedTagIds);
  res.redirect(`/posts/${id}`);
}

export function remove(req: AuthenticatedRequest, res: Response): void {
  const id = parseInt(req.params.id);
  const post = PostModel.getPostById(id);

  if (!post) {
    res.status(404).json({ success: false, error: '帖子不存在' });
    return;
  }

  if (post.user_id !== req.userId && req.role !== 'admin') {
    res.status(403).json({ success: false, error: '没有权限删除此帖子' });
    return;
  }

  PostModel.deletePost(id);
  res.json({ success: true });
}

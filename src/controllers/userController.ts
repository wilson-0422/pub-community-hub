import { Request, Response } from 'express';
import * as UserService from '../services/userService';
import * as UserModel from '../models/user';
import { AuthenticatedRequest } from '../middleware/auth';

export function loginForm(req: Request, res: Response): void {
  res.render('users/login', {
    title: '登录',
    error: null,
    currentUser: null,
  });
}

export function login(req: Request, res: Response): void {
  const { username, password } = req.body;
  const result = UserService.loginUser(username, password);

  if (!result.success) {
    res.render('users/login', {
      title: '登录',
      error: result.error,
      currentUser: null,
    });
    return;
  }

  (req as any).session.userId = result.user.id;
  (req as any).session.username = result.user.username;
  (req as any).session.role = result.user.role;
  res.redirect('/');
}

export function registerForm(req: Request, res: Response): void {
  res.render('users/register', {
    title: '注册',
    error: null,
    currentUser: null,
  });
}

export function register(req: Request, res: Response): void {
  const { username, email, password, confirmPassword } = req.body;

  if (password !== confirmPassword) {
    res.render('users/register', {
      title: '注册',
      error: '两次输入的密码不一致',
      currentUser: null,
    });
    return;
  }

  const result = UserService.registerUser(username, email, password);

  if (!result.success) {
    res.render('users/register', {
      title: '注册',
      error: result.error,
      currentUser: null,
    });
    return;
  }

  (req as any).session.userId = result.user.id;
  (req as any).session.username = result.user.username;
  (req as any).session.role = result.user.role;
  res.redirect('/');
}

export function logout(req: Request, res: Response): void {
  req.session.destroy(() => {
    res.redirect('/');
  });
}

export function profile(req: AuthenticatedRequest, res: Response): void {
  const userId = parseInt(req.params.id);
  const profileData = UserService.updateUserProfile(userId, {});

  const user = UserModel.getUserById(userId);
  if (!user) {
    res.status(404).render('error', { message: '用户不存在', title: '404' });
    return;
  }

  const stats = UserModel.getUserStats(userId);
  const { posts } = require('../models/post').getPosts({ userId, page: 1, perPage: 10 });

  res.render('users/profile', {
    title: `${user.username} 的主页`,
    profileUser: user,
    stats,
    posts,
    isOwner: req.userId === userId,
    currentUser: req.userId ? { id: req.userId, username: req.username, role: req.role } : null,
  });
}

export function updateProfile(req: AuthenticatedRequest, res: Response): void {
  const { bio, email } = req.body;
  const result = UserService.updateUserProfile(req.userId!, { bio, email });

  if (!result.success) {
    res.status(400).json({ success: false, error: result.error });
    return;
  }

  res.json({ success: true, user: result.user });
}

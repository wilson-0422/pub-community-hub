import * as UserModel from '../models/user'

export function registerUser(
  username: string,
  email: string,
  password: string,
): { success: boolean; user?: any; error?: string } {
  if (!username || !email || !password) {
    return { success: false, error: '所有字段都必须填写' }
  }

  if (username.length < 3 || username.length > 20) {
    return { success: false, error: '用户名长度必须在3-20个字符之间' }
  }

  if (password.length < 6) {
    return { success: false, error: '密码长度不能少于6个字符' }
  }

  const existingUser = UserModel.getUserByUsername(username)
  if (existingUser) {
    return { success: false, error: '用户名已存在' }
  }

  const existingEmail = UserModel.getUserByEmail(email)
  if (existingEmail) {
    return { success: false, error: '邮箱已被注册' }
  }

  const user = UserModel.createUser(username, email, password)
  return { success: true, user }
}

export function loginUser(
  username: string,
  password: string,
): { success: boolean; user?: any; error?: string } {
  if (!username || !password) {
    return { success: false, error: '用户名和密码不能为空' }
  }

  const user = UserModel.getUserByUsername(username)
  if (!user) {
    return { success: false, error: '用户名或密码错误' }
  }

  if (!UserModel.verifyPassword(user, password)) {
    return { success: false, error: '用户名或密码错误' }
  }

  const publicUser = UserModel.getUserById(user.id)
  return { success: true, user: publicUser }
}

export function updateUserProfile(
  userId: number,
  data: { avatar?: string; bio?: string; email?: string },
) {
  if (data.email) {
    const existingUser = UserModel.getUserByEmail(data.email)
    if (existingUser && existingUser.id !== userId) {
      return { success: false, error: '邮箱已被其他用户使用' }
    }
  }
  const user = UserModel.updateUser(userId, data)
  return { success: true, user }
}

# 社区交流平台 (Community Hub)

## 项目简介

社区交流平台是一个基于 TypeScript + Express.js 构建的全功能社区讨论系统，支持用户注册登录、帖子发布与管理、评论互动、点赞收藏、标签分类和全文搜索等功能。项目使用 SQLite 作为数据库，EJS 作为模板引擎，适合作为社区论坛、技术交流平台或知识分享社区使用。

## 适用场景

- 技术社区论坛
- 知识问答平台
- 团队内部交流空间
- 兴趣爱好讨论社区
- 教学演示项目

## 核心功能

- **用户系统**：注册、登录、个人资料管理、管理员权限
- **帖子管理**：创建、编辑、删除帖子，支持标签分类
- **评论互动**：多级评论回复，评论删除
- **点赞功能**：帖子和评论的点赞/取消点赞
- **标签分类**：标签云、按标签筛选帖子
- **全文搜索**：按标题和内容搜索帖子
- **用户主页**：展示用户信息、统计数据和发布历史
- **仪表盘**：首页展示最新帖子、热门标签和平台统计

## 技术栈

- **语言**：TypeScript
- **后端框架**：Express.js
- **数据库**：SQLite (better-sqlite3)
- **模板引擎**：EJS
- **密码加密**：bcryptjs
- **会话管理**：express-session

## 目录结构

```
repo/
├── src/
│   ├── config/
│   │   ├── app.ts          # 应用配置常量
│   │   └── database.ts     # SQLite 连接与表创建
│   ├── controllers/
│   │   ├── postController.ts  # 帖子控制器
│   │   ├── userController.ts  # 用户控制器
│   │   └── commentController.ts # 评论控制器
│   ├── services/
│   │   ├── postService.ts    # 帖子业务逻辑
│   │   ├── userService.ts    # 用户业务逻辑
│   │   └── commentService.ts # 评论业务逻辑
│   ├── models/
│   │   ├── user.ts          # 用户模型
│   │   ├── post.ts          # 帖子模型
│   │   ├── comment.ts       # 评论模型
│   │   ├── like.ts          # 点赞模型
│   │   └── tag.ts           # 标签模型
│   ├── middleware/
│   │   └── auth.ts          # 认证中间件
│   ├── routes/
│   │   ├── index.ts         # 路由聚合
│   │   ├── posts.ts         # 帖子路由
│   │   ├── users.ts         # 用户路由
│   │   ├── comments.ts      # 评论路由
│   │   └── api.ts           # API 路由
│   ├── server.ts            # 应用入口
│   └── seed.ts              # 种子数据
├── views/
│   ├── layout.ejs           # 基础布局
│   ├── index.ejs            # 首页仪表盘
│   ├── error.ejs            # 错误页面
│   ├── posts/
│   │   ├── list.ejs         # 帖子列表
│   │   ├── detail.ejs       # 帖子详情
│   │   ├── create.ejs       # 创建帖子
│   │   └── edit.ejs         # 编辑帖子
│   ├── users/
│   │   ├── login.ejs        # 登录页
│   │   ├── register.ejs     # 注册页
│   │   └── profile.ejs      # 用户主页
│   └── partials/
│       ├── header.ejs       # 页头
│       └── footer.ejs       # 页脚
├── public/
│   ├── css/style.css        # 样式
│   └── js/main.js           # 前端脚本
├── package.json
└── tsconfig.json
```

## Docker 启动方式

```bash
# 构建镜像
docker build -t community-hub .

# 运行容器
docker run -d -p 3000:3000 -p 2222:22 community-hub

# 访问应用
# 浏览器打开 http://localhost:3000
```

## 本地启动方式

```bash
# 安装依赖
npm install

# 编译 TypeScript
npm run build

# 启动应用（首次启动会自动初始化种子数据）
npm start

# 开发模式
npm run dev
```

## 默认账号

- 管理员：`admin` / `admin123`
- 普通用户：`zhangsan` / `123456`
- 普通用户：`lisi` / `123456`
- 普通用户：`wangwu` / `123456`

## 可扩展方向

- 帖子富文本编辑器（Markdown 支持）
- 用户头像上传
- 私信功能
- 通知系统
- 帖子收藏功能
- 用户关注系统
- 管理后台
- API 接口文档（Swagger）
- 单元测试与集成测试
- Redis 缓存层
- 邮件通知
- OAuth 第三方登录

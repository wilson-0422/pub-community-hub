import { getDb } from './config/database'
import * as UserModel from './models/user'
import * as PostModel from './models/post'
import * as CommentModel from './models/comment'
import * as TagModel from './models/tag'
import * as LikeModel from './models/like'

function seed() {
  const db = getDb()

  const userCount = (
    db.prepare('SELECT COUNT(*) as count FROM users').get() as any
  ).count
  if (userCount > 0) {
    console.log('Database already seeded, skipping...')
    return
  }

  console.log('Seeding database...')

  const users = [
    {
      username: 'admin',
      email: 'admin@community.com',
      password: 'admin123',
      role: 'admin',
    },
    {
      username: 'zhangsan',
      email: 'zhangsan@example.com',
      password: '123456',
      role: 'user',
    },
    {
      username: 'lisi',
      email: 'lisi@example.com',
      password: '123456',
      role: 'user',
    },
    {
      username: 'wangwu',
      email: 'wangwu@example.com',
      password: '123456',
      role: 'user',
    },
  ]

  for (const u of users) {
    const user = UserModel.createUser(u.username, u.email, u.password)
    if (u.role === 'admin') {
      db.prepare('UPDATE users SET role = ? WHERE id = ?').run('admin', user.id)
    }
  }

  const tags = [
    '技术',
    '生活',
    '问答',
    '分享',
    '教程',
    '前端',
    '后端',
    '数据库',
  ]
  const tagIds: number[] = []
  for (const name of tags) {
    const tag = TagModel.createTag(name)
    tagIds.push(tag.id)
  }

  const posts = [
    {
      title: 'TypeScript 5.0 新特性详解',
      content:
        'TypeScript 5.0 带来了许多令人兴奋的新特性，包括装饰器的标准化支持、const 类型参数、枚举改进等。本文将详细介绍这些新特性及其使用场景。\n\n## 装饰器标准化\nTypeScript 5.0 终于支持了 ECMAScript 标准装饰器，这与之前的实验性装饰器有很大不同。新的装饰器更加简洁，性能也更好。\n\n## const 类型参数\n新增的 const 类型参数可以让我们更精确地推断字面量类型，这在处理不可变数据时非常有用。\n\n## 枚举改进\n所有枚举现在都是联合枚举，这意味着枚举成员的类型更加精确。',
      userId: 1,
      tagIds: [tagIds[0], tagIds[4], tagIds[5]],
    },
    {
      title: 'Express.js 中间件原理深入解析',
      content:
        'Express.js 的中间件机制是其核心设计之一。理解中间件的执行流程对于开发高质量的 Node.js 应用至关重要。\n\n中间件本质上是一个函数，它可以访问请求对象、响应对象和下一个中间件函数。中间件可以执行以下任务：\n- 执行任何代码\n- 修改请求和响应对象\n- 结束请求-响应循环\n- 调用堆栈中的下一个中间件\n\n如果当前中间件没有结束请求-响应循环，必须调用 next() 将控制权传递给下一个中间件，否则请求将被挂起。',
      userId: 2,
      tagIds: [tagIds[0], tagIds[6]],
    },
    {
      title: 'SQLite 性能优化实践',
      content:
        'SQLite 虽然是轻量级数据库，但在合理优化后也能支撑较高的并发访问。以下是我在项目中总结的一些优化经验：\n\n1. 使用 WAL 模式：WAL（Write-Ahead Logging）模式可以显著提高读写并发性能\n2. 合理使用索引：为常用查询条件创建索引，但不要过度索引\n3. 批量操作：使用事务进行批量插入和更新\n4. 连接池：虽然 SQLite 是文件数据库，但合理管理连接仍然重要\n5. PRAGMA 优化：根据场景调整 cache_size、page_size 等参数',
      userId: 3,
      tagIds: [tagIds[0], tagIds[7]],
    },
    {
      title: '如何高效学习前端开发',
      content:
        '作为一个前端开发者，我想分享一些学习前端开发的经验和方法。\n\n首先，打好基础很重要。HTML、CSS、JavaScript 是前端的三大基石，必须扎实掌握。\n\n其次，选择一个主流框架深入学习。React、Vue、Angular 都是不错的选择，建议先精通一个再学其他的。\n\n第三，实践出真知。多做项目，从简单的个人博客到复杂的单页应用，逐步提升。\n\n第四，关注社区动态。前端技术更新很快，保持学习的心态很重要。\n\n最后，不要忽视工程化能力。构建工具、测试、CI/CD 等都是现代前端开发的重要组成部分。',
      userId: 2,
      tagIds: [tagIds[1], tagIds[3], tagIds[5]],
    },
    {
      title: 'Node.js 异步编程最佳实践',
      content:
        'Node.js 的异步编程模型是其最大的特点，也是最容易出错的地方。本文总结了一些最佳实践：\n\n1. 优先使用 async/await 而不是回调或 .then()\n2. 始终处理 Promise 的 rejection\n3. 使用 try/catch 包裹 await 调用\n4. 避免在循环中使用 await，考虑 Promise.all\n5. 合理使用 Promise.race 设置超时\n6. 注意 async 函数中的错误传播\n7. 使用 EventEmitter 处理流式数据',
      userId: 1,
      tagIds: [tagIds[0], tagIds[6], tagIds[4]],
    },
    {
      title: '社区新人报到帖',
      content:
        '大家好！我是社区的新成员，很高兴加入这个技术交流平台。\n\n我是一名前端开发者，主要使用 React 和 TypeScript。平时喜欢研究新技术，也喜欢写技术博客。\n\n希望在这里能和大家多多交流，共同进步！\n\n如果有前端方面的问题，欢迎随时找我讨论。',
      userId: 4,
      tagIds: [tagIds[1], tagIds[3]],
    },
    {
      title: 'EJS 模板引擎使用技巧',
      content:
        'EJS 是一个简单高效的 JavaScript 模板引擎，在 Express.js 项目中广泛使用。以下是一些实用技巧：\n\n1. 使用 partials 复用模板片段\n2. 利用 layout 实现页面布局统一\n3. 合理使用 <%- 输出 HTML 和 <%= 输出转义文本\n4. 使用 -%> 去除换行符\n5. 在模板中避免过多逻辑，保持模板简洁\n6. 使用 include 引入子模板\n7. 利用 locals 传递数据',
      userId: 3,
      tagIds: [tagIds[0], tagIds[4], tagIds[5]],
    },
    {
      title: 'bcryptjs 密码哈希安全指南',
      content:
        '密码安全是 Web 应用安全的基础。bcryptjs 是 Node.js 中最常用的密码哈希库，以下是使用指南：\n\n1. 为什么选择 bcrypt：bcrypt 是专门为密码存储设计的哈希算法，自带盐值，抗彩虹表攻击\n2. 设置合适的 salt rounds：推荐 10-12，越高越安全但越慢\n3. 使用 hashSync vs hash：根据场景选择同步或异步版本\n4. 验证密码：使用 compare/compareSync 而不是手动比较\n5. 定期更新哈希：随着硬件发展，适时提高 salt rounds',
      userId: 1,
      tagIds: [tagIds[0], tagIds[6]],
    },
    {
      title: 'RESTful API 设计规范讨论',
      content:
        '最近在项目中设计 API，想和大家讨论一下 RESTful API 的设计规范。\n\n我的理解是：\n- 资源用名词不用动词\n- 使用 HTTP 方法表示操作（GET/POST/PUT/DELETE）\n- 合理使用状态码\n- 版本控制（URL 或 Header）\n- 分页、过滤、排序参数的统一\n\n但实际项目中，有些操作很难用纯 REST 方式表达，比如登录、搜索、批量操作等。大家是怎么处理这些场景的？',
      userId: 2,
      tagIds: [tagIds[2], tagIds[0], tagIds[6]],
    },
    {
      title: 'Docker 部署 Node.js 应用实战',
      content:
        '本文分享如何使用 Docker 部署 Node.js 应用，包括 Dockerfile 编写、镜像优化和部署流程。\n\n## Dockerfile 编写\n选择合适的基础镜像很重要。推荐使用 node:20-bookworm 作为基础镜像。\n\n## 多阶段构建\n使用多阶段构建可以显著减小镜像体积。\n\n## 环境变量\n通过环境变量配置应用，避免硬编码。\n\n## 健康检查\n添加 HEALTHCHECK 指令，让 Docker 可以监控应用状态。\n\n## 日志管理\n将日志输出到 stdout/stderr，方便 Docker 日志收集。',
      userId: 3,
      tagIds: [tagIds[0], tagIds[4], tagIds[6]],
    },
  ]

  const postIds: number[] = []
  for (const p of posts) {
    const post = PostModel.createPost(p.title, p.content, p.userId, p.tagIds)
    postIds.push(post.id)
  }

  const comments = [
    {
      content: '写得很好！装饰器那部分讲解得很清晰，终于理解了新的装饰器语法。',
      postId: 0,
      userId: 2,
      parentId: null,
    },
    {
      content:
        '补充一下，新的装饰器与旧的实验性装饰器在类型定义上也有区别，迁移时需要注意。',
      postId: 0,
      userId: 3,
      parentId: null,
    },
    {
      content: '是的，迁移确实需要仔细处理类型问题。',
      postId: 0,
      userId: 1,
      parentId: 2,
    },
    {
      content:
        '中间件那部分 next() 的讲解很到位，新手经常忘记调用导致请求挂起。',
      postId: 1,
      userId: 1,
      parentId: null,
    },
    {
      content: '请问中间件的执行顺序是怎么确定的？',
      postId: 1,
      userId: 4,
      parentId: null,
    },
    {
      content: '执行顺序就是代码中 app.use() 的注册顺序，先注册先执行。',
      postId: 1,
      userId: 2,
      parentId: 5,
    },
    {
      content: 'WAL 模式确实效果明显，我的项目开启后读写性能提升了30%以上。',
      postId: 2,
      userId: 1,
      parentId: null,
    },
    {
      content: '请问 SQLite 适合多大的并发量？',
      postId: 2,
      userId: 4,
      parentId: null,
    },
    {
      content: '取决于具体场景，一般几百并发读没问题，写并发需要配合队列。',
      postId: 2,
      userId: 3,
      parentId: 8,
    },
    {
      content: '学习路线很清晰，收藏了！',
      postId: 3,
      userId: 3,
      parentId: null,
    },
    {
      content: '建议加上 TypeScript 的学习，现在前端基本离不开 TS 了。',
      postId: 3,
      userId: 1,
      parentId: null,
    },
    {
      content: 'async/await 确实比回调好太多了，代码可读性大大提升。',
      postId: 4,
      userId: 2,
      parentId: null,
    },
    {
      content: 'Promise.all 那个建议很实用，之前在循环中 await 导致性能很差。',
      postId: 4,
      userId: 4,
      parentId: null,
    },
    {
      content: '欢迎欢迎！社区氛围很好的，大家都很热心。',
      postId: 5,
      userId: 1,
      parentId: null,
    },
    {
      content: '同样新人，一起学习进步！',
      postId: 5,
      userId: 3,
      parentId: null,
    },
    {
      content: 'EJS 确实简单好用，比 Pug 上手快多了。',
      postId: 6,
      userId: 2,
      parentId: null,
    },
    {
      content: 'partials 复用那点很重要，能减少很多重复代码。',
      postId: 6,
      userId: 1,
      parentId: null,
    },
    {
      content: 'bcryptjs 是同步的，在高并发场景下建议用原生的 bcrypt 库。',
      postId: 7,
      userId: 2,
      parentId: null,
    },
    {
      content: '好的建议，不过对于中小型项目 bcryptjs 完全够用了。',
      postId: 7,
      userId: 1,
      parentId: 18,
    },
    {
      content:
        '搜索功能确实很难用纯 REST 表达，我们项目用的是 /api/search?q=xxx 这种方式。',
      postId: 8,
      userId: 3,
      parentId: null,
    },
    {
      content: 'Docker 部署确实方便，特别是配合 CI/CD 流水线。',
      postId: 9,
      userId: 1,
      parentId: null,
    },
    {
      content: '多阶段构建那部分能详细说说吗？',
      postId: 9,
      userId: 4,
      parentId: null,
    },
    {
      content:
        '多阶段构建就是先用完整镜像编译，然后把产物复制到精简镜像中运行。',
      postId: 9,
      userId: 3,
      parentId: 22,
    },
  ]

  for (const c of comments) {
    CommentModel.createComment(
      c.content,
      postIds[c.postId],
      c.userId,
      c.parentId,
    )
  }

  LikeModel.toggleLike(2, postIds[0], 'post')
  LikeModel.toggleLike(3, postIds[0], 'post')
  LikeModel.toggleLike(4, postIds[0], 'post')
  LikeModel.toggleLike(1, postIds[1], 'post')
  LikeModel.toggleLike(3, postIds[1], 'post')
  LikeModel.toggleLike(1, postIds[2], 'post')
  LikeModel.toggleLike(4, postIds[3], 'post')
  LikeModel.toggleLike(2, postIds[4], 'post')
  LikeModel.toggleLike(3, postIds[4], 'post')
  LikeModel.toggleLike(1, postIds[5], 'post')

  console.log('Seed data created successfully!')
  console.log(`- ${users.length} users`)
  console.log(`- ${tags.length} tags`)
  console.log(`- ${posts.length} posts`)
  console.log(`- ${comments.length} comments`)
}

seed()

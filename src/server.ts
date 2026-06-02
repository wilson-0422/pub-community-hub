import express from 'express'
import session from 'express-session'
import path from 'path'
import { APP_CONFIG } from './config/app'
import { getDb, closeDb } from './config/database'
import routes from './routes'

const app = express()

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use(
  session({
    secret: APP_CONFIG.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: APP_CONFIG.sessionMaxAge,
      httpOnly: true,
    },
  }),
)

app.set('view engine', 'ejs')
app.set('views', path.join(__dirname, '..', 'views'))

app.use(express.static(path.join(__dirname, '..', 'public')))

app.use(routes)

app.use((req, res) => {
  res.status(404).render('error', {
    message: '页面不存在',
    title: '404',
    currentUser: null,
  })
})

app.use(
  (
    err: any,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction,
  ) => {
    console.error(err.stack)
    res.status(500).render('error', {
      message: '服务器内部错误',
      title: '500',
      currentUser: null,
    })
  },
)

getDb()

const autoSeed = process.env.AUTO_SEED !== 'false'
if (autoSeed) {
  try {
    require('./seed')
  } catch (e) {
    console.log('Seed data may already exist, continuing...')
  }
}

process.on('SIGINT', () => {
  closeDb()
  process.exit(0)
})

process.on('SIGTERM', () => {
  closeDb()
  process.exit(0)
})

app.listen(APP_CONFIG.port, () => {
  console.log(`Community Hub running at http://localhost:${APP_CONFIG.port}`)
})

export default app

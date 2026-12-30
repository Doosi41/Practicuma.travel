// Учебный модуль Practicuma Travel. Путь в проекте — backend/src/auth/session.ts.
// Типы Models появятся после добавления Session и команды prisma contract emit.
import { createHash, randomBytes } from 'node:crypto'
import { parseCookie } from 'cookie'
import type { CookieOptions, Request, RequestHandler, Response } from 'express'
import type { Models } from '../prisma/contract'
import { db } from '../prisma/db'

const production = process.env.NODE_ENV === 'production'
const cookieName = production ? '__Host-practicuma_session' : 'practicuma_session'
const lifetimeMs = 7 * 24 * 60 * 60 * 1000

// В локальной разработке используется HTTP. Для публикации нужны HTTPS
// и NODE_ENV=production. Без атрибута Domain cookie привязана к хосту API.
const options: CookieOptions = {
  httpOnly: true,
  secure: production,
  sameSite: 'lax',
  path: '/'
}

// Пароль обрабатывает Argon2. Здесь хешируется случайный ключ длиной 32 байта.
// Получить профиль из одной только копии таблицы Session по этому ключу нельзя.
function tokenHashOf(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

function readTokenHash(req: Request) {
  const token = parseCookie(req.headers.cookie ?? '')[cookieName]
  // После кодирования 32 случайных байтов получаются 43 символа base64url.
  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null
  return tokenHashOf(token)
}

// В index.ts используй тот же список адресов, что и для cors.
// Разрешаем запросы без Origin для локальных инструментов.
// Для POST требуется JSON, в том числе пустой объект {} при выходе.
export function authGuard(allowedOrigins: string[]): RequestHandler {
  return (req, res, next) => {
    res.set('Cache-Control', 'no-store')
    const origin = req.get('Origin')
    if (origin !== undefined && !allowedOrigins.includes(origin)) {
      res.status(403).json({ code: 'ORIGIN_DENIED' })
      return
    }
    if (req.method === 'POST' && !req.is('application/json')) {
      res.status(415).json({ code: 'JSON_REQUIRED' })
      return
    }
    next()
  }
}

type User = Models.public_User
type NewUser = Pick<User, 'name' | 'email' | 'passwordHash'>

// При регистрации передай три проверенных поля. При входе передай запись
// из БД только после успешной проверки пароля. Никогда не передавай req.body.
export async function startSession(req: Request, res: Response, account: User | NewUser) {
  const token = randomBytes(32).toString('base64url')
  const previous = readTokenHash(req)

  // Транзакция выполняет сразу все изменения. Если сессию создать не удалось,
  // при регистрации откатится и создание аккаунта.
  const profile = await db.transaction(async tx => {
    const { User, Session } = tx.orm.public
    const user = 'id' in account ? account : await User.create(account)

    // При повторном входе в этом браузере отзываем его предыдущий ключ.
    if (previous) await Session.where({ tokenHash: previous }).deleteAndCount()
    await Session.create({
      tokenHash: tokenHashOf(token),
      userId: user.id,
      expiresAt: new Date(Date.now() + lifetimeMs)
    })
    const { id, name, email, role, createdAt } = user
    return { id, name, email, role, createdAt }
  })

  // После успешной записи браузер получает ключ через заголовок Set-Cookie.
  res.cookie(cookieName, token, { ...options, maxAge: lifetimeMs })
  return profile
}

// GET /me и будущие защищённые маршруты узнают пользователя из cookie.
// Проверяем срок при каждом запросе, даже если строка всё ещё есть в БД.
export async function currentUser(req: Request) {
  const tokenHash = readTokenHash(req)
  if (!tokenHash) return null
  const session = await db.orm.public.Session.where({ tokenHash })
    .where(s => s.expiresAt.gt(new Date()))
    .include('user', u => u.select('id', 'name', 'email', 'role', 'createdAt'))
    .first()
  return session?.user ?? null
}

// Выход только из этого браузера. Сначала отзываем ключ на сервере.
export async function endSession(req: Request, res: Response) {
  const tokenHash = readTokenHash(req)
  if (tokenHash) await db.orm.public.Session.where({ tokenHash }).deleteAndCount()
  res.clearCookie(cookieName, options)
}

// Обслуживание таблицы. unref() позволяет серверу завершиться с Ctrl+C.
const cleanup = setInterval(async () => {
  try {
    await db.orm.public.Session.where(s => s.expiresAt.lte(new Date())).deleteAndCount()
  } catch {
    console.error('Не удалось удалить истекшие сессии')
  }
}, 60 * 60 * 1000)
cleanup.unref()

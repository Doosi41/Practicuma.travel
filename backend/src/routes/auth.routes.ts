import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import * as argon2 from '@node-rs/argon2'
import { db } from '../prisma/db'
import {
  startSession,
  currentUser,
  endSession
} from '../auth/session'
export const authRouter = Router()

// Ограничиваем попытки до запуска ресурсоёмкой проверки пароля.
const registrationLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  message: { code: 'TOO_MANY_REQUESTS' }
})

// Повторяем поведение формы. demo.user@iuca.kg превращается в Demo User.
function buildDisplayName(email: string) {
  return email.split('@')[0]!
    .split(/[._-]+/)
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ') || 'Traveler'
}

// В index.ts роутер подключается по адресу /api/auth.
authRouter.post('/register', registrationLimit, async (req, res) => {
  res.set('Cache-Control', 'no-store')
  if (!req.is('application/json')) {
    return res.status(415).json({ code: 'JSON_REQUIRED' })
  }

  // Запрос может прийти от любого клиента. Проверяем поля ещё раз на сервере.
  const body = req.body ?? {}
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = typeof body.password === 'string' ? body.password : ''

  if (!email || !password.trim()) {
    return res.status(400).json({ code: 'MISSING_CREDENTIALS' })
  }
  if (!/^[a-z0-9._%+-]{1,64}@(gmail\.com|iuca\.kg)$/.test(email) ||
      email.startsWith('.') || email.includes('.@') || email.includes('..')) {
    return res.status(400).json({ code: 'UNSUPPORTED_DOMAIN' })
  }
  // Нижняя граница взята из текущей учебной формы.
  if (password.trim().length < 6) {
    return res.status(400).json({ code: 'SHORT_PASSWORD' })
  }
  if (password.length > 128) {
    return res.status(400).json({ code: 'LONG_PASSWORD' })
  }
  if (body.name !== undefined && typeof body.name !== 'string') {
    return res.status(400).json({ code: 'INVALID_NAME' })
  }
  const name: string = body.name?.trim() || buildDisplayName(email)
  if (name.length > 80 || /[\u0000-\u001f\u007f]/.test(name)) {
    return res.status(400).json({ code: 'INVALID_NAME' })
  }

  try {
    const passwordHash = await argon2.hash(password)

    const user = await startSession(req, res, {
  name,
  email,
  passwordHash
})
    
  return res.status(201).json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt
    }
  })
    return res.status(501).json({ code: 'FINISH_REGISTER' })
  } catch (error) {
    // Уникальность email проверяет PostgreSQL, в том числе при одновременных запросах.
    if (error && typeof error === 'object' &&
        'sqlState' in error && error.sqlState === '23505' &&
        'constraint' in error && error.constraint === 'User_email_key') {
      return res.status(409).json({ code: 'DUPLICATE_USER' })
    }
    // Не выводим в консоль тело запроса или подробности подключения.
    console.error('Ошибка регистрации', error instanceof Error ? error.name : 'unknown')
    return res.status(500).json({ code: 'SERVER_ERROR' })
  }
})

authRouter.post('/login', async (req, res) => {
  res.set('Cache-Control', 'no-store')

  if (!req.is('application/json')) {
    return res.status(415).json({ code: 'JSON_REQUIRED' })
  }
   
  const body = req.body ?? {}

  const email = typeof body.email === 'string'
    ? body.email.trim().toLowerCase() : ''

  const password = typeof body.password === 'string'
    ? body.password: ''

  if (!email || !password.trim()) {
    return res.status(400).json({ code: 'MISSING_CREDENTIALS' })
  }

  if (email.length > 254 || password.length > 128) {
    return res.status(400).json({ code: 'INVALID_INPUT' })
  }

  try {
    const user = await db.orm.public.User
      .whereUnique({ email })
      .first()
    
    let passwordOK = false

  if (user) {
    
      passwordOK = await argon2.verify(user.passwordHash, password)
    }else {
      await argon2.hash(password)
    }
    if (!user || !passwordOK) {
      return res.status(401).json({ code: 'INVALID_CREDENTIALS' })
    }
    await startSession(req, res, user)

    const { id, name, role, createdAt } = user
    return res.status(200).json({ user: { id, name, email: user.email, role, createdAt } })
  } catch {
    return res.status(500).json({ code: 'SERVER_ERROR' })
  }
  
  
  

})

authRouter.get('/me', async (req, res) => {
  const user = await currentUser(req)

  if (!user) {
    return res.status(401).json({
      code: 'UNAUTHENTICATED'
    })
  }

  return res.json({ user })
})

authRouter.post('/logout', async (req, res) => {
  await endSession(req, res)

  return res.status(204).end()
})
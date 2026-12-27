import type { AuthUser } from '@/lib/types'

// Данные для входа
export interface LoginPayload {
  email: string
  password: string
}

// Данные для регистрации
export interface RegisterPayload extends LoginPayload {
  name?: string
}

// Ответ сервера
export interface AuthApiResponse {
  ok: boolean
  user?: AuthUser
  errorCode?: string
}

// Получаем адрес бэкенда из .env.local
const base = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, '')
const authUrl = (base || '') + '/api/auth'

// Доступные маршруты авторизации
type Route = 'me' | 'login' | 'register' | 'logout'

// Общая функция для всех запросов
async function request(
  route: Route,
  payload?: RegisterPayload
): Promise<AuthApiResponse> {

  const options: RequestInit = {
    method: 'GET',
    credentials: 'include',
    cache: 'no-store',
    signal: AbortSignal.timeout(30000)
  }

  // Все запросы кроме получения профиля используют POST
  if (route !== 'me') {
    options.method = 'POST'

    options.headers = {
      'Content-Type': 'application/json'
    }

    options.body = JSON.stringify(payload ?? {})
  }

  try {
    const response = await fetch(authUrl + '/' + route, options)

    // Успешный выход из аккаунта
    if (route === 'logout' && response.status === 204) {
      return { ok: true }
    }

    // Пользователь не авторизован
    if (route === 'me' && response.status === 401) {
      return {
        ok: false,
        errorCode: 'UNAUTHENTICATED'
      }
    }

    // Получаем ответ сервера
    const data = await response.json()

    // Обработка ошибок сервера
    if (!response.ok) {
      return {
        ok: false,
        errorCode: data?.code || 'SERVER_ERROR'
      }
    }

    // Проверяем наличие пользователя
    if (!data?.user?.id || route === 'logout') {
      return {
        ok: false,
        errorCode: 'SERVER_ERROR'
      }
    }

    // Возвращаем данные пользователя
    return {
      ok: true,
      user: data.user
    }

  } catch (error) {
    return {
      ok: false,
      errorCode:
        error instanceof SyntaxError
          ? 'SERVER_ERROR'
          : 'NETWORK_ERROR'
    }
  }
}

// Получение текущего пользователя
export const apiMe = () => request('me')

// Выход из аккаунта
export const apiLogout = () => request('logout')

// Проверка сохранения сессии после входа или регистрации
async function signIn(
  route: 'login' | 'register',
  payload: RegisterPayload
) {
  const result = await request(route, payload)

  if (!result.ok) return result

  const session = await apiMe()

  if (
    session.errorCode === 'UNAUTHENTICATED' ||
    (session.ok && session.user?.id !== result.user?.id)
  ) {
    return {
      ok: false,
      errorCode: 'COOKIE_BLOCKED'
    }
  }

  if (!session.ok) {
    return {
      ok: false,
      errorCode: 'SESSION_CHECK_FAILED'
    }
  }

  return session
}

// Вход
export const apiLogin = (
  data: LoginPayload
): Promise<AuthApiResponse> => signIn('login', data)

// Регистрация
export const apiRegister = (
  data: RegisterPayload
): Promise<AuthApiResponse> => signIn('register', data)
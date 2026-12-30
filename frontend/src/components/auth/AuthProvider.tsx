'use client'

// frontend/src/components/auth/AuthProvider.tsx
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { AuthModal } from '@/components/auth/AuthModal'
import { useSitePreferences } from '@/components/preferences/SitePreferencesProvider'
import { apiLogin, apiLogout, apiMe, apiRegister } from '@/lib/auth-api'
import type { RegisterPayload } from '@/lib/auth-api'
import { emailDomainAllowed } from '@/lib/i18n'
import type { AuthUser } from '@/lib/types'

<<<<<<< HEAD
//всплывающее окно для регистрации или входа
import { AuthModal } from '@/components/auth/AuthModal';

import { apiLogin, apiRegister } from '@/lib/auth-api';
import type { LoginPayload, RegisterPayload } from '@/lib/auth-api';
import { emailDomainAllowed, getMessage, localeStorageKey } from '@/lib/i18n';
import type { AuthUser } from '@/lib/types';

type AuthMode = 'login' | 'register';

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  hydrated: boolean;
  openAuth: (mode?: AuthMode, onSuccess?: () => void) => void;
  closeAuth: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const CURRENT_KEY = 'practicuma-auth-current';
const TOKEN_KEY = 'practicuma-auth-token';

const normalizeEmail = (email: string) => email.trim().toLowerCase();

const getCurrentLocale = () => {
  if (typeof window === 'undefined') return 'ru' as const;
  const storedLocale = window.localStorage.getItem(localeStorageKey);
  return storedLocale === 'ky' || storedLocale === 'en' ? storedLocale : 'ru';
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<AuthMode>('login');
  const successCallback = useRef<(() => void) | null>(null);
=======
type AuthMode = 'login' | 'register'

interface AuthContextValue {
  user: AuthUser | null
  hydrated: boolean
  openAuth: (mode?: AuthMode, onSuccess?: () => void) => void
  closeAuth: () => void
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const { t, locale } = useSitePreferences()
  const text = messages[locale]
  const [user, setUser] = useState<AuthUser | null>(null)
  const [hydrated, setHydrated] = useState(false)
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<AuthMode>('login')
  const [warning, setWarning] = useState<'check' | 'logout' | null>(null)
  const successCallback = useRef<(() => void) | null>(null)
  const busy = useRef(false)
  const revision = useRef(0)

  // 1. При загрузке страницы спрашиваем сервер, кому принадлежит cookie.
  // Если пришёл поздний ответ на старый запрос, не затираем новый вход.
  const refresh = useCallback(async () => {
    if (busy.current) return
    const number = ++revision.current
    const result = await apiMe()
    if (number !== revision.current) return

    if (result.ok || result.errorCode === 'UNAUTHENTICATED') {
      setUser(result.user ?? null)
      setWarning(null)
    } else {
      setWarning('check')
    }
    setHydrated(true)
  }, [])
>>>>>>> team/main

  //это тебя сохроняет в браузере если зделаешь перезагруску строницы тебе не придеться заново регаться
  useEffect(() => {
<<<<<<< HEAD
    const rawUser = window.localStorage.getItem(CURRENT_KEY);
    const rawToken = window.localStorage.getItem(TOKEN_KEY);
    if (rawUser) {
      setUser(JSON.parse(rawUser) as AuthUser);
    }
    if (rawToken) {
      setToken(rawToken);
    }
    setHydrated(true);
  }, []);

  const persistSession = useCallback((nextUser: AuthUser | null, nextToken: string | null) => {
    if (!nextUser) {
      window.localStorage.removeItem(CURRENT_KEY);
      window.localStorage.removeItem(TOKEN_KEY);
      setUser(null);
      setToken(null);
      return;
    }

    window.localStorage.setItem(CURRENT_KEY, JSON.stringify(nextUser));
    setUser(nextUser);

    if (nextToken) {
      window.localStorage.setItem(TOKEN_KEY, nextToken);
      setToken(nextToken);
    }
  }, []);

  const closeAuth = useCallback(() => {
    setOpen(false);
    successCallback.current = null;
  }, []);
  
  //открывет и закрывает окно для реги
  const openAuth = useCallback((nextMode: AuthMode = 'login', onSuccess?: () => void) => {
    setMode(nextMode);
    setOpen(true);
    successCallback.current = onSuccess ?? null;
  }, []);
  
  //если нормально зарегался закрывает окно и сохряняет тебя
  const completeAuth = useCallback(
    (nextUser: AuthUser, nextToken?: string) => {
      persistSession(nextUser, nextToken ?? null);
      setOpen(false);
      successCallback.current?.();
      successCallback.current = null;
    },
    [persistSession]
  );

  const logout = useCallback(() => {
    persistSession(null, null);
  }, [persistSession]);

  const login = useCallback(
    async ({ email, password }: LoginPayload) => {
      const locale = getCurrentLocale();
      const normalizedEmail = normalizeEmail(email);

      if (!normalizedEmail || !password.trim()) {
        return { ok: false, error: getMessage(locale, 'auth.missingCredentials') };
      }

      if (!emailDomainAllowed(normalizedEmail)) {
        return { ok: false, error: getMessage(locale, 'auth.unsupportedDomain') };
      }

      const res = await apiLogin({ email: normalizedEmail, password });

      if (!res.ok || !res.user) {
        return {
          ok: false,
          error: res.serverMessage || getMessage(locale, 'auth.invalidCredentials'),
        };
      }

      completeAuth(res.user, res.token);
      return { ok: true };
    },
    [completeAuth]
  );

  const register = useCallback(
    async ({ name, email, password }: RegisterPayload) => {
      const locale = getCurrentLocale();
      const normalizedEmail = normalizeEmail(email);

      if (!normalizedEmail || !password.trim()) {
        return { ok: false, error: getMessage(locale, 'auth.missingCredentials') };
      }

      if (!emailDomainAllowed(normalizedEmail)) {
        return { ok: false, error: getMessage(locale, 'auth.registerDomain') };
      }

      if (password.trim().length < 6) {
        return { ok: false, error: getMessage(locale, 'auth.shortPassword') };
      }

      const res = await apiRegister({ name, email: normalizedEmail, password });

      if (!res.ok || !res.user) {
        const errorText =
          res.serverMessage ||
          (res.errorCode === 'DUPLICATE_USER'
            ? getMessage(locale, 'auth.duplicateUser')
            : getMessage(locale, 'auth.invalidCredentials'));

        return { ok: false, error: errorText };
      }

      completeAuth(res.user, res.token);
      return { ok: true, user: res.user };
    },
    [completeAuth]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      hydrated,
      openAuth,
      closeAuth,
      logout,
    }),
    [closeAuth, hydrated, logout, openAuth, token, user]
  );
=======
    // Старая форма сохраняла пароли открытым текстом. Удаляем только её данные.
    // Если нужны имена тестовых профилей, выпиши их до первого запуска примера.
    try {
      localStorage.removeItem('practicuma-auth-users')
      localStorage.removeItem('practicuma-auth-current')
      localStorage.removeItem('practicuma-auth-token')
    } catch { /* В браузере может быть отключено локальное хранилище. */ }

    void refresh()
    return () => { ++revision.current }
  }, [refresh])

  // 2. Оставляем прежний способ открыть форму, в том числе из бронирования.
  const openAuth = useCallback((next: AuthMode = 'login', onSuccess?: () => void) => {
    if (busy.current) return
    setMode(next)
    successCallback.current = onSuccess ?? null
    setOpen(true)
  }, [])

  const closeAuth = useCallback(() => {
    if (busy.current) return
    setOpen(false)
    successCallback.current = null
  }, [])

  // 3. Обе формы передают email и пароль. Только регистрация может добавить имя.
  async function submit(action: AuthMode, data: RegisterPayload) {
    const email = data.email.trim().toLowerCase()
    if (!email || !data.password.trim()) return { ok: false, error: t('auth.missingCredentials') }
    if (!emailDomainAllowed(email)) return { ok: false, error: t('auth.unsupportedDomain') }
    if (action === 'register' && data.password.trim().length < 6) {
      return { ok: false, error: t('auth.shortPassword') }
    }
    if (busy.current) return { ok: false, error: text.retry }
    busy.current = true
    ++revision.current
    try {
      const result = action === 'login'
        ? await apiLogin({ email, password: data.password })
        : await apiRegister({ ...data, email })

      if (!result.ok || !result.user) {
        const errors: Record<string, string> = {
          INVALID_CREDENTIALS: t('auth.invalidCredentials'),
          DUPLICATE_USER: t('auth.duplicateUser'),
          MISSING_CREDENTIALS: t('auth.missingCredentials'),
          SHORT_PASSWORD: t('auth.shortPassword'),
          UNSUPPORTED_DOMAIN: t('auth.unsupportedDomain'),
          LONG_PASSWORD: text.password,
          INVALID_INPUT: text.password,
          INVALID_NAME: text.name,
          TOO_MANY_REQUESTS: text.limit,
          NETWORK_ERROR: text.network,
          COOKIE_BLOCKED: text.cookie,
          SESSION_CHECK_FAILED: text.check
        }
        return { ok: false, error: errors[result.errorCode ?? ''] ?? text.server }
      }

      setUser(result.user)
      setWarning(null)
      setOpen(false)
      const onSuccess = successCallback.current
      successCallback.current = null
      onSuccess?.()
      return { ok: true, user: result.user }
    } finally {
      busy.current = false
      setHydrated(true)
    }
  }

  // 4. Сначала отзываем сессию на сервере. При сбое предлагаем повторить выход.
  const logout = useCallback(async () => {
    if (busy.current) return
    busy.current = true
    ++revision.current
    try {
      const result = await apiLogout()
      if (!result.ok) {
        setWarning('logout')
        return
      }
      setWarning(null)
      setUser(null)
    } finally {
      busy.current = false
    }
  }, [])
>>>>>>> team/main

  return (
    <AuthContext.Provider value={{ user, hydrated, openAuth, closeAuth, logout }}>
      {children}
      {warning && (
        <div role="alert" className="fixed bottom-4 left-4 z-50 max-w-xs rounded-xl bg-slate-900 p-4 text-white">
          {text[warning]}{' '}
          <button className="underline" onClick={warning === 'logout' ? logout : refresh}>
            {text.retry}
          </button>
        </div>
      )}
      {/* При закрытии форма удаляется вместе с введённым паролем. */}
      {open && (
        <AuthModal
          open={open}
          mode={mode}
          onModeChange={setMode}
          onClose={closeAuth}
          onLogin={data => submit('login', data)}
          onRegister={data => submit('register', data)}
        />
      )}
    </AuthContext.Provider>
  )
}

export function useAuth() {
<<<<<<< HEAD
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
=======
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}

// Только новые сообщения. Остальные уже есть в твоём src/lib/i18n.ts.
const messages = {
  ru: {
    password: 'Проверьте email и пароль. Максимальная длина пароля — 128 символов.',
    name: 'Проверьте имя. Можно оставить его пустым или ввести до 80 символов.',
    limit: 'Слишком много попыток. Повторите через 15 минут.',
    network: 'Нет связи с сервером. Проверьте подключение.',
    cookie: 'Браузер не подтвердил вход. Проверьте настройки cookie и войдите снова.',
    server: 'Сервер не смог обработать запрос. Попробуйте ещё раз.',
    check: 'Не удалось проверить вход. Обновите страницу или повторите проверку.',
    logout: 'Сервер не подтвердил выход. Попробуйте ещё раз.',
    retry: 'Повторить'
  },
  ky: {
    password: 'Email менен сырсөздү текшериңиз. Сырсөз 128 белгиден ашпашы керек.',
    name: 'Атыңызды текшериңиз. Бош калтырсаңыз же 80 белгиге чейин жазсаңыз болот.',
    limit: 'Аракеттер өтө көп. 15 мүнөттөн кийин кайталаңыз.',
    network: 'Сервер менен байланыш жок. Интернетти текшериңиз.',
    cookie: 'Браузер кирүүнү ырастаган жок. Cookie жөндөөлөрүн текшерип, кайра кириңиз.',
    server: 'Сервер сурамды иштете алган жок. Кайра аракет кылыңыз.',
    check: 'Кирүүнү текшерүү мүмкүн болгон жок. Баракты жаңыртыңыз же кайра текшериңиз.',
    logout: 'Сервер аккаунттан чыкканыңызды ырастаган жок. Кайра аракет кылыңыз.',
    retry: 'Кайталоо'
  },
  en: {
    password: 'Check your email and password. Passwords can be up to 128 characters.',
    name: 'Check your name. Leave it blank or use up to 80 characters.',
    limit: 'Too many attempts. Try again in 15 minutes.',
    network: 'Cannot reach the server. Check your connection.',
    cookie: 'The browser could not confirm sign-in. Check your cookie settings and sign in again.',
    server: 'The server could not process your request. Try again.',
    check: 'Could not verify your session. Reload the page or retry.',
    logout: 'The server did not confirm sign-out. Try again.',
    retry: 'Retry'
  }
}
>>>>>>> team/main

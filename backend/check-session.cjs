// Node.js 24. Помести файл в backend и запускай из этой папки.
// node check-session.cjs --ssl   проверяет параметры локально без запроса к Neon.
// node check-session.cjs         оставляет одну запись User в тестовой базе сервера.
// Для теста нужна работающая локальная копия Express. Прямого доступа к БД нет.
'use strict'
const { randomBytes } = require('node:crypto')
const { readFileSync } = require('node:fs')
const { parseEnv } = require('node:util')

function inspectSSL() {
  let source, fromFile
  try {
    source = readFileSync('.env', 'utf8')
    fromFile = parseEnv(source)
  } catch {
    console.error('Не удалось прочитать .env. Открой PowerShell в папке backend.')
    process.exitCode = 1
    return
  }
  const parsed = []
  const valid = ['verify-full', 'require', 'verify-ca', 'prefer', 'disable', 'allow', 'no-verify']
  for (const key of ['DATABASE_URL', 'DIRECT_URL']) {
    const definitions = new RegExp('^\\s*(?:export\\s+)?' + key + '\\s*=', 'gm')
    const count = (source.match(definitions) || []).length
    if (count > 1) console.warn(key + ' указан несколько раз. Оставь одно значение в .env.')
    if (process.env[key] !== undefined && process.env[key] !== fromFile[key]) {
      console.warn(key + ' в текущем терминале отличается от .env. Переменная терминала имеет приоритет.')
    }
    const raw = process.env[key] ?? fromFile[key]
    if (!raw) { console.warn(key + ' пуст или отсутствует.'); continue }
    try {
      const u = new URL(raw)
      if (!['postgres:', 'postgresql:'].includes(u.protocol)) throw new Error()
      const modes = u.searchParams.getAll('sslmode')
      const mode = modes.at(-1)
      const display = valid.includes(mode) ? mode : mode ? 'неизвестный режим' : 'не задан'
      console.log(key + ' → sslmode=' + display)
      if (modes.length > 1) console.warn('В адресе есть несколько sslmode. Оставь один.')
      if (mode !== 'verify-full') console.warn('Для Neon в этом проекте укажи sslmode=verify-full.')
      if (key === 'DIRECT_URL' && u.hostname.includes('-pooler.')) {
        console.warn('Возьми DIRECT_URL с выключенным Connection pooling.')
      }
      parsed.push(u)
    } catch {
      console.error(key + ' не удалось распознать как адрес PostgreSQL.')
    }
  }
  if (parsed.length === 2) {
    const target = u => u.hostname.replace('-pooler.', '.') + u.pathname
    if (target(parsed[0]) !== target(parsed[1])) {
      console.warn('Адреса похожи на разные базы или ветки. Перед миграцией сверь их в своём Neon.')
    }
  }
  console.log('Проверены только локальные настройки. Соединение с базой не открывалось.')
}

const api = 'http://127.0.0.1:4000/api/auth/'
const origin = 'http://localhost:3000'
let count = 0
function check(ok, label, advice) {
  if (!ok) throw new Error(label + '. ' + advice)
  console.log('✓ ' + (++count) + '. ' + label)
}

async function send(path, body, cookie, site = origin) {
  const headers = {Origin: site}
  const options = {method: 'GET', headers, redirect: 'error', signal: AbortSignal.timeout(30000)}
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    options.method = 'POST'
    options.body = JSON.stringify(body)
  }
  if (cookie) headers.Cookie = cookie
  const response = await fetch(api + path, options)
  const status = response.status
  if (status === 404) throw Error('Нет /' + path + '. Проверь путь и порядок подключения маршрутов.')
  if (status === 429) throw Error('Достигнут лимит запросов. Подожди до 15 минут.')
  if (status >= 500) throw Error('Ошибка ' + status + ' на /' + path + '. Проверь миграцию Session, соединение с БД и код сервера.')
  const setCookie = response.headers.get('set-cookie') ?? ''
  const key = setCookie.split(';')[0]
  const text = await response.text()
  if (/"(password|passwordHash|token|tokenHash|sessionId)"\s*:/i.test(text)) {
    throw Error('В ответе есть закрытые поля. Проверь состав объекта user.')
  }
  return {status, headers:response.headers, key, setCookie, data: text ? JSON.parse(text) : null}
}
async function test() {
  const email = 'lesson.session.' + randomBytes(7).toString('hex') + '@iuca.kg'
  const password = randomBytes(20).toString('hex')
  const guest = await send('me')
  check(guest.status === 401, 'Гостю возвращается 401', 'Проверь GET /me и обработку отсутствующей cookie.')
  check(guest.headers.get('access-control-allow-credentials') === 'true' &&
        guest.headers.get('access-control-allow-origin') === origin,
        'Для фронтенда разрешены запросы с cookie', 'В index.ts проверь credentials: true и в .env проверь CORS_ORIGINS.')
  const foreign = await send('logout', {}, '', 'https://example.invalid')
  check(foreign.status === 403, 'Сервер отклоняет запрос с чужого сайта', 'Подключи authGuard(allowedOrigins) перед authRouter.')
  const registered = await send('register', {email, password})
  const id = registered.data?.user?.id
  check(registered.status === 201 && id && registered.key, 'Регистрация создаёт сессию', 'Замени User.create на startSession в /register.')
  check(/;\s*HttpOnly/i.test(registered.setCookie) && /SameSite=Lax/i.test(registered.setCookie)
    && /Max-Age=604800(?:;|$)/i.test(registered.setCookie),
    'Cookie имеет HttpOnly, SameSite=Lax и срок 7 суток', 'Проверь опции res.cookie.')
  const session = await send('me', undefined, registered.key)
  check(session.status === 200 && session.data?.user?.id === id && session.data.user.email === email &&
    Object.keys(session.data.user).sort().join(',') === 'createdAt,email,id,name,role' &&
    session.headers.get('cache-control')?.includes('no-store'),
    'Следующий запрос получает свой профиль без повторной передачи пароля', 'Проверь currentUser и Cache-Control.')
  const again = await send('login', {email,password}, registered.key)
  check(again.status === 200 && again.key && again.key !== registered.key,
    'При повторном входе выдан новый ключ', 'Вызови startSession после проверки пароля в /login.')
  const old = await send('me', undefined, registered.key)
  check(old.status === 401, 'Предыдущий ключ этого браузера отозван', 'Проверь удаление старой строки Session.')
  const current = await send('me', undefined, again.key)
  check(current.status === 200 && current.data?.user?.id === id, 'Новый ключ работает', 'Проверь ключ и срок сессии.')
  const logout = await send('logout', {}, again.key)
  check(logout.status === 204 && /=;/.test(logout.setCookie), 'Выход очищает cookie', 'Проверь endSession и ответ 204.')
  const revoked = await send('me', undefined, again.key)
  check(revoked.status === 401, 'После выхода сервер отвергает прежний ключ', 'Удали запись Session перед очисткой cookie.')
  console.log('\nВсе 11 проверок пройдены. В тестовой базе создан один пользователь ' + email)
  console.log('Тест передаёт cookie вручную. Проверку в браузере проведи после подключения фронтенда.')
}
if (process.argv.includes('--ssl')) inspectSSL()
else if (process.argv.length !== 2) {
  console.error('Запускай node check-session.cjs или node check-session.cjs --ssl')
  process.exitCode = 1
} else test().catch(error => {
  console.error('Остановка на проверке ' + (count + 1) + '.')
  if (error.name === 'TimeoutError') console.error('Нет ответа за 30 секунд. Проверь подключение к базе.')
  else if (error.name === 'TypeError') console.error('Проверь запуск API на 127.0.0.1:4000 и версию Node.js.')
  else if (error.name === 'SyntaxError') console.error('Ожидается JSON или пустой ответ 204.')
  else console.error(error.message)
  process.exitCode = 1
})

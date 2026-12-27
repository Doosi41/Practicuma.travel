// Запуск: node check-login.cjs (Node.js 24). Зависимости не нужны.
// Перед запуском убедись, что твой сервер использует учебную базу.
// Тест обращается только к локальному API. Он оставит одну запись в таблице User.
// Для проверки создаётся новый пароль в памяти. Скрипт не читает .env.
'use strict'
const { randomBytes } = require('node:crypto')
const api = 'http://127.0.0.1:4000/api/auth'
const suffix = randomBytes(7).toString('hex')
const email = 'demo.login.' + suffix + '@iuca.kg'
const password = randomBytes(24).toString('hex')
const profileKeys = 'createdAt,email,id,name,role'
let count = 0

async function send(path, body) {
  const response = await fetch(api + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Origin': 'http://localhost:3000' },
    body: JSON.stringify(body),
    redirect: 'error',
    signal: AbortSignal.timeout(30000)
  })
  const status = response.status
  if (status === 404) throw Error(path + ' не найден. Проверь, что обработчик объявлен после закрытия предыдущего маршрута и запущена нужная копия сервера.')
  if (status === 429) throw Error('Сработало ограничение запросов. Подожди до 15 минут перед повторной проверкой.')
  if (status === 501) throw Error('В обработчике осталась учебная заглушка с кодом 501.')
  if (status >= 500) throw Error('На ' + path + ' получен код ' + status + '. Проверь подключение сервера к учебной базе и код внутри try.')
  const data = await response.json()
  const raw = JSON.stringify(data)
  if (raw.includes(password) || /"password(Hash)?"\s*:|\$argon2/i.test(raw)) {
    throw Error('Обнаружены закрытые данные в ответе. Верни только разрешённые поля профиля.')
  }
  return {status, data}
}

function check(ok, title, status) {
  if (!ok) throw Error('Ожидалось «' + title + '». Получен HTTP ' + status + '.')
  count += 1
  console.log('✓ ' + count + '. ' + title)
}
function publicProfile(data) {
  return data?.user && Object.keys(data).length === 1 &&
    Object.keys(data.user).sort().join(',') === profileKeys
}
async function test() {
  const missing = await send('/login', {email})
  check(missing.status === 400 && missing.data?.code === 'MISSING_CREDENTIALS',
    'Запрос без пароля отклонён с кодом 400', missing.status)

  const created = await send('/register', {name: 'Тест входа', email, password})
  check(created.status === 201 && created.data?.user?.id, 'Тестовая запись создана', created.status)

  const valid = await send('/login', {email, password})
  check(valid.status === 200 && valid.data?.user?.id === created.data.user.id,
    'Верный пароль принят. ID совпадает с регистрацией', valid.status)
  check(publicProfile(valid.data) && valid.data.user.email === email && valid.data.user.name === 'Тест входа'
    && valid.data.user.role === 'traveler' && Number.isFinite(Date.parse(valid.data.user.createdAt)),
    'Ответ содержит только пять полей профиля', valid.status)

  const normalized = await send('/login', {email: '  ' + email.toUpperCase() + ' ', password})
  check(normalized.status === 200 && normalized.data?.user?.id === created.data.user.id && normalized.data.user.email === email,
    'Пробелы вокруг почты и регистр не мешают входу', normalized.status)
  const invalid = await send('/login', {email, password: password + 'x'})
  check(invalid.status === 401 && invalid.data?.code === 'INVALID_CREDENTIALS' && !invalid.data.user,
    'Неверный пароль отклонён с кодом 401', invalid.status)
  const unknown = await send('/login', {email: 'missing.' + suffix + '@iuca.kg', password})
  check(unknown.status === 401 && JSON.stringify(invalid.data) === JSON.stringify(unknown.data),
    'Для неизвестной почты и неверного пароля ответы одинаковы', unknown.status)
  const retry = await send('/login', {email, password})
  check(retry.status === 200 && retry.data?.user?.id === created.data.user.id,
    'После ошибки можно повторить вход с правильным паролем', retry.status)
  console.log('\nВсе 8 проверок пройдены. Создан тестовый пользователь ' + email)
  console.log('Этот тест проверяет пароль и профиль. Сохранение сессии проверяется отдельно.')
}

test().catch(error => {
  console.error('Остановка на проверке ' + (count + 1) + '.')
  if (error.name === 'TimeoutError') console.error('Нет ответа за 30 секунд. Проверь доступность тестовой базы.')
  else if (error.name === 'SyntaxError') console.error('Сервер вернул ответ в неожиданном формате. Нужен JSON.')
  else if (error.name === 'TypeError') console.error('Проверь, запущен ли backend на 127.0.0.1:4000 и установлен ли Node.js 24.')
  else console.error(error.message)
  process.exitCode = 1
})

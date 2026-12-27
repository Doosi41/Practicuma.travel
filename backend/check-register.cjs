// Проверка учебного API на localhost. Используй только со своей тестовой базой.
// За один успешный запуск появится одна тестовая запись. Письма не отправляются.
const { randomBytes } = require('node:crypto')
const url = 'http://127.0.0.1:4000/api/auth/register'
const suffix = String(Date.now())
const email = 'demo.user.' + suffix + '@iuca.kg'
const password = randomBytes(20).toString('hex')
let passed = 0
function check(ok, title) {
  if (!ok) throw new Error(title)
  passed++
  console.log('✓ ' + passed + '. ' + title)
}

async function send(body) {
  const res = await fetch(url, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body), signal: AbortSignal.timeout(30000), redirect: 'error'
  })
  if (res.status === 404) throw new Error('Маршрут не найден. Проверь import и app.use до обработчика 404.')
  if (res.status === 501) throw new Error('Маршрут подключён. Дополни блок try и убери ответ 501 из заготовки.')
  if (res.status === 429) throw new Error('Сработал лимит запросов. Подожди до 15 минут.')
  if (res.status >= 500) throw new Error('Код ' + res.status + '. Проверь DATABASE_URL, таблицу User и сообщение в терминале API.')
  const data = await res.json()
  if (JSON.stringify(data).includes(password) || /"password(Hash)?"\s*:|\$argon2/i.test(JSON.stringify(data))) {
    throw new Error('В ответ попали секретные данные. Возвращай только пять разрешённых полей.')
  }
  return {status: res.status, data}
}

async function run() {
  let r = await send({email})
  check(r.status === 400 && r.data.code === 'MISSING_CREDENTIALS', 'Запрос без пароля отклонён')
  r = await send({email: 'demo@example.org', password})
  check(r.status === 400 && r.data.code === 'UNSUPPORTED_DOMAIN', 'Отклонён неподходящий домен')
  r = await send({email, password: 'abc'})
  check(r.status === 400 && r.data.code === 'SHORT_PASSWORD', 'Короткий пароль отклонён')
  r = await send({email: ' ' + email.toUpperCase() + ' ', password, name: '  ', role: 'partner'})
  const user = r.data.user
  check(r.status === 201 && user?.id, 'Пользователь создан, сервер вернул 201 и id')
  check(user.email === email && user.name === 'Demo User ' + suffix, 'Email нормализован, имя взято из почты')
  check(user.role === 'traveler', 'Роль задаёт сервер')
  check(Object.keys(r.data).length === 1 && Object.keys(user).sort().join(',') === 'createdAt,email,id,name,role'
    && Number.isFinite(Date.parse(user.createdAt)), 'Ответ содержит только пять полей профиля')
  r = await send({email, password})
  check(r.status === 409 && r.data.code === 'DUPLICATE_USER', 'Повторная регистрация вернула 409')
  console.log('\nГотово. Все 8 проверок пройдены. Тестовая запись в таблице User — ' + email)
}
run().catch(e => {
  console.error('\nПроверка остановилась на шаге ' + (passed + 1) + '.')
  if (e.name === 'TimeoutError') console.error('API не ответил за 30 секунд. Проверь соединение с тестовой базой.')
  else if (e.name === 'TypeError' && e.cause) console.error('Не удалось подключиться. Запусти API на порту 4000.')
  else if (e.name === 'SyntaxError') console.error('Нужен JSON. Проверь адрес обработчика.')
  else console.error(e.message)
  process.exitCode = 1
})

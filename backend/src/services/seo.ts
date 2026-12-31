import type { RawTour } from './tour-sync.service'

export const SITE_URL = process.env.SITE_URL || 'https://travel.practicuma.online'
const SITE_NAME = process.env.SITE_NAME || 'Practicuma Travel'
export function escapeHtml(text: string) {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
}

function cleanName(title: string) {
    return (title.split('|')[0] ?? '')
        .replace(/\p{Extended_Pictographic}|\uFE0F/gu, '')
        .trim()
}

function formatDate(iso: string) {
    const date = new Date(iso.slice(0, 10))
    if (Number.isNaN(date.getTime())) return ''
    return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(date)
}

function formatPrice(tour: RawTour) {
    if (!tour.price) return ''
    const unit = tour.currency === 'KGS' ? 'сом' : tour.currency
    return `${new Intl.NumberFormat('ru-RU').format(tour.price)} ${unit}`
}

function shorten(text: string, max: number) {
    if (text.length <= max) return text
    const cut = text.slice(0, max + 1)
    return cut.slice(0, cut.lastIndexOf(' ')).trim()
}
const BRAND = ` | ${SITE_NAME}`
export function buildMeta(tour: RawTour) {
    const date = formatDate(tour.startDate)
    const price = formatPrice(tour)
    const tail = [date, price].filter(Boolean).map((part) => `, ${part}`).join('')
    const name = shorten(cleanName(tour.title), Math.max(20, 60 - tail.length - BRAND.length))
    const ogTitle = name + tail + BRAND

    const place = tour.location.replace(/^Кыргызстан,\s*/, '').replace(/^Выезд/, 'выезд')
    const start = [tour.duration, place].filter(Boolean).join(', ')
    const organizer = tour.organizerName ? `Организатор ${tour.organizerName}.` : ''
    const description = shorten([start && `${start}.`, organizer, 'Программа и бронирование.'].filter(Boolean).join(' '), 160)

    return { title: ogTitle, ogTitle, description, date, price }
}

export function renderTourHtml(template: string, tour: RawTour) {
    const meta = buildMeta(tour)
    const url = `${SITE_URL}/tours/detail/?slug=${encodeURIComponent(tour.slug)}`
    const version = encodeURIComponent((tour.images[0] ?? '').slice(-20))
    const image = `${SITE_URL}/og/${encodeURIComponent(tour.slug)}.jpg?v=${version}`
    const e = escapeHtml

    const head = `
<title>${e(meta.title)}</title>
<meta name="description" content="${e(meta.description)}">
<link rel="canonical" href="${e(url)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${e(SITE_NAME)}">
<meta property="og:title" content="${e(meta.ogTitle)}">
<meta property="og:description" content="${e(meta.description)}">
<meta property="og:url" content="${e(url)}">
<meta property="og:image" content="${e(image)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
`

    const body = `
<article>
<h1>${e(tour.title)}</h1>
${meta.price ? `<p>Цена: ${e(meta.price)}</p>` : ''}
${meta.date ? `<p>Дата: ${e(meta.date)}</p>` : ''}
<p>${e(tour.description)}</p>
${tour.images[0] ? `<img src="${e(tour.images[0])}" alt="${e(`${tour.title}, ${tour.location}`)}" width="400">` : ''}
<a href="/tours/">Все туры</a>
</article>
`

    return template
        .replace(/<title>.*?<\/title>/, '')
        .replace(/<meta name="description"[^>]*>/, '')
        .replace(/<meta (property="og:|name="twitter:)[^>]*>/g, '')
        .replace('</head>', () => `${head}</head>`)
        .replace('<span>Wait...</span>', () => body)
}
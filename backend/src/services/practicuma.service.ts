

import { db } from '../prisma/db'



interface PracticumaTour {
    external_id: number,
    title: string,
    description: string,
    short_description: string,
    price: number | null,
    currency: string | null,
    start_date: string | null,
    end_date: string | null,
    country_region: string,
    format: string,
    tags: string[],
    images: string[],
    organizer: { phone: string; name: string; telegram: string | null; whatsapp: string | null; avatar: string }
<<<<<<< HEAD
    duration: string
=======
}

function normalizeCurrency(value?: string | null) {
    const code = (value ?? '').trim().toUpperCase()
    if (!code || code === 'СОМ' || code === 'SOM') return 'KGS'
    return code
>>>>>>> team/main
}

function htmlToText(html?: string | null) {
    if (!html) return ''
    const text = html.replace(/<\/(div|p|li)>|<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/gi, ' ').replace(/\n{3,}/g, '\n\n').trim()
    return text
}

type TourCategory = 'burning' | 'weekend' | 'kyrgyzstan' | 'trekking' | 'cultural'
function resolveTourCategory(tags: string[] | null | undefined, title: string): TourCategory {
    let safeTags: string[] = []
    if (Array.isArray(tags)) safeTags = tags
    const data = [...safeTags, title].map((item) => item.toLowerCase())
    if (data.some((item) => item.includes('горящ') || item.includes('акци'))) return 'burning'
    if (data.some((item) => item.includes('выходн'))) return 'weekend'
    if (data.some((item) => item.includes('трек') || item.includes('поход') || item.includes('активн') || item.includes('спорт'))) return 'trekking'
    if (data.some((item) => item.includes('культур') || item.includes('экскурс'))) return 'cultural'
    return 'kyrgyzstan'
}

function calculateDuration(title: string, startDate: string | null, endDate: string | null): string {
    let days = 1
    const res = title.match(/(\d+)\s*(дн|ден)/i)
    if (res && Number(res[1]) > 0) days = Number(res[1])

    else {

        if (startDate && endDate) {
            const startMs = Date.parse(startDate)
            const endMs = Date.parse(endDate)
            if (!Number.isNaN(startMs) && !Number.isNaN(endMs)) {
                const data = Math.floor(((endMs - startMs) / 86_400_000) + 1)
                days = Math.max(1, data)
            }
        }
    }
    const mod100 = days % 100
    const mod10 = days % 10
    if (mod100 >= 11 && mod100 <= 14) return String(days) + ' дней'
    if (mod10 === 1) return String(days) + ' день'
    if (mod10 >= 2 && mod10 <= 4) return String(days) + ' дня'

    return String(days) + ' дней'

}

// "Кыргызстан, Кыргызстан / Запись: ..." -> "Кыргызстан"
function cleanLocation(value?: string | null) {
    const main = (value ?? '').split(' / ')[0] ?? ''
    const parts = main.split(',').map((part) => part.trim()).filter(Boolean)
    return [...new Set(parts)].join(', ')
}

function htmlToText(html?: string | null) {
    if (!html) return ''
    const text = html.replace(/<\/(div|p|li|h[1-6])>|<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/gi, ' ').replace(/&quot;/gi, '"').replace(/&laquo;/gi, '«').replace(/&raquo;/gi, '»').replace(/&mdash;/gi, '—').replace(/&ndash;/gi, '–').replace(/&amp;/gi, '&').replace(/\n{3,}/g, '\n\n').trim()
    return text
}

type TourCategory = 'burning' | 'weekend' | 'kyrgyzstan' | 'trekking' | 'cultural' | 'international'
function resolveTourCategory(tags: string[] | null | undefined, title: string, location: string): TourCategory {
    const country = (location.split(',')[0] ?? '').trim().toLocaleLowerCase()
    if (country && !/^(кыргыз|киргиз|kyrgyz)/.test(country)) return 'international'

    let safeTags: string[] = []
    if (Array.isArray(tags)) safeTags = tags
    const data = [...safeTags, title].map((item) => item.toLowerCase())
    if (data.some((item) => item.includes('горящ') || item.includes('акци'))) return 'burning'
    if (data.some((item) => item.includes('выходн'))) return 'weekend'
    if (data.some((item) => item.includes('трек') || item.includes('поход') || item.includes('активн') || /(^|[^а-яё])спорт/.test(item))) return 'trekking'
    if (data.some((item) => item.includes('культур') || item.includes('экскурс'))) return 'cultural'
    return 'kyrgyzstan'
}

const DAY_WORDS: [RegExp, number][] = [
    [/(двухднев|два дня)/i, 2],
    [/(тр[её]хднев|три дня)/i, 3],
    [/(четыр[её]хднев|четыре дня)/i, 4],
    [/(пятиднев|пять дней)/i, 5],
]

function calculateDuration(title: string, startDate: string | null, endDate: string | null): string {
    let days = 1
    const byNumber = title.match(/(\d+)\s*-?\s*(дн(?:ев|я|ей)|день)/i)
    const byWord = DAY_WORDS.find(([pattern]) => pattern.test(title))

    if (byNumber && Number(byNumber[1]) > 0) days = Number(byNumber[1])
    else if (byWord) days = byWord[1]
    else if (startDate && endDate) {
        // считаем календарные дни, время суток отбрасываем
        const startMs = Date.parse(startDate.slice(0, 10))
        const endMs = Date.parse(endDate.slice(0, 10))
        if (!Number.isNaN(startMs) && !Number.isNaN(endMs)) {
            days = Math.max(1, Math.round((endMs - startMs) / 86_400_000) + 1)
        }
    }
    const mod100 = days % 100
    const mod10 = days % 10
    if (mod100 >= 11 && mod100 <= 14) return String(days) + ' дней'
    if (mod10 === 1) return String(days) + ' день'
    if (mod10 >= 2 && mod10 <= 4) return String(days) + ' дня'

    return String(days) + ' дней'

}


export function mapPracticumaTourToDb(raw: PracticumaTour) {
    return {
        externalId: String(raw.external_id),
        slug: `practicuma-${raw.external_id}`,
<<<<<<< HEAD
        category: resolveTourCategory(raw.tags, raw.title),
=======
        category: resolveTourCategory(raw.tags, raw.title, cleanLocation(raw.country_region)),
>>>>>>> team/main
        title: raw.title || 'Тур без названия',
        description: htmlToText(raw.description),
        shortDescription: htmlToText(raw.short_description),
        price: raw.price ?? null,
<<<<<<< HEAD
        currency: raw.currency ?? 'KGS',
        startDate: raw.start_date,
        endDate: raw.end_date,
        location: raw.country_region,
=======
        currency: normalizeCurrency(raw.currency),
        startDate: raw.start_date,
        endDate: raw.end_date,
        location: cleanLocation(raw.country_region),
>>>>>>> team/main
        tags: JSON.stringify(raw.tags ?? []),
        images: JSON.stringify(raw.images ?? []),
        organizerName: raw.organizer?.name || null,
        organizerPhone: raw.organizer?.phone || null,
        organizerTelegram: raw.organizer?.telegram ?? null,
<<<<<<< HEAD
=======
        guide: JSON.stringify({ name: raw.organizer?.name ?? '', photo: raw.organizer?.avatar ?? '' }),
>>>>>>> team/main
        duration: calculateDuration(raw.title, raw.start_date, raw.end_date)
    }

}
let isSyncing = false
export async function syncPracticumaTours() {
    if (isSyncing) return { skipped: true, created: 0, updated: 0, deleted: 0 }
    isSyncing = true
    try {
        let created = 0
        let updated = 0
        const key = (process.env.PRACTICUMA_API_KEY)?.trim()
        if (!key) throw new Error('Нужно ввести ключ в заголовок, посмотри в .env')
        const res = await fetch('https://www.practicuma.online/api/v1/tours', {
<<<<<<< HEAD
            headers: { 'X-Api-Key': key, 'Accept': 'application/json' }
=======
            headers: { 'X-Api-Key': key, 'Accept': 'application/json' },
            signal: AbortSignal.timeout(30_000)
>>>>>>> team/main
        })
        if (!res.ok) {
            const label = res.headers.get('content-type')
            console.error(label, (await res.text()).slice(0, 300))
            
            
            
            throw new Error(`Внешний сервер вернул статус ${res.status}`)
        }
        const text = await res.text()
        let parse: unknown
        try {
            parse = JSON.parse(text)
        } catch { throw new Error('Сервер Practicuma вернул HTML вместо JSON') }
        if (!Array.isArray(parse)) throw new Error('JSON корректный, но ожидался массив данных')
        if (parse.length === 0) throw new Error('Массив данных пустой, чтоб база не удалила все туры, это предохранитель')

        for (const item of parse) {
<<<<<<< HEAD
            const dataTour = mapPracticumaTourToDb(item)
            const tour = await db.orm.public.Tour.whereUnique({ externalId: String(item.external_id) }).first()
            if (tour) {
                await db.orm.public.Tour.whereUnique({ id: tour.id }).update(dataTour)
                updated += 1
            }
            else {
                await db.orm.public.Tour.create(dataTour)
                created += 1
            }

        }
        const activeExternalIds = new Set(parse.map((item) => String(item.external_id)))

        const outdatedExternalIds = (await db.orm.public.Tour.where((item) => item.externalId.isNotNull()).all()).filter((item) => item.externalId && !activeExternalIds.has(item.externalId)).map((item) => item.externalId)
=======
            try {
                const dataTour = mapPracticumaTourToDb(item)
                const tour = await db.orm.public.Tour.whereUnique({ externalId: String(item.external_id) }).first()
                if (tour) {
                    await db.orm.public.Tour.whereUnique({ id: tour.id }).update(dataTour)
                    updated += 1
                }
                else {
                    await db.orm.public.Tour.create(dataTour)
                    created += 1
                }
            } catch (error) {
                console.error('Не удалось сохранить тур', item?.external_id, error)
            }
        }
        const activeExternalIds = new Set(parse.map((item) => String(item.external_id)))

        const outdatedExternalIds = (await db.orm.public.Tour.where((item) => item.externalId.isNotNull()).all()).filter((item) => item.slug.startsWith('practicuma-') && item.externalId && !activeExternalIds.has(item.externalId)).map((item) => item.externalId)
>>>>>>> team/main

        if (outdatedExternalIds.length === 0) return { skipped: false, created, updated, deleted: 0 }

        const deleted = await db.orm.public.Tour.where((item) => item.externalId.in(outdatedExternalIds)).deleteAndCount()



        return { skipped: false, created, updated, deleted }
    } finally { isSyncing = false }
}
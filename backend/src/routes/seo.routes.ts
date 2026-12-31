import { Router } from 'express'
import fs from 'fs'
import path from 'path'
import sharp from 'sharp'
import { getTourBySlug } from '../services/tour-sync.service'
import { renderTourHtml } from '../services/seo'

export function createSeoRouter(staticDir: string) {
    const router = Router()

    router.get('/tours/detail', async (req, res, next) => {
        const slug = req.query.slug
        if (typeof slug !== 'string') return next()

        const tour = await getTourBySlug(slug.toLowerCase().trim())
        if (!tour) return res.status(404).sendFile('404.html', { root: staticDir })

        const template = await fs.promises.readFile(path.join(staticDir, 'tours', 'detail', 'index.html'), 'utf8')
        res.type('html').send(renderTourHtml(template, tour))
    })

    router.get('/og/:file', async (req, res, next) => {
        const slug = req.params.file.replace(/\.jpg$/, '')
        const tour = await getTourBySlug(slug)
        if (!tour) return next()

        const photo = tour.images[0]
        if (!photo) return res.redirect('/og-image.png')

        const response = await fetch(photo, { signal: AbortSignal.timeout(10_000) })
        if (!response.ok) return res.redirect('/og-image.png')
        const source = Buffer.from(await response.arrayBuffer())

        const background = await sharp(source).resize(1200, 630, { fit: 'cover' }).blur(30).toBuffer()
        const poster = await sharp(source).resize(1200, 630, { fit: 'inside' }).toBuffer()
        const result = await sharp(background).composite([{ input: poster }]).jpeg({ quality: 80 }).toBuffer()

        res.set('Cache-Control', 'public, max-age=86400')
        res.type('jpg').send(result)
    })

    return router
}
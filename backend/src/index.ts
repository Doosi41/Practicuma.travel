import "dotenv/config"
import cors from 'cors'
import express, { Request, Response, NextFunction } from 'express'
import path from 'path'
import fs from 'fs'
import { syncPracticumaTours } from './services/practicuma.service'

import { toursRouter } from './routes/tours.routes'
import { mapPointsRouter } from './routes/map-points.routes'
import { contentRouter } from './routes/content.routes'
import { partnerRequestsRouter } from './routes/partner-requests.routes'
import { db } from './prisma/db'
<<<<<<< HEAD


=======
import { authRouter } from './routes/auth.routes'
import { authGuard } from './auth/session'

>>>>>>> team/main
const allowedOrigins = (process.env.CORS_ORIGINS || '').split(',').map( (item) => item.trim() ).filter(Boolean)
if (allowedOrigins.length === 0) console.warn('Переменная пустая => CORS_ORIGINS пустой!')

const PORT = process.env.PORT || 4000
const staticDir = process.env.STATIC_DIR || path.resolve(__dirname, '..', '..', 'frontend', 'out')
if (!fs.existsSync(staticDir)) console.warn('папка статики не найдена', staticDir)
else console.log('все отлично, папка на месте', staticDir)
const app = express()
<<<<<<< HEAD
app.use(cors({origin: allowedOrigins}))
=======
app.use(cors({origin: allowedOrigins, credentials: true}))
>>>>>>> team/main
app.use(express.json())
app.use('/api/tours', toursRouter)
app.use('/api/map-points', mapPointsRouter)
app.use('/api/content', contentRouter)
app.use('/api/partner-requests', partnerRequestsRouter)
app.use('/api/auth', authGuard(allowedOrigins), authRouter)
app.get('/api/health', (req, res) => {
    const timestamp = new Date().toISOString()
    res.json( {status : 'ok', timestamp})
})
app.use('/api', (req: Request, res: Response ) => {
    res.status(404)
    res.json( {error: 'Маршрут не найден'} )
})

<<<<<<< HEAD
=======
app.use(express.static(staticDir))
const notFoundPage = path.join(staticDir, '404.html')
app.use((req: Request, res: Response) => { 
    if (req.method !== 'GET' && req.method !== 'HEAD') 
        return res.status(404).json({ error: 'Страница не найдена' })
    if (!fs.existsSync(notFoundPage)) 
        return res.status(404).type('text/plain').send('404 Not Found')
    res.status(404).sendFile('404.html', { root: staticDir })
})
>>>>>>> team/main
function isInvalidJsonBodyError(err: unknown): err is SyntaxError & { status: number; body: string } {
    if (err instanceof SyntaxError){
        return 'status' in err && err.status === 400 && 'body' in err
    }
    return false
}

app.use((err: unknown, req: Request, res: Response, next: NextFunction) =>{
    if (res.headersSent)
        return next(err)

    if (isInvalidJsonBodyError(err)){
        return res.status(400).json( { error: 'Переданы некорректные данные' })
    }
    console.error('что-то не так', err)
    res.status(500).json({ error: 'Внутренняя ошибка сервера'} )

})

let syncTimer: NodeJS.Timeout | undefined
let isShuttingDown = false



const server = app.listen(PORT, () => {
    console.log(`Успех - http://localhost:${PORT}/api/health    `)
    const intervalMs = 50 * 60 * 1000
    const syncWithPracticuma = async () => {
        try {
            const status = await syncPracticumaTours()
            console.log(status)
        } catch (err) { console.error('Ошибка фонового обновления:', err)}
    }
    syncWithPracticuma()
    syncTimer = setInterval(syncWithPracticuma, intervalMs)
})

function shutdown(signal: string) {
    if (isShuttingDown) return
    isShuttingDown = true
    console.log('Сервер останавливается', signal)

    if (syncTimer) clearInterval(syncTimer)
    server.close( async(err) => {
                    let exitCode = 0
                    if (err) {
                        console.error(err)
                        exitCode = 1
                    }
                    try {
                        await db.close()
                    } catch (dbErr) {
                        console.error(dbErr)
                        exitCode = 1
                    }
                    process.exit(exitCode)
    } )
}   

process.on('SIGTERM', () => {
    shutdown('SIGTERM')
})

process.on('SIGINT', () => {
    shutdown('SIGINT')
})
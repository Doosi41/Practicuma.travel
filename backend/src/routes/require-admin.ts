import type { Request, Response, NextFunction } from 'express'

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
    const key = process.env.ADMIN_SECRET
    if (!key || req.header('X-Secret-Key') !== key) return res.status(403).json({ error: 'Ключ неверный' })
    next()
}

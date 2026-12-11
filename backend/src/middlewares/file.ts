/* eslint-disable no-undef */
import { Request } from 'express'
import multer, { FileFilterCallback } from 'multer'
import { mkdirSync } from 'fs'
import path, { join } from 'path'
import crypto from 'crypto'
import BadRequestError from '../errors/bad-request-error'

type DestinationCallback = (error: Error | null, destination: string) => void
type FileNameCallback = (error: Error | null, filename: string) => void

const storage = multer.diskStorage({
    destination: (
        _req: Request,
        _file: Express.Multer.File,
        cb: DestinationCallback
    ) => {
        const destinationPath = join(
            __dirname,
            process.env.UPLOAD_PATH_TEMP
                ? `../public/${process.env.UPLOAD_PATH_TEMP}`
                : '../public'
        )

        mkdirSync(destinationPath, { recursive: true })

        cb(null, destinationPath)
    },

    filename: (
        _req: Request,
        file: Express.Multer.File,
        cb: FileNameCallback
    ) => {
        const ext = path.extname(file.originalname).toLowerCase()
        const safeName = `${crypto.randomUUID()}${ext}`
        cb(null, safeName)
    },
})

const types = [
    'image/png',
    'image/jpg',
    'image/jpeg',
    'image/gif',
    'image/svg+xml',
]

const fileFilter = (
    req: Request,
    file: Express.Multer.File,
    cb: FileFilterCallback
) => {
    const contentLength = Number(req.headers['content-length'])
    if (contentLength && contentLength <= 2 * 1024) {
        return cb(new BadRequestError('Размер файла должен быть больше 2 КБ'))
    }
    if (!types.includes(file.mimetype)) {
        return cb(new BadRequestError('Недопустимый формат файла'))
    }

    return cb(null, true)
}

export default multer({
    storage,
    fileFilter,
    limits: { files: 1, fileSize: 10 * 1024 * 1024 },
})

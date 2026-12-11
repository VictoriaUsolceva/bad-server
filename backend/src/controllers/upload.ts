import { NextFunction, Request, Response } from 'express'
import { constants } from 'http2'
import { unlink } from 'fs/promises'
import BadRequestError from '../errors/bad-request-error'
import { isValidImageSignature } from '../utils/validateImageSignature'

export const uploadFile = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    if (!req.file) {
        return next(new BadRequestError('Файл не загружен'))
    }

    try {
        const isSvg =
            req.file.mimetype === 'image/svg+xml' &&
            req.file.originalname.toLowerCase().endsWith('.svg')

        if (!isSvg && !(await isValidImageSignature(req.file.path))) {
            throw new BadRequestError('Недопустимый тип файла')
        }

        const fileName = process.env.UPLOAD_PATH
            ? `/${process.env.UPLOAD_PATH}/${req.file.filename}`
            : `/${req.file.filename}`

        return res.status(constants.HTTP_STATUS_CREATED).send({
            fileName,
            originalName: req.file.originalname,
        })
    } catch (error) {
        await unlink(req.file.path).catch(() => {})
        return next(error)
    }
}

export default {}

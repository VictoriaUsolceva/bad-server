import { errors } from 'celebrate'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import 'dotenv/config'
import express, { json, urlencoded } from 'express'
import mongoose from 'mongoose'
import path from 'path'
import { DB_ADDRESS } from './config'
import errorHandler from './middlewares/error-handler'
import routes from './routes'
import { doubleCsrf } from 'csrf-csrf'
import mongoSanitize from 'express-mongo-sanitize'
import BadRequestError from './errors/bad-request-error'
import { rateLimit } from 'express-rate-limit'

const { PORT = 3000, ORIGIN_ALLOW, CSRF_SECRET } = process.env
const app = express()
const { generateCsrfToken, doubleCsrfProtection } = doubleCsrf({
    getSecret: () => CSRF_SECRET ?? '',
    getSessionIdentifier: (req) => {
        return req.cookies?.access_token || 'guest'
    },
    cookieName: '_csrf',
    cookieOptions: {
        sameSite: 'lax',
        path: '/',
        secure: true,
        httpOnly: true,
    },

    getCsrfTokenFromRequest: (req) => req.headers['x-csrf-token'],
})

app.use(cookieParser())

app.use(cors({ origin: ORIGIN_ALLOW, credentials: true }))

app.use(express.static(path.join(__dirname, 'public')))

app.get('/auth/csrf-token', (req, res) => {
    const csrfToken = generateCsrfToken(req, res)
    res.json({ csrfToken })
})

app.use(doubleCsrfProtection)

app.use(urlencoded({ extended: true, limit: '100kb', parameterLimit: 100 }))
app.use(json({ limit: '100kb' }))

app.options('*', cors())
app.use(
    mongoSanitize({
        onSanitize: ({ req, key }) => {
            throw new BadRequestError('Недопустимые символы ')
        },
    })
)
app.use(
    rateLimit({
        windowMs: 60 * 1000,
        limit: 50,
        standardHeaders: 'draft-7',
        legacyHeaders: false,
        message: {
            message: 'Слишком много запросов с вашего IP, попробуйте позже',
        },
    })
)
app.use(routes)
app.use(errors())
app.use(errorHandler)

// eslint-disable-next-line no-console

const bootstrap = async () => {
    try {
        await mongoose.connect(DB_ADDRESS)
        await app.listen(PORT, () => console.log('ok'))
    } catch (error) {
        console.error(error)
    }
}

bootstrap()


import 'dotenv/config';

import express, { Request, Response, NextFunction } from 'express';
import AppError from './utils/AppError.js';

import cors from 'cors';

import userRouter from './Router/userRouter.js';
import postRouter from './Router/postRouter.js';
import categoryRouter from './Router/categoryRouter.js';
import ideiaRouter from './Router/ideiaRouter.js';
import notificationRouter from './Router/NotificationRouter.js';

import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './docs-swagger/swagger.js';


const app = express();

const PORT = Number(process.env.PORT) || 5000;

// Origens autorizadas
const allowedOrigins = (
  process.env.CORS_ORIGINS || 'http://localhost:3000' || "https://content-flow-web.vercel.app"
)
  .split(',')
  .map(origin => origin.trim());

app.use(cors({
  origin: (origin, callback) => {
    // Permite aplicativos mobile sem origem de navegador
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('Origem não permitida pelo CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  credentials: true
}));

app.use(express.json());

// Rota para verificar se a API está online
app.get('/', (_req, res) => {
  res.status(200).json({
    message: 'ContentFlow API está funcionando!'
  });
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api', userRouter);
app.use('/api', postRouter);
app.use('/api', categoryRouter);
app.use('/api', ideiaRouter);
app.use('/api', notificationRouter);


app.use(
    (err: Error, _req: Request, res: Response, _next: NextFunction) => {
        console.error("Erro na API:", err);

        if (err instanceof AppError) {
            return res.status(err.statusCode).json({
                message: err.message,
            });
        }

        return res.status(500).json({
            message: "Erro interno do servidor!",
        });
    }
);


app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});

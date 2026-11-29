import express from 'express'; 
import cors from 'cors'; 

import userRouter from './Router/userRouter.js';
import postRouter from './Router/postRouter.js'; 
import categoryRouter from './Router/categoryRouter.js';
import ideiaRouter from './Router/ideiaRouter.js';
import notificationRouter from "./Router/NotificationRouter.js";

import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './docs-swagger/swagger.js';

import dotenv from 'dotenv';

dotenv.config();
const app = express();

app.use(cors({
  origin: "http://localhost:3000",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
  credentials: true
}));

app.use(express.json());

app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec)
);


app.use('/api', userRouter);
app.use('/api', postRouter);
app.use('/api', categoryRouter);
app.use('/api', ideiaRouter);
app.use('/api', notificationRouter);





app.listen(5000, () => {
  console.log("Servidor rodando em http://localhost:5000");
});
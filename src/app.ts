import express, { type Express, type Request, type Response } from 'express';
import productRoutes from "./routes/productRoutes.js";
import managerRoutes from "./routes/managerRoutes.js";

const app: Express = express();
app.use(express.json());

app.get('/health', (_req: Request, res: Response) => {
  res.json({status: 'ok'});
});

app.use('/products', productRoutes)
app.use("/managers", managerRoutes);


export default app;
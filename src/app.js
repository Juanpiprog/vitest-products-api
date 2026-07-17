import express from 'express';
import productRoutes from './routes/productRoutes.js';

export function createApp() {
  const app = express();
  app.use(express.json());
  app.use('/api/products', productRoutes);

  // Manejador de rutas no encontradas
  app.use((req, res) => {
    res.status(404).json({ message: 'Ruta no encontrada' });
  });

  return app;
}

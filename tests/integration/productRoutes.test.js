import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';

/**
 * NIVEL 3: Pruebas de integración.
 * Levantamos la app Express real (con sus rutas, middlewares y controladores)
 * y hacemos peticiones HTTP reales con supertest. La única pieza mockeada
 * es la frontera con la base de datos (el repositorio), ya que en un
 * entorno de aprendizaje no siempre se dispone de un Supabase real.
 *
 * Si se cuenta con un proyecto de Supabase de pruebas, se puede quitar
 * este mock y apuntar SUPABASE_URL/SUPABASE_KEY a esa base de datos para
 * correr una integración end-to-end completa.
 */
vi.mock('../../src/repositories/productRepository.js', () => ({
  findAll: vi.fn(),
  findById: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
}));

import * as productRepository from '../../src/repositories/productRepository.js';
import { createApp } from '../../src/app.js';

const app = createApp();

describe('API /api/products (integración)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('GET /api/products', () => {
    it('retorna 200 y la lista de productos', async () => {
      productRepository.findAll.mockResolvedValue([
        { id: '1', name: 'Laptop', price: 1500, stock: 10 },
      ]);

      const res = await request(app).get('/api/products');

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].name).toBe('Laptop');
    });
  });

  describe('GET /api/products/:id', () => {
    it('retorna 200 con el producto si existe', async () => {
      productRepository.findById.mockResolvedValue({ id: '1', name: 'Laptop' });

      const res = await request(app).get('/api/products/1');

      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Laptop');
    });

    it('retorna 404 si el producto no existe', async () => {
      productRepository.findById.mockResolvedValue(null);

      const res = await request(app).get('/api/products/no-existe');

      expect(res.status).toBe(404);
      expect(res.body.message).toBe('Producto no encontrado');
    });
  });

  describe('POST /api/products', () => {
    it('crea un producto y retorna 201', async () => {
      const input = { name: 'Teclado', price: 80, stock: 15 };
      productRepository.create.mockResolvedValue({ id: '3', ...input });

      const res = await request(app).post('/api/products').send(input);

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject(input);
    });

    it('retorna 400 si el body es inválido', async () => {
      const res = await request(app)
        .post('/api/products')
        .send({ name: '', price: -5 });

      expect(res.status).toBe(400);
      expect(res.body.details.length).toBeGreaterThan(0);
      expect(productRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('PUT /api/products/:id', () => {
    it('actualiza un producto existente y retorna 200', async () => {
      productRepository.findById.mockResolvedValue({ id: '1', name: 'Laptop' });
      productRepository.update.mockResolvedValue({ id: '1', name: 'Laptop', price: 2000 });

      const res = await request(app).put('/api/products/1').send({ price: 2000 });

      expect(res.status).toBe(200);
      expect(res.body.price).toBe(2000);
    });

    it('retorna 404 al actualizar un producto inexistente', async () => {
      productRepository.findById.mockResolvedValue(null);

      const res = await request(app).put('/api/products/no-existe').send({ price: 10 });

      expect(res.status).toBe(404);
    });
  });

  describe('DELETE /api/products/:id', () => {
    it('elimina un producto existente y retorna 204', async () => {
      productRepository.findById.mockResolvedValue({ id: '1', name: 'Laptop' });
      productRepository.remove.mockResolvedValue(true);

      const res = await request(app).delete('/api/products/1');

      expect(res.status).toBe(204);
    });

    it('retorna 404 al eliminar un producto inexistente', async () => {
      productRepository.findById.mockResolvedValue(null);

      const res = await request(app).delete('/api/products/no-existe');

      expect(res.status).toBe(404);
    });
  });

  describe('Ruta no encontrada', () => {
    it('retorna 404 para rutas no definidas', async () => {
      const res = await request(app).get('/api/no-existe');
      expect(res.status).toBe(404);
    });
  });
});

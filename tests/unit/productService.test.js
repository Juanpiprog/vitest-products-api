import { describe, it, expect, vi, beforeEach } from 'vitest';

/**
 * NIVEL 2: Pruebas unitarias con MOCKS.
 * Aislamos productService de su dependencia real (productRepository/Supabase)
 * usando vi.mock. Así probamos la lógica de negocio sin tocar la base de datos.
 */
vi.mock('../../src/repositories/productRepository.js', () => ({
  findAll: vi.fn(),
  findById: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
}));

import * as productRepository from '../../src/repositories/productRepository.js';
import * as productService from '../../src/services/productService.js';

describe('productService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAllProducts', () => {
    it('delega en el repositorio y retorna la lista', async () => {
      const fakeProducts = [{ id: '1', name: 'Laptop' }];
      productRepository.findAll.mockResolvedValue(fakeProducts);

      const result = await productService.getAllProducts();

      expect(result).toEqual(fakeProducts);
      expect(productRepository.findAll).toHaveBeenCalledTimes(1);
    });
  });

  describe('getProductById', () => {
    it('retorna el producto cuando existe', async () => {
      const fakeProduct = { id: '1', name: 'Laptop' };
      productRepository.findById.mockResolvedValue(fakeProduct);

      const result = await productService.getProductById('1');

      expect(result).toEqual(fakeProduct);
      expect(productRepository.findById).toHaveBeenCalledWith('1');
    });

    it('lanza error 404 cuando el producto no existe', async () => {
      productRepository.findById.mockResolvedValue(null);

      await expect(productService.getProductById('no-existe')).rejects.toMatchObject({
        statusCode: 404,
        message: 'Producto no encontrado',
      });
    });

    it('lanza error 400 cuando no se provee ID', async () => {
      await expect(productService.getProductById()).rejects.toMatchObject({
        statusCode: 400,
      });
      expect(productRepository.findById).not.toHaveBeenCalled();
    });
  });

  describe('createProduct', () => {
    it('crea el producto cuando los datos son válidos', async () => {
      const input = { name: 'Mouse', price: 50, stock: 20 };
      const created = { id: '2', ...input };
      productRepository.create.mockResolvedValue(created);

      const result = await productService.createProduct(input);

      expect(result).toEqual(created);
      expect(productRepository.create).toHaveBeenCalledWith(input);
    });

    it('rechaza datos inválidos sin llamar al repositorio', async () => {
      await expect(
        productService.createProduct({ name: '', price: -1 })
      ).rejects.toMatchObject({ statusCode: 400 });

      expect(productRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('updateProduct', () => {
    it('actualiza cuando el producto existe y los datos son válidos', async () => {
      productRepository.findById.mockResolvedValue({ id: '1', name: 'Laptop' });
      const updated = { id: '1', name: 'Laptop', price: 1800 };
      productRepository.update.mockResolvedValue(updated);

      const result = await productService.updateProduct('1', { price: 1800 });

      expect(result).toEqual(updated);
      expect(productRepository.update).toHaveBeenCalledWith('1', { price: 1800 });
    });

    it('lanza 404 si el producto a actualizar no existe', async () => {
      productRepository.findById.mockResolvedValue(null);

      await expect(
        productService.updateProduct('no-existe', { price: 10 })
      ).rejects.toMatchObject({ statusCode: 404 });

      expect(productRepository.update).not.toHaveBeenCalled();
    });
  });

  describe('deleteProduct', () => {
    it('elimina el producto cuando existe', async () => {
      productRepository.findById.mockResolvedValue({ id: '1', name: 'Laptop' });
      productRepository.remove.mockResolvedValue(true);

      const result = await productService.deleteProduct('1');

      expect(result).toBe(true);
      expect(productRepository.remove).toHaveBeenCalledWith('1');
    });

    it('lanza 404 si el producto a eliminar no existe', async () => {
      productRepository.findById.mockResolvedValue(null);

      await expect(productService.deleteProduct('no-existe')).rejects.toMatchObject({
        statusCode: 404,
      });
      expect(productRepository.remove).not.toHaveBeenCalled();
    });
  });
});

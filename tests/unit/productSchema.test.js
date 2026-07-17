import { describe, it, expect } from 'vitest';
import { validateProduct } from '../../src/models/productSchema.js';

/**
 * NIVEL 1: Pruebas unitarias "clásicas".
 * Prueban una función pura, sin dependencias externas ni mocks.
 */
describe('validateProduct', () => {
  it('valida correctamente un producto completo y válido', () => {
    const result = validateProduct({
      name: 'Laptop',
      price: 1500,
      stock: 10,
      category: 'Electrónica',
    });

    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('rechaza un producto sin nombre', () => {
    const result = validateProduct({ price: 100, stock: 5 });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('El nombre es requerido y debe ser un texto no vacío');
  });

  it('rechaza un precio negativo o cero', () => {
    const result = validateProduct({ name: 'Mouse', price: 0, stock: 5 });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('El precio debe ser mayor a 0');
  });

  it('rechaza un stock negativo', () => {
    const result = validateProduct({ name: 'Teclado', price: 50, stock: -3 });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('El stock no puede ser negativo');
  });

  it('rechaza un stock no entero', () => {
    const result = validateProduct({ name: 'Monitor', price: 300, stock: 2.5 });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('El stock es requerido y debe ser un número entero');
  });

  it('acumula múltiples errores a la vez', () => {
    const result = validateProduct({ price: -10, stock: -1 });

    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(1);
  });

  it('permite validación parcial (para actualizaciones tipo PATCH)', () => {
    const result = validateProduct({ price: 200 }, { partial: true });

    // Solo valida los campos presentes; "name" y "stock" no se exigen
    expect(result.valid).toBe(true);
  });

  it('rechaza una categoría que no sea texto', () => {
    const result = validateProduct({
      name: 'Silla',
      price: 80,
      stock: 4,
      category: 123,
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('La categoría debe ser un texto');
  });
});

/**
 * Validación de productos. Son funciones puras (sin dependencias externas),
 * ideales para pruebas unitarias "clásicas" sin necesidad de mocks.
 */

const MAX_NAME_LENGTH = 100;

export function validateProduct(product, { partial = false } = {}) {
  const errors = [];

  if (!product || typeof product !== 'object') {
    return { valid: false, errors: ['El producto debe ser un objeto'] };
  }

  const { name, price, stock, category } = product;

  if (!partial || name !== undefined) {
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      errors.push('El nombre es requerido y debe ser un texto no vacío');
    } else if (name.length > MAX_NAME_LENGTH) {
      errors.push(`El nombre no puede exceder ${MAX_NAME_LENGTH} caracteres`);
    }
  }

  if (!partial || price !== undefined) {
    if (price === undefined || price === null || typeof price !== 'number' || Number.isNaN(price)) {
      errors.push('El precio es requerido y debe ser numérico');
    } else if (price <= 0) {
      errors.push('El precio debe ser mayor a 0');
    }
  }

  if (!partial || stock !== undefined) {
    if (stock === undefined || stock === null || !Number.isInteger(stock)) {
      errors.push('El stock es requerido y debe ser un número entero');
    } else if (stock < 0) {
      errors.push('El stock no puede ser negativo');
    }
  }

  if (category !== undefined && typeof category !== 'string') {
    errors.push('La categoría debe ser un texto');
  }

  return { valid: errors.length === 0, errors };
}

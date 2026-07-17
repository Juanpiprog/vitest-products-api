import * as productRepository from '../repositories/productRepository.js';
import { validateProduct } from '../models/productSchema.js';

function notFoundError() {
  const err = new Error('Producto no encontrado');
  err.statusCode = 404;
  return err;
}

function validationError(errors) {
  const err = new Error('Datos de producto inválidos');
  err.statusCode = 400;
  err.details = errors;
  return err;
}

export async function getAllProducts() {
  return productRepository.findAll();
}

export async function getProductById(id) {
  if (!id) {
    const err = new Error('El ID es requerido');
    err.statusCode = 400;
    throw err;
  }

  const product = await productRepository.findById(id);
  if (!product) throw notFoundError();
  return product;
}

export async function createProduct(productData) {
  const { valid, errors } = validateProduct(productData);
  if (!valid) throw validationError(errors);

  return productRepository.create(productData);
}

export async function updateProduct(id, productData) {
  await getProductById(id); // lanza 404 si no existe

  const { valid, errors } = validateProduct(productData, { partial: true });
  if (!valid) throw validationError(errors);

  return productRepository.update(id, productData);
}

export async function deleteProduct(id) {
  await getProductById(id); // lanza 404 si no existe
  return productRepository.remove(id);
}

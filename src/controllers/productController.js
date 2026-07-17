import * as productService from '../services/productService.js';

function handleError(res, error) {
  const statusCode = error.statusCode || 500;
  const body = { message: error.message || 'Error interno del servidor' };
  if (error.details) body.details = error.details;
  return res.status(statusCode).json(body);
}

export async function getAllProducts(req, res) {
  try {
    const products = await productService.getAllProducts();
    res.status(200).json(products);
  } catch (error) {
    handleError(res, error);
  }
}

export async function getProductById(req, res) {
  try {
    const product = await productService.getProductById(req.params.id);
    res.status(200).json(product);
  } catch (error) {
    handleError(res, error);
  }
}

export async function createProduct(req, res) {
  try {
    const product = await productService.createProduct(req.body);
    res.status(201).json(product);
  } catch (error) {
    handleError(res, error);
  }
}

export async function updateProduct(req, res) {
  try {
    const product = await productService.updateProduct(req.params.id, req.body);
    res.status(200).json(product);
  } catch (error) {
    handleError(res, error);
  }
}

export async function deleteProduct(req, res) {
  try {
    await productService.deleteProduct(req.params.id);
    res.status(204).send();
  } catch (error) {
    handleError(res, error);
  }
}

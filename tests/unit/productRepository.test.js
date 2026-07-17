import { describe, it, expect, vi, beforeEach } from 'vitest';

/**
 * NIVEL 2b: Mock de una librería externa (Supabase).
 * Aquí mockeamos el cliente de Supabase para probar productRepository
 * de forma aislada, simulando su API encadenable (.from().select()...).
 */
const mockSupabase = {
  from: vi.fn(),
};

vi.mock('../../src/config/supabaseClient.js', () => ({
  get supabase() {
    return mockSupabase;
  },
}));

import * as productRepository from '../../src/repositories/productRepository.js';

// Helper para construir un query builder encadenable que simula Supabase
function buildQueryChain(finalResult) {
  const chain = {
    select: vi.fn(() => chain),
    eq: vi.fn(() => chain),
    single: vi.fn(() => Promise.resolve(finalResult)),
    insert: vi.fn(() => chain),
    update: vi.fn(() => chain),
    delete: vi.fn(() => Promise.resolve(finalResult)),
    then: (resolve) => resolve(finalResult), // permite `await chain` directamente
  };
  return chain;
}

describe('productRepository', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('findAll retorna datos cuando Supabase responde sin error', async () => {
    const chain = buildQueryChain({ data: [{ id: '1', name: 'Laptop' }], error: null });
    mockSupabase.from.mockReturnValue(chain);

    const result = await productRepository.findAll();

    expect(mockSupabase.from).toHaveBeenCalledWith('products');
    expect(result).toEqual([{ id: '1', name: 'Laptop' }]);
  });

  it('findAll lanza un error cuando Supabase responde con error', async () => {
    const chain = buildQueryChain({ data: null, error: { message: 'Fallo de conexión' } });
    mockSupabase.from.mockReturnValue(chain);

    await expect(productRepository.findAll()).rejects.toThrow('Fallo de conexión');
  });

  it('findById retorna null cuando Supabase no encuentra la fila', async () => {
    const chain = buildQueryChain({ data: null, error: { message: 'No rows found' } });
    mockSupabase.from.mockReturnValue(chain);

    const result = await productRepository.findById('no-existe');

    expect(result).toBeNull();
  });

  it('create inserta y retorna el producto creado', async () => {
    const newProduct = { name: 'Mouse', price: 50, stock: 20 };
    const created = { id: '2', ...newProduct };
    const chain = buildQueryChain({ data: created, error: null });
    mockSupabase.from.mockReturnValue(chain);

    const result = await productRepository.create(newProduct);

    expect(chain.insert).toHaveBeenCalledWith(newProduct);
    expect(result).toEqual(created);
  });
});

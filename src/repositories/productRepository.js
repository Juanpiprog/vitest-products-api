import { supabase } from '../config/supabaseClient.js';

const TABLE = 'products';

export async function findAll() {
  const { data, error } = await supabase.from(TABLE).select('*');
  if (error) throw new Error(error.message);
  return data;
}

export async function findById(id) {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .eq('id', id)
    .single();

  // Supabase devuelve error cuando no hay filas (PGRST116); lo tratamos como "no encontrado"
  if (error) return null;
  return data;
}

export async function create(productData) {
  const { data, error } = await supabase
    .from(TABLE)
    .insert(productData)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function update(id, productData) {
  const { data, error } = await supabase
    .from(TABLE)
    .update(productData)
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function remove(id) {
  const { error } = await supabase.from(TABLE).delete().eq('id', id);
  if (error) throw new Error(error.message);
  return true;
}

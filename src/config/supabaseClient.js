import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseKey = process.env.SUPABASE_KEY || 'placeholder-key';

// Este cliente se usa en producción/desarrollo real.
// En las pruebas, el repositorio se mockea directamente,
// por lo que nunca se realiza una conexión real durante los tests.
export const supabase = createClient(supabaseUrl, supabaseKey);

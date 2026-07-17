-- =========================================================
-- seed.sql
-- Datos de ejemplo para probar manualmente la API.
-- Ejecutar en el SQL Editor de Supabase DESPUÉS de schema.sql
-- =========================================================

insert into public.products (name, price, stock, category) values
  ('Laptop 14" 16GB RAM',        4200.00, 12, 'Electrónica'),
  ('Mouse inalámbrico',            85.50, 50, 'Electrónica'),
  ('Teclado mecánico',            320.00, 25, 'Electrónica'),
  ('Silla ergonómica',            950.00,  8, 'Muebles'),
  ('Escritorio ajustable',       1800.00,  5, 'Muebles'),
  ('Cuaderno universitario',       12.00, 200, 'Papelería'),
  ('Set de bolígrafos',            18.90, 150, 'Papelería');

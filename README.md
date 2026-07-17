# Vitest Products API

![Tests](https://github.com/<usuario>/<repo>/actions/workflows/tests.yml/badge.svg)

Proyecto de ejemplo para aprender **pruebas automatizadas con Vitest** sobre una API REST CRUD de productos construida con **Express** y **Supabase**, con **integración continua (CI)** vía **GitHub Actions**.

## Objetivo pedagógico

El proyecto está organizado en capas para poder mostrar distintos niveles de pruebas:

```
src/
  config/supabaseClient.js     -> Cliente de Supabase (frontera con la BD)
  models/productSchema.js      -> Validación (funciones puras)
  repositories/productRepository.js  -> Acceso a datos (usa Supabase)
  services/productService.js   -> Lógica de negocio (usa el repositorio)
  controllers/productController.js   -> Capa HTTP
  routes/productRoutes.js
  app.js                       -> App Express (sin levantar servidor, ideal para tests)
  server.js                    -> Punto de entrada real
```

### Niveles de prueba (carpeta `tests/`)

| Archivo | Tipo | Qué demuestra |
|---|---|---|
| `unit/productSchema.test.js` | Unitaria pura | Función sin dependencias, sin mocks |
| `unit/productService.test.js` | Unitaria con mocks | `vi.mock` de un módulo propio (el repositorio) para aislar la lógica de negocio |
| `unit/productRepository.test.js` | Unitaria con mocks | `vi.mock` de una librería externa (Supabase), simulando su API encadenable |
| `integration/productRoutes.test.js` | Integración | `supertest` contra la app Express real (rutas + controlador + servicio), mockeando solo la frontera con la BD |

Esta progresión (pura → mock de módulo propio → mock de librería externa → integración HTTP) es ideal para mostrar en clase cómo se aísla cada capa y por qué.

## Instalación

```bash
npm install
cp .env.example .env
# completa SUPABASE_URL y SUPABASE_KEY en .env
```

## Base de datos (Supabase)

La carpeta `sql/` contiene los scripts para crear la tabla en tu proyecto Supabase:

- `sql/schema.sql` → crea la tabla `products` (con `id` uuid, `name`, `price`, `stock`, `category`, `created_at`, `updated_at`), un trigger que actualiza `updated_at` automáticamente, y una política de RLS abierta pensada para este proyecto de aprendizaje.
- `sql/seed.sql` → inserta productos de ejemplo (opcional).

**Nota:** en Supabase la "base de datos" ya existe apenas creas el proyecto (es una instancia Postgres). Estos scripts solo crean la tabla dentro de esa base de datos; no hace falta (ni se puede) crear la base de datos por separado.

Pasos:
1. Crea un proyecto en https://app.supabase.com (o usa uno existente).
2. Ve a **SQL Editor → New query**.
3. Pega el contenido de `sql/schema.sql` y ejecuta (`Run`).
4. Opcional: pega y ejecuta `sql/seed.sql` para tener datos de prueba.
5. Copia la **Project URL** y la **anon/service_role key** desde **Settings → API** hacia tu `.env` (`SUPABASE_URL`, `SUPABASE_KEY`).

Si prefieres el CLI de Supabase en vez del SQL Editor:
```bash
supabase login
supabase link --project-ref <tu-project-ref>
supabase db push   # aplica migraciones si copias schema.sql a supabase/migrations/
```

## Ejecutar el servidor

```bash
npm start        # producción
npm run dev       # con --watch
```

## Ejecutar las pruebas

```bash
npm test              # corre todos los tests una vez
npm run test:watch    # modo watch
npm run test:coverage # con reporte de cobertura (v8)
npm run test:ui       # interfaz visual de Vitest
```

Los tests **no requieren conexión real a Supabase**: el repositorio y/o el cliente de Supabase se mockean, por lo que corren rápido y de forma determinista.

## Integración real contra Supabase (opcional, avanzado)

Si quieres una prueba de integración end-to-end de verdad (sin mocks), puedes:
1. Crear un proyecto de Supabase de pruebas.
2. Apuntar `.env` a ese proyecto.
3. Crear un archivo `tests/integration/productRoutes.e2e.test.js` que **no** mockee `productRepository`, y correrlo por separado (por ejemplo con un script `test:e2e`), limpiando la tabla antes/después de cada test con `beforeEach`/`afterEach`.

## Integración continua (GitHub Actions)

El workflow `.github/workflows/tests.yml` corre automáticamente en cada `push` y `pull request` a `main`/`master`:

1. Hace checkout del repositorio.
2. Configura Node.js en dos versiones (`18.x` y `20.x`) usando una matriz, para verificar compatibilidad.
3. Instala dependencias con `npm ci` (requiere `package-lock.json`, ya incluido).
4. Corre `npm run test:coverage`.
5. Sube el reporte de cobertura como artefacto descargable desde la pestaña **Actions** de GitHub.

No necesita credenciales reales de Supabase: como los tests mockean el repositorio/cliente, el workflow define `SUPABASE_URL` y `SUPABASE_KEY` como valores *placeholder* solo para que el cliente se inicialice sin errores.

**Para activarlo:**
1. Sube el proyecto a un repositorio de GitHub (asegúrate de incluir `package-lock.json` y la carpeta `.github/`).
2. Reemplaza `<usuario>/<repo>` en el badge de arriba por tu usuario y repositorio.
3. Cualquier `push` o PR disparará el workflow automáticamente; puedes ver el resultado en la pestaña **Actions**.

Si en el futuro agregas un test de integración real contra Supabase (`test:e2e`), puedes añadir un segundo job en este workflow que use `secrets.SUPABASE_URL` y `secrets.SUPABASE_KEY` configurados en **Settings → Secrets and variables → Actions** del repositorio.

## Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/products` | Lista todos los productos |
| GET | `/api/products/:id` | Obtiene un producto por ID |
| POST | `/api/products` | Crea un producto |
| PUT | `/api/products/:id` | Actualiza un producto (parcial) |
| DELETE | `/api/products/:id` | Elimina un producto |

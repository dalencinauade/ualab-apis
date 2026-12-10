# UALab — Backend

API REST de UALab, construida con Express 5 y **MongoDB** a través de Mongoose.

## Estructura

```
backend/
├─ src/
│  ├─ app.js              # Configuración de Express y montaje de rutas
│  ├─ index.js            # Punto de entrada (conexión a DB + listen)
│  ├─ config/             # Conexión a MongoDB
│  ├─ routes/             # Definición de endpoints
│  ├─ controllers/        # Lógica de request/response
│  ├─ repositories/       # Acceso a datos (implementaciones Mongo)
│  ├─ models/             # Esquemas Mongoose
│  ├─ services/           # Búsqueda y consultas de productos
│  ├─ middlewares/        # Auth, uploads, rate limit, manejo de errores
│  └─ utils/              # Seed, mailer, validaciones, serializers
├─ test/                  # Suites de Vitest + Supertest
├─ vitest.config.js
└─ .env.example
```

Los controllers no conocen el motor de base de datos: sólo hablan con los repositorios (`*Repository.js`), que encapsulan las consultas Mongoose.

## Variables de entorno

Copiar `.env.example` a `.env` y completar los valores.

| Variable | Descripción |
| --- | --- |
| `DATABASE` | URI de conexión de MongoDB (Atlas o local) |
| `HOST`, `PORT` | Escucha del servidor (por defecto `127.0.0.1:33000`) |
| `JWT_SECRET`, `RESET_SECRET` | Secretos de autenticación |
| `CORS_ORIGIN` | Orígenes permitidos, separados por coma |
| `SITE_URL` | URL para el link de recuperación de contraseña |
| `UPLOAD_DIR` | Directorio de imágenes (por defecto `img`) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | Envío de mails |
| `INQUIRY_RATE_LIMIT_*`, `AUTH_RATE_LIMIT_*` | Límites de peticiones |

> Las rutas relativas (`UPLOAD_DIR`) se resuelven contra el directorio desde el que se ejecuta el backend. Al usar los scripts del monorepo, ese directorio es `backend/`.

## Base de datos

El backend se conecta a MongoDB usando `process.env.DATABASE`. Para Atlas:

1. Crear un cluster (el plan gratuito M0 alcanza).
2. Crear un usuario de base de datos y habilitá el acceso desde tu IP.
3. Copiar la cadena de conexión en `DATABASE`.
4. Ejecutar `npm run seed` para cargar los datos iniciales.

El seed es idempotente: limpia las colecciones (`products`, `productvariants`, `categories`, `discounts`, `inquiries`, `users`) y las vuelve a crear.

## Scripts

Desde la raíz del monorepo:

```bash
npm run dev:backend   # nodemon
npm start             # producción
npm test              # tests
npm run seed          # datos de ejemplo
```

O dentro de `backend/`:

```bash
npm run dev
npm run start
npm run test
npm run seed
```

## Endpoints

Todos los endpoints cuelgan de `/api`:

| Prefijo | Recursos |
| --- | --- |
| `/api/auth` | Login, logout, recuperación de contraseña |
| `/api/users` | Usuarios del panel |
| `/api/categories` | Categorías y árbol de categorías |
| `/api/products` | Productos, variantes, destacados y búsqueda |
| `/api/discounts` | Descuentos |
| `/api/store-info` | Información pública de la tienda |
| `/api/inquiries` | Consultas de clientes |

Las imágenes subidas se sirven desde `/uploads`.

## Testing

```bash
npm test          # corrida única
npm run test:watch
```

Las suites de testing levantan un MongoDB en memoria con `mongodb-memory-server` (replica set de un nodo para habilitar transacciones) y fuerzan `NODE_ENV=test`. No requieren Atlas, Docker ni una instalación local de MongoDB.

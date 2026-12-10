# UALab: Plataforma web para comercios de insumos de laboratorio

UALab es un sitio que comercializa productos para la industria farmacéutica y de laboratorios. El target principal de este sitio son laboratorios farmacéuticos, de investigación (como universidades) pero también sirve a clientes finales. Como ejemplos de productos tenemos desde consumibles como guantes, tubos de ensayo, etc. hasta equipos más avanzados, como agitadores, mezcladores, micropipetas electrónicas, entre otros elementos.

El sitio web cuenta con un **catálogo público** y un **panel de administración**.

Desarrollado como Trabajo Práctico Obligatorio de la materia **Aplicaciones Interactivas** (UADE), 2do cuatrimestre de 2026, por el Grupo 10.

## Características

**Sitio público (visitantes)**
- Catálogo de productos con imágenes, precios, stock y descuentos.
- Búsqueda en tiempo real y filtros por categoría, precio, disponibilidad y destacados.
- Ficha de producto con galería, variantes de un producto (como presentaciones en tamaños distintos) y precio final con posibilidad de añadirles descuentos.
- Formulario de contacto y de cotización por producto (con envío de email).
- Información institucional (dirección, teléfono, horarios, redes sociales, logo).
- Sección de "Novedades" y "Destacados" en el inicio.
- Recuperación de contraseña por email.

**Panel de administración (sólo para usuarios registrados como administradores) **
- Dashboard con métricas (productos, categorías, en promoción, consultas).
- ABM de productos (con subida de imágenes por archivo, variantes, descuentos y estado de novedad).
- ABM de categorías (jerárquicas).
- Sistema de descuentos/promociones (porcentaje o monto, con vigencia).
- Bandeja de consultas y cotizaciones (con historial de seguimiento comentado y diversos estados).
- Datos institucionales editables
- ABM de administradores (nombre, apellido, teléfono, email y contraseña).

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS v4, React Router, lucide-react |
| Backend | Node.js, Express 5 |
| Base de datos | MongoDB (Atlas) + Mongoose |
| Auth | JWT (cookie httpOnly) + bcrypt |
| Email | Nodemailer (con fallback a consola si no hay SMTP) |
| Búsqueda | MiniSearch (índice en memoria) |
| Subida de archivos | Multer |
| Anti-bots | Google reCAPTCHA v2 con checkbox (login, recupero de contraseña y formularios de consulta) |
| Testing | Vitest + Supertest + mongodb-memory-server |

## Estructura del repositorio

```
.
├── backend/            # API REST (Express + Mongoose)
│   └── src/
│       ├── config/     # conexión a DB y validación de entorno
│       ├── controllers/# lógica HTTP
│       ├── middlewares/# auth, upload, rate limit, error handler
│       ├── models/     # esquemas Mongoose
│       ├── repositories# acceso a datos
│       ├── routes/     # definición de endpoints
│       ├── services/   # búsqueda y consultas
│       └── utils/      # serializers, validators, messages, mailer, seed
├── frontend/           # SPA React
│   └── src/
│       ├── api/        # cliente HTTP
│       ├── components/ # componentes reutilizables
│       ├── context/    # Auth, StoreInfo, Toast
│       ├── hooks/      # hooks propios
│       ├── pages/      # públicas y de administración
│       ├── routes/     # React Router
│       └── utils/      # formatos, imágenes, validación, precios y mensajes
└── docs/               # documentación técnica y manual de usuario
```

### Utilidades compartidas

Para evitar duplicar lógica entre pantallas y componentes, el código transversal se concentra en módulos reutilizables:

**Frontend** (`frontend/src/utils/`)
- `format.js`: moneda en dólares estadounidenses (símbolo `$`, miles con punto, decimales con coma y siempre dos decimales) y fechas (dd/mm/aaaa, fecha y hora), con formateadores creados una sola vez.
- `images.js`: `resolveImageUrl` normaliza las rutas de imágenes locales (`/uploads/`) y respeta las URLs absolutas.
- `validation.js`: `isValidEmail` centraliza la validación de correo de los formularios.
- `pricing.js`: `applyDiscount` calcula el precio final y la etiqueta del descuento (porcentaje o monto).
- `messages.js`: mensajes compartidos de la interfaz, como la verificación de reCAPTCHA.

**Backend** (`backend/src/utils/`)
- `messages.js`: mensajes de error reutilizados entre controllers (por ejemplo, la validación de reCAPTCHA).

## Requisitos previos

- Node.js 20 o superior (desarrollado sobre Node 24).
- npm 10 o superior.
- MongoDB: una base de datos en **MongoDB Atlas** (o un MongoDB local a configurar).

## Instalación y ejecución

### 1. Clonar e instalar dependencias

```bash
npm install
```

El proyecto es un **monorepo** con workspaces (`backend` y `frontend`); el comando anterior instala ambos.

### 2. Configurar variables de entorno

Copiar el archivo de ejemplo en cada carpeta:

```bash
# Backend
cp backend/.env.example backend/.env
# Frontend (opcional, solo si la API está en otro host)
cp frontend/.env.example frontend/.env
```

Luego editar `backend/.env` (ver tabla de variables más abajo). Como mínimo hay que definir:

- `DATABASE`: URI de MongoDB.
- `JWT_SECRET`: secreto para firmar los tokens.

### 3. Cargar datos de ejemplo (seed)

El proyecto ya debió proveerse con un .env enviado por separado en el email de entrega donde se apunta a una base de datos en MongoDB Atlas, con productos, usuarios y demás información precargada.

De todas formas, si se quiere probar en un MongoDB local se proveen los datos.

### 4. Levantar el proyecto

```bash
npm run dev
```

Esto levanta en paralelo:
- API en `http://127.0.0.1:33000`.
- Frontend (Vite) en `http://localhost:5173` (con proxy a la API).

Para producción:

```bash
npm run build   # compila el frontend
npm start       # levanta la API
```

## Scripts

| Comando | Descripción |
|---|---|
| `npm run dev` | Levanta backend + frontend en desarrollo |
| `npm run dev:backend` | Solo el backend (nodemon) |
| `npm run dev:frontend` | Solo el frontend (Vite) |
| `npm run build` | Compila el frontend |
| `npm start` | Levanta el backend en producción |
| `npm test` | Corre la suite de tests del backend |

## Variables de entorno (backend)

| Variable | Descripción | Ejemplo |
|---|---|---|
| `SITE_URL` | URL base del frontend para enlaces en emails (en producción, URL pública del frontend) | `http://localhost:5173` |
| `DATABASE` | URI de MongoDB (obligatoria) | `mongodb+srv://user:pass@cluster/db` |
| `CORS_ORIGIN` | Orígenes permitidos (separados por coma) | `http://localhost:5173` |
| `COOKIE_SAME_SITE` | Política SameSite de la cookie (`lax` / `none`) | `lax` |
| `TRUST_PROXY` | Confiar en X-Forwarded-For (detrás de proxy) | `false` |
| `HOST` / `PORT` | Host y puerto del servidor | `127.0.0.1` / `33000` |
| `JWT_SECRET` | Secreto para firmar tokens (obligatoria) | *(valor propio)* |
| `RESET_SECRET` | Secreto para tokens de recuperación (opcional) | *(valor propio)* |
| `RECAPTCHA_SECRET` | Secret de reCAPTCHA v2 (si está vacío, se desactiva la verificación) | *(valor propio)* |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` | SMTP para envío de emails (opcional) | - |
| `MAIL_FROM` | Remitente de los emails | `no-reply@tienda.com` |
| `UPLOAD_DIR` | Carpeta de archivos subidos | `img/` |
| `CONTACT_EMAIL` | Destino de las consultas (si no hay email de tienda) | - |
| `INQUIRY_RATE_LIMIT_MAX` / `..._WINDOW_MS` | Límite del formulario de consultas | `5` / `900000` |
| `AUTH_RATE_LIMIT_MAX` / `..._WINDOW_MS` | Límite de login/recuperación | `10` / `900000` |

> Si no se configuran las variables SMTP, el envío de emails se **simula por consola** (útil para desarrollo y demo).
> Si no se configura el secreto de Google Recaptcha, se omitirá la comprobación.

## Variables de entorno (frontend)

| Variable | Descripción |
|---|---|
| `VITE_API_URL` | URL base de la API. Vacío = usar el proxy de Vite en desarrollo. |
| `VITE_RECAPTCHA_SITE_KEY` | Clave de sitio de reCAPTCHA v2 (pública). Si está vacía, el captcha no se muestra. |

> La clave de sitio de reCAPTCHA es pública (se expone en el navegador). La clave **secreta** (`RECAPTCHA_SECRET`) vive solo en el backend.

## Testing

```bash
npm test
```

La suite del backend usa **Vitest**, **Supertest** y **mongodb-memory-server** (replica set de un nodo para probar transacciones). Actualmente: **104 tests** en **11 suites**.

## Documentación

- `docs/01-Documentación-Backend.docx`: arquitectura, decisiones de diseño, endpoints, modelo de datos.
- `docs/02-Documentación-Frontend.docx`: estructura, navegación, manejo de estado.
- `docs/03-Manual-De-Usuario.docx`: guía de uso del sitio.
- `docs/diagramas/`: diagramas en PlantUML

## Licencia

Proyecto académico. Uso educativo.

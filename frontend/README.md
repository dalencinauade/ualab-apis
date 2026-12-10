# UALab — Frontend

SPA de UALab construida con React 19, Vite, Tailwind CSS 4 y React Router 7.

Incluye dos áreas:

- **Tienda pública:** home, catálogo, detalle de producto, búsqueda en vivo, contacto, nosotros y autenticación (login y recuperación de contraseña).
- **Panel de administración** (`/admin`, protegido): dashboard, productos, categorías, consultas, datos de la tienda y usuarios.

## Estructura

```
frontend/
├─ public/               # Assets estáticos
├─ src/
│  ├─ api/client.js      # Cliente HTTP (fetch + cookies)
│  ├─ components/        # Componentes por dominio (layout, products, inquiries, common)
│  ├─ context/           # Auth, StoreInfo y Toast
│  ├─ pages/             # Páginas públicas y de administración
│  ├─ routes/            # Definición de rutas y ProtectedRoute
│  ├─ App.jsx
│  ├─ main.jsx
│  └─ index.css
├─ index.html
├─ vite.config.js
└─ .env.example
```

## Variables de entorno

| Variable | Descripción |
| --- | --- |
| `VITE_API_URL` | URL base de la API. Vacío = usar el proxy de Vite |

```bash
cp .env.example .env
```

En desarrollo, `vite.config.js` proxea `/api` y `/uploads` a `http://127.0.0.1:33000`, por lo que no hace falta definir `VITE_API_URL`. En producción, apuntala a la URL pública del backend.

## Scripts

Desde la raíz del monorepo:

```bash
npm run dev:frontend
npm run build
npm run lint
```

O dentro de `frontend/`:

```bash
npm run dev
npm run build
npm run preview
npm run lint
```

El build de producción se genera en `frontend/dist`.

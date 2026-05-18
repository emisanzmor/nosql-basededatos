# MovieStream MongoDB

Migración de la base relacional Oracle MovieStream a MongoDB (documental), con un CRUD web sobre películas y géneros.

**Actividad 4 — TC3005B.107 · Emiliano Sánchez Moreno**

## Stack
- Node.js 22 + Express
- EJS (server-side rendering)
- MongoDB Atlas (M0 free tier)
- Deploy: Vercel

## Estructura

```
app.js               # Express app
db.js                # Singleton de conexión Mongo
seed.js              # Carga 25 películas, 25 géneros, 15 actores, 15 usuarios
routes/              # movies.js, genres.js (CRUD)
views/               # plantillas EJS
public/style.css     # estilos
MODEL.md             # justificación del modelo documental
REFLECTION.md        # preguntas de reflexión
```

## Setup local

```bash
git clone <repo>
cd moviestream-mongo
npm install
cp .env.example .env  # llenar MONGODB_URI
node seed.js          # poblar Atlas con datos
node app.js           # http://localhost:3000
```

## Variables de entorno

```
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB=moviestream
PORT=3000
```

## CRUD implementado

- **Movies** (`/movies`): listar con filtros (título, género), crear, ver, editar, borrar
- **Genres** (`/genres`): listar con conteo via `$lookup`, crear, renombrar (propaga a movies), borrar (bloqueado si está en uso)

## Modelo de datos

Ver [MODEL.md](MODEL.md). 4 colecciones: `movies`, `genres`, `actors`, `users`.

## Deploy

URL pública: **https://nosql-basededatos.vercel.app/movies**

## Reflexión

Ver [REFLECTION.md](REFLECTION.md).

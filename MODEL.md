# Modelo de datos MongoDB — MovieStream

## De relacional a documental

El esquema Oracle original tenía 12 tablas normalizadas (MOVIE, GENRE, MOVIE_GENRE, CUSTOMER, CUSTSALES, etc.). Para MongoDB lo reducimos a **4 colecciones** aprovechando documentos embebidos donde las relaciones son fuertes y referencias donde las entidades viven por sí solas.

## Colecciones

### 1. `genres` (maestra, referenciada)
```json
{ "_id": ObjectId("..."), "name": "Action" }
```
Es la fuente de verdad de los géneros. Pocos documentos (~25), cambian poco.

### 2. `movies` (embebe géneros + cast)
```json
{
  "_id": ObjectId("..."),
  "title": "Avengers: Endgame",
  "year": 2019,
  "runtime": 181,
  "list_price": 19.99,
  "summary": "After Thanos wipes out half of all life...",
  "genres": [
    { "_id": ObjectId("..."), "name": "Action" },
    { "_id": ObjectId("..."), "name": "Sci-Fi" }
  ],
  "cast": ["Robert Downey Jr.", "Chris Evans"],
  "studios": ["Marvel Studios"],
  "created_at": ISODate("..."),
  "updated_at": ISODate("...")
}
```
- **Géneros embebidos como `{_id, name}`**: optimiza lecturas (no hace falta `$lookup` para mostrar el catálogo). Mantenemos `_id` para integridad referencial y `name` para denormalizar el render.
- **Cast como array de strings**: el reparto rara vez se reusa en queries complejas; un array plano es suficiente. Si necesitamos bios, está en `actors`.

### 3. `actors` (catálogo separado)
```json
{ "_id": ObjectId("..."), "name": "Robert Downey Jr.", "born": 1965, "bio": "..." }
```
Separado de movies porque tiene atributos propios (biografía, año de nacimiento) que no quieres duplicar en cada película.

### 4. `users` (embebe historial de visualizaciones)
```json
{
  "_id": ObjectId("..."),
  "name": "Ana García",
  "email": "ana@example.com",
  "segment": "premium",
  "watch_history": [
    { "movie_id": ObjectId("..."), "title": "Inception", "rating": 5, "viewed_at": ISODate("...") }
  ]
}
```
- **Watch history embebida**: las visualizaciones de un usuario siempre se consultan junto al usuario, casi nunca de forma global. Embeber evita joins y mantiene afinidad de datos.
- Si un usuario tuviera millones de vistas convendría extraerla; con decenas, embeber gana.

## Decisiones de diseño

| Relación | Decisión | Razón |
|---|---|---|
| Movie ↔ Genre | Embed `{_id, name}` en movie | Lectura frecuente, baja cardinalidad; el `_id` permite renombrar consistentemente |
| Movie ↔ Actor (cast) | Embed nombres en movie | Cast es lista corta y se muestra junto a la película |
| Actor (catálogo) | Colección separada | Atributos propios reutilizables |
| User ↔ Movie (watch) | Embed en user | Acceso siempre desde el usuario; tamaño acotado |

## Trade-off de denormalización

Al embeber `name` del género dentro de `movies`, un rename de género requiere propagar. Lo resolvemos en la ruta `PUT /genres/:id` con:

```js
db.collection('movies').updateMany(
  { 'genres._id': id },
  { $set: { 'genres.$.name': newName } }
);
```

Y bloqueamos `DELETE /genres/:id` si está en uso, contando con `countDocuments({ 'genres._id': id })`.

## Índices

- `movies`: text(title, summary), `genres._id`, `genres.name`
- `genres`: `name` único
- `users`: `email` único

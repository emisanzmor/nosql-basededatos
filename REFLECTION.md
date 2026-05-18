# Reflexión — Migración Oracle → MongoDB

## 1. ¿Qué ventajas y desventajas observaste al migrar de un modelo relacional a uno documental?

**Ventajas:**
- **Menos joins en lectura.** En Oracle, mostrar una película con sus géneros requería unir `MOVIE`, `MOVIE_GENRE` y `GENRE`. En MongoDB, los géneros viven embebidos dentro de la película, así que una sola lectura devuelve todo lo que la UI necesita.
- **Esquema flexible.** Agregar un campo como `studios` o `streaming_url` no requirió migraciones ni `ALTER TABLE`; basta con que el seed o el código empiecen a escribirlo.
- **Afinidad con la UI.** El JSON que devuelve Mongo se mapea casi directo al render de EJS, sin necesidad de DTOs o agregadores.

**Desventajas:**
- **Denormalización tiene costo.** Al embeber el nombre del género en cada película, un rename obliga a propagar con `updateMany`. En Oracle bastaba un `UPDATE` en una sola fila.
- **Integridad referencial manual.** No hay foreign keys: el código tiene que validar (ej. bloquear borrado de un género en uso) lo que Oracle hacía con un constraint.
- **Reportes ad-hoc menos cómodos.** SQL es más expresivo para agregaciones complejas que el pipeline de MongoDB, aunque `$lookup` y `$group` cubren la mayoría de casos.

## 2. ¿Qué criterios usaste para decidir entre embeber documentos y referenciarlos?

Apliqué tres preguntas a cada relación:

1. **¿Se consulta junto?** Si la UI casi siempre muestra A junto con B, embeber gana (menos round-trips). Por eso `movies.genres` y `users.watch_history` son embebidos.
2. **¿Cambia el dato embebido?** Si el dato embebido cambia rara vez, denormalizar es barato. El nombre de un género cambia poco; el cast es prácticamente inmutable.
3. **¿La cardinalidad está acotada?** Embeber solo es seguro si el array no crece sin límite. Géneros por película (≤5) y vistas por usuario (decenas, no millones) son seguros. Si un usuario tuviera 10M de vistas, la habría extraído a una colección `views` separada.

Los actores quedaron en colección aparte (`actors`) porque tienen atributos propios (bio, año de nacimiento) que no quería duplicar 25 veces.

## 3. ¿Qué aprendiste sobre el ciclo de vida de los datos al construir la app?

- **El modelo se diseña para los accesos, no para el dominio puro.** En Oracle ya había una "verdad" normalizada; en MongoDB tuve que pensar primero "qué consulta la pantalla" y mover el esquema hacia eso.
- **La consistencia eventual es real, incluso a esta escala.** El rename de género que propaga vía `updateMany` no es atómico con la actualización del género en sí. Para esta app es aceptable; en sistemas con escrituras concurrentes habría que usar transacciones de Mongo o un patrón de outbox.
- **Los índices importan desde el día uno.** Sin un índice en `genres.name` el filtro por género hace collection scan; con tres líneas de `createIndex` en el seed la app sigue siendo rápida aunque crezcan los datos.
- **Atlas + serverless cambia el deploy.** Mongo en la nube + Vercel hace que no tenga que administrar nada de infra: el "deploy" es un `git push`, y la base ya está accesible desde cualquier lugar.

# Reflexión

## 1. Volviendo a empezar

Hubiera sacado los actores a su propia colección desde el inicio en vez de dejar solo nombres en el array `cast` de la película. Cuando quise mostrar la bio de un actor me di cuenta que tenía el nombre repetido en muchas peliculas y no había forma de ligarlo bien sin hacer match por string.

## 2. La conversación con tu modelo

Para renombrar un género tuve que actualizar la colección `genres` y además correr un `updateMany` en `movies` para cambiar el nombre embebido. En SQL eso era un solo UPDATE por la FK. Fue debido a cómo modelé yo (denormalicé el nombre); si solo guardaba el `_id` no pasaba, pero entonces cada listado pedía un `$lookup`.

## 3. La pregunta honesta

Depende. Para mostrar el catálogo y el historial de usuarios MongoDB fue mejor porque todo viene en un solo documento. Pero para los reportes de ventas y reparto que ya tenía Oracle con joins, lo relacional era más cómodo, así que en este dominio diría que es un empate y elegiría según la pantalla que toque construir.

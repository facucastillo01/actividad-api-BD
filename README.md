# Actividad APIs y Postman - SoundWave

## Descripción

En esta actividad trabajé sobre el backend de SoundWave utilizando Node.js, PostgreSQL y Redis. El objetivo fue implementar distintos endpoints para realizar operaciones CRUD y utilizar Redis como mecanismo de caché para optimizar las consultas al catálogo.

## Funcionamiento de la caché

Se utilizó una estrategia Cache Aside. Cuando se realiza una consulta al catálogo, primero se busca la información en Redis. Si los datos no existen en caché, se consulta PostgreSQL y el resultado se almacena temporalmente en Redis para futuras peticiones.

Para mantener la información sincronizada, cada vez que se realiza una operación de alta, modificación o baja de datos, se ejecuta una limpieza de la caché para evitar que los usuarios reciban información desactualizada.

## Endpoints implementados

### GET /api/catalogo

Obtiene el catálogo completo con paginación. Primero intenta recuperar la información desde Redis y, en caso de no encontrarla, realiza la consulta a PostgreSQL.

### POST /api/artistas

Permite crear un nuevo artista enviando los datos mediante el cuerpo de la petición.

Ejemplo:

```json
{
  "nombre": "Daft Punk",
  "biografia": "Dúo francés pionero de la música electrónica.",
  "id_genero": 2
}
```

### PUT /api/canciones/:id

Actualiza la duración de una canción existente utilizando el identificador recibido por URL.

Ejemplo:

```json
{
  "duracion_segundos": 240
}
```

Si el ID no existe, el sistema devuelve un error 404.

### DELETE /api/playlists/:id

Se implementó una baja lógica (Soft Delete) para las playlists. En lugar de eliminar físicamente el registro, se actualiza el campo `activo` a `FALSE`, permitiendo conservar el historial de datos.

## Pruebas realizadas con Postman

Se realizaron pruebas para verificar:

* Creación de artistas mediante POST.
* Actualización de canciones mediante PUT.
* Manejo de errores cuando se intenta modificar un registro inexistente.
* Baja lógica de playlists mediante DELETE.
* Correcto funcionamiento de la caché Redis después de cada operación.

## Conclusión

La actividad permitió integrar PostgreSQL y Redis dentro de una misma aplicación, implementar operaciones CRUD utilizando Express y comprender la importancia de la sincronización de datos cuando se trabaja con sistemas de caché.

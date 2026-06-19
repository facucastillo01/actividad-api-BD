import { createClient } from "redis";
import express from "express";
import { Pool } from "pg";
import cors from "cors";

const url = "redis://127.0.0.1:6379";
const app = express();

const redisClient = createClient({ url });

redisClient.on("error", (err) =>
  console.log("Error en Redis Client", err)
);

redisClient
  .connect()
  .then(() => console.log("Conectado exitosamente a Redis"));

app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: "postgres",
  host: "CN_Local",
  database: "soundwave_db",
  password: "123456",
  port: 5432,
});

// ======================
// GET /api/catalogo
// ======================
app.get("/api/catalogo", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const cacheKey = `catalogo:page:${page}:limit:${limit}`;

    const cachedData = await redisClient.get(cacheKey);

    if (cachedData) {
      console.log(`Sirviendo página ${page} desde Redis ⚡`);
      return res.json(JSON.parse(cachedData));
    }

    console.log(`Sirviendo página ${page} desde PostgreSQL (Disco)`);

    const result = await pool.query(
      "SELECT * FROM obtener_catalogo_completo() LIMIT $1 OFFSET $2",
      [limit, offset]
    );

    await redisClient.setEx(
      cacheKey,
      60,
      JSON.stringify(result.rows)
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Error interno en el servidor",
      message: err.message,
    });
  }
});

// ======================
// POST /api/artistas
// ======================
app.post("/api/artistas", async (req, res) => {
  const { nombre, biografia, id_genero } = req.body;

  try {
    const query = `
      INSERT INTO artista (nombre, biografia, id_genero)
      VALUES ($1, $2, $3)
      RETURNING *;
    `;

    const result = await pool.query(query, [
      nombre,
      biografia,
      id_genero,
    ]);

    await redisClient.flushDb();

    console.log(
      "Caché de Redis limpia tras insertar un nuevo artista."
    );

    res.status(201).json({
      mensaje: "Artista creado exitosamente",
      artista: result.rows[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Error interno al crear el artista",
    });
  }
});

// ======================
// PUT /api/canciones/:id
// ======================
app.put("/api/canciones/:id", async (req, res) => {
  const id_cancion = req.params.id;
  const { duracion_segundos } = req.body;

  try {
    const query = `
      UPDATE cancion
      SET duracion_segundos = $1
      WHERE id_cancion = $2
      RETURNING *;
    `;

    const result = await pool.query(query, [
      duracion_segundos,
      id_cancion,
    ]);

    if (result.rowCount === 0) {
      return res.status(404).json({
        error: "Canción no encontrada",
      });
    }

    await redisClient.flushDb();

    console.log(
      `Caché de Redis limpia tras actualizar la canción ID: ${id_cancion}`
    );

    res.json({
      mensaje: "Canción actualizada correctamente",
      cancion: result.rows[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Error interno al actualizar la canción",
    });
  }
});

// ======================
// DELETE /api/playlists/:id
// ======================
app.delete("/api/playlists/:id", async (req, res) => {
  const id_playlist = req.params.id;

  try {
    const query = `
      UPDATE playlist
      SET activo = FALSE
      WHERE id = $1
      RETURNING *;
    `;

    const result = await pool.query(query, [id_playlist]);

    if (result.rowCount === 0) {
      return res.status(404).json({
        error: "Playlist no encontrada",
      });
    }

    await redisClient.flushDb();

    console.log(
      `Caché de Redis limpia tras dar de baja la playlist ID: ${id_playlist}`
    );

    res.json({
      mensaje: `Playlist con ID ${id_playlist} dada de baja exitosamente`,
      playlist: result.rows[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Error interno al dar de baja la playlist",
    });
  }
});

app.listen(5000, () => {
  console.log(
    "Servidor backend corriendo en http://localhost:5000"
  );
});
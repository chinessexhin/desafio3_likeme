import express from "express";
import cors from "cors";
import pkg from "pg";

const { Pool } = pkg;
const app = express();

app.use(cors());
app.use(express.json());

const pool = new Pool({
  host: "localhost",
  user: "postgres",
  password: "contraseña",
  database: "likeme",
  port: 5432
});

app.get("/posts", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM posts");
    res.json(result.rows);
  } catch (error) {
    console.error("Error en consulta GET:", error);
    res.status(500).send("Error al obtener los posts");
  }
});

app.post("/posts", async (req, res) => {
  const { titulo, img, descripcion, likes } = req.body;

  try {
    const result = await pool.query(
      "INSERT INTO posts (titulo, img, descripcion, likes) VALUES ($1, $2, $3, $4) RETURNING *",
      [titulo, img, descripcion, likes]
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error al agregar post:", error);
    res.status(500).send("Error al agregar el post");
  }
});

app.put("/posts/:id", async (req, res) => {
  const { id } = req.params;
  const { titulo, img, descripcion, likes } = req.body;

  try {
    const result = await pool.query(
      "UPDATE posts SET titulo = $1, img = $2, descripcion = $3, likes = $4 WHERE id = $5 RETURNING *",
      [titulo, img, descripcion, likes, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).send("Post no encontrado");
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error al modificar post:", error);
    res.status(500).send("error al modificar");
  }
});

app.delete("/posts/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      "DELETE FROM posts WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).send("Post no encontrado");
    }

    res.json({
      mensaje: "Post eliminado",
      eliminado: result.rows[0]
    });
  } catch (error) {
    console.error("Error al eliminar post:", error);
    res.status(500).send("Error al eliminar el post");
  }
});

app.listen(3000, () => {
  console.log("Servidor corriendo puerto 3000");
});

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
    console.error("Error", error);
    res.status(500).send("Error");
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

app.listen(3000, () => {
  console.log("Servidor corriendo puerto 3000");
});

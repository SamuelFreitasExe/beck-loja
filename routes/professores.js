import express from "express";
import db from "../db.js";
import bcrypt from "bcryptjs";

const professorRouter = express.Router();

// CADASTRO PROFESSOR
professorRouter.post("/", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Preencha todos os campos" });
    }

    const [exists] = await db.execute(
      "SELECT id FROM professores WHERE email = ?",
      [email]
    );

    if (exists.length > 0) return res.status(400).json({ message: "Email já cadastrado" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.execute(
      "INSERT INTO professores (name, email, password) VALUES (?, ?, ?)",
      [name, email, hashedPassword]
    );

    const [professor] = await db.execute(
      "SELECT id, name, email FROM professores WHERE id = ?",
      [result.insertId]
    );

    res.status(201).json(professor[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erro no servidor" });
  }
});

// LISTAR PROFESSORES
professorRouter.get("/", async (req, res) => {
  try {
    const [professores] = await db.execute("SELECT id, name, email FROM professores");
    res.json(professores);
  } catch (err) {
    res.status(500).json({ message: "Erro ao buscar professores" });
  }
});

// ADICIONAR CURSO AO PROFESSOR
professorRouter.post("/:id/courses", async (req, res) => {
  try {
    const professorId = req.params.id;
    const { courseId } = req.body;

    const [professor] = await db.execute("SELECT id FROM professores WHERE id = ?", [professorId]);
    const [course] = await db.execute("SELECT id FROM courses WHERE id = ?", [courseId]);

    if (!professor.length) return res.status(404).json({ message: "Professor não encontrado" });
    if (!course.length) return res.status(404).json({ message: "Curso não encontrado" });

    await db.execute(
      "INSERT IGNORE INTO professor_courses (professor_id, course_id) VALUES (?, ?)",
      [professorId, courseId]
    );

    res.json({ message: "Curso adicionado ao professor" });
  } catch (err) {
    res.status(500).json({ message: "Erro ao adicionar curso" });
  }
});

export default professorRouter;

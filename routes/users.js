import express from "express";
import db from "../db.js";
import bcrypt from "bcryptjs";

const router = express.Router();


// =======================
// CRIAR USUÁRIO (CADASTRO)
// =======================
router.post("/", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // validação simples
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Preencha todos os campos" });
    }

    // verificar se email já existe
    const [exists] = await db.execute(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );

    if (exists.length > 0) {
      return res.status(400).json({ message: "Email já cadastrado" });
    }

    // criptografar senha
    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.execute(
      "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
      [name, email, hashedPassword]
    );

    const [user] = await db.execute(
      "SELECT id, name, email FROM users WHERE id = ?",
      [result.insertId]
    );

    res.status(201).json(user[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erro no servidor" });
  }
});

// =======================
// LISTAR USUÁRIOS
// =======================
router.get("/", async (req, res) => {
  try {
    const [users] = await db.execute("SELECT id, name, email FROM users");
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Erro ao buscar usuários" });
  }
});

// =======================
// ADICIONAR CURSO AO USUÁRIO
// =======================
router.post("/:id/courses", async (req, res) => {
  try {
    const userId = req.params.id;
    const { courseId } = req.body;

    const [user] = await db.execute("SELECT id FROM users WHERE id = ?", [userId]);
    const [course] = await db.execute("SELECT id FROM courses WHERE id = ?", [courseId]);

    if (!user.length) return res.status(404).json({ message: "Usuário não encontrado" });
    if (!course.length) return res.status(404).json({ message: "Curso não encontrado" });

    await db.execute(
      "INSERT IGNORE INTO user_courses (user_id, course_id) VALUES (?, ?)",
      [userId, courseId]
    );

    res.json({ message: "Curso adicionado ao usuário" });
  } catch (err) {
    res.status(500).json({ message: "Erro ao adicionar curso" });
  }
});

export default router;

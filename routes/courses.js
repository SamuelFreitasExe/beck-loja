import express from "express";
import db from "../db.js";
import multer from "multer";

const router = express.Router();

// Configurar upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });


// =====================
// CRIAR CURSO COM PDF
// =====================
router.post("/", upload.single("pdf"), async (req, res) => {
  try {
    const { title, description, price } = req.body;
    const pdfPath = req.file ? req.file.filename : null;

    const [result] = await db.execute(
      "INSERT INTO courses (title, description, price, pdf_path) VALUES (?, ?, ?, ?)",
      [title, description, price, pdfPath]
    );

    const [course] = await db.execute(
      "SELECT * FROM courses WHERE id = ?",
      [result.insertId]
    );

    res.json(course[0]);

  } catch (err) {
    console.error("Erro ao criar curso:", err);
    res.status(500).json({ error: err.message });
  }
});


// =====================
// LISTAR CURSOS
// =====================
router.get("/", async (req, res) => {
  try {
    const [courses] = await db.execute("SELECT * FROM courses");
    res.json(courses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

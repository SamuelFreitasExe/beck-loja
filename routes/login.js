import express from "express";
import db from "../db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const router = express.Router();

router.post("/", async (req, res) => {
    try {
        const { email, password } = req.body;

        const [users] = await db.execute(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        if (!users.length) {
            return res.status(401).json({ message: "Email ou senha inválidos" });
        }

        const user = users[0];

        const isValid = await bcrypt.compare(password, user.password);

        if (!isValid) {
            return res.status(401).json({ message: "Email ou senha inválidos" });
        }

        // ✅ Gerar token JWT
        const token = jwt.sign({ id: user.id }, "segredo", { expiresIn: "1d" });

        res.json({
            message: "Login OK",
            token, // envia o token para o frontend
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                paid: user.paid  // <- importante!
            });

    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Erro no login" });
    }
});

export default router;

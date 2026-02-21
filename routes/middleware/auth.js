import jwt from "jsonwebtoken";

// Middleware para verificar se o usuário está logado
export function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Bearer <token>

  if (!token) return res.status(401).json({ message: "Token não fornecido" });

  jwt.verify(token, "segredo", (err, user) => {
    if (err) return res.status(403).json({ message: "Token inválido" });

    req.userId = user.id; // coloca o id do usuário na requisição
    next(); // continua para a rota
  });
}

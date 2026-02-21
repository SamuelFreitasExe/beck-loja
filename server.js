import express from "express";
import cors from "cors";
import courseRoutes from "./routes/courses.js";
import usersRoutes from "./routes/users.js";
import loginRoutes from "./routes/login.js";
import paymentRoutes from "./routes/payment.js";
import webhookRoutes from "./routes/webhook.js";
import "./db.js";

const app = express();

app.use(cors());
app.use(express.json());

// Servir arquivos PDF (uploads)
app.use("/uploads", express.static("uploads"));

// Rotas API
app.use("/api/courses", courseRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/login", loginRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api", webhookRoutes);

app.listen(3000, () => {
  console.log("Servidor rodando http://localhost:3000");
});

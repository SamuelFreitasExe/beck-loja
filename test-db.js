import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config(); // lê o .env

async function testConnection() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    });

    console.log("✅ Conexão com MySQL bem-sucedida!");
    await connection.end(); // fecha a conexão
  } catch (err) {
    console.error("❌ Erro ao conectar:", err.message);
    console.error(err); // mostra detalhes do erro
  }
}

testConnection();

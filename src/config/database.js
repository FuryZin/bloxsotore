// src/config/database.js
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function connectDB() {
  try {
    await prisma.$connect();
    console.log('📦 Conectado ao banco de dados com sucesso via Prisma.');
  } catch (error) {
    console.error('❌ Erro ao conectar ao banco de dados:', error);
    process.exit(1);
  }
}

connectDB();

module.exports = prisma;

const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const prisma = require('../config/database');
const { sendVerificationCode } = require('../config/mailer');

// 1. SOLICITAR CÓDIGO
router.post('/request-code', async (req, res) => {
  const { email } = req.body;
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Informe um e-mail válido.' });
  }

  // Gera código aleatório de 6 dígitos
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutos

  // Remove códigos antigos do mesmo e-mail
  await prisma.verificationCode.deleteMany({ where: { email } });

  await prisma.verificationCode.create({
    data: { email, code, expiresAt }
  });

  await sendVerificationCode(email, code);

  res.json({ message: 'Código de verificação enviado com sucesso!' });
});

// 2. VALIDAR CÓDIGO E EFETUAR LOGIN / CADASTRO
router.post('/verify-code', async (req, res) => {
  const { email, code, name } = req.body;

  if (!email || !code) {
    return res.status(400).json({ error: 'E-mail e código são obrigatórios.' });
  }

  const record = await prisma.verificationCode.findFirst({
    where: { email, code, expiresAt: { gt: new Date() } }
  });

  if (!record) {
    return res.status(400).json({ error: 'Código inválido ou expirado.' });
  }

  // Deleta código usado
  await prisma.verificationCode.delete({ where: { id: record.id } });

  // Busca ou cria o usuário automaticamente
  let user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    const defaultName = name && name.trim() ? name : email.split('@')[0];
    user = await prisma.user.create({
      data: {
        email,
        name: defaultName,
        role: email.includes('admin') ? 'ADMIN' : 'CUSTOMER'
      }
    });
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    process.env.JWT_SECRET || 'secret_fallback',
    { expiresIn: '7d' }
  );

  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
});

module.exports = router;

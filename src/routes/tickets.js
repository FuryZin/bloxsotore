
const express = require('express');
const router = express.Router();
const prisma = require('../config/database');
const { verifyToken } = require('../middleware/auth');

// Criar Ticket de Suporte
router.post('/', verifyToken, async (req, res) => {
  try {
    const { subject, message } = req.body;

    const ticket = await prisma.ticket.create({
      data: {
        userId: req.user.id,
        subject,
        messages: {
          create: {
            senderId: req.user.id,
            message
          }
        }
      },
      include: { messages: true }
    });

    res.status(201).json(ticket);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar ticket.' });
  }
});

// Listar Tickets do Usuário
router.get('/', verifyToken, async (req, res) => {
  try {
    const tickets = await prisma.ticket.findMany({
      where: { userId: req.user.id },
      include: { messages: true }
    });
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar tickets.' });
  }
});

module.exports = router;

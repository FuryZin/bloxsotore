const express = require('express');
const router = express.Router();
const prisma = require('../config/database');
const { verifyToken, verifyRole } = require('../middleware/auth');

router.use(verifyToken, verifyRole(['ADMIN', 'OWNER']));

// Criar Produto
router.post('/products', async (req, res) => {
  try {
    const { name, description, price, stock, image, categoryId } = req.body;

    const product = await prisma.product.create({
      data: { name, description, price: parseFloat(price), stock: parseInt(stock), image, categoryId: parseInt(categoryId) }
    });

    await prisma.adminLog.create({
      data: { userId: req.user.id, action: `Criou o produto: ${name}`, ip: req.ip }
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar produto.' });
  }
});

// Estatísticas do Painel
router.get('/stats', async (req, res) => {
  try {
    const totalSales = await prisma.order.aggregate({
      _sum: { totalAmount: true },
      where: { status: 'APPROVED' }
    });

    const orderCount = await prisma.order.count();
    const userCount = await prisma.user.count();

    res.json({
      totalRevenue: totalSales._sum.totalAmount || 0,
      totalOrders: orderCount,
      totalUsers: userCount
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar estatísticas.' });
  }
});

module.exports = router;

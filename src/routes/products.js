const express = require('express');
const router = express.Router();
const prisma = require('../config/database');

// Listar todos os produtos com filtros opcionais
router.get('/', async (req, res) => {
  try {
    const { categoryId, search } = req.query;
    
    const filters = {};
    if (categoryId) filters.categoryId = parseInt(categoryId);
    if (search) filters.name = { contains: search };

    const products = await prisma.product.findMany({
      where: filters,
      include: { category: true }
    });

    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar produtos.' });
  }
});

// Obter produto específico
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const product = await prisma.product.findUnique({
      where: { id: parseInt(id) },
      include: { category: true }
    });

    if (!product) return res.status(404).json({ error: 'Produto não encontrado.' });
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar produto.' });
  }
});

module.exports = router;


const express = require('express');
const router = express.Router();
const prisma = require('../config/database');
const { verifyToken } = require('../middleware/auth');

// Gerar Pagamento Pix
router.post('/pix', verifyToken, async (req, res) => {
  try {
    const { orderId } = req.body;

    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order || order.userId !== req.user.id) {
      return res.status(404).json({ error: 'Pedido não encontrado.' });
    }

    const paymentData = {
      txid: `BF-${order.uuid.substring(0, 8).toUpperCase()}`,
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=PIX-${order.totalAmount}`,
      copyPaste: `00020101021226580014br.gov.bcb.pix...${order.totalAmount}`,
      expiresAt: new Date(Date.now() + 30 * 60000)
    };

    res.json(paymentData);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao gerar pagamento.' });
  }
});

// Webhook de Confirmação do Gateway
router.post('/webhook/gateway', async (req, res) => {
  try {
    const { txid, status } = req.body;

    if (status === 'APPROVED') {
      const orderUuid = txid.replace('BF-', '');
      const order = await prisma.order.findFirst({ where: { uuid: { startsWith: orderUuid } } });

      if (order && order.status === 'PENDING') {
        await prisma.order.update({
          where: { id: order.id },
          data: { status: 'APPROVED' }
        });
      }
    }

    res.status(200).send({ received: true });
  } catch (error) {
    res.status(500).send({ error: 'Erro no webhook' });
  }
});

module.exports = router;

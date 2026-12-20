const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function initDB() {
  try {
    await prisma.$connect();
    console.log('📦 Conectado ao banco de dados SQLite via Prisma.');

    // Auto-população de dados de Blox Fruits se a loja estiver vazia
    const count = await prisma.product.count();
    if (count === 0) {
      console.log('⚡ Banco vazio detectado. Cadastrando produtos padrão de Blox Fruits...');
      
      const catFrutas = await prisma.category.create({ data: { name: 'Frutas Físicas & Perms', slug: 'frutas' } });
      const catContas = await prisma.category.create({ data: { name: 'Contas Upadas', slug: 'contas' } });
      const catGamepass = await prisma.category.create({ data: { name: 'Gamepasses', slug: 'gamepasses' } });

      await prisma.product.createMany({
        data: [
          {
            name: 'Kitsune Permanente',
            description: 'A fruta mítica mais desejada do jogo com ativação instantânea no seu inventário.',
            price: 189.90,
            stock: 15,
            rarity: 'Mítica',
            categoryId: catFrutas.id,
            image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&q=80'
          },
          {
            name: 'Leopard Física',
            description: 'Fruta física pronta para entrega via Trade no Sea 2 ou Sea 3.',
            price: 24.50,
            stock: 32,
            rarity: 'Mítica',
            categoryId: catFrutas.id,
            image: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=500&q=80'
          },
          {
            name: 'Buda Permanente',
            description: 'A melhor fruta para farmar níveis e raids no jogo inteiro.',
            price: 79.90,
            stock: 8,
            rarity: 'Lendária',
            categoryId: catFrutas.id,
            image: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=500&q=80'
          },
          {
            name: 'Conta Max Lvl (Godhuman + CDK + Soul Guitar)',
            description: 'Conta pronta para PvP no Sea 3 com itens mais raros desbloqueados e Raça V4.',
            price: 119.00,
            stock: 5,
            rarity: 'Exclusivo',
            categoryId: catContas.id,
            image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=500&q=80'
          },
          {
            name: 'Dark Blade (Yoru)',
            description: 'Gamepass oficial que desbloqueia a espada lendária de 1200 Robux.',
            price: 54.90,
            stock: 20,
            rarity: 'Mítica',
            categoryId: catGamepass.id,
            image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=500&q=80'
          }
        ]
      });
      console.log('✅ Produtos de Blox Fruits inseridos com sucesso!');
    }
  } catch (error) {
    console.error('❌ Erro no banco de dados:', error);
  }
}

initDB();
module.exports = prisma;

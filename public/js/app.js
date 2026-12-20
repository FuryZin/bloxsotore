document.addEventListener('alpine:init', () => {
  Alpine.data('storeApp', () => ({
    products: [],
    cart: [],
    async init() {
      try {
        const response = await fetch('/api/products');
        this.products = await response.json();
      } catch (error) {
        console.error('Erro ao carregar catálogo:', error);
      }
    },
    addToCart(product) {
      const item = this.cart.find(p => p.id === product.id);
      if (item) {
        item.quantity++;
      } else {
        this.cart.push({ ...product, quantity: 1 });
      }
      alert('Produto adicionado ao carrinho!');
    },
    get cartTotal() {
      return this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    }
  }));
});

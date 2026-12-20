function storeApp() {
  return {
    products: [],
    cart: [],
    search: '',
    authModal: false,
    authStep: 1,
    authEmail: '',
    authCode: '',
    loading: false,
    cartOpen: false,
    user: JSON.parse(localStorage.getItem('blox_user')) || null,

    async init() {
      try {
        const res = await fetch('/api/products');
        this.products = await res.json();
      } catch (err) {
        console.error('Erro ao carregar produtos:', err);
      }
    },

    get filteredProducts() {
      if (!this.search) return this.products;
      return this.products.filter(p => 
        p.name.toLowerCase().includes(this.search.toLowerCase()) ||
        p.description.toLowerCase().includes(this.search.toLowerCase())
      );
    },

    addToCart(product) {
      this.cart.push(product);
      this.cartOpen = true;
    },

    removeFromCart(id) {
      this.cart = this.cart.filter(p => p.id !== id);
    },

    get cartTotal() {
      return this.cart.reduce((sum, item) => sum + item.price, 0);
    },

    async requestCode() {
      this.loading = true;
      try {
        const res = await fetch('/api/auth/request-code', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: this.authEmail })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        this.authStep = 2;
      } catch (err) {
        alert(err.message || 'Erro ao enviar código');
      } finally {
        this.loading = false;
      }
    },

    async verifyCode() {
      this.loading = true;
      try {
        const res = await fetch('/api/auth/verify-code', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: this.authEmail, code: this.authCode })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        localStorage.setItem('blox_token', data.token);
        localStorage.setItem('blox_user', JSON.stringify(data.user));
        this.user = data.user;
        this.authModal = false;
        this.authStep = 1;
        this.authCode = '';
      } catch (err) {
        alert(err.message || 'Código incorreto');
      } finally {
        this.loading = false;
      }
    },

    logout() {
      localStorage.removeItem('blox_token');
      localStorage.removeItem('blox_user');
      this.user = null;
    },

    checkout() {
      if (!this.user) {
        this.authModal = true;
        return;
      }
      alert('Pedido gerado! Conecte seu gateway Pix para finalizar o pagamento.');
    }
  };
}

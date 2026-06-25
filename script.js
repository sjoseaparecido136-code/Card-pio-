// Inicialização de dados
let products = JSON.parse(localStorage.getItem('products')) || [];
let categories = JSON.parse(localStorage.getItem('categories')) || ['Todos', 'Lanches', 'Bebidas', 'Sobremesas'];
let settings = JSON.parse(localStorage.getItem('settings')) || {
    name: "Delícia Burguer",
    whatsapp: "5511999999999",
    logo: "https://via.placeholder.com/50",
    isOpen: true
};

let cart = [];

// Carregar Configurações
function loadSettings() {
    document.getElementById('shop-name').innerText = settings.name;
    document.getElementById('shop-logo').src = settings.logo;
    const status = document.getElementById('shop-status');
    status.innerText = settings.isOpen ? '● Aberto' : '● Fechado';
    status.className = `status-badge ${settings.isOpen ? 'status-open' : 'status-closed'}`;
}

// Renderizar Categorias
function renderCategories() {
    const nav = document.getElementById('categories-list');
    nav.innerHTML = categories.map(cat => `
        <button class="category-btn ${cat === 'Todos' ? 'active' : ''}" onclick="filterByCategory('${cat}', this)">
            ${cat}
        </button>
    `).join('');
}

// Renderizar Produtos
function renderProducts(filter = '', category = 'Todos') {
    const grid = document.getElementById('products-grid');
    let filtered = products.filter(p => p.active);

    if (category !== 'Todos') filtered = filtered.filter(p => p.category === category);
    if (filter) filtered = filtered.filter(p => p.name.toLowerCase().includes(filter.toLowerCase()));

    grid.innerHTML = filtered.map(p => `
        <div class="product-card">
            <img src="${p.img || 'https://via.placeholder.com/300x180'}" class="product-img">
            <div class="product-info">
                <h3>${p.name}</h3>
                <p style="color:var(--text-muted); font-size:0.9rem">${p.description}</p>
                <p class="product-price">R$ ${parseFloat(p.price).toFixed(2)}</p>
                <button class="add-btn" onclick="addToCart(${p.id})">Adicionar</button>
            </div>
        </div>
    `).join('');
}

// Lógica do Carrinho
function addToCart(id) {
    const product = products.find(p => p.id === id);
    const item = cart.find(c => c.id === id);
    if (item) {
        item.qty++;
    } else {
        cart.push({ ...product, qty: 1 });
    }
    updateCart();
}

function updateCart() {
    const list = document.getElementById('cart-items-list');
    const count = document.getElementById('cart-count');
    const totalFloat = document.getElementById('cart-total-float');
    const totalModal = document.getElementById('cart-total-modal');

    let total = 0;
    let itemsQty = 0;

    list.innerHTML = cart.map(item => {
        total += item.price * item.qty;
        itemsQty += item.qty;
        return `
            <div class="cart-item">
                <div>
                    <h4>${item.name}</h4>
                    <small>R$ ${item.price} x ${item.qty}</small>
                </div>
                <div style="display:flex; gap:10px; align-items:center">
                    <button onclick="changeQty(${item.id}, -1)" style="border:none; width:25px">-</button>
                    <span>${item.qty}</span>
                    <button onclick="changeQty(${item.id}, 1)" style="border:none; width:25px">+</button>
                </div>
            </div>
        `;
    }).join('');

    count.innerText = itemsQty;
    totalFloat.innerText = `R$ ${total.toFixed(2)}`;
    totalModal.innerText = `R$ ${total.toFixed(2)}`;
}

function changeQty(id, delta) {
    const item = cart.find(c => c.id === id);
    item.qty += delta;
    if (item.qty <= 0) cart = cart.filter(c => c.id !== id);
    updateCart();
}

function toggleCart() {
    document.getElementById('cart-modal').classList.toggle('active');
}

function filterByCategory(cat, btn) {
    document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderProducts('', cat);
}

document.getElementById('search-input').addEventListener('input', (e) => {
    renderProducts(e.target.value);
});

function finishOrder() {
    if (cart.length === 0) return alert("Carrinho vazio!");
    
    let msg = `*Novo Pedido - ${settings.name}*\n\n`;
    cart.forEach(item => {
        msg += `• ${item.qty}x ${item.name} (R$ ${item.price})\n`;
    });
    msg += `\n*Total: ${document.getElementById('cart-total-modal').innerText}*`;
    msg += `\n*Obs:* ${document.getElementById('order-obs').value}`;
    
    // Salvar pedido no histórico para o admin
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    orders.push({ id: Date.now(), items: cart, total: document.getElementById('cart-total-modal').innerText, date: new Date().toLocaleString() });
    localStorage.setItem('orders', JSON.stringify(orders));

    window.open(`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(msg)}`);
}

// Tema
document.getElementById('theme-toggle').addEventListener('click', () => {
    const body = document.body;
    const isDark = body.getAttribute('data-theme') === 'dark';
    body.setAttribute('data-theme', isDark ? 'light' : 'dark');
});

// Inicialização
loadSettings();
renderCategories();
renderProducts();
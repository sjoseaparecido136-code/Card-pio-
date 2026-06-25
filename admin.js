// Variáveis para armazenar temporariamente as imagens em Base64
let currentProductImage = "";
let currentLogoImage = "";

let products = JSON.parse(localStorage.getItem('products')) || [];
let categories = JSON.parse(localStorage.getItem('categories')) || ['Lanches', 'Bebidas'];
let settings = JSON.parse(localStorage.getItem('settings')) || { 
    name: "Meu Delivery", 
    whatsapp: "5511999999999", 
    logo: "", 
    isOpen: true 
};
let orders = JSON.parse(localStorage.getItem('orders')) || [];

// Função para converter imagem da galeria para Base64 (Texto)
function previewImage(input, previewId) {
    const file = input.files[0];
    const preview = document.getElementById(previewId);

    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const base64String = e.target.result;
            preview.src = base64String;
            preview.style.display = 'block';
            
            // Armazena na variável correta conforme o uso
            if (previewId === 'p-preview') currentProductImage = base64String;
            if (previewId === 'logo-preview') currentLogoImage = base64String;
        }
        reader.readAsDataURL(file);
    }
}

function login() {
    const input = document.getElementById('admin-pass');
    if (input.value.trim() === "123") {
        sessionStorage.setItem('isLogged', 'true');
        document.getElementById('login-overlay').style.display = 'none';
        initAdmin();
    } else {
        alert("Senha incorreta!");
    }
}

function initAdmin() {
    renderAdminProducts();
    renderAdminCats();
    loadConfigInputs();
    updateDashboard();
    renderOrders();
    lucide.createIcons();
}

// Salvar Produto com imagem da galeria
function saveProduct() {
    const id = document.getElementById('edit-id').value;
    const name = document.getElementById('p-name').value;
    const price = document.getElementById('p-price').value;

    if(!name || !price) return alert("Preencha os campos obrigatórios!");

    const pData = {
        id: id ? parseInt(id) : Date.now(),
        name: name,
        description: document.getElementById('p-desc').value,
        price: parseFloat(price),
        category: document.getElementById('p-cat').value,
        img: currentProductImage || 'https://via.placeholder.com/150', // Usa a imagem da galeria
        active: true
    };

    if(id) {
        const idx = products.findIndex(p => p.id === parseInt(id));
        products[idx] = pData;
    } else {
        products.push(pData);
    }

    localStorage.setItem('products', JSON.stringify(products));
    currentProductImage = ""; // Limpa a variável
    closeProductModal();
    renderAdminProducts();
}

function openProductModal(id = null) {
    const catSelect = document.getElementById('p-cat');
    catSelect.innerHTML = categories.map(c => `<option value="${c}">${c}</option>`).join('');
    const preview = document.getElementById('p-preview');
    
    if(id) {
        const p = products.find(prod => prod.id === id);
        document.getElementById('edit-id').value = p.id;
        document.getElementById('p-name').value = p.name;
        document.getElementById('p-desc').value = p.description;
        document.getElementById('p-price').value = p.price;
        document.getElementById('p-cat').value = p.category;
        currentProductImage = p.img;
        preview.src = p.img;
        preview.style.display = 'block';
    } else {
        document.getElementById('edit-id').value = '';
        document.getElementById('p-name').value = '';
        currentProductImage = "";
        preview.style.display = 'none';
    }
    document.getElementById('prod-modal').style.display = 'flex';
}

// Configurações com Logo da Galeria
function loadConfigInputs() {
    document.getElementById('cfg-name').value = settings.name;
    document.getElementById('cfg-wa').value = settings.whatsapp;
    document.getElementById('logo-preview').src = settings.logo || 'https://via.placeholder.com/100';
    currentLogoImage = settings.logo;
    document.getElementById('cfg-status').value = settings.isOpen.toString();
}

function saveSettings() {
    settings = {
        name: document.getElementById('cfg-name').value,
        whatsapp: document.getElementById('cfg-wa').value,
        logo: currentLogoImage, // Salva a imagem da logo convertida
        isOpen: document.getElementById('cfg-status').value === 'true'
    };
    localStorage.setItem('settings', JSON.stringify(settings));
    alert("Configurações atualizadas!");
    updateDashboard();
}

// Funções de Renderização Auxiliares (Mesmas do anterior)
function showTab(tabId) {
    document.querySelectorAll('.tab').forEach(t => t.style.display = 'none');
    document.getElementById('tab-' + tabId).style.display = 'block';
}

function renderAdminProducts() {
    const list = document.getElementById('admin-products-list');
    list.innerHTML = products.map(p => `
        <tr>
            <td><img src="${p.img}" style="width:30px; height:30px; border-radius:4px; object-fit:cover;"> ${p.name}</td>
            <td>${p.category}</td>
            <td>R$ ${parseFloat(p.price).toFixed(2)}</td>
            <td>${p.active ? 'Ativo' : 'Off'}</td>
            <td>
                <button onclick="editProduct(${p.id})">📝</button>
                <button onclick="deleteProduct(${p.id})">🗑️</button>
            </td>
        </tr>
    `).join('');
}

function deleteProduct(id) {
    if(confirm("Excluir?")) {
        products = products.filter(p => p.id !== id);
        localStorage.setItem('products', JSON.stringify(products));
        renderAdminProducts();
    }
}

function editProduct(id) { openProductModal(id); }
function closeProductModal() { document.getElementById('prod-modal').style.display = 'none'; }

function renderAdminCats() {
    const list = document.getElementById('admin-cats-list');
    list.innerHTML = categories.map(c => `
        <li style="display:flex; justify-content:space-between; padding:10px; border-bottom:1px solid #ddd">
            ${c} <button onclick="removeCat('${c}')" style="color:red; border:none; background:none">X</button>
        </li>
    `).join('');
}

function addCategory() {
    const name = document.getElementById('new-cat-name').value.trim();
    if(name && !categories.includes(name)) {
        categories.push(name);
        localStorage.setItem('categories', JSON.stringify(categories));
        renderAdminCats();
        document.getElementById('new-cat-name').value = '';
    }
}

function removeCat(name) {
    categories = categories.filter(c => c !== name);
    localStorage.setItem('categories', JSON.stringify(categories));
    renderAdminCats();
}

function renderOrders() {
    const container = document.getElementById('admin-orders-list');
    container.innerHTML = orders.length === 0 ? "<p>Sem pedidos.</p>" : [...orders].reverse().map(o => `
        <div class="admin-card">
            <strong>${o.date} - ${o.total}</strong>
            <p>${o.items.map(i => `${i.qty}x ${i.name}`).join(', ')}</p>
        </div>
    `).join('');
}

function updateDashboard() {
    document.getElementById('stat-orders').innerText = orders.length;
    const statusTxt = document.getElementById('stat-status-text');
    statusTxt.innerText = settings.isOpen ? 'ABERTA' : 'FECHADA';
}

function logout() { sessionStorage.removeItem('isLogged'); location.reload(); }

if (sessionStorage.getItem('isLogged') === 'true') {
    document.getElementById('login-overlay').style.display = 'none';
    initAdmin();
}
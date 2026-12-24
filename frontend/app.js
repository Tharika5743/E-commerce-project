
const API = '/api';

let products = [];
let cart = JSON.parse(localStorage.getItem('minishop-cart') || '[]');
let token = localStorage.getItem('minishop-token') || '';
let currentUser = JSON.parse(localStorage.getItem('minishop-user') || 'null');

function money(value) {
  return '₹' + Number(value).toFixed(2);
}

function notify(message, error = false) {
  const el = document.getElementById('notice');
  el.textContent = message;
  el.style.color = error ? '#b42318' : '#18794e';
}

function saveCart() {
  localStorage.setItem('minishop-cart', JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  document.getElementById('cart-count').textContent =
    cart.reduce((n, x) => n + x.quantity, 0);
}

function showSection(name) {
  ['shop', 'login', 'register', 'cart', 'orders'].forEach(x => {
    document.getElementById(x + '-section')
      .classList.toggle('hidden', x !== name);
  });
  document.getElementById('notice').textContent = '';
  if (name === 'cart') renderCart();
  if (name === 'orders') loadOrders();
  if (name === 'shop') renderProducts();
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function updateAccount() {
  const area = document.getElementById('account-area');
  area.innerHTML = currentUser
    ? `<span class="muted">Hi, ${escapeHtml(currentUser.name)}</span>
       <button class="nav-btn" onclick="logout()">Logout</button>`
    : '<button class="primary small" onclick="showSection(\'login\')">Login</button>';
}

async function request(url, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers.Authorization = 'Bearer ' + token;
  const response = await fetch(API + url, { ...options, headers });
  const data = await response.json()
    .catch(() => ({ message: 'Unexpected server response.' }));
  if (!response.ok) throw new Error(data.message || 'Request failed.');
  return data;
}

async function loadProducts() {
  try {
    products = await request('/products');
    renderProducts();
  } catch (e) {
    notify(e.message, true);
  }
}

function renderProducts() {
  const q = (document.getElementById('search')?.value || '').toLowerCase();
  const visible = products.filter(p =>
    p.name.toLowerCase().includes(q) ||
    String(p.description || '').toLowerCase().includes(q)
  );
  const grid = document.getElementById('product-grid');
  if (!visible.length) {
    grid.innerHTML = '<p class="empty">No products found.</p>';
    return;
  }
  grid.innerHTML = visible.map(p => `
    <article class="product-card">
      <img src="${escapeHtml(p.image_url || 'https://placehold.co/600x400?text=Product')}"
        alt="${escapeHtml(p.name)}">
      <div class="product-info">
        <h3>${escapeHtml(p.name)}</h3>
        <p>${escapeHtml(p.description || '')}</p>
        <div class="price">${money(p.price)}</div>
        <p class="muted">In stock: ${p.stock}</p>
        <button class="primary" ${p.stock < 1 ? 'disabled' : ''}
          onclick="addToCart(${p.id})">Add to cart</button>
      </div>
    </article>
  `).join('');
}

function addToCart(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  const found = cart.find(x => x.productId === id);
  if (found) {
    if (found.quantity >= p.stock) {
      notify('Available stock limit reached.', true);
      return;
    }
    found.quantity++;
  } else {
    cart.push({ productId: id, quantity: 1 });
  }
  saveCart();
  notify('Added to cart.');
}

function renderCart() {
  const el = document.getElementById('cart-content');
  if (!cart.length) {
    el.innerHTML = `<div class="empty">Your cart is empty.
      <a href="#" onclick="showSection('shop')">Continue shopping</a></div>`;
    return;
  }
  let total = 0;
  const rows = cart.map(item => {
    const p = products.find(x => x.id === item.productId);
    if (!p) return '';
    total += Number(p.price) * item.quantity;
    return `
      <div class="cart-row">
        <div>
          <strong>${escapeHtml(p.name)}</strong>
          <div class="muted">${money(p.price)} each</div>
        </div>
        <div class="cart-actions">
          <label>Qty
            <input type="number" min="1" max="${p.stock}" value="${item.quantity}"
              onchange="changeQty(${p.id}, this.value)">
          </label>
          <button class="nav-btn" onclick="removeFromCart(${p.id})">Remove</button>
        </div>
        <strong>${money(p.price * item.quantity)}</strong>
      </div>`;
  }).join('');
  el.innerHTML = rows + `
    <h3>Subtotal: ${money(total)}</h3>
    <button class="primary" onclick="checkout()">Place demo order</button>
    <p class="muted">No real payment is collected in this educational demo.</p>`;
}

function changeQty(id, value) {
  const p = products.find(x => x.id === id);
  const qty = Number(value);
  const item = cart.find(x => x.productId === id);
  if (!item || !p) return;
  if (!Number.isInteger(qty) || qty < 1 || qty > p.stock) {
    notify('Enter a quantity within available stock.', true);
    renderCart();
    return;
  }
  item.quantity = qty;
  saveCart();
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter(x => x.productId !== id);
  saveCart();
  renderCart();
}

async function checkout() {
  if (!token) {
    showSection('login');
    notify('Please log in before placing an order.', true);
    return;
  }
  try {
    const result = await request('/orders', {
      method: 'POST',
      body: JSON.stringify({ items: cart })
    });
    cart = [];
    saveCart();
    showSection('orders');
    notify(`Order #${result.orderId} placed. Total: ${money(result.total)}`);
  } catch (e) {
    notify(e.message, true);
    await loadProducts();
  }
}

async function loadOrders() {
  const el = document.getElementById('orders-content');
  if (!token) {
    el.innerHTML = `<div class="empty">Please
      <a href="#" onclick="showSection('login')">log in</a> to see your orders.</div>`;
    return;
  }
  try {
    const orders = await request('/orders/my');
    if (!orders.length) {
      el.innerHTML = '<div class="empty">You have not placed any orders yet.</div>';
      return;
    }
    el.innerHTML = orders.map(o => `
      <article class="order-card">
        <div>
          <strong>Order #${o.id}</strong>
          <p class="muted">${new Date(o.created_at).toLocaleString()} • ${o.status}</p>
          ${(o.items || []).map(i =>
            `<div>${escapeHtml(i.name)} × ${i.quantity}</div>`).join('')}
        </div>
        <strong>${money(o.total)}</strong>
      </article>
    `).join('');
  } catch (e) {
    el.innerHTML = `<p>${escapeHtml(e.message)}</p>`;
  }
}

document.getElementById('register-form').addEventListener('submit', async e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  try {
    const result = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data)
    });
    e.target.reset();
    showSection('login');
    notify(result.message);
  } catch (err) {
    notify(err.message, true);
  }
});

document.getElementById('login-form').addEventListener('submit', async e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  try {
    const result = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data)
    });
    token = result.token;
    currentUser = result.user;
    localStorage.setItem('minishop-token', token);
    localStorage.setItem('minishop-user', JSON.stringify(currentUser));
    updateAccount();
    showSection('shop');
    notify('Logged in successfully.');
  } catch (err) {
    notify(err.message, true);
  }
});

function logout() {
  token = '';
  currentUser = null;
  localStorage.removeItem('minishop-token');
  localStorage.removeItem('minishop-user');
  updateAccount();
  showSection('shop');
  notify('Logged out.');
}

updateCartCount();
updateAccount();
loadProducts();

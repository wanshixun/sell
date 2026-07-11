let products = [];
let orders = [];
let users = [];
let categories = [];
let currentAdmin = null;

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2000);
}

async function handleAdminLogin(event) {
  event.preventDefault();
  const form = event.target;
  const payload = { username: form.username.value.trim(), password: form.password.value.trim() };
  const res = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  const data = await res.json();
  if (data.success && data.user.role === 'admin') {
    currentAdmin = data.user;
    document.getElementById('authCard').style.display = 'none';
    document.getElementById('adminPanel').style.display = 'block';
    loadAdminData();
    showToast('登录成功');
  } else {
    showToast('管理员账号或密码错误');
  }
}

function logoutAdmin() {
  currentAdmin = null;
  document.getElementById('authCard').style.display = 'block';
  document.getElementById('adminPanel').style.display = 'none';
  showToast('已退出登录');
}

async function loadAdminData() {
  const [productsRes, ordersRes, usersRes, categoriesRes] = await Promise.all([
    fetch('/api/products'),
    fetch('/api/orders'),
    fetch('/api/users'),
    fetch('/api/categories')
  ]);
  products = await productsRes.json();
  orders = await ordersRes.json();
  users = await usersRes.json();
  categories = await categoriesRes.json();
  renderAdminStats();
  renderCategoryTable();
  renderProductTable();
  renderOrderTable();
  renderUserTable();
}

function renderAdminStats() {
  document.getElementById('orderCount').textContent = orders.length;
  document.getElementById('earnings').textContent = '¥' + orders.reduce((sum, o) => sum + Number(o.amount || 0), 0).toFixed(2);
  document.getElementById('userCount').textContent = users.length;
  document.getElementById('productCount').textContent = products.length;
}

function renderCategoryTable() {
  const tbody = document.getElementById('categoryTableBody');
  tbody.innerHTML = categories.map((c) => `
    <tr>
      <td>${c.id}</td>
      <td>${c.name}</td>
      <td>${c.icon || '📦'}</td>
      <td>${c.desc || ''}</td>
      <td>
        <button onclick="fillCategory(${c.id})">编辑</button>
        <button onclick="deleteCategory(${c.id})">删除</button>
      </td>
    </tr>
  `).join('');
}

function fillCategory(id) {
  const c = categories.find((item) => item.id === id);
  if (!c) return;
  document.getElementById('categoryId').value = c.id;
  document.getElementById('categoryName').value = c.name || '';
  document.getElementById('categoryIcon').value = c.icon || '';
  document.getElementById('categoryDesc').value = c.desc || '';
}

async function saveCategory() {
  const id = Number(document.getElementById('categoryId').value || 0);
  const payload = {
    name: document.getElementById('categoryName').value,
    icon: document.getElementById('categoryIcon').value,
    desc: document.getElementById('categoryDesc').value
  };
  const res = id ? await fetch(`/api/categories/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }) : await fetch('/api/categories', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  const data = await res.json();
  if (data.success) {
    showToast(id ? '分类更新成功' : '分类新增成功');
    clearCategoryForm();
    loadAdminData();
  }
}

function clearCategoryForm() {
  document.getElementById('categoryId').value = '';
  document.getElementById('categoryName').value = '';
  document.getElementById('categoryIcon').value = '';
  document.getElementById('categoryDesc').value = '';
}

async function deleteCategory(id) {
  if (!confirm('确认删除分类？')) return;
  const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
  const data = await res.json();
  if (data.success) {
    showToast('删除成功');
    loadAdminData();
  }
}

function renderProductTable() {
  const tbody = document.getElementById('productTableBody');
  tbody.innerHTML = products.map((p) => `
    <tr>
      <td>${p.id}</td>
      <td>${p.name}</td>
      <td>${p.category}</td>
      <td>${Number(p.price).toFixed(2)}</td>
      <td>${p.stock}</td>
      <td><button onclick="fillProduct(${p.id})">编辑</button><button onclick="deleteProduct(${p.id})">删除</button></td>
    </tr>
  `).join('');
}

function fillProduct(id) {
  const p = products.find((item) => item.id === id);
  if (!p) return;
  document.getElementById('productId').value = p.id;
  document.getElementById('productName').value = p.name;
  document.getElementById('productPrice').value = p.price;
  document.getElementById('productCategory').value = p.category || '';
  document.getElementById('productTag').value = p.tag || '';
  document.getElementById('productStock').value = p.stock || 0;
  document.getElementById('productEmoji').value = p.emoji || '';
  document.getElementById('productDesc').value = p.desc || '';
}

async function saveProduct() {
  const id = Number(document.getElementById('productId').value || 0);
  const payload = {
    name: document.getElementById('productName').value,
    price: Number(document.getElementById('productPrice').value || 0),
    category: document.getElementById('productCategory').value,
    tag: document.getElementById('productTag').value,
    stock: Number(document.getElementById('productStock').value || 0),
    emoji: document.getElementById('productEmoji').value,
    desc: document.getElementById('productDesc').value
  };
  const res = id ? await fetch(`/api/products/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }) : await fetch('/api/products', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  const data = await res.json();
  if (data.success) {
    showToast(id ? '更新成功' : '新增成功');
    clearProductForm();
    loadAdminData();
  }
}

function clearProductForm() {
  document.getElementById('productId').value = '';
  document.getElementById('productName').value = '';
  document.getElementById('productPrice').value = '';
  document.getElementById('productCategory').value = '';
  document.getElementById('productTag').value = '';
  document.getElementById('productStock').value = '';
  document.getElementById('productEmoji').value = '';
  document.getElementById('productDesc').value = '';
}

async function deleteProduct(id) {
  if (!confirm('确认删除商品？')) return;
  const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
  const data = await res.json();
  if (data.success) {
    showToast('删除成功');
    loadAdminData();
  }
}

function renderOrderTable() {
  const tbody = document.getElementById('orderTableBody');
  tbody.innerHTML = orders.map((order) => `
    <tr>
      <td>${order.orderNo || order.id}</td>
      <td>${order.user}</td>
      <td>¥${Number(order.amount || 0).toFixed(2)}</td>
      <td>${order.status}</td>
      <td><button onclick="updateOrder(${order.id})">更新</button></td>
    </tr>
  `).join('');
}

async function updateOrder(id) {
  const order = orders.find((item) => item.id === id);
  if (!order) return;
  const nextStatus = prompt('输入新的订单状态', order.status || 'pending');
  if (!nextStatus) return;
  const res = await fetch(`/api/orders/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: nextStatus }) });
  const data = await res.json();
  if (data.success) {
    showToast('更新成功');
    loadAdminData();
  }
}

function renderUserTable() {
  const tbody = document.getElementById('userTableBody');
  tbody.innerHTML = users.map((user) => `
    <tr>
      <td>${user.id}</td>
      <td>${user.username}</td>
      <td>${user.role}</td>
      <td>${user.username !== 'admin' ? '<button onclick="deleteUser(' + user.id + ')">删除</button>' : '—'}</td>
    </tr>
  `).join('');
}

async function deleteUser(id) {
  if (!confirm('确认删除用户？')) return;
  const res = await fetch(`/api/users/${id}`, { method: 'DELETE' });
  const data = await res.json();
  if (data.success) {
    showToast('删除成功');
    loadAdminData();
  }
}

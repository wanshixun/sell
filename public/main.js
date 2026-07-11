const cartKey = 'sell-demo-cart';

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(cartKey) || '[]');
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(cartKey, JSON.stringify(cart));
}

function addToCart(product) {
  const cart = getCart();
  const existing = cart.find((item) => item.id === product.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  saveCart(cart);
  alert('已加入购物车');
}

function renderProducts() {
  const roots = document.querySelectorAll('#product-list');
  if (!roots.length) return;

  const searchInput = document.getElementById('search-input');
  const keyword = (searchInput?.value || '').trim().toLowerCase();

  fetch('/api/products')
    .then((res) => res.json())
    .then((products) => {
      const filtered = products.filter((product) => {
        if (!keyword) return true;
        return [product.name, product.category, product.description].some((value) => String(value || '').toLowerCase().includes(keyword));
      });

      roots.forEach((root) => {
        root.innerHTML = '';
        if (!filtered.length) {
          root.innerHTML = '<p>没有找到相关商品</p>';
          return;
        }
        filtered.forEach((product) => {
          const card = document.createElement('article');
          card.className = 'product-card';
          card.innerHTML = `
            <img src="${product.image}" alt="${product.name}" />
            <h3>${product.name}</h3>
            <p>${product.description}</p>
            <div>￥${product.price}</div>
            <div class="actions">
              <a class="button" href="/product?id=${product.id}">查看详情</a>
              <button class="button" data-id="${product.id}" type="button">加入购物车</button>
            </div>
          `;
          root.appendChild(card);
        });
      });

      document.querySelectorAll('button[data-id]').forEach((button) => {
        button.addEventListener('click', () => {
          const id = Number(button.getAttribute('data-id'));
          fetch('/api/products')
            .then((res) => res.json())
            .then((products) => {
              const product = products.find((item) => item.id === id);
              if (product) addToCart(product);
            });
        });
      });
    })
    .catch(() => {
      document.querySelectorAll('#product-list').forEach((root) => {
        root.innerHTML = '<p>商品加载失败</p>';
      });
    });
}

function renderProductDetail() {
  const detailRoot = document.getElementById('product-detail');
  if (!detailRoot) return;

  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get('id'));

  if (!id) {
    detailRoot.innerHTML = '<p>缺少商品 ID</p>';
    return;
  }

  fetch(`/api/products/${id}`)
    .then((res) => res.json())
    .then((product) => {
      detailRoot.innerHTML = `
        <img src="${product.image}" alt="${product.name}" />
        <h2>${product.name}</h2>
        <p>${product.description}</p>
        <div>分类：${product.category}</div>
        <div>价格：￥${product.price}</div>
        <button class="button" id="buy-now" type="button">立即购买</button>
      `;
      const buyNow = document.getElementById('buy-now');
      if (buyNow) buyNow.addEventListener('click', () => addToCart(product));
    })
    .catch(() => {
      detailRoot.innerHTML = '<p>商品详情加载失败</p>';
    });
}

function renderCart() {
  const cartRoot = document.getElementById('cart-items');
  const totalRoot = document.getElementById('cart-total');
  if (!cartRoot) return;

  const cart = getCart();
  cartRoot.innerHTML = '';
  if (!cart.length) {
    cartRoot.innerHTML = '<p>购物车为空</p>';
    if (totalRoot) totalRoot.textContent = '合计：0元';
    return;
  }

  let total = 0;
  cart.forEach((item) => {
    total += item.price * item.qty;
    const itemNode = document.createElement('div');
    itemNode.className = 'cart-item';
    itemNode.innerHTML = `
      <div><strong>${item.name}</strong> × ${item.qty}</div>
      <div>￥${item.price * item.qty}</div>
    `;
    cartRoot.appendChild(itemNode);
  });
  if (totalRoot) totalRoot.textContent = `合计：${total}元`;
}

function handleCheckoutSubmit() {
  const form = document.getElementById('checkout-form');
  const message = document.getElementById('checkout-message');
  if (!form) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const cart = getCart();
    const payload = {
      buyer: formData.get('buyer'),
      phone: formData.get('phone'),
      address: formData.get('address'),
      items: cart,
      total: cart.reduce((sum, item) => sum + item.price * item.qty, 0)
    };

    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (data.success) {
      localStorage.removeItem(cartKey);
      message.textContent = '订单提交成功，订单号：' + data.order.id;
      form.reset();
      renderCart();
    } else {
      message.textContent = data.message || '订单提交失败';
    }
  });
}

async function loadOrders() {
  const container = document.getElementById('order-list');
  if (!container) return;
  try {
    const res = await fetch('/api/orders');
    const orders = await res.json();
    container.innerHTML = orders.length ? orders.map((order) => `
      <div class="order-item">
        <div>订单号：${order.id}</div>
        <div>收货人：${order.buyer}</div>
        <div>地址：${order.address}</div>
        <div>总额：${order.total}元</div>
      </div>
    `).join('') : '<p>暂无订单</p>';
  } catch (error) {
    container.innerHTML = '<p>订单加载失败</p>';
  }
}

function handleAddProduct() {
  const form = document.getElementById('add-product-form');
  const message = document.getElementById('admin-message');
  if (!form) return;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (data.success) {
      message.textContent = '商品新增成功';
      form.reset();
      renderProducts();
      loadOrders();
    } else {
      message.textContent = data.message || '新增失败';
    }
  });
}

function handleAdminLogin() {
  const button = document.getElementById('login-button');
  const usernameInput = document.getElementById('login-username');
  const passwordInput = document.getElementById('login-password');
  const loginMessage = document.getElementById('login-message');
  const adminPanel = document.getElementById('admin-panel');
  const adminLogin = document.getElementById('admin-login');

  if (!button || !usernameInput || !passwordInput || !loginMessage || !adminPanel || !adminLogin) return;

  button.addEventListener('click', async () => {
    const payload = {
      username: usernameInput.value,
      password: passwordInput.value
    };
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (data.success) {
      loginMessage.textContent = '登录成功';
      adminLogin.style.display = 'none';
      adminPanel.style.display = 'block';
      loadOrders();
    } else {
      loginMessage.textContent = data.message || '登录失败';
    }
  });
}

function bindSearch() {
  const searchInput = document.getElementById('search-input');
  if (!searchInput) return;
  searchInput.addEventListener('input', renderProducts);
}

function init() {
  renderProducts();
  renderProductDetail();
  renderCart();
  handleCheckoutSubmit();
  handleAddProduct();
  loadOrders();
  handleAdminLogin();
  bindSearch();
}

window.addEventListener('DOMContentLoaded', init);

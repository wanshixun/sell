const { ensureDataFiles, dataFiles, readProducts, writeProducts, readOrders, writeOrders, readUsers, writeUsers, readCategories, writeCategories, makeId } = require('../services/storeService');

function createRouter() {
  ensureDataFiles();
  return async function handleRequest(req, res, url) {
    const pathname = url.pathname;
    if (pathname.startsWith('/api/')) {
      if (pathname === '/api/health') {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: true }));
        return;
      }
      if (pathname === '/api/products' && req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(readProducts()));
        return;
      }
      if (pathname === '/api/products' && req.method === 'POST') {
        const body = await readBody(req);
        const products = readProducts();
        const product = { id: makeId(), name: body.name || '新商品', desc: body.desc || '新商品', price: Number(body.price || 0), tag: body.tag || '新品', emoji: body.emoji || '🌱', category: body.category || '新品', stock: Number(body.stock || 0) };
        products.push(product);
        writeProducts(products);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ success: true, product }));
        return;
      }
      if (pathname.startsWith('/api/products/') && req.method === 'PUT') {
        const id = Number(pathname.split('/').pop());
        const body = await readBody(req);
        const products = readProducts();
        const index = products.findIndex((item) => item.id === id);
        if (index >= 0) {
          products[index] = { ...products[index], ...body, id };
          writeProducts(products);
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ success: true, product: products[index] }));
        } else {
          res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ success: false, message: '商品不存在' }));
        }
        return;
      }
      if (pathname.startsWith('/api/products/') && req.method === 'DELETE') {
        const id = Number(pathname.split('/').pop());
        const products = readProducts().filter((item) => item.id !== id);
        writeProducts(products);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ success: true, remaining: products }));
        return;
      }
      if (pathname === '/api/orders' && req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(readOrders()));
        return;
      }
      if (pathname === '/api/orders' && req.method === 'POST') {
        const body = await readBody(req);
        const orders = readOrders();
        const order = { id: makeId(), orderNo: `CNZ${makeId()}`, user: body.user || '游客', amount: Number(body.amount || 0), status: body.status || 'pending', goods: body.goods || [], createTime: new Date().toISOString() };
        orders.push(order);
        writeOrders(orders);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ success: true, order }));
        return;
      }
      if (pathname.startsWith('/api/orders/') && req.method === 'PUT') {
        const id = Number(pathname.split('/').pop());
        const body = await readBody(req);
        const orders = readOrders();
        const index = orders.findIndex((item) => item.id === id);
        if (index >= 0) {
          orders[index] = { ...orders[index], ...body, id };
          writeOrders(orders);
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ success: true, order: orders[index] }));
        } else {
          res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ success: false, message: '订单不存在' }));
        }
        return;
      }
      if (pathname === '/api/login' && req.method === 'POST') {
        const body = await readBody(req);
        const users = readUsers();
        const user = users.find((item) => item.username === body.username && item.password === body.password);
        if (user) {
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ success: true, user: { username: user.username, role: user.role } }));
        } else {
          res.writeHead(401, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ success: false, message: '用户名或密码错误' }));
        }
        return;
      }
      if (pathname === '/api/categories' && req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(readCategories()));
        return;
      }
      if (pathname === '/api/categories' && req.method === 'POST') {
        const body = await readBody(req);
        const categories = readCategories();
        const category = { id: makeId(), name: body.name || '新分类', icon: body.icon || '📦', desc: body.desc || '' };
        categories.push(category);
        writeCategories(categories);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ success: true, category }));
        return;
      }
      if (pathname.startsWith('/api/categories/') && req.method === 'PUT') {
        const id = Number(pathname.split('/').pop());
        const body = await readBody(req);
        const categories = readCategories();
        const index = categories.findIndex((item) => item.id === id);
        if (index >= 0) {
          categories[index] = { ...categories[index], ...body, id };
          writeCategories(categories);
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ success: true, category: categories[index] }));
        } else {
          res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ success: false, message: '分类不存在' }));
        }
        return;
      }
      if (pathname.startsWith('/api/categories/') && req.method === 'DELETE') {
        const id = Number(pathname.split('/').pop());
        const categories = readCategories().filter((item) => item.id !== id);
        writeCategories(categories);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ success: true, categories }));
        return;
      }
      if (pathname === '/api/users' && req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(readUsers()));
        return;
      }
      if (pathname === '/api/users' && req.method === 'POST') {
        const body = await readBody(req);
        const users = readUsers();
        const user = { id: makeId(), username: body.username || 'newuser', password: body.password || '123456', role: body.role || 'buyer' };
        users.push(user);
        writeUsers(users);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ success: true, user }));
        return;
      }
      if (pathname.startsWith('/api/users/') && req.method === 'DELETE') {
        const id = Number(pathname.split('/').pop());
        const users = readUsers().filter((item) => item.id !== id);
        writeUsers(users);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ success: true, users }));
        return;
      }
    }
    return false;
  };
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => { data += chunk; });
    req.on('end', () => {
      try { resolve(data ? JSON.parse(data) : {}); } catch (error) { reject(error); }
    });
    req.on('error', reject);
  });
}

module.exports = { createRouter };

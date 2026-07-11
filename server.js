const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const rootDir = __dirname;
const publicDir = path.join(rootDir, 'public');
const dataDir = path.join(rootDir, 'data');

const dataFiles = {
  products: path.join(dataDir, 'products.json'),
  orders: path.join(dataDir, 'orders.json'),
  users: path.join(dataDir, 'users.json')
};

function ensureDataFiles() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(dataFiles.products)) {
    fs.writeFileSync(dataFiles.products, JSON.stringify([
      {
        id: 1,
        name: '旗舰手机',
        price: 3999,
        image: 'https://picsum.photos/seed/phone/400/260',
        description: '高续航、超清拍照，适合日常和轻办公。',
        category: '数码'
      },
      {
        id: 2,
        name: '智能手表',
        price: 1299,
        image: 'https://picsum.photos/seed/watch/400/260',
        description: '支持心率检测和运动追踪。',
        category: '智能穿戴'
      },
      {
        id: 3,
        name: '轻薄笔记本',
        price: 5699,
        image: 'https://picsum.photos/seed/laptop/400/260',
        description: '高性能轻薄本，适合学生和创作者。',
        category: '电脑'
      },
      {
        id: 4,
        name: '机械键盘',
        price: 699,
        image: 'https://picsum.photos/seed/keyboard/400/260',
        description: '静音红轴，打字顺滑。',
        category: '办公'
      }
    ], null, 2));
  }
  if (!fs.existsSync(dataFiles.orders)) {
    fs.writeFileSync(dataFiles.orders, JSON.stringify([], null, 2));
  }
  if (!fs.existsSync(dataFiles.users)) {
    fs.writeFileSync(dataFiles.users, JSON.stringify([
      { username: 'admin', password: '123456', role: 'admin' }
    ], null, 2));
  }
}

function readJson(filePath, fallback) {
  try {
    const text = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(text);
  } catch (error) {
    return fallback;
  }
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
    });
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function serveStatic(res, filePath, contentType) {
  fs.readFile(filePath, (error, content) => {
    if (error) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }
    const isHtml = contentType.includes('text/html');
    res.writeHead(200, { 'Content-Type': contentType, 'Cache-Control': isHtml ? 'no-store' : 'public, max-age=3600' });
    res.end(content);
  });
}

const routeMap = {
  '/': '/index.html',
  '/products': '/products.html',
  '/product': '/product.html',
  '/cart': '/cart.html',
  '/checkout': '/checkout.html',
  '/admin': '/admin.html'
};

ensureDataFiles();

const server = http.createServer(async (req, res) => {
  const requestUrl = new URL(req.url, 'http://localhost');
  const pathname = requestUrl.pathname;

  if (pathname.startsWith('/api/')) {
    if (pathname === '/api/health') {
      sendJson(res, 200, { ok: true, message: 'API ready' });
      return;
    }

    if (pathname === '/api/products' && req.method === 'GET') {
      const products = readJson(dataFiles.products, []);
      sendJson(res, 200, products);
      return;
    }

    if (pathname === '/api/products' && req.method === 'POST') {
      try {
        const payload = await readBody(req);
        const products = readJson(dataFiles.products, []);
        const nextProduct = {
          id: Date.now(),
          name: payload.name || '新商品',
          price: Number(payload.price || 0),
          image: payload.image || 'https://picsum.photos/seed/new/400/260',
          description: payload.description || '新添加的商品',
          category: payload.category || '新品'
        };
        products.push(nextProduct);
        writeJson(dataFiles.products, products);
        sendJson(res, 200, { success: true, product: nextProduct });
      } catch (error) {
        sendJson(res, 400, { success: false, message: '新增商品失败' });
      }
      return;
    }

    if (pathname.startsWith('/api/products/') && req.method === 'GET') {
      const id = Number(pathname.split('/').pop());
      const products = readJson(dataFiles.products, []);
      const product = products.find((item) => item.id === id);
      if (product) {
        sendJson(res, 200, product);
      } else {
        sendJson(res, 404, { success: false, message: '商品不存在' });
      }
      return;
    }

    if (pathname === '/api/orders' && req.method === 'GET') {
      const orders = readJson(dataFiles.orders, []);
      sendJson(res, 200, orders);
      return;
    }

    if (pathname === '/api/orders' && req.method === 'POST') {
      try {
        const payload = await readBody(req);
        const orders = readJson(dataFiles.orders, []);
        const nextOrder = {
          id: Date.now(),
          buyer: payload.buyer || '访客',
          address: payload.address || '未填写',
          phone: payload.phone || '',
          items: payload.items || [],
          total: Number(payload.total || 0),
          createdAt: new Date().toISOString()
        };
        orders.push(nextOrder);
        writeJson(dataFiles.orders, orders);
        sendJson(res, 200, { success: true, order: nextOrder });
      } catch (error) {
        sendJson(res, 400, { success: false, message: '创建订单失败' });
      }
      return;
    }

    if (pathname === '/api/login' && req.method === 'POST') {
      try {
        const payload = await readBody(req);
        const users = readJson(dataFiles.users, []);
        const user = users.find((item) => item.username === payload.username && item.password === payload.password);
        if (user) {
          sendJson(res, 200, { success: true, user: { username: user.username, role: user.role } });
        } else {
          sendJson(res, 401, { success: false, message: '用户名或密码错误' });
        }
      } catch (error) {
        sendJson(res, 400, { success: false, message: '登录失败' });
      }
      return;
    }
  }

  if (pathname === '/favicon.ico') {
    res.writeHead(204);
    res.end();
    return;
  }

  const mappedFile = routeMap[pathname] || pathname;
  const candidatePath = path.join(publicDir, mappedFile.replace(/^\//, ''));
  const ext = path.extname(candidatePath);

  if (pathname.startsWith('/styles.css') || pathname.startsWith('/main.js')) {
    const assetPath = path.join(publicDir, pathname.replace(/^\//, ''));
    if (fs.existsSync(assetPath)) {
      const assetExt = path.extname(assetPath);
      const contentType = assetExt === '.css' ? 'text/css; charset=utf-8' : assetExt === '.js' ? 'application/javascript; charset=utf-8' : 'text/html; charset=utf-8';
      serveStatic(res, assetPath, contentType);
      return;
    }
  }

  if (!ext && fs.existsSync(candidatePath + '.html')) {
    serveStatic(res, candidatePath + '.html', 'text/html; charset=utf-8');
    return;
  }

  if ((pathname === '/products' || pathname === '/product' || pathname === '/cart' || pathname === '/checkout' || pathname === '/admin') && !pathname.includes('.')) {
    const targetPath = path.join(publicDir, pathname.replace(/^\//, '') + '.html');
    if (fs.existsSync(targetPath)) {
      serveStatic(res, targetPath, 'text/html; charset=utf-8');
      return;
    }
  }

  if (fs.existsSync(candidatePath) && fs.statSync(candidatePath).isFile()) {
    const contentType = ext === '.css' ? 'text/css; charset=utf-8' : ext === '.js' ? 'application/javascript; charset=utf-8' : 'text/html; charset=utf-8';
    serveStatic(res, candidatePath, contentType);
    return;
  }

  if (pathname === '/products' || pathname === '/product' || pathname === '/cart' || pathname === '/checkout' || pathname === '/admin') {
    serveStatic(res, path.join(publicDir, 'index.html'), 'text/html; charset=utf-8');
    return;
  }

  if (pathname === '/' || pathname === '/index.html') {
    serveStatic(res, path.join(publicDir, 'index.html'), 'text/html; charset=utf-8');
    return;
  }

  serveStatic(res, path.join(publicDir, 'index.html'), 'text/html; charset=utf-8');
});

const port = process.env.PORT || 3000;
server.listen(port, () => {
  console.log('Server running on http://localhost:' + port);
});

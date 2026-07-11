const http = require('http');

function request(pathname, options = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port: 3000, path: pathname, method: options.method || 'GET', headers: options.headers || {} }, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => resolve({ statusCode: res.statusCode, body: data }));
    });
    req.on('error', reject);
    if (options.body) req.write(options.body);
    req.end();
  });
}

(async () => {
  const home = await request('/');
  console.log('HOME', home.statusCode, home.body.slice(0, 80));
  const products = await request('/api/products');
  console.log('PRODUCTS', products.statusCode, products.body);
  const health = await request('/api/health');
  console.log('HEALTH', health.statusCode, health.body);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});

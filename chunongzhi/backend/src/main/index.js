const http = require('http');
const fs = require('fs');
const path = require('path');
const { createRouter } = require('../router');

const rootDir = path.resolve(__dirname, '..', '..', '..');
const frontendDir = path.join(rootDir, 'frontend');

function serveStatic(res, filePath, contentType) {
  fs.readFile(filePath, (error, content) => {
    if (error) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  });
}

const handleRequest = createRouter();
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const pathname = url.pathname;

  const handled = await handleRequest(req, res, url);
  if (handled !== false) return;

  if (pathname === '/favicon.ico') { res.writeHead(204); res.end(); return; }
  if (pathname === '/admin.html') {
    serveStatic(res, path.join(frontendDir, 'admin.html'), 'text/html; charset=utf-8');
    return;
  }
  if (pathname === '/admin.css') {
    serveStatic(res, path.join(frontendDir, 'admin.css'), 'text/css; charset=utf-8');
    return;
  }
  if (pathname === '/admin.js') {
    serveStatic(res, path.join(frontendDir, 'admin.js'), 'application/javascript; charset=utf-8');
    return;
  }
  if (pathname.startsWith('/src/')) {
    const assetPath = path.join(frontendDir, pathname.replace(/^\//, ''));
    if (fs.existsSync(assetPath) && fs.statSync(assetPath).isFile()) {
      const ext = path.extname(assetPath);
      const contentType = ext === '.css' ? 'text/css; charset=utf-8' : ext === '.js' ? 'application/javascript; charset=utf-8' : 'text/html; charset=utf-8';
      serveStatic(res, assetPath, contentType);
      return;
    }
  }
  const assetPath = path.join(frontendDir, pathname.replace(/^\//, ''));
  if (fs.existsSync(assetPath) && fs.statSync(assetPath).isFile()) {
    const ext = path.extname(assetPath);
    const contentType = ext === '.css' ? 'text/css; charset=utf-8' : ext === '.js' ? 'application/javascript; charset=utf-8' : 'text/html; charset=utf-8';
    serveStatic(res, assetPath, contentType);
    return;
  }
  serveStatic(res, path.join(frontendDir, 'index.html'), 'text/html; charset=utf-8');
});

const port = process.env.PORT || 3000;
server.listen(port, () => console.log('Server running on http://localhost:' + port));

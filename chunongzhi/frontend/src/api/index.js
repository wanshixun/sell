(function (global) {
  async function requestJson(path, options = {}) {
    const response = await fetch(path, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
    return response.json();
  }

  function buildUrl(path) {
    return path.startsWith('/api/') ? path : `/api/${path.replace(/^\//, '')}`;
  }

  const api = {
    loginAdmin(username, password) {
      return requestJson(buildUrl('/login'), {
        method: 'POST',
        body: JSON.stringify({ username, password })
      });
    },
    getProducts() { return requestJson(buildUrl('/products')); },
    createProduct(payload) { return requestJson(buildUrl('/products'), { method: 'POST', body: JSON.stringify(payload) }); },
    updateProduct(id, payload) { return requestJson(buildUrl(`/products/${id}`), { method: 'PUT', body: JSON.stringify(payload) }); },
    deleteProduct(id) { return requestJson(buildUrl(`/products/${id}`), { method: 'DELETE' }); },
    getOrders() { return requestJson(buildUrl('/orders')); },
    updateOrder(id, payload) { return requestJson(buildUrl(`/orders/${id}`), { method: 'PUT', body: JSON.stringify(payload) }); },
    getUsers() { return requestJson(buildUrl('/users')); },
    deleteUser(id) { return requestJson(buildUrl(`/users/${id}`), { method: 'DELETE' }); },
    getCategories() { return requestJson(buildUrl('/categories')); },
    createCategory(payload) { return requestJson(buildUrl('/categories'), { method: 'POST', body: JSON.stringify(payload) }); },
    updateCategory(id, payload) { return requestJson(buildUrl(`/categories/${id}`), { method: 'PUT', body: JSON.stringify(payload) }); },
    deleteCategory(id) { return requestJson(buildUrl(`/categories/${id}`), { method: 'DELETE' }); }
  };

  global.StoreApi = api;
})(window);

(function (root, factory) {
  const httpClient = factory();

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = httpClient;
  }

  root.httpClient = httpClient;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  const buildUrl = (path) => {
    if (!path) return path;
    if (/^https?:\/\//i.test(path)) return path;
    if (typeof window !== 'undefined' && window.location) {
      const base = window.location.origin;
      return `${base}${path.startsWith('/') ? '' : '/'}${path}`;
    }
    return path;
  };

  async function request(path, options = {}) {
    const defaultHeaders = {
      'Content-Type': 'application/json'
    };

    const token = typeof localStorage !== 'undefined' ? localStorage.getItem('token') : null;
    if (token) {
      defaultHeaders.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(buildUrl(path), {
      ...options,
      headers: {
        ...defaultHeaders,
        ...(options.headers || {})
      }
    });

    const contentType = response.headers.get('content-type') || '';
    const payload = contentType.includes('application/json') ? await response.json().catch(() => null) : await response.text();

    if (!response.ok) {
      const message = typeof payload === 'object' && payload !== null ? payload.mensagem || payload.erro || 'Erro inesperado' : payload;
      throw new Error(message);
    }

    return payload;
  }

  function get(path, options = {}) {
    return request(path, { ...options, method: 'GET' });
  }

  function post(path, body, options = {}) {
    return request(path, { ...options, method: 'POST', body: JSON.stringify(body) });
  }

  function put(path, body, options = {}) {
    return request(path, { ...options, method: 'PUT', body: JSON.stringify(body) });
  }

  function remove(path, options = {}) {
    return request(path, { ...options, method: 'DELETE' });
  }

  return {
    request,
    get,
    post,
    put,
    remove
  };
});

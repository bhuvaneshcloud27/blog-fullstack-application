const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        Accept: 'application/json',
        ...options.headers,
      },
    });
  } catch {
    throw new Error(
      'Cannot connect to the Blog API. Start the Spring Boot backend and check the API URL.',
    );
  }

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : await response.text().catch(() => '');

  if (!response.ok) {
    const validationMessage = payload?.validationErrors
      ? Object.entries(payload.validationErrors)
          .map(([field, message]) => `${field}: ${message}`)
          .join(' | ')
      : '';
    const message = validationMessage || payload?.message || payload?.error || `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  return payload;
}

export const blogApi = {
  health: () => request('/actuator/health'),

  getPosts: ({ page = 0, size = 6 } = {}) =>
    request(`/api/v1/posts?page=${encodeURIComponent(page)}&size=${encodeURIComponent(size)}`),

  getPost: (id) => request(`/api/v1/posts/${encodeURIComponent(id)}`),

  createPost: (post) =>
    request('/api/v1/posts', { method: 'POST', body: JSON.stringify(post) }),

  updatePost: (id, post) =>
    request(`/api/v1/posts/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(post),
    }),

  deletePost: (id) =>
    request(`/api/v1/posts/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};

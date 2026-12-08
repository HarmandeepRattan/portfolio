const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const isFormData = options.body instanceof FormData;
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(options.headers || {})
    },
    ...options
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return payload;
}

function buildResourceApi(resource) {
  return {
    list: (params = {}) => {
      const search = new URLSearchParams(params).toString();
      return request(`/${resource}${search ? `?${search}` : ''}`);
    },
    get: (id) => request(`/${resource}/${id}`),
    create: (data) => request(`/${resource}`, { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) =>
      request(`/${resource}/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    remove: (id) => request(`/${resource}/${id}`, { method: 'DELETE' })
  };
}

export const authApi = {
  login: (identifier, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password })
    }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me')
};

export const uploadApi = {
  uploadSingle: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return request('/upload/single', { method: 'POST', body: formData });
  },
  uploadMultiple: (files) => {
    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append('images', file));
    return request('/upload/multiple', { method: 'POST', body: formData });
  },
  uploadVideo: (file) => {
    const formData = new FormData();
    formData.append('video', file);
    return request('/upload/video', { method: 'POST', body: formData });
  }
};

export const aboutApi = {
  get: () => request('/about'),
  update: (data) => request('/about', { method: 'PUT', body: JSON.stringify(data) })
};

export const skillsApi = buildResourceApi('skills');
export const servicesApi = buildResourceApi('services');

export const projectsApi = {
  ...buildResourceApi('projects'),
  togglePublish: (id, published) =>
    request(`/projects/${id}/publish`, {
      method: 'PATCH',
      body: JSON.stringify({ published })
    })
};

export const contactApi = {
  send: (data) => request('/contact', { method: 'POST', body: JSON.stringify(data) }),
  list: () => request('/contact'),
  updateStatus: (id, status) =>
    request(`/contact/${id}`, { method: 'PUT', body: JSON.stringify({ status }) }),
  remove: (id) => request(`/contact/${id}`, { method: 'DELETE' })
};

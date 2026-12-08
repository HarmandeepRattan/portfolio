const DEPLOYED_API_ORIGIN = 'https://portfolio-backend-l1pa.onrender.com';

function isLocalHost(hostname) {
  return (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '[::1]' ||
    /^(192\.168|10)\./.test(hostname)
  );
}

/**
 * Where the backend lives ('' means same origin).
 * - VITE_API_ORIGIN overrides everything when set in a .env file.
 * - On localhost the Vite dev proxy forwards /api and /uploads to :5000.
 * - Anywhere else (the deployed client) talks to the Render backend.
 */
export const API_ORIGIN = (
  import.meta.env.VITE_API_ORIGIN ??
  (isLocalHost(window.location.hostname) ? '' : DEPLOYED_API_ORIGIN)
).replace(/\/+$/, '');

const API_BASE = import.meta.env.VITE_API_URL || `${API_ORIGIN}/api`;

/** Turns backend-relative media paths (/uploads/...) into absolute URLs when the API is remote. */
export function resolveMediaUrl(url) {
  if (API_ORIGIN && typeof url === 'string' && url.startsWith('/uploads/')) {
    return `${API_ORIGIN}${url}`;
  }
  return url;
}

function resolveMediaUrls(value) {
  if (typeof value === 'string') return resolveMediaUrl(value);
  if (Array.isArray(value)) return value.map(resolveMediaUrls);
  if (value && typeof value === 'object') {
    const out = {};
    for (const [key, val] of Object.entries(value)) out[key] = resolveMediaUrls(val);
    return out;
  }
  return value;
}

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
  return resolveMediaUrls(payload);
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

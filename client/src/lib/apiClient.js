const API_BASE = (import.meta.env?.VITE_API_URL || '/api').replace(/\/$/, '');

export async function apiRequest(path, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    cache: 'no-store',
    ...options,
    headers,
    credentials: 'include',
    body: isFormData
      ? options.body
      : options.body !== undefined
        ? JSON.stringify(options.body)
        : undefined,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.details = data.details;
    throw err;
  }
  return data;
}

export const uploadImageToCloudinaryApi = async (file, { subfolder = 'projects', oldPublicId } = {}) => {
  const form = new FormData();
  form.append('image', file);
  form.append('subfolder', subfolder);
  if (oldPublicId) form.append('oldPublicId', oldPublicId);
  return apiRequest('/upload/image', { method: 'POST', body: form });
};

export const uploadHeroMascotApi = async (file) => {
  const form = new FormData();
  form.append('image', file);
  return apiRequest('/upload/hero-mascot', { method: 'POST', body: form });
};

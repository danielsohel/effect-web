const API_BASE = 'http://localhost:3001/api';

export async function fetchApi(endpoint, options = {}) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'An error occurred' }));
    throw new Error(error.error || 'An error occurred');
  }

  return response.json();
}

// Events API
export const eventsApi = {
  getAll: () => fetchApi('/events'),
  getById: (id) => fetchApi(`/events/${id}`),
  create: (data) => fetchApi('/events', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => fetchApi(`/events/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => fetchApi(`/events/${id}`, { method: 'DELETE' }),
};

// Templates API
export const templatesApi = {
  getAll: () => fetchApi('/templates'),
  getById: (id) => fetchApi(`/templates/${id}`),
  create: (data) => fetchApi('/templates', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => fetchApi(`/templates/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => fetchApi(`/templates/${id}`, { method: 'DELETE' }),

  // Update template name only
  updateName: (id, name) => fetchApi(`/templates/${id}`, { method: 'PATCH', body: JSON.stringify({ name }) }),

  // Upload a .docx template file
  upload: async (file, name) => {
    const formData = new FormData();
    formData.append('file', file);
    if (name) formData.append('name', name);

    const response = await fetch(`${API_BASE}/templates/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Upload failed' }));
      throw new Error(error.error || 'Upload failed');
    }

    return response.json();
  },

  // Download template file
  download: (id) => `${API_BASE}/templates/${id}/download`,
};

// Equipment API
export const equipmentApi = {
  getByEvent: (eventId) => fetchApi(`/events/${eventId}/equipment`),
  create: (eventId, data) => fetchApi(`/events/${eventId}/equipment`, { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => fetchApi(`/equipment/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => fetchApi(`/equipment/${id}`, { method: 'DELETE' }),
};

// Stats API
export const statsApi = {
  get: () => fetchApi('/stats'),
};

// Event Tables API (Custom tables for document generation)
export const eventTablesApi = {
  get: (eventId) => fetchApi(`/events/${eventId}/table`),
  save: (eventId, data) => fetchApi(`/events/${eventId}/table`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
};

// Document Generation API
export const documentsApi = {
  generate: async (templateId, eventId, selectedColumns = null, selectedRows = null) => {
    const response = await fetch(`${API_BASE}/generate-document`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ templateId, eventId, selectedColumns, selectedRows }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Generation failed' }));
      throw new Error(error.error || 'Generation failed');
    }

    // Return blob for file download
    return response.blob();
  },
};

// Profile API
export const profileApi = {
  get: () => fetchApi('/profile'),
  update: (data) => fetchApi('/profile', { method: 'PUT', body: JSON.stringify(data) }),

  // Upload profile image
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append('image', file);

    const response = await fetch(`${API_BASE}/profile/image`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Upload failed' }));
      throw new Error(error.error || 'Upload failed');
    }

    return response.json();
  },
};

// Workers API (Global team members)
export const workersApi = {
  getAll: () => fetchApi('/workers'),
  getById: (id) => fetchApi(`/workers/${id}`),
  create: (data) => fetchApi('/workers', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => fetchApi(`/workers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => fetchApi(`/workers/${id}`, { method: 'DELETE' }),
};

// Event-Worker Assignment API
export const eventWorkersApi = {
  getByEvent: (eventId) => fetchApi(`/events/${eventId}/workers`),
  assign: (eventId, workerId) => fetchApi(`/events/${eventId}/workers`, { method: 'POST', body: JSON.stringify({ workerId }) }),
  remove: (eventId, workerId) => fetchApi(`/events/${eventId}/workers/${workerId}`, { method: 'DELETE' }),
};

// AI Chat API
export const chatApi = {
  send: (messages) => fetchApi('/chat', { method: 'POST', body: JSON.stringify({ messages }) }),
};

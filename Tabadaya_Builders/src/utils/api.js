// src/utils/api.js
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const getAuthHeaders = (token, isFormData = false) => {
  const headers = {};
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  const authToken = token || localStorage.getItem('tabadaya_token');
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }
  return headers;
};

export const api = {
  // --- AUTH ---
  async login(credentials) {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Login failed');
    return data.data;
  },

  async register(userData) {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Registration failed');
    return data.data;
  },

  async getMe(token) {
    const res = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: getAuthHeaders(token)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch current user');
    return data.data;
  },

  // --- PROPERTIES ---
  async getProperties(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE_URL}/properties${query ? `?${query}` : ''}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch properties');
    return data.data || [];
  },

  async getPropertyById(id) {
    const res = await fetch(`${API_BASE_URL}/properties/${id}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Property not found');
    return data.data;
  },

  async createProperty(propertyData, token) {
    const res = await fetch(`${API_BASE_URL}/properties`, {
      method: 'POST',
      headers: getAuthHeaders(token),
      body: JSON.stringify(propertyData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to create property');
    return data.data;
  },

  async updateProperty(id, propertyData, token) {
    const res = await fetch(`${API_BASE_URL}/properties/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(token),
      body: JSON.stringify(propertyData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to update property');
    return data.data;
  },

  async deleteProperty(id, token) {
    const res = await fetch(`${API_BASE_URL}/properties/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(token)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to delete property');
    return data;
  },

  // --- MEDIA UPLOAD (Cloudinary) ---
  async uploadMedia(file, token) {
    const formData = new FormData();
    formData.append('media', file);

    const res = await fetch(`${API_BASE_URL}/properties/upload-media`, {
      method: 'POST',
      headers: getAuthHeaders(token, true),
      body: formData
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Media upload failed');
    return data.data; // { url, resourceType }
  },

  // --- PROJECT UPDATES (Manager milestones) ---
  async getProjectUpdates(propertyId = '') {
    const query = propertyId ? `?propertyId=${propertyId}` : '';
    const res = await fetch(`${API_BASE_URL}/project-updates${query}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch updates');
    return data.data || [];
  },

  async createProjectUpdate(updateData, token) {
    const res = await fetch(`${API_BASE_URL}/project-updates`, {
      method: 'POST',
      headers: getAuthHeaders(token),
      body: JSON.stringify(updateData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to post update');
    return data.data;
  },

  async deleteProjectUpdate(id, token) {
    const res = await fetch(`${API_BASE_URL}/project-updates/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(token)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to delete update');
    return data;
  },

  // --- USERS & MANAGERS (Admin) ---
  async getAllUsers(params = {}, token) {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE_URL}/users${query ? `?${query}` : ''}`, {
      headers: getAuthHeaders(token)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch users');
    return data.data || [];
  },

  async createUserByAdmin(userData, token) {
    const res = await fetch(`${API_BASE_URL}/users`, {
      method: 'POST',
      headers: getAuthHeaders(token),
      body: JSON.stringify(userData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to create user');
    return data.data;
  },

  async toggleBlockUser(id, token) {
    const res = await fetch(`${API_BASE_URL}/users/${id}/block`, {
      method: 'PATCH',
      headers: getAuthHeaders(token)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to update block status');
    return data.data;
  },

  async updateUser(id, userData, token) {
    const res = await fetch(`${API_BASE_URL}/users/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(token),
      body: JSON.stringify(userData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to update user');
    return data.data;
  },

  async deleteUser(id, token) {
    const res = await fetch(`${API_BASE_URL}/users/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(token)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to delete user');
    return data;
  },

  async getManagers() {
    const res = await fetch(`${API_BASE_URL}/users/managers`);
    const data = await res.json();
    if (!res.ok) return [];
    return data.data || [];
  },

  // --- MEETUPS & CONTACT INQUIRIES ---
  async createMeetup(meetupData) {
    const res = await fetch(`${API_BASE_URL}/meetups`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(meetupData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to schedule meetup');
    return data.data;
  },

  async getAllMeetups(params = {}, token) {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE_URL}/meetups${query ? `?${query}` : ''}`, {
      headers: getAuthHeaders(token)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch meetups');
    return data.data || [];
  },

  async updateMeetupStatus(id, updateData, token) {
    const res = await fetch(`${API_BASE_URL}/meetups/${id}`, {
      method: 'PATCH',
      headers: getAuthHeaders(token),
      body: JSON.stringify(updateData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to update meetup status');
    return data.data;
  },

  async deleteMeetup(id, token) {
    const res = await fetch(`${API_BASE_URL}/meetups/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(token)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to delete meetup');
    return data;
  }
};

import axios from 'axios';

// Replace with your machine's IP address if testing on a physical device
const API_URL = 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Mock initial data
const DEFAULT_PROFILE = {
  name: 'Amina Okoro',
  email: 'q@gmail.com',
  role: 'Senior Project Manager',
  location: 'Lagos, Nigeria',
  avatarUrl: 'https://i.pravatar.cc/300?u=amina',
  skills: ['AGILE', 'STRATEGIC PLANNING', 'TEAM LEADERSHIP', 'RISK MGMT'],
  cvName: 'Amina_CV_2024.pdf',
  cvDate: 'Updated 2 days ago'
};

export const userService = {
  login: async (email, password) => {
    try {
      const response = await apiClient.post('/users/login', { email, password });
      return response.data;
    } catch (error) {
      if (email === 'q@gmail.com' && password === '123') {
        // Fetch from localStorage if exists
        const stored = localStorage.getItem('user_profile');
        const user = stored ? JSON.parse(stored) : DEFAULT_PROFILE;
        return { message: 'Login successful (Mock)', user: { ...user, id: 'mock-1' } };
      }
      throw error.response?.data || { message: 'Network error' };
    }
  },
  
  register: async (name, email, password) => {
    try {
      const response = await apiClient.post('/users/register', { name, email, password });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Network error' };
    }
  },
  
  getProfile: async (userId) => {
    try {
      const response = await apiClient.get(`/users/${userId}`);
      return response.data;
    } catch (error) {
      // Fallback to localStorage for mock user
      const stored = localStorage.getItem('user_profile');
      return stored ? JSON.parse(stored) : DEFAULT_PROFILE;
    }
  },

  updateProfile: async (userId, profileData) => {
    try {
      const response = await apiClient.put(`/users/${userId}`, profileData);
      return response.data;
    } catch (error) {
      // Save to localStorage for mock/demo purposes
      localStorage.setItem('user_profile', JSON.stringify(profileData));
      return { message: 'Profile updated locally', data: profileData };
    }
  },

  getUsers: async () => {
    try {
      const response = await apiClient.get('/users');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Network error' };
    }
  },
};

export const tenderService = {
  getTenders: async () => {
    try {
      const response = await apiClient.get('/tenders');
      return response.data;
    } catch (error) {
      // Return some mock if failed
      return [
        {
          id: 'mock-t1',
          type: 'NGO',
          status: 'OPEN',
          title: 'WASH Project Equipment',
          company: 'Global Health Initiative',
          location: 'Lagos, Nigeria',
          description: 'Seeking qualified vendors for water pumps and filtration systems.',
          postedDate: 'Oct 15, 2023',
          deadline: 'Nov 05, 2023',
          category: 'Healthcare / NGO'
        }
      ];
    }
  },
  getTenderById: async (id) => {
    try {
      const response = await apiClient.get(`/tenders/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Network error' };
    }
  }
};

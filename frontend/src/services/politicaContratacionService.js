import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8001/api';

// Función para obtener headers con token
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

const politicaContratacionService = {
  // Obtener todas las políticas de contratación
  getPoliticas: async (params = {}) => {
    try {
      const response = await axios.get(`${API_URL}/politicas-contratacion`, { 
        params,
        headers: getAuthHeaders()
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Obtener una política de contratación por ID
  getPoliticaById: async (id) => {
    try {
      const response = await axios.get(`${API_URL}/politicas-contratacion/${id}`, {
        headers: getAuthHeaders()
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Crear nueva política de contratación
  createPolitica: async (data) => {
    try {
      const response = await axios.post(`${API_URL}/politicas-contratacion`, data, {
        headers: getAuthHeaders()
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Actualizar política de contratación
  updatePolitica: async (id, data) => {
    try {
      const response = await axios.put(`${API_URL}/politicas-contratacion/${id}`, data, {
        headers: getAuthHeaders()
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Eliminar política de contratación
  deletePolitica: async (id) => {
    try {
      const response = await axios.delete(`${API_URL}/politicas-contratacion/${id}`, {
        headers: getAuthHeaders()
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};

export default politicaContratacionService;

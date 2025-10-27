import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8001/api';

// Función para obtener headers con token
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

const fichaAccionService = {
  // Obtener todas las fichas de acción con filtros
  getFichas: async (params = {}) => {
    try {
      const response = await axios.get(`${API_URL}/fichas-accion`, { 
        params,
        headers: getAuthHeaders()
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Obtener una ficha de acción por ID
  getFichaById: async (id) => {
    try {
      const response = await axios.get(`${API_URL}/fichas-accion/${id}`, {
        headers: getAuthHeaders()
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Crear nueva ficha de acción
  createFicha: async (data) => {
    try {
      const response = await axios.post(`${API_URL}/fichas-accion`, data, {
        headers: getAuthHeaders()
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Actualizar ficha de acción
  updateFicha: async (id, data) => {
    try {
      const response = await axios.put(`${API_URL}/fichas-accion/${id}`, data, {
        headers: getAuthHeaders()
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Eliminar ficha de acción
  deleteFicha: async (id) => {
    try {
      const response = await axios.delete(`${API_URL}/fichas-accion/${id}`, {
        headers: getAuthHeaders()
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Obtener rubros económicos disponibles
  getRubrosEconomicos: async () => {
    try {
      const response = await axios.get(`${API_URL}/fichas-accion/rubros-economicos`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Obtener rubros (Servicios y Bienes)
  getRubros: () => {
    // Retornamos directamente los dos rubros
    return ['Servicios', 'Bienes'];
  },

  // Obtener actividades de Bienes
  getActividadesBienes: async () => {
    try {
      const response = await axios.get(`${API_URL}/proveedores-locales/categorias-bienes`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Obtener actividades de Servicios
  getActividadesServicios: async () => {
    try {
      const response = await axios.get(`${API_URL}/proveedores-locales/categorias-servicios`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Formatear presupuesto
  formatearPresupuesto: (monto) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS'
    }).format(monto);
  }
};

export default fichaAccionService;

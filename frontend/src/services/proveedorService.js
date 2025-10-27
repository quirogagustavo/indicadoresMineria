import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8001/api';

// Función para obtener headers con token
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

const proveedorService = {
  // Obtener todos los proveedores con filtros
  getProveedores: async (params = {}) => {
    try {
      const response = await axios.get(`${API_URL}/proveedores-locales`, { 
        params,
        headers: getAuthHeaders()
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Obtener un proveedor por ID
  getProveedorById: async (id) => {
    try {
      const response = await axios.get(`${API_URL}/proveedores-locales/${id}`, {
        headers: getAuthHeaders()
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Crear nuevo proveedor
  createProveedor: async (data) => {
    try {
      const response = await axios.post(`${API_URL}/proveedores-locales`, data, {
        headers: getAuthHeaders()
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Actualizar proveedor
  updateProveedor: async (id, data) => {
    try {
      const response = await axios.put(`${API_URL}/proveedores-locales/${id}`, data, {
        headers: getAuthHeaders()
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Eliminar proveedor
  deleteProveedor: async (id) => {
    try {
      const response = await axios.delete(`${API_URL}/proveedores-locales/${id}`, {
        headers: getAuthHeaders()
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Obtener estadísticas
  getEstadisticas: async () => {
    try {
      const response = await axios.get(`${API_URL}/proveedores-locales/estadisticas`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Obtener opciones de localidad de proveedores
  getLocalidades: async () => {
    try {
      const response = await axios.get(`${API_URL}/proveedores-locales/localidades`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Obtener opciones de rubro
  getRubros: async () => {
    try {
      const response = await axios.get(`${API_URL}/proveedores-locales/rubros`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Obtener categorías para Bienes
  getCategoriasBienes: async () => {
    try {
      const response = await axios.get(`${API_URL}/proveedores-locales/categorias-bienes`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Obtener categorías para Servicios
  getCategoriasServicios: async () => {
    try {
      const response = await axios.get(`${API_URL}/proveedores-locales/categorias-servicios`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Obtener categorías ARCA
  getCategoriasArca: async () => {
    try {
      const response = await axios.get(`${API_URL}/proveedores-locales/categorias-arca`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Validar CUIT
  validarCuit: (cuit) => {
    // Remover guiones y espacios
    const cuitLimpio = cuit.replace(/[^0-9]/g, '');
    
    if (cuitLimpio.length !== 11) {
      return false;
    }

    // Algoritmo de validación de CUIT
    const multipliers = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
    let sum = 0;

    for (let i = 0; i < 10; i++) {
      sum += parseInt(cuitLimpio[i]) * multipliers[i];
    }

    let verifier = 11 - (sum % 11);
    if (verifier === 11) verifier = 0;
    if (verifier === 10) verifier = 9;

    return verifier === parseInt(cuitLimpio[10]);
  },

  // Formatear CUIT
  formatearCuit: (cuit) => {
    const cuitLimpio = cuit.replace(/[^0-9]/g, '');
    if (cuitLimpio.length === 11) {
      return `${cuitLimpio.substr(0, 2)}-${cuitLimpio.substr(2, 8)}-${cuitLimpio.substr(10, 1)}`;
    }
    return cuit;
  }
};

export default proveedorService;

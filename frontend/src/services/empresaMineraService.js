import axios from 'axios';

const API_URL = 'http://localhost:8001/api/empresas-mineras';

/**
 * Servicio para gestionar empresas mineras
 */
const empresaMineraService = {
  /**
   * Obtener token de autenticación
   */
  getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      }
    };
  },

  /**
   * Obtener todas las empresas mineras
   * @param {Object} params - Parámetros de búsqueda (search, page)
   * @returns {Promise} Lista de empresas mineras paginada
   */
  async getAll(params = {}) {
    try {
      const response = await axios.get(API_URL, {
        ...this.getAuthHeaders(),
        params
      });
      return response.data;
    } catch (error) {
      console.error('Error al obtener empresas mineras:', error);
      throw error;
    }
  },

  /**
   * Obtener una empresa minera por ID
   * @param {number} id - ID de la empresa minera
   * @returns {Promise} Datos de la empresa minera
   */
  async getById(id) {
    try {
      const response = await axios.get(`${API_URL}/${id}`, this.getAuthHeaders());
      return response.data;
    } catch (error) {
      console.error('Error al obtener empresa minera:', error);
      throw error;
    }
  },

  /**
   * Crear una nueva empresa minera
   * @param {Object} data - Datos de la empresa minera
   * @returns {Promise} Empresa minera creada
   */
  async create(data) {
    try {
      const response = await axios.post(API_URL, data, this.getAuthHeaders());
      return response.data;
    } catch (error) {
      console.error('Error al crear empresa minera:', error);
      throw error;
    }
  },

  /**
   * Actualizar una empresa minera
   * @param {number} id - ID de la empresa minera
   * @param {Object} data - Datos actualizados
   * @returns {Promise} Empresa minera actualizada
   */
  async update(id, data) {
    try {
      const response = await axios.put(`${API_URL}/${id}`, data, this.getAuthHeaders());
      return response.data;
    } catch (error) {
      console.error('Error al actualizar empresa minera:', error);
      throw error;
    }
  },

  /**
   * Eliminar una empresa minera
   * @param {number} id - ID de la empresa minera
   * @returns {Promise} Mensaje de confirmación
   */
  async delete(id) {
    try {
      const response = await axios.delete(`${API_URL}/${id}`, this.getAuthHeaders());
      return response.data;
    } catch (error) {
      console.error('Error al eliminar empresa minera:', error);
      throw error;
    }
  },

  /**
   * Obtener estadísticas de una empresa minera
   * @param {number} id - ID de la empresa minera
   * @returns {Promise} Estadísticas de la empresa
   */
  async getEstadisticas(id) {
    try {
      const response = await axios.get(`${API_URL}/${id}/estadisticas`, this.getAuthHeaders());
      return response.data;
    } catch (error) {
      console.error('Error al obtener estadísticas:', error);
      throw error;
    }
  }
};

export default empresaMineraService;

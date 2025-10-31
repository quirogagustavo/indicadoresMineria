import axios from 'axios';

const API_URL = 'http://localhost:8001/api/usuarios';

/**
 * Servicio para gestionar usuarios y su vinculación con empresas
 */
const userService = {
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
   * Obtener todos los usuarios
   * @param {Object} params - Parámetros de búsqueda (search, empresa_minera_id, rol, page)
   * @returns {Promise} Lista de usuarios paginada
   */
  async getAll(params = {}) {
    try {
      const response = await axios.get(API_URL, {
        ...this.getAuthHeaders(),
        params
      });
      return response.data;
    } catch (error) {
      console.error('Error al obtener usuarios:', error);
      throw error;
    }
  },

  /**
   * Obtener un usuario por ID
   * @param {number} id - ID del usuario
   * @returns {Promise} Datos del usuario
   */
  async getById(id) {
    try {
      const response = await axios.get(`${API_URL}/${id}`, this.getAuthHeaders());
      return response.data;
    } catch (error) {
      console.error('Error al obtener usuario:', error);
      throw error;
    }
  },

  /**
   * Crear un nuevo usuario
   * @param {Object} data - Datos del usuario (name, email, password, empresa_minera_id, rol)
   * @returns {Promise} Usuario creado
   */
  async create(data) {
    try {
      const response = await axios.post(API_URL, data, this.getAuthHeaders());
      return response.data;
    } catch (error) {
      console.error('Error al crear usuario:', error);
      throw error;
    }
  },

  /**
   * Actualizar un usuario
   * @param {number} id - ID del usuario
   * @param {Object} data - Datos actualizados
   * @returns {Promise} Usuario actualizado
   */
  async update(id, data) {
    try {
      const response = await axios.put(`${API_URL}/${id}`, data, this.getAuthHeaders());
      return response.data;
    } catch (error) {
      console.error('Error al actualizar usuario:', error);
      throw error;
    }
  },

  /**
   * Eliminar un usuario
   * @param {number} id - ID del usuario
   * @returns {Promise} Mensaje de confirmación
   */
  async delete(id) {
    try {
      const response = await axios.delete(`${API_URL}/${id}`, this.getAuthHeaders());
      return response.data;
    } catch (error) {
      console.error('Error al eliminar usuario:', error);
      throw error;
    }
  },

  /**
   * Vincular un usuario con una empresa
   * @param {number} userId - ID del usuario
   * @param {number} empresaId - ID de la empresa
   * @param {string} rol - Rol del usuario (opcional)
   * @returns {Promise} Usuario actualizado
   */
  async vincularEmpresa(userId, empresaId, rol = null) {
    try {
      const data = {
        empresa_minera_id: empresaId
      };
      if (rol) {
        data.rol = rol;
      }
      const response = await axios.post(
        `${API_URL}/${userId}/vincular-empresa`,
        data,
        this.getAuthHeaders()
      );
      return response.data;
    } catch (error) {
      console.error('Error al vincular usuario con empresa:', error);
      throw error;
    }
  },

  /**
   * Obtener usuarios de una empresa específica
   * @param {number} empresaId - ID de la empresa
   * @returns {Promise} Lista de usuarios
   */
  async porEmpresa(empresaId) {
    try {
      const response = await axios.get(
        `http://localhost:8001/api/empresas-mineras/${empresaId}/usuarios`,
        this.getAuthHeaders()
      );
      return response.data;
    } catch (error) {
      console.error('Error al obtener usuarios de la empresa:', error);
      throw error;
    }
  }
};

export default userService;

import axios from 'axios';

const API_URL = 'http://localhost:8001/api/capacitaciones';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'multipart/form-data'
    }
  };
};

const getAuthHeadersJson = () => {
  const token = localStorage.getItem('token');
  return {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  };
};

export const getCapacitaciones = async () => {
  try {
    const response = await axios.get(API_URL, getAuthHeadersJson());
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getCapacitacionById = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/${id}`, getAuthHeadersJson());
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const createCapacitacion = async (capacitacionData) => {
  try {
    const formData = new FormData();
    
    // Agregar todos los campos al FormData
    Object.keys(capacitacionData).forEach(key => {
      if (capacitacionData[key] !== null && capacitacionData[key] !== undefined) {
        formData.append(key, capacitacionData[key]);
      }
    });

    const response = await axios.post(API_URL, formData, getAuthHeaders());
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateCapacitacion = async (id, capacitacionData) => {
  try {
    const formData = new FormData();
    
    // Agregar _method para simular PUT con FormData
    formData.append('_method', 'PUT');
    
    // Agregar todos los campos al FormData
    Object.keys(capacitacionData).forEach(key => {
      if (capacitacionData[key] !== null && capacitacionData[key] !== undefined) {
        formData.append(key, capacitacionData[key]);
      }
    });

    const response = await axios.post(`${API_URL}/${id}`, formData, getAuthHeaders());
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteCapacitacion = async (id) => {
  try {
    const response = await axios.delete(`${API_URL}/${id}`, getAuthHeadersJson());
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const descargarArchivo = async (id) => {
  try {
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_URL}/${id}/descargar`, {
      headers: {
        'Authorization': `Bearer ${token}`
      },
      responseType: 'blob'
    });
    return response;
  } catch (error) {
    throw error;
  }
};

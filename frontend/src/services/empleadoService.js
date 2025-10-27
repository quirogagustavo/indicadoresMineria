import axios from 'axios';

const API_URL = 'http://localhost:8001/api/empleados';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  };
};

export const getEmpleados = async () => {
  try {
    const response = await axios.get(API_URL, getAuthHeaders());
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getEmpleadoById = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/${id}`, getAuthHeaders());
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const createEmpleado = async (empleadoData) => {
  try {
    const response = await axios.post(API_URL, empleadoData, getAuthHeaders());
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateEmpleado = async (id, empleadoData) => {
  try {
    const response = await axios.put(`${API_URL}/${id}`, empleadoData, getAuthHeaders());
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteEmpleado = async (id) => {
  try {
    const response = await axios.delete(`${API_URL}/${id}`, getAuthHeaders());
    return response.data;
  } catch (error) {
    throw error;
  }
};

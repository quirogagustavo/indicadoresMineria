import React, { createContext, useState, useContext, useEffect } from 'react';
import authService from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [empresaMinera, setEmpresaMinera] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Verificar si hay usuario autenticado al cargar
    const token = authService.getToken();
    if (token) {
      const user = authService.getCurrentUser();
      setIsAuthenticated(true);
      setCurrentUser(user);
      setEmpresaMinera(user?.empresa_minera || null);
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const response = await authService.login(email, password);
      const user = authService.getCurrentUser();
      
      setIsAuthenticated(true);
      setCurrentUser(user);
      setEmpresaMinera(user?.empresa_minera || null);
      
      return response;
    } catch (error) {
      throw error;
    }
  };

  const register = async (name, email, password, passwordConfirmation) => {
    try {
      const response = await authService.register(name, email, password, passwordConfirmation);
      const user = authService.getCurrentUser();
      
      setIsAuthenticated(true);
      setCurrentUser(user);
      setEmpresaMinera(user?.empresa_minera || null);
      
      return response;
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
      setIsAuthenticated(false);
      setCurrentUser(null);
      setEmpresaMinera(null);
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
      // Limpiar estado incluso si hay error
      setIsAuthenticated(false);
      setCurrentUser(null);
      setEmpresaMinera(null);
    }
  };

  const updateEmpresaMinera = (empresa) => {
    setEmpresaMinera(empresa);
    // Actualizar también en localStorage si es necesario
    const user = authService.getCurrentUser();
    if (user) {
      user.empresa_minera = empresa;
      localStorage.setItem('user', JSON.stringify(user));
      setCurrentUser(user);
    }
  };

  /**
   * Verifica si el usuario tiene un rol específico
   * @param {string} rol - 'super_admin', 'admin_empresa', 'usuario'
   * @returns {boolean}
   */
  const hasRole = (rol) => {
    return currentUser?.rol === rol;
  };

  /**
   * Verifica si el usuario es super admin
   * @returns {boolean}
   */
  const isSuperAdmin = () => {
    return currentUser?.rol === 'super_admin';
  };

  /**
   * Verifica si el usuario es admin de empresa
   * @returns {boolean}
   */
  const isAdminEmpresa = () => {
    return currentUser?.rol === 'admin_empresa';
  };

  /**
   * Verifica si el usuario puede gestionar empresas mineras
   * @returns {boolean}
   */
  const canManageEmpresas = () => {
    return currentUser?.rol === 'super_admin';
  };

  const value = {
    isAuthenticated,
    currentUser,
    empresaMinera,
    loading,
    login,
    register,
    logout,
    updateEmpresaMinera,
    hasRole,
    isSuperAdmin,
    isAdminEmpresa,
    canManageEmpresas,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
};

export default AuthContext;

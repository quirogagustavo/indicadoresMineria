import React, { useState } from 'react';
import authService from '../services/authService';
import './Login.css';

const Login = ({ onLoginSuccess, onShowRegisterWithCompany }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Limpiar error del campo
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    try {
      setLoading(true);
      
      if (isRegister) {
        await authService.register(
          formData.name,
          formData.email,
          formData.password,
          formData.password_confirmation
        );
        alert('Registro exitoso');
      } else {
        await authService.login(formData.email, formData.password);
        alert('Login exitoso');
      }

      if (onLoginSuccess) {
        onLoginSuccess();
      }
    } catch (error) {
      console.error('Error:', error);
      
      if (error.errors) {
        setErrors(error.errors);
      } else {
        alert(error.message || 'Error en la autenticación');
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsRegister(!isRegister);
    setErrors({});
    setFormData({
      name: '',
      email: '',
      password: '',
      password_confirmation: ''
    });
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2>{isRegister ? 'Registro' : 'Iniciar Sesión'}</h2>
        <p className="login-subtitle">
          {isRegister 
            ? 'Crea una cuenta para registrar proveedores' 
            : 'Accede para gestionar proveedores locales'}
        </p>

        <form onSubmit={handleSubmit} className="login-form">
          {isRegister && (
            <div className="form-group">
              <label htmlFor="name">
                Nombre <span className="required">*</span>
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={errors.name ? 'error' : ''}
                placeholder="Ingrese su nombre"
              />
              {errors.name && (
                <span className="error-message">{errors.name[0]}</span>
              )}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">
              Email <span className="required">*</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={errors.email ? 'error' : ''}
              placeholder="correo@ejemplo.com"
            />
            {errors.email && (
              <span className="error-message">{errors.email[0]}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="password">
              Contraseña <span className="required">*</span>
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={errors.password ? 'error' : ''}
              placeholder="Mínimo 6 caracteres"
            />
            {errors.password && (
              <span className="error-message">{errors.password[0]}</span>
            )}
          </div>

          {isRegister && (
            <div className="form-group">
              <label htmlFor="password_confirmation">
                Confirmar Contraseña <span className="required">*</span>
              </label>
              <input
                type="password"
                id="password_confirmation"
                name="password_confirmation"
                value={formData.password_confirmation}
                onChange={handleChange}
                className={errors.password_confirmation ? 'error' : ''}
                placeholder="Repita la contraseña"
              />
              {errors.password_confirmation && (
                <span className="error-message">{errors.password_confirmation[0]}</span>
              )}
            </div>
          )}

          <button 
            type="submit" 
            className="btn btn-primary btn-block"
            disabled={loading}
          >
            {loading 
              ? 'Procesando...' 
              : (isRegister ? 'Registrarse' : 'Iniciar Sesión')}
          </button>
        </form>

        <div className="login-toggle">
          <p>
            {isRegister 
              ? '¿Ya tienes una cuenta?' 
              : '¿No tienes una cuenta?'}
            <button 
              type="button"
              className="btn-link"
              onClick={toggleMode}
              disabled={loading}
            >
              {isRegister ? 'Inicia sesión aquí' : 'Regístrate aquí'}
            </button>
          </p>
        </div>

        {!isRegister && onShowRegisterWithCompany && (
          <div className="register-company-link">
            <p className="divider-text">o</p>
            <button 
              type="button"
              className="btn btn-secondary btn-block"
              onClick={onShowRegisterWithCompany}
              disabled={loading}
            >
              🏢 Registrar Nueva Empresa Minera
            </button>
            <p className="register-company-hint">
              ¿Tu empresa no está registrada? Crea una cuenta para tu empresa aquí
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;

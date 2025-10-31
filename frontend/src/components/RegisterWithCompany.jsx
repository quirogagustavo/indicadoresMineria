import React, { useState } from 'react';
import './RegisterWithCompany.css';

const RegisterWithCompany = ({ onSuccess, onBackToLogin }) => {
  const [formData, setFormData] = useState({
    // Datos del usuario
    user: {
      name: '',
      email: '',
      password: '',
      password_confirmation: ''
    },
    // Datos de la empresa
    empresa: {
      nombre: '',
      cuit: '',
      domicilio: '',
      localidad: '',
      telefono: '',
      email: ''
    }
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleUserChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      user: {
        ...formData.user,
        [name]: value
      }
    });
    // Limpiar error del campo cuando el usuario empiece a escribir
    if (errors[`user.${name}`]) {
      const newErrors = { ...errors };
      delete newErrors[`user.${name}`];
      setErrors(newErrors);
    }
  };

  const handleEmpresaChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      empresa: {
        ...formData.empresa,
        [name]: value
      }
    });
    // Limpiar error del campo cuando el usuario empiece a escribir
    if (errors[`empresa.${name}`]) {
      const newErrors = { ...errors };
      delete newErrors[`empresa.${name}`];
      setErrors(newErrors);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Validar datos del usuario
    if (!formData.user.name.trim()) {
      newErrors['user.name'] = 'El nombre es obligatorio';
    }
    if (!formData.user.email.trim()) {
      newErrors['user.email'] = 'El email es obligatorio';
    } else if (!/\S+@\S+\.\S+/.test(formData.user.email)) {
      newErrors['user.email'] = 'El email no es válido';
    }
    if (!formData.user.password) {
      newErrors['user.password'] = 'La contraseña es obligatoria';
    } else if (formData.user.password.length < 6) {
      newErrors['user.password'] = 'La contraseña debe tener al menos 6 caracteres';
    }
    if (formData.user.password !== formData.user.password_confirmation) {
      newErrors['user.password_confirmation'] = 'Las contraseñas no coinciden';
    }

    // Validar datos de la empresa
    if (!formData.empresa.nombre.trim()) {
      newErrors['empresa.nombre'] = 'El nombre de la empresa es obligatorio';
    }
    if (!formData.empresa.cuit.trim()) {
      newErrors['empresa.cuit'] = 'El CUIT es obligatorio';
    } else if (formData.empresa.cuit.replace(/\D/g, '').length !== 11) {
      newErrors['empresa.cuit'] = 'El CUIT debe tener 11 dígitos';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('http://localhost:8001/api/register-with-company', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.errors) {
          // Errores de validación del servidor
          setErrors(data.errors);
        }
        setServerError(data.message || 'Error al registrar la empresa y el usuario');
        setLoading(false);
        return;
      }

      // Registro exitoso
      // Guardar el token y los datos del usuario
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));

      // Llamar a onSuccess con los datos del usuario
      if (onSuccess) {
        onSuccess(data.user, data.access_token);
      }
    } catch (error) {
      console.error('Error al registrar:', error);
      setServerError('Error de conexión. Por favor, intente nuevamente.');
      setLoading(false);
    }
  };

  const formatCuit = (value) => {
    // Eliminar todo lo que no sea número
    const numbers = value.replace(/\D/g, '');
    // Limitar a 11 dígitos
    return numbers.slice(0, 11);
  };

  const handleCuitChange = (e) => {
    const formatted = formatCuit(e.target.value);
    setFormData({
      ...formData,
      empresa: {
        ...formData.empresa,
        cuit: formatted
      }
    });
  };

  return (
    <div className="register-with-company">
      <div className="register-container">
        <div className="register-header">
          <h2>Registrar Empresa y Usuario</h2>
          <p className="register-subtitle">
            Complete los datos de su empresa y sus datos personales para comenzar
          </p>
        </div>

        {serverError && (
          <div className="alert alert-error">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="register-form">
          {/* Sección de datos de la empresa */}
          <div className="form-section">
            <h3 className="section-title">
              <span className="section-icon">🏢</span>
              Datos de la Empresa Minera
            </h3>
            
            <div className="form-grid">
              <div className="form-group full-width">
                <label htmlFor="empresa-nombre">
                  Nombre de la Empresa <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="empresa-nombre"
                  name="nombre"
                  value={formData.empresa.nombre}
                  onChange={handleEmpresaChange}
                  className={errors['empresa.nombre'] ? 'error' : ''}
                  placeholder="Ej: Minera San Jorge S.A."
                />
                {errors['empresa.nombre'] && (
                  <span className="error-message">{errors['empresa.nombre'][0] || errors['empresa.nombre']}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="empresa-cuit">
                  CUIT <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="empresa-cuit"
                  name="cuit"
                  value={formData.empresa.cuit}
                  onChange={handleCuitChange}
                  className={errors['empresa.cuit'] ? 'error' : ''}
                  placeholder="30123456789"
                  maxLength="11"
                />
                {errors['empresa.cuit'] && (
                  <span className="error-message">{errors['empresa.cuit'][0] || errors['empresa.cuit']}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="empresa-telefono">Teléfono</label>
                <input
                  type="text"
                  id="empresa-telefono"
                  name="telefono"
                  value={formData.empresa.telefono}
                  onChange={handleEmpresaChange}
                  placeholder="Ej: +54 264 4123456"
                />
              </div>

              <div className="form-group">
                <label htmlFor="empresa-email">Email de la Empresa</label>
                <input
                  type="email"
                  id="empresa-email"
                  name="email"
                  value={formData.empresa.email}
                  onChange={handleEmpresaChange}
                  placeholder="info@empresa.com"
                />
              </div>

              <div className="form-group">
                <label htmlFor="empresa-localidad">Localidad</label>
                <input
                  type="text"
                  id="empresa-localidad"
                  name="localidad"
                  value={formData.empresa.localidad}
                  onChange={handleEmpresaChange}
                  placeholder="Ej: San Juan"
                />
              </div>

              <div className="form-group full-width">
                <label htmlFor="empresa-domicilio">Domicilio</label>
                <input
                  type="text"
                  id="empresa-domicilio"
                  name="domicilio"
                  value={formData.empresa.domicilio}
                  onChange={handleEmpresaChange}
                  placeholder="Ej: Av. Libertador 1234"
                />
              </div>
            </div>
          </div>

          {/* Sección de datos del usuario */}
          <div className="form-section">
            <h3 className="section-title">
              <span className="section-icon">👤</span>
              Sus Datos Personales
            </h3>
            
            <div className="form-grid">
              <div className="form-group full-width">
                <label htmlFor="user-name">
                  Nombre Completo <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="user-name"
                  name="name"
                  value={formData.user.name}
                  onChange={handleUserChange}
                  className={errors['user.name'] ? 'error' : ''}
                  placeholder="Ej: Juan Pérez"
                />
                {errors['user.name'] && (
                  <span className="error-message">{errors['user.name'][0] || errors['user.name']}</span>
                )}
              </div>

              <div className="form-group full-width">
                <label htmlFor="user-email">
                  Email <span className="required">*</span>
                </label>
                <input
                  type="email"
                  id="user-email"
                  name="email"
                  value={formData.user.email}
                  onChange={handleUserChange}
                  className={errors['user.email'] ? 'error' : ''}
                  placeholder="juan.perez@empresa.com"
                />
                {errors['user.email'] && (
                  <span className="error-message">{errors['user.email'][0] || errors['user.email']}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="user-password">
                  Contraseña <span className="required">*</span>
                </label>
                <input
                  type="password"
                  id="user-password"
                  name="password"
                  value={formData.user.password}
                  onChange={handleUserChange}
                  className={errors['user.password'] ? 'error' : ''}
                  placeholder="Mínimo 6 caracteres"
                />
                {errors['user.password'] && (
                  <span className="error-message">{errors['user.password'][0] || errors['user.password']}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="user-password-confirmation">
                  Confirmar Contraseña <span className="required">*</span>
                </label>
                <input
                  type="password"
                  id="user-password-confirmation"
                  name="password_confirmation"
                  value={formData.user.password_confirmation}
                  onChange={handleUserChange}
                  className={errors['user.password_confirmation'] ? 'error' : ''}
                  placeholder="Repita la contraseña"
                />
                {errors['user.password_confirmation'] && (
                  <span className="error-message">{errors['user.password_confirmation'][0] || errors['user.password_confirmation']}</span>
                )}
              </div>
            </div>
          </div>

          {/* Botones de acción */}
          <div className="form-actions">
            <button
              type="button"
              onClick={onBackToLogin}
              className="btn btn-secondary"
              disabled={loading}
            >
              Volver al Login
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Registrando...' : 'Registrar Empresa y Usuario'}
            </button>
          </div>

          <div className="form-note">
            <p>
              <strong>Nota:</strong> Al registrarse, usted será automáticamente designado como
              Administrador de la empresa y podrá gestionar usuarios, proveedores y todos los
              indicadores socioeconómicos.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterWithCompany;

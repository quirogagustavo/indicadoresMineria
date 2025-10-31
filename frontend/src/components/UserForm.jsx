import React, { useState, useEffect } from 'react';
import empresaMineraService from '../services/empresaMineraService';
import './UserForm.css';

const UserForm = ({ userEditar, onGuardar, onCancelar }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    empresa_minera_id: '',
    rol: 'usuario'
  });

  const [empresas, setEmpresas] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [loadingEmpresas, setLoadingEmpresas] = useState(true);

  useEffect(() => {
    cargarEmpresas();
  }, []);

  useEffect(() => {
    if (userEditar) {
      setFormData({
        name: userEditar.name || '',
        email: userEditar.email || '',
        password: '',
        password_confirmation: '',
        empresa_minera_id: userEditar.empresa_minera_id || '',
        rol: userEditar.rol || 'usuario'
      });
    }
  }, [userEditar]);

  const cargarEmpresas = async () => {
    try {
      setLoadingEmpresas(true);
      const response = await empresaMineraService.getAll();
      setEmpresas(response.data || response);
    } catch (error) {
      console.error('Error al cargar empresas:', error);
    } finally {
      setLoadingEmpresas(false);
    }
  };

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

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'El nombre es obligatorio';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'El email es obligatorio';
    } else if (!formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      newErrors.email = 'Email inválido';
    }

    if (!userEditar && !formData.password) {
      newErrors.password = 'La contraseña es obligatoria';
    }

    if (formData.password && formData.password.length < 6) {
      newErrors.password = 'La contraseña debe tener al menos 6 caracteres';
    }

    if (formData.password && formData.password !== formData.password_confirmation) {
      newErrors.password_confirmation = 'Las contraseñas no coinciden';
    }

    if (!formData.empresa_minera_id) {
      newErrors.empresa_minera_id = 'Debe seleccionar una empresa';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      
      // Preparar datos para enviar
      const dataToSend = {
        name: formData.name,
        email: formData.email,
        empresa_minera_id: formData.empresa_minera_id,
        rol: formData.rol
      };

      // Solo incluir password si se proporcionó
      if (formData.password) {
        dataToSend.password = formData.password;
      }

      await onGuardar(dataToSend);
    } catch (error) {
      console.error('Error al guardar:', error);
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="user-form-container">
      <div className="form-header">
        <h2>{userEditar ? 'Editar Usuario' : 'Nuevo Usuario'}</h2>
      </div>

      <form onSubmit={handleSubmit} className="user-form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="name">
              Nombre Completo <span className="required">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={errors.name ? 'error' : ''}
              placeholder="Ej: Juan Pérez"
              maxLength={255}
            />
            {errors.name && (
              <span className="error-message">{errors.name}</span>
            )}
          </div>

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
              placeholder="usuario@ejemplo.com"
              maxLength={255}
            />
            {errors.email && (
              <span className="error-message">{errors.email}</span>
            )}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="password">
              Contraseña {!userEditar && <span className="required">*</span>}
              {userEditar && <small> (dejar vacío para no cambiar)</small>}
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
              <span className="error-message">{errors.password}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="password_confirmation">
              Confirmar Contraseña {!userEditar && formData.password && <span className="required">*</span>}
            </label>
            <input
              type="password"
              id="password_confirmation"
              name="password_confirmation"
              value={formData.password_confirmation}
              onChange={handleChange}
              className={errors.password_confirmation ? 'error' : ''}
              placeholder="Repetir contraseña"
            />
            {errors.password_confirmation && (
              <span className="error-message">{errors.password_confirmation}</span>
            )}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="empresa_minera_id">
              Empresa Minera <span className="required">*</span>
            </label>
            {loadingEmpresas ? (
              <select disabled>
                <option>Cargando empresas...</option>
              </select>
            ) : (
              <select
                id="empresa_minera_id"
                name="empresa_minera_id"
                value={formData.empresa_minera_id}
                onChange={handleChange}
                className={errors.empresa_minera_id ? 'error' : ''}
              >
                <option value="">Seleccione una empresa</option>
                {empresas.map(empresa => (
                  <option key={empresa.id} value={empresa.id}>
                    {empresa.nombre} - {empresa.localidad}
                  </option>
                ))}
              </select>
            )}
            {errors.empresa_minera_id && (
              <span className="error-message">{errors.empresa_minera_id}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="rol">
              Rol <span className="required">*</span>
            </label>
            <select
              id="rol"
              name="rol"
              value={formData.rol}
              onChange={handleChange}
            >
              <option value="usuario">Usuario</option>
              <option value="admin_empresa">Administrador de Empresa</option>
              <option value="super_admin">Super Administrador</option>
            </select>
            <small className="help-text">
              {formData.rol === 'super_admin' && '⚠️ Acceso completo al sistema'}
              {formData.rol === 'admin_empresa' && 'Gestiona su empresa'}
              {formData.rol === 'usuario' && 'Acceso básico'}
            </small>
          </div>
        </div>

        <div className="form-actions">
          <button 
            type="button" 
            onClick={onCancelar}
            className="btn btn-secondary"
            disabled={loading}
          >
            Cancelar
          </button>
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={loading || loadingEmpresas}
          >
            {loading ? 'Guardando...' : (userEditar ? 'Actualizar' : 'Crear Usuario')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UserForm;

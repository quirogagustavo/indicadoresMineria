import React, { useState, useEffect } from 'react';
import './EmpresaMineraForm.css';

const EmpresaMineraForm = ({ empresaEditar, onGuardar, onCancelar }) => {
  const [formData, setFormData] = useState({
    nombre: '',
    cuit: '',
    domicilio: '',
    localidad: '',
    telefono: '',
    email: ''
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (empresaEditar) {
      setFormData({
        nombre: empresaEditar.nombre || '',
        cuit: empresaEditar.cuit || '',
        domicilio: empresaEditar.domicilio || '',
        localidad: empresaEditar.localidad || '',
        telefono: empresaEditar.telefono || '',
        email: empresaEditar.email || ''
      });
    }
  }, [empresaEditar]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Formatear CUIT (solo números, máximo 11)
    if (name === 'cuit') {
      const onlyNumbers = value.replace(/\D/g, '');
      if (onlyNumbers.length <= 11) {
        setFormData(prev => ({
          ...prev,
          [name]: onlyNumbers
        }));
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }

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

    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es obligatorio';
    }

    if (!formData.cuit.trim()) {
      newErrors.cuit = 'El CUIT es obligatorio';
    } else if (formData.cuit.length !== 11) {
      newErrors.cuit = 'El CUIT debe tener 11 dígitos';
    }

    if (!formData.domicilio.trim()) {
      newErrors.domicilio = 'El domicilio es obligatorio';
    }

    if (!formData.localidad.trim()) {
      newErrors.localidad = 'La localidad es obligatoria';
    }

    if (formData.email && !formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      newErrors.email = 'Email inválido';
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
      await onGuardar(formData);
    } catch (error) {
      console.error('Error al guardar:', error);
      if (error.errors) {
        setErrors(error.errors);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancelar = () => {
    if (onCancelar) {
      onCancelar();
    }
  };

  // Formatear CUIT para mostrar
  const formatCuit = (cuit) => {
    if (cuit.length === 11) {
      return `${cuit.slice(0, 2)}-${cuit.slice(2, 10)}-${cuit.slice(10)}`;
    }
    return cuit;
  };

  return (
    <div className="empresa-form-container">
      <div className="form-header">
        <h2>{empresaEditar ? 'Editar Empresa Minera' : 'Nueva Empresa Minera'}</h2>
      </div>

      <form onSubmit={handleSubmit} className="empresa-form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="nombre">
              Nombre de la Empresa <span className="required">*</span>
            </label>
            <input
              type="text"
              id="nombre"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              className={errors.nombre ? 'error' : ''}
              placeholder="Ej: Minera San Juan S.A."
              maxLength={255}
            />
            {errors.nombre && (
              <span className="error-message">{errors.nombre}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="cuit">
              CUIT <span className="required">*</span>
              {formData.cuit.length === 11 && (
                <span className="cuit-formatted"> ({formatCuit(formData.cuit)})</span>
              )}
            </label>
            <input
              type="text"
              id="cuit"
              name="cuit"
              value={formData.cuit}
              onChange={handleChange}
              className={errors.cuit ? 'error' : ''}
              placeholder="30123456789"
              maxLength={11}
            />
            {errors.cuit && (
              <span className="error-message">{errors.cuit}</span>
            )}
            <small className="help-text">11 dígitos sin guiones</small>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group full-width">
            <label htmlFor="domicilio">
              Domicilio <span className="required">*</span>
            </label>
            <input
              type="text"
              id="domicilio"
              name="domicilio"
              value={formData.domicilio}
              onChange={handleChange}
              className={errors.domicilio ? 'error' : ''}
              placeholder="Ej: Av. San Martín 123"
              maxLength={255}
            />
            {errors.domicilio && (
              <span className="error-message">{errors.domicilio}</span>
            )}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="localidad">
              Localidad <span className="required">*</span>
            </label>
            <input
              type="text"
              id="localidad"
              name="localidad"
              value={formData.localidad}
              onChange={handleChange}
              className={errors.localidad ? 'error' : ''}
              placeholder="Ej: San Juan"
              maxLength={100}
            />
            {errors.localidad && (
              <span className="error-message">{errors.localidad}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="telefono">Teléfono</label>
            <input
              type="text"
              id="telefono"
              name="telefono"
              value={formData.telefono}
              onChange={handleChange}
              placeholder="Ej: 2644123456"
              maxLength={50}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group full-width">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={errors.email ? 'error' : ''}
              placeholder="contacto@minera.com"
              maxLength={100}
            />
            {errors.email && (
              <span className="error-message">{errors.email}</span>
            )}
          </div>
        </div>

        <div className="form-actions">
          <button 
            type="button" 
            onClick={handleCancelar}
            className="btn btn-secondary"
            disabled={loading}
          >
            Cancelar
          </button>
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Guardando...' : (empresaEditar ? 'Actualizar' : 'Guardar')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EmpresaMineraForm;

import React, { useState, useEffect } from 'react';
import politicaContratacionService from '../services/politicaContratacionService';
import './ProveedorForm.css';

const PoliticaContratacionForm = ({ politicaId, onSuccess, onCancel }) => {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    igualdad_genero: false,
    conciliacion_trabajo_familia: false,
    lucha_discriminacion: false,
    profesionalizacion_capacitacion: false,
    gestion_compliance: false,
    inclusion_zona_influencia: false,
    observaciones: ''
  });

  useEffect(() => {
    if (politicaId) {
      cargarPolitica();
    }
  }, [politicaId]);

  const cargarPolitica = async () => {
    try {
      setLoading(true);
      const politica = await politicaContratacionService.getPoliticaById(politicaId);
      setFormData({
        igualdad_genero: politica.igualdad_genero || false,
        conciliacion_trabajo_familia: politica.conciliacion_trabajo_familia || false,
        lucha_discriminacion: politica.lucha_discriminacion || false,
        profesionalizacion_capacitacion: politica.profesionalizacion_capacitacion || false,
        gestion_compliance: politica.gestion_compliance || false,
        inclusion_zona_influencia: politica.inclusion_zona_influencia || false,
        observaciones: politica.observaciones || ''
      });
    } catch (error) {
      console.error('Error al cargar política:', error);
      alert('Error al cargar la política de contratación');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Limpiar error del campo
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    try {
      if (politicaId) {
        await politicaContratacionService.updatePolitica(politicaId, formData);
        alert('Política de contratación actualizada exitosamente');
      } else {
        await politicaContratacionService.createPolitica(formData);
        alert('Política de contratación registrada exitosamente');
      }
      onSuccess();
    } catch (error) {
      console.error('Error al guardar:', error);
      if (error.errors) {
        setErrors(error.errors);
      } else {
        alert(error.message || 'Error al guardar la política de contratación');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading && politicaId) {
    return <div className="loading">Cargando política de contratación...</div>;
  }

  return (
    <div className="proveedor-form-container">
      <div className="form-header">
        <h2>{politicaId ? 'Editar' : 'Nueva'} Política de Contratación</h2>
        <p className="form-subtitle">
          Indique las políticas implementadas por la empresa
        </p>
      </div>

      <form onSubmit={handleSubmit} className="proveedor-form">
        <fieldset className="form-section">
          <legend>Políticas Implementadas</legend>

          {/* Igualdad de Género */}
          <div className="form-group">
            <div className="checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="igualdad_genero"
                  checked={formData.igualdad_genero}
                  onChange={handleChange}
                  className="checkbox-input"
                />
                <span className="checkbox-text">
                  Tiene implementado Políticas de Igualdad de Género
                </span>
              </label>
            </div>
            {errors.igualdad_genero && (
              <span className="error-message">{errors.igualdad_genero[0]}</span>
            )}
          </div>

          {/* Conciliación Trabajo y Familia */}
          <div className="form-group">
            <div className="checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="conciliacion_trabajo_familia"
                  checked={formData.conciliacion_trabajo_familia}
                  onChange={handleChange}
                  className="checkbox-input"
                />
                <span className="checkbox-text">
                  Tiene implementado Políticas de conciliación trabajo y familia - licencias
                </span>
              </label>
            </div>
            {errors.conciliacion_trabajo_familia && (
              <span className="error-message">{errors.conciliacion_trabajo_familia[0]}</span>
            )}
          </div>

          {/* Lucha contra la Discriminación */}
          <div className="form-group">
            <div className="checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="lucha_discriminacion"
                  checked={formData.lucha_discriminacion}
                  onChange={handleChange}
                  className="checkbox-input"
                />
                <span className="checkbox-text">
                  Tiene implementado Políticas de lucha contra la discriminación
                </span>
              </label>
            </div>
            {errors.lucha_discriminacion && (
              <span className="error-message">{errors.lucha_discriminacion[0]}</span>
            )}
          </div>

          {/* Profesionalización y Capacitación */}
          <div className="form-group">
            <div className="checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="profesionalizacion_capacitacion"
                  checked={formData.profesionalizacion_capacitacion}
                  onChange={handleChange}
                  className="checkbox-input"
                />
                <span className="checkbox-text">
                  Tiene implementado Políticas de Profesionalización, Formación y Capacitación de empleados
                </span>
              </label>
            </div>
            {errors.profesionalizacion_capacitacion && (
              <span className="error-message">{errors.profesionalizacion_capacitacion[0]}</span>
            )}
          </div>

          {/* Gestión y Compliance */}
          <div className="form-group">
            <div className="checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="gestion_compliance"
                  checked={formData.gestion_compliance}
                  onChange={handleChange}
                  className="checkbox-input"
                />
                <span className="checkbox-text">
                  Tiene implementado Políticas de gestión, compliance, rendición de cuentas y/o transparencia
                </span>
              </label>
            </div>
            {errors.gestion_compliance && (
              <span className="error-message">{errors.gestion_compliance[0]}</span>
            )}
          </div>

          {/* Inclusión de Zona de Influencia */}
          <div className="form-group">
            <div className="checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="inclusion_zona_influencia"
                  checked={formData.inclusion_zona_influencia}
                  onChange={handleChange}
                  className="checkbox-input"
                />
                <span className="checkbox-text">
                  Tiene implementado Política de inclusión de empleados de su zona de influencia
                </span>
              </label>
            </div>
            {errors.inclusion_zona_influencia && (
              <span className="error-message">{errors.inclusion_zona_influencia[0]}</span>
            )}
          </div>
        </fieldset>

        {/* Observaciones */}
        <fieldset className="form-section">
          <legend>Observaciones (Opcional)</legend>
          
          <div className="form-group">
            <label htmlFor="observaciones">Observaciones o comentarios adicionales</label>
            <textarea
              id="observaciones"
              name="observaciones"
              value={formData.observaciones}
              onChange={handleChange}
              className={errors.observaciones ? 'error' : ''}
              rows="4"
              placeholder="Ingrese observaciones o comentarios adicionales sobre las políticas implementadas"
            />
            {errors.observaciones && (
              <span className="error-message">{errors.observaciones[0]}</span>
            )}
          </div>
        </fieldset>

        {/* Botones */}
        <div className="form-actions">
          <button
            type="button"
            onClick={onCancel}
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
            {loading ? 'Guardando...' : politicaId ? 'Actualizar' : 'Registrar'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PoliticaContratacionForm;

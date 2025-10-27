import React, { useState, useEffect } from 'react';
import { getCapacitacionById, createCapacitacion, updateCapacitacion } from '../services/capacitacionService';
import './ProveedorForm.css';

const CapacitacionForm = ({ capacitacionId, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    tematica: '',
    cantidad_asistentes: '',
    horas_capacitacion: '',
    tipo_capacitacion: '',
    impartida_por: '',
    genera_certificacion: false,
    archivo_adjunto: null,
    plan_12_meses: false,
    acreditacion_oficial: false
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [archivoActual, setArchivoActual] = useState(null);

  useEffect(() => {
    if (capacitacionId) {
      cargarCapacitacion();
    }
  }, [capacitacionId]);

  const cargarCapacitacion = async () => {
    try {
      setLoading(true);
      const data = await getCapacitacionById(capacitacionId);
      setFormData({
        tematica: data.tematica || '',
        cantidad_asistentes: data.cantidad_asistentes || '',
        horas_capacitacion: data.horas_capacitacion || '',
        tipo_capacitacion: data.tipo_capacitacion || '',
        impartida_por: data.impartida_por || '',
        genera_certificacion: data.genera_certificacion || false,
        archivo_adjunto: null,
        plan_12_meses: data.plan_12_meses || false,
        acreditacion_oficial: data.acreditacion_oficial || false
      });
      setArchivoActual(data.archivo_adjunto);
    } catch (error) {
      console.error('Error al cargar capacitación:', error);
      setErrors({ general: 'Error al cargar los datos de la capacitación' });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    
    if (type === 'checkbox') {
      setFormData(prev => ({
        ...prev,
        [name]: checked
      }));
    } else if (type === 'file') {
      setFormData(prev => ({
        ...prev,
        [name]: files[0]
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }

    // Limpiar error del campo cuando el usuario escribe
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.tematica.trim()) {
      newErrors.tematica = 'La temática es requerida';
    }

    if (!formData.cantidad_asistentes || formData.cantidad_asistentes < 1) {
      newErrors.cantidad_asistentes = 'La cantidad de asistentes debe ser mayor a 0';
    }

    if (!formData.horas_capacitacion || formData.horas_capacitacion < 0) {
      newErrors.horas_capacitacion = 'Las horas de capacitación son requeridas';
    }

    if (!formData.tipo_capacitacion) {
      newErrors.tipo_capacitacion = 'El tipo de capacitación es requerido';
    }

    if (!formData.impartida_por) {
      newErrors.impartida_por = 'Este campo es requerido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      if (capacitacionId) {
        await updateCapacitacion(capacitacionId, formData);
      } else {
        await createCapacitacion(formData);
      }
      onSuccess();
    } catch (error) {
      console.error('Error al guardar:', error);
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else {
        setErrors({ general: error.response?.data?.message || 'Error al guardar la capacitación' });
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading && capacitacionId) {
    return <div className="loading">Cargando datos...</div>;
  }

  return (
    <div className="proveedor-form-container">
      <h2>{capacitacionId ? 'Editar Capacitación' : 'Nueva Capacitación'}</h2>

      {errors.general && (
        <div className="error-message general-error">
          {errors.general}
        </div>
      )}

      <form onSubmit={handleSubmit} className="proveedor-form">
        {/* Temática */}
        <div className="form-group">
          <label htmlFor="tematica">Temática *</label>
          <input
            type="text"
            id="tematica"
            name="tematica"
            value={formData.tematica}
            onChange={handleChange}
            className={errors.tematica ? 'error' : ''}
            placeholder="Ej: Seguridad e Higiene, Primeros Auxilios, etc."
          />
          {errors.tematica && <span className="error-message">{errors.tematica}</span>}
        </div>

        {/* Cantidad de Asistentes y Horas */}
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="cantidad_asistentes">Cantidad de Asistentes *</label>
            <input
              type="number"
              id="cantidad_asistentes"
              name="cantidad_asistentes"
              value={formData.cantidad_asistentes}
              onChange={handleChange}
              className={errors.cantidad_asistentes ? 'error' : ''}
              min="1"
            />
            {errors.cantidad_asistentes && <span className="error-message">{errors.cantidad_asistentes}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="horas_capacitacion">Horas de Capacitación *</label>
            <input
              type="number"
              id="horas_capacitacion"
              name="horas_capacitacion"
              value={formData.horas_capacitacion}
              onChange={handleChange}
              className={errors.horas_capacitacion ? 'error' : ''}
              min="0"
              step="0.5"
            />
            {errors.horas_capacitacion && <span className="error-message">{errors.horas_capacitacion}</span>}
          </div>
        </div>

        {/* Tipo de Capacitación */}
        <div className="form-group">
          <label htmlFor="tipo_capacitacion">Tipo de Capacitación *</label>
          <select
            id="tipo_capacitacion"
            name="tipo_capacitacion"
            value={formData.tipo_capacitacion}
            onChange={handleChange}
            className={errors.tipo_capacitacion ? 'error' : ''}
          >
            <option value="">Seleccione...</option>
            <option value="Obligatoria por norma">Obligatoria por norma</option>
            <option value="Mejora de capacidades">Mejora de capacidades del personal</option>
          </select>
          {errors.tipo_capacitacion && <span className="error-message">{errors.tipo_capacitacion}</span>}
        </div>

        {/* Impartida Por */}
        <div className="form-group">
          <label htmlFor="impartida_por">Impartida Por *</label>
          <select
            id="impartida_por"
            name="impartida_por"
            value={formData.impartida_por}
            onChange={handleChange}
            className={errors.impartida_por ? 'error' : ''}
          >
            <option value="">Seleccione...</option>
            <option value="Personal interno">Personal interno de la empresa</option>
            <option value="Instituciones educativas">Instituciones formales del sistema educativo</option>
            <option value="Consultores independientes">Consultores independientes</option>
          </select>
          {errors.impartida_por && <span className="error-message">{errors.impartida_por}</span>}
        </div>

        {/* Genera Certificación */}
        <div className="checkbox-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              name="genera_certificacion"
              checked={formData.genera_certificacion}
              onChange={handleChange}
              className="checkbox-input"
            />
            <span className="checkbox-text">Genera certificación externa</span>
          </label>
        </div>

        {/* Archivo Adjunto */}
        <div className="form-group">
          <label htmlFor="archivo_adjunto">
            Archivo Adjunto {archivoActual && '(Archivo actual: ' + archivoActual.split('/').pop() + ')'}
          </label>
          <input
            type="file"
            id="archivo_adjunto"
            name="archivo_adjunto"
            onChange={handleChange}
            accept=".pdf,.doc,.docx,.xls,.xlsx"
          />
          <small className="form-help">Formatos permitidos: PDF, DOC, DOCX, XLS, XLSX (máx. 10MB)</small>
          {errors.archivo_adjunto && <span className="error-message">{errors.archivo_adjunto}</span>}
        </div>

        <hr className="section-divider" />
        <h3>Plan de Capacitaciones</h3>

        {/* Plan 12 Meses */}
        <div className="checkbox-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              name="plan_12_meses"
              checked={formData.plan_12_meses}
              onChange={handleChange}
              className="checkbox-input"
            />
            <span className="checkbox-text">
              La empresa posee un plan de capacitaciones para los próximos 12 meses
            </span>
          </label>
        </div>

        {/* Acreditación Oficial */}
        <div className="checkbox-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              name="acreditacion_oficial"
              checked={formData.acreditacion_oficial}
              onChange={handleChange}
              className="checkbox-input"
            />
            <span className="checkbox-text">
              Las capacitaciones que la empresa realiza tienen acreditación de alguna organización oficial
            </span>
          </label>
        </div>

        {/* Botones */}
        <div className="form-actions">
          <button 
            type="button" 
            onClick={onCancel} 
            className="btn-cancelar"
            disabled={loading}
          >
            Cancelar
          </button>
          <button 
            type="submit" 
            className="btn-guardar"
            disabled={loading}
          >
            {loading ? 'Guardando...' : (capacitacionId ? 'Actualizar' : 'Guardar')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CapacitacionForm;

import React, { useState, useEffect } from 'react';
import fichaAccionService from '../services/fichaAccionService';
import './ProveedorForm.css'; // Reutilizamos los estilos

const FichaAccionForm = ({ fichaId, onSuccess, onCancel }) => {
  const [opcionesRubro, setOpcionesRubro] = useState([]);
  const [opcionesActividad, setOpcionesActividad] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    titulo: '',
    rubro: '',
    actividad: '',
    area_responsable: '',
    responsable_nombre: '',
    responsable_cargo: '',
    responsable_email: '',
    responsable_telefono: '',
    descripcion: '',
    tiempo_ejecucion_meses: '',
    fecha_inicio: '',
    fecha_fin: '',
    metas_resultados: '',
    presupuesto_estimado: '',
    riesgos: ''
  });

  useEffect(() => {
    cargarRubros();
    if (fichaId) {
      cargarFicha();
    }
  }, [fichaId]);

  // Cargar actividades cuando cambia el rubro
  useEffect(() => {
    if (formData.rubro) {
      cargarActividades(formData.rubro);
    } else {
      setOpcionesActividad([]);
      setFormData(prev => ({ ...prev, actividad: '' }));
    }
  }, [formData.rubro]);

  const cargarRubros = async () => {
    try {
      const rubros = await fichaAccionService.getRubros();
      setOpcionesRubro(rubros);
    } catch (error) {
      console.error('Error al cargar rubros:', error);
    }
  };

  const cargarActividades = async (rubro) => {
    try {
      let data;
      if (rubro === 'Bienes') {
        data = await fichaAccionService.getActividadesBienes();
      } else if (rubro === 'Servicios') {
        data = await fichaAccionService.getActividadesServicios();
      }
      
      if (data && data.categorias) {
        setOpcionesActividad(data.categorias);
      }
    } catch (error) {
      console.error('Error al cargar actividades:', error);
    }
  };

  const cargarFicha = async () => {
    try {
      setLoading(true);
      const ficha = await fichaAccionService.getFichaById(fichaId);
      setFormData({
        titulo: ficha.titulo || '',
        rubro: ficha.rubro || '',
        actividad: ficha.actividad || '',
        area_responsable: ficha.area_responsable || '',
        responsable_nombre: ficha.responsable_nombre || '',
        responsable_cargo: ficha.responsable_cargo || '',
        responsable_email: ficha.responsable_email || '',
        responsable_telefono: ficha.responsable_telefono || '',
        descripcion: ficha.descripcion || '',
        tiempo_ejecucion_meses: ficha.tiempo_ejecucion_meses || '',
        fecha_inicio: ficha.fecha_inicio || '',
        fecha_fin: ficha.fecha_fin || '',
        metas_resultados: ficha.metas_resultados || '',
        presupuesto_estimado: ficha.presupuesto_estimado || '',
        riesgos: ficha.riesgos || ''
      });
    } catch (error) {
      console.error('Error al cargar ficha:', error);
      alert('Error al cargar la ficha de acción');
    } finally {
      setLoading(false);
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
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    try {
      if (fichaId) {
        await fichaAccionService.updateFicha(fichaId, formData);
        alert('Ficha de acción actualizada exitosamente');
      } else {
        await fichaAccionService.createFicha(formData);
        alert('Ficha de acción creada exitosamente');
      }
      onSuccess();
    } catch (error) {
      console.error('Error al guardar:', error);
      if (error.errors) {
        setErrors(error.errors);
      } else {
        alert(error.message || 'Error al guardar la ficha de acción');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading && fichaId) {
    return <div className="loading">Cargando ficha de acción...</div>;
  }

  return (
    <div className="form-container">
      <h2>{fichaId ? 'Editar' : 'Nuevo'} Plan de Acción</h2>
      
      <form onSubmit={handleSubmit} className="proveedor-form">
        {/* Título */}
        <div className="form-group">
          <label htmlFor="titulo">Título de la acción *</label>
          <input
            type="text"
            id="titulo"
            name="titulo"
            value={formData.titulo}
            onChange={handleChange}
            className={errors.titulo ? 'error' : ''}
            placeholder="Nombre identificatorio del programa/proyecto"
          />
          {errors.titulo && <span className="error-message">{errors.titulo[0]}</span>}
        </div>

        {/* Rubro y Actividad */}
        <fieldset className="form-section">
          <legend>Clasificación</legend>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="rubro">Rubro *</label>
              <select
                id="rubro"
                name="rubro"
                value={formData.rubro}
                onChange={handleChange}
                className={errors.rubro ? 'error' : ''}
              >
                <option value="">Seleccione un rubro</option>
                {opcionesRubro.map((opcion, index) => (
                  <option key={index} value={opcion}>
                    {opcion}
                  </option>
                ))}
              </select>
              {errors.rubro && <span className="error-message">{errors.rubro[0]}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="actividad">Actividad *</label>
              <select
                id="actividad"
                name="actividad"
                value={formData.actividad}
                onChange={handleChange}
                className={errors.actividad ? 'error' : ''}
                disabled={!formData.rubro}
              >
                <option value="">
                  {formData.rubro ? 'Seleccione una actividad' : 'Primero seleccione un rubro'}
                </option>
                {opcionesActividad.map((opcion, index) => (
                  <option key={index} value={opcion}>
                    {opcion}
                  </option>
                ))}
              </select>
              {errors.actividad && <span className="error-message">{errors.actividad[0]}</span>}
              {!formData.rubro && (
                <small className="help-text">
                  Primero debe seleccionar un rubro
                </small>
              )}
            </div>
          </div>
        </fieldset>

        {/* Área Responsable */}
        <div className="form-group">
          <label htmlFor="area_responsable">Área de la Empresa Responsable *</label>
          <input
            type="text"
            id="area_responsable"
            name="area_responsable"
            value={formData.area_responsable}
            onChange={handleChange}
            className={errors.area_responsable ? 'error' : ''}
            placeholder="Ej: Compras, Desarrollo de Proveedores, Sustentabilidad"
          />
          {errors.area_responsable && <span className="error-message">{errors.area_responsable[0]}</span>}
        </div>

        {/* Responsable */}
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="responsable_nombre">Responsable Designado *</label>
            <input
              type="text"
              id="responsable_nombre"
              name="responsable_nombre"
              value={formData.responsable_nombre}
              onChange={handleChange}
              className={errors.responsable_nombre ? 'error' : ''}
              placeholder="Nombre completo"
            />
            {errors.responsable_nombre && <span className="error-message">{errors.responsable_nombre[0]}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="responsable_cargo">Cargo *</label>
            <input
              type="text"
              id="responsable_cargo"
              name="responsable_cargo"
              value={formData.responsable_cargo}
              onChange={handleChange}
              className={errors.responsable_cargo ? 'error' : ''}
              placeholder="Cargo del responsable"
            />
            {errors.responsable_cargo && <span className="error-message">{errors.responsable_cargo[0]}</span>}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="responsable_email">Email de Contacto *</label>
            <input
              type="email"
              id="responsable_email"
              name="responsable_email"
              value={formData.responsable_email}
              onChange={handleChange}
              className={errors.responsable_email ? 'error' : ''}
              placeholder="email@empresa.com"
            />
            {errors.responsable_email && <span className="error-message">{errors.responsable_email[0]}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="responsable_telefono">Teléfono *</label>
            <input
              type="tel"
              id="responsable_telefono"
              name="responsable_telefono"
              value={formData.responsable_telefono}
              onChange={handleChange}
              className={errors.responsable_telefono ? 'error' : ''}
              placeholder="+54 9 11 1234-5678"
            />
            {errors.responsable_telefono && <span className="error-message">{errors.responsable_telefono[0]}</span>}
          </div>
        </div>

        {/* Descripción */}
        <div className="form-group">
          <label htmlFor="descripcion">Descripción de la Acción *</label>
          <textarea
            id="descripcion"
            name="descripcion"
            value={formData.descripcion}
            onChange={handleChange}
            className={errors.descripcion ? 'error' : ''}
            rows="4"
            placeholder="Breve descripción del contenido, alcance y lógica de intervención"
          />
          {errors.descripcion && <span className="error-message">{errors.descripcion[0]}</span>}
        </div>

        {/* Tiempo de Ejecución y Fechas */}
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="tiempo_ejecucion_meses">Tiempo de Ejecución (meses) *</label>
            <input
              type="number"
              id="tiempo_ejecucion_meses"
              name="tiempo_ejecucion_meses"
              value={formData.tiempo_ejecucion_meses}
              onChange={handleChange}
              className={errors.tiempo_ejecucion_meses ? 'error' : ''}
              min="1"
              placeholder="Duración en meses"
            />
            {errors.tiempo_ejecucion_meses && <span className="error-message">{errors.tiempo_ejecucion_meses[0]}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="fecha_inicio">Fecha de Inicio</label>
            <input
              type="date"
              id="fecha_inicio"
              name="fecha_inicio"
              value={formData.fecha_inicio}
              onChange={handleChange}
              className={errors.fecha_inicio ? 'error' : ''}
            />
            {errors.fecha_inicio && <span className="error-message">{errors.fecha_inicio[0]}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="fecha_fin">Fecha de Fin</label>
            <input
              type="date"
              id="fecha_fin"
              name="fecha_fin"
              value={formData.fecha_fin}
              onChange={handleChange}
              className={errors.fecha_fin ? 'error' : ''}
            />
            {errors.fecha_fin && <span className="error-message">{errors.fecha_fin[0]}</span>}
          </div>
        </div>

        {/* Metas y Resultados */}
        <div className="form-group">
          <label htmlFor="metas_resultados">Metas o Resultados Esperados *</label>
          <textarea
            id="metas_resultados"
            name="metas_resultados"
            value={formData.metas_resultados}
            onChange={handleChange}
            className={errors.metas_resultados ? 'error' : ''}
            rows="4"
            placeholder="Indicadores o logros cuantificables y/o cualitativos que se espera alcanzar"
          />
          {errors.metas_resultados && <span className="error-message">{errors.metas_resultados[0]}</span>}
        </div>

        {/* Presupuesto */}
        <div className="form-group">
          <label htmlFor="presupuesto_estimado">Asignación Presupuestaria Estimada (ARS) *</label>
          <input
            type="number"
            id="presupuesto_estimado"
            name="presupuesto_estimado"
            value={formData.presupuesto_estimado}
            onChange={handleChange}
            className={errors.presupuesto_estimado ? 'error' : ''}
            min="0"
            step="0.01"
            placeholder="Monto en pesos argentinos"
          />
          {errors.presupuesto_estimado && <span className="error-message">{errors.presupuesto_estimado[0]}</span>}
        </div>

        {/* Riesgos */}
        <div className="form-group">
          <label htmlFor="riesgos">Riesgos o Factores Críticos</label>
          <textarea
            id="riesgos"
            name="riesgos"
            value={formData.riesgos}
            onChange={handleChange}
            className={errors.riesgos ? 'error' : ''}
            rows="3"
            placeholder="Riesgos o factores críticos que podrían afectar la ejecución y resultados esperados"
          />
          {errors.riesgos && <span className="error-message">{errors.riesgos[0]}</span>}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Guardando...' : (fichaId ? 'Actualizar' : 'Crear') + ' Ficha'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
};

export default FichaAccionForm;

import React, { useState, useEffect } from 'react';
import proveedorService from '../services/proveedorService';
import './ProveedorForm.css';

const ProveedorForm = ({ proveedorId = null, onSuccess, onCancel }) => {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [opcionesLocalidad, setOpcionesLocalidad] = useState([]);
  const [opcionesRubro, setOpcionesRubro] = useState([]);
  const [opcionesCategorias, setOpcionesCategorias] = useState([]);
  const [opcionesArca, setOpcionesArca] = useState([]);

  const [formData, setFormData] = useState({
    razon_social: '',
    cuit: '',
    localidad: '',
    rubro: '',
    categoria: '',
    proveedor_principal: 'no',
    categoria_arca: '',
    facturacion_anual: ''
  });

  // Cargar datos si es edición
  useEffect(() => {
    if (proveedorId) {
      loadProveedorData();
    }
    loadOpcionesLocalidad();
    loadOpcionesRubro();
    loadOpcionesArca();
  }, [proveedorId]);

  // Cargar categorías cuando cambia el rubro
  useEffect(() => {
    if (formData.rubro) {
      loadOpcionesCategorias(formData.rubro);
    } else {
      setOpcionesCategorias([]);
      setFormData(prev => ({ ...prev, categoria: '' }));
    }
  }, [formData.rubro]);

  const loadProveedorData = async () => {
    try {
      setLoading(true);
      const data = await proveedorService.getProveedorById(proveedorId);
      setFormData(data);
    } catch (error) {
      console.error('Error al cargar proveedor:', error);
      alert('Error al cargar los datos del proveedor');
    } finally {
      setLoading(false);
    }
  };

  const loadOpcionesLocalidad = async () => {
    try {
      const data = await proveedorService.getLocalidades();
      setOpcionesLocalidad(data);
    } catch (error) {
      console.error('Error al cargar opciones de localidad:', error);
    }
  };

  const loadOpcionesRubro = async () => {
    try {
      const data = await proveedorService.getRubros();
      setOpcionesRubro(data);
    } catch (error) {
      console.error('Error al cargar opciones de rubro:', error);
    }
  };

  const loadOpcionesCategorias = async (rubro) => {
    try {
      let data;
      if (rubro === 'Bienes') {
        data = await proveedorService.getCategoriasBienes();
      } else if (rubro === 'Servicios') {
        data = await proveedorService.getCategoriasServicios();
      }
      
      if (data && data.categorias) {
        setOpcionesCategorias(data.categorias);
      }
    } catch (error) {
      console.error('Error al cargar opciones de categorías:', error);
    }
  };

  const loadOpcionesArca = async () => {
    try {
      const data = await proveedorService.getCategoriasArca();
      setOpcionesArca(data);
    } catch (error) {
      console.error('Error al cargar opciones de ARCA:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Limpiar error del campo cuando el usuario escribe
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }
  };

  const handleCuitChange = (e) => {
    let value = e.target.value.replace(/[^0-9]/g, '');
    
    // Limitar a 11 dígitos
    if (value.length > 11) {
      value = value.substr(0, 11);
    }

    setFormData(prev => ({
      ...prev,
      cuit: value
    }));

    // Validar CUIT en tiempo real
    if (value.length === 11) {
      const isValid = proveedorService.validarCuit(value);
      if (!isValid) {
        setErrors(prev => ({
          ...prev,
          cuit: 'El CUIT ingresado no es válido'
        }));
      } else {
        setErrors(prev => ({
          ...prev,
          cuit: null
        }));
      }
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.razon_social.trim()) {
      newErrors.razon_social = 'La razón social es obligatoria';
    }

    if (!formData.cuit.trim()) {
      newErrors.cuit = 'El CUIT es obligatorio';
    } else if (formData.cuit.length !== 11) {
      newErrors.cuit = 'El CUIT debe tener 11 dígitos';
    } else if (!proveedorService.validarCuit(formData.cuit)) {
      newErrors.cuit = 'El CUIT ingresado no es válido';
    }

    if (!formData.localidad.trim()) {
      newErrors.localidad = 'La localidad de proveedores es obligatoria';
    }

    if (!formData.rubro.trim()) {
      newErrors.rubro = 'El rubro es obligatorio';
    }

    if (!formData.categoria.trim()) {
      newErrors.categoria = 'La categoría es obligatoria';
    }

    if (!formData.proveedor_principal) {
      newErrors.proveedor_principal = 'Debe indicar si es proveedor principal';
    }

    if (!formData.categoria_arca) {
      newErrors.categoria_arca = 'La categoría ARCA es obligatoria';
    }

    if (!formData.facturacion_anual || parseFloat(formData.facturacion_anual) < 0) {
      newErrors.facturacion_anual = 'La facturación anual es obligatoria';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      alert('Por favor, corrija los errores en el formulario');
      return;
    }

    try {
      setLoading(true);
      
      if (proveedorId) {
        await proveedorService.updateProveedor(proveedorId, formData);
        alert('Proveedor actualizado exitosamente');
      } else {
        await proveedorService.createProveedor(formData);
        alert('Proveedor registrado exitosamente');
      }

      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error('Error al guardar proveedor:', error);
      
      // Verificar si es error de empresa no activa
      if (error.estado_empresa) {
        const mensajes = {
          'pendiente_aprobacion': 'Su empresa está pendiente de aprobación. No puede registrar proveedores hasta ser aprobada.',
          'rechazado': `Su empresa fue rechazada. ${error.notas || 'Contacte al administrador.'}`,
          'suspendido': `Su empresa está suspendida. ${error.notas || 'Contacte al administrador.'}`
        };
        alert(mensajes[error.estado_empresa] || error.message);
      } else {
        if (error.errors) {
          setErrors(error.errors);
        }
        alert(error.message || 'Error al guardar el proveedor');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      razon_social: '',
      cuit: '',
      localidad: '',
      rubro: '',
      categoria: '',
      proveedor_principal: 'no',
      categoria_arca: '',
      facturacion_anual: ''
    });
    setErrors({});
    setOpcionesCategorias([]);
  };

  return (
    <div className="proveedor-form-container">
      <div className="form-header">
        <h2>{proveedorId ? 'Editar Proveedor Local' : 'Registro de Proveedor Local'}</h2>
        <p className="form-subtitle">
          Complete los datos del proveedor para su identificación y registro
        </p>
      </div>

      <form onSubmit={handleSubmit} className="proveedor-form">
        {/* Sección: Datos Generales */}
        <fieldset className="form-section">
          <legend>Datos Generales</legend>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="razon_social">
                Razón Social <span className="required">*</span>
              </label>
              <input
                type="text"
                id="razon_social"
                name="razon_social"
                value={formData.razon_social}
                onChange={handleChange}
                className={errors.razon_social ? 'error' : ''}
                placeholder="Ingrese la razón social"
              />
              {errors.razon_social && (
                <span className="error-message">{errors.razon_social}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="cuit">
                CUIT <span className="required">*</span>
              </label>
              <input
                type="text"
                id="cuit"
                name="cuit"
                value={formData.cuit}
                onChange={handleCuitChange}
                className={errors.cuit ? 'error' : ''}
                placeholder="20-12345678-9"
                maxLength="11"
              />
              <small className="help-text">
                {formData.cuit.length === 11 
                  ? `Formato: ${proveedorService.formatearCuit(formData.cuit)}`
                  : 'Ingrese 11 dígitos sin guiones'
                }
              </small>
              {errors.cuit && (
                <span className="error-message">{errors.cuit}</span>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="localidad">
                Localidad de los Proveedores <span className="required">*</span>
              </label>
              <select
                id="localidad"
                name="localidad"
                value={formData.localidad}
                onChange={handleChange}
                className={errors.localidad ? 'error' : ''}
              >
                <option value="">Seleccione una opción</option>
                {opcionesLocalidad.map((opcion, index) => (
                  <option key={index} value={opcion}>
                    {opcion}
                  </option>
                ))}
              </select>
              {errors.localidad && (
                <span className="error-message">{errors.localidad}</span>
              )}
            </div>
          </div>
        </fieldset>

        {/* Sección: Información Comercial */}
        <fieldset className="form-section">
          <legend>Información Comercial</legend>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="rubro">
                Rubro <span className="required">*</span>
              </label>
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
              {errors.rubro && (
                <span className="error-message">{errors.rubro}</span>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="categoria">
                Categoría <span className="required">*</span>
              </label>
              <select
                id="categoria"
                name="categoria"
                value={formData.categoria}
                onChange={handleChange}
                className={errors.categoria ? 'error' : ''}
                disabled={!formData.rubro}
              >
                <option value="">
                  {formData.rubro ? 'Seleccione una categoría' : 'Primero seleccione un rubro'}
                </option>
                {opcionesCategorias.map((opcion, index) => (
                  <option key={index} value={opcion}>
                    {opcion}
                  </option>
                ))}
              </select>
              {errors.categoria && (
                <span className="error-message">{errors.categoria}</span>
              )}
              {!formData.rubro && (
                <small className="help-text">
                  Debe seleccionar un rubro primero
                </small>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="proveedor_principal">
                ¿Es Proveedor Principal? <span className="required">*</span>
              </label>
              <select
                id="proveedor_principal"
                name="proveedor_principal"
                value={formData.proveedor_principal}
                onChange={handleChange}
                className={errors.proveedor_principal ? 'error' : ''}
              >
                <option value="no">No</option>
                <option value="si">Sí</option>
              </select>
              {errors.proveedor_principal && (
                <span className="error-message">{errors.proveedor_principal}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="categoria_arca">
                Categoría ARCA <span className="required">*</span>
              </label>
              <select
                id="categoria_arca"
                name="categoria_arca"
                value={formData.categoria_arca}
                onChange={handleChange}
                className={errors.categoria_arca ? 'error' : ''}
              >
                <option value="">Seleccione una categoría ARCA</option>
                {opcionesArca.map((opcion, index) => (
                  <option key={index} value={opcion}>
                    {opcion}
                  </option>
                ))}
              </select>
              {errors.categoria_arca && (
                <span className="error-message">{errors.categoria_arca}</span>
              )}
              <small className="help-text">
                Categoría fiscal según ARCA (Agencia de Recaudación y Control Aduanero)
              </small>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="facturacion_anual">
                Facturación Anual (ARS) <span className="required">*</span>
              </label>
              <input
                type="number"
                id="facturacion_anual"
                name="facturacion_anual"
                value={formData.facturacion_anual}
                onChange={handleChange}
                className={errors.facturacion_anual ? 'error' : ''}
                min="0"
                step="0.01"
                placeholder="0.00"
              />
              {errors.facturacion_anual && (
                <span className="error-message">{errors.facturacion_anual}</span>
              )}
              <small className="help-text">
                Formato argentino: use punto (.) para miles y coma (,) para decimales
              </small>
            </div>
          </div>
        </fieldset>

        {/* Botones de acción */}
        <div className="form-actions">
          <button 
            type="button" 
            className="btn btn-secondary"
            onClick={handleReset}
            disabled={loading}
          >
            Limpiar
          </button>
          
          {onCancel && (
            <button 
              type="button" 
              className="btn btn-secondary"
              onClick={onCancel}
              disabled={loading}
            >
              Cancelar
            </button>
          )}
          
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Guardando...' : (proveedorId ? 'Actualizar' : 'Registrar')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProveedorForm;

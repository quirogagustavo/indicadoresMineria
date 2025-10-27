import React, { useState, useEffect } from 'react';
import { getEmpleadoById, createEmpleado, updateEmpleado } from '../services/empleadoService';
import './ProveedorForm.css';

const EmpleadoForm = ({ empleadoId, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    dni: '',
    cuil: '',
    direccion: '',
    codigo_postal: '',
    origen_empleado: '',
    genero: '',
    nivel_educativo: '',
    jerarquia_empresa: ''
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const opcionesOrigen = [
    'Empleado Local de la Comunidad',
    'Empleado Local de la Provincia de San Juan',
    'Empleado del Resto de Argentina',
    'Empleado Extranjero'
  ];

  const opcionesGenero = ['Femenino', 'Masculino', 'Otro'];

  const opcionesNivelEducativo = [
    'Sin instrucción formal - Primaria incompleta',
    'Primaria completa',
    'Secundaria incompleta',
    'Secundaria completa',
    'Terciario incompleto',
    'Terciario completo',
    'Universitario incompleto',
    'Universitario completo (grado)',
    'Posgrado incompleto (especialización, maestría, doctorado)',
    'Posgrado completo (especialización, maestría, doctorado)'
  ];

  const opcionesJerarquia = [
    'Operarias',
    'Personal técnico - profesional no jerárquico',
    'Administrativo',
    'Personal jerárquico'
  ];

  useEffect(() => {
    if (empleadoId) {
      cargarEmpleado();
    }
  }, [empleadoId]);

  // Efecto para calcular CUIL automáticamente cuando cambian DNI o género
  useEffect(() => {
    if (formData.dni && formData.genero && formData.dni.length >= 7) {
      const cuilCalculado = calcularCUIL(formData.dni, formData.genero);
      if (cuilCalculado && cuilCalculado !== formData.cuil) {
        setFormData(prev => ({
          ...prev,
          cuil: cuilCalculado
        }));
      }
    }
  }, [formData.dni, formData.genero]);

  const calcularCUIL = (dni, genero) => {
    // Validar que el DNI sea numérico
    if (!/^\d+$/.test(dni)) {
      return '';
    }

    // Determinar el prefijo según el género
    let prefijo;
    if (genero === 'Masculino') {
      prefijo = '20';
    } else if (genero === 'Femenino') {
      prefijo = '27';
    } else {
      // Para "Otro" usar 20 por defecto
      prefijo = '20';
    }

    // Completar DNI con ceros a la izquierda si es necesario (debe tener 8 dígitos)
    const dniCompleto = dni.padStart(8, '0');

    // Calcular dígito verificador
    const digitoVerificador = calcularDigitoVerificador(prefijo + dniCompleto);

    return `${prefijo}-${dniCompleto}-${digitoVerificador}`;
  };

  const calcularDigitoVerificador = (cuilSinDigito) => {
    // Algoritmo oficial de CUIL/CUIT
    const multiplicadores = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
    let suma = 0;

    for (let i = 0; i < 10; i++) {
      suma += parseInt(cuilSinDigito[i]) * multiplicadores[i];
    }

    let resto = suma % 11;
    let digitoVerificador = 11 - resto;

    // Casos especiales
    if (digitoVerificador === 11) {
      digitoVerificador = 0;
    } else if (digitoVerificador === 10) {
      digitoVerificador = 9;
    }

    return digitoVerificador;
  };

  const cargarEmpleado = async () => {
    try {
      setLoading(true);
      const data = await getEmpleadoById(empleadoId);
      setFormData({
        dni: data.dni || '',
        cuil: data.cuil || '',
        direccion: data.direccion || '',
        codigo_postal: data.codigo_postal || '',
        origen_empleado: data.origen_empleado || '',
        genero: data.genero || '',
        nivel_educativo: data.nivel_educativo || '',
        jerarquia_empresa: data.jerarquia_empresa || ''
      });
    } catch (error) {
      console.error('Error al cargar empleado:', error);
      setErrors({ general: 'Error al cargar los datos del empleado' });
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

    if (!formData.dni.trim()) {
      newErrors.dni = 'El DNI es requerido';
    }

    if (!formData.cuil.trim()) {
      newErrors.cuil = 'El CUIL es requerido';
    }

    if (!formData.direccion.trim()) {
      newErrors.direccion = 'La dirección es requerida';
    }

    if (!formData.codigo_postal.trim()) {
      newErrors.codigo_postal = 'El código postal es requerido';
    }

    if (!formData.origen_empleado) {
      newErrors.origen_empleado = 'El origen del empleado es requerido';
    }

    if (!formData.genero) {
      newErrors.genero = 'El género es requerido';
    }

    if (!formData.nivel_educativo) {
      newErrors.nivel_educativo = 'El nivel educativo es requerido';
    }

    if (!formData.jerarquia_empresa) {
      newErrors.jerarquia_empresa = 'La jerarquía en la empresa es requerida';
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
      if (empleadoId) {
        await updateEmpleado(empleadoId, formData);
      } else {
        await createEmpleado(formData);
      }
      onSuccess();
    } catch (error) {
      console.error('Error al guardar:', error);
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else {
        setErrors({ general: error.response?.data?.message || 'Error al guardar el empleado' });
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading && empleadoId) {
    return <div className="loading">Cargando datos...</div>;
  }

  return (
    <div className="proveedor-form-container">
      <h2>{empleadoId ? 'Editar Empleado' : 'Nuevo Empleado'}</h2>

      {errors.general && (
        <div className="error-message general-error">
          {errors.general}
        </div>
      )}

      <form onSubmit={handleSubmit} className="proveedor-form">
        {/* DNI y CUIL */}
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="dni">DNI *</label>
            <input
              type="text"
              id="dni"
              name="dni"
              value={formData.dni}
              onChange={handleChange}
              className={errors.dni ? 'error' : ''}
              placeholder="Ej: 12345678"
            />
            {errors.dni && <span className="error-message">{errors.dni}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="cuil">CUIL *</label>
            <input
              type="text"
              id="cuil"
              name="cuil"
              value={formData.cuil}
              onChange={handleChange}
              className={errors.cuil ? 'error' : ''}
              placeholder="Ej: 20-12345678-9"
              readOnly
              style={{ backgroundColor: '#f0f0f0', cursor: 'not-allowed' }}
            />
            <small className="form-help" style={{ color: '#27ae60', fontWeight: '500' }}>
              ℹ️ Se calcula automáticamente con DNI y Género
            </small>
            {errors.cuil && <span className="error-message">{errors.cuil}</span>}
          </div>
        </div>

        {/* Dirección y Código Postal */}
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="direccion">Dirección *</label>
            <input
              type="text"
              id="direccion"
              name="direccion"
              value={formData.direccion}
              onChange={handleChange}
              className={errors.direccion ? 'error' : ''}
              placeholder="Ej: Av. San Martín 123"
            />
            {errors.direccion && <span className="error-message">{errors.direccion}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="codigo_postal">Código Postal *</label>
            <input
              type="text"
              id="codigo_postal"
              name="codigo_postal"
              value={formData.codigo_postal}
              onChange={handleChange}
              className={errors.codigo_postal ? 'error' : ''}
              placeholder="Ej: 5400"
            />
            {errors.codigo_postal && <span className="error-message">{errors.codigo_postal}</span>}
          </div>
        </div>

        {/* Origen del Empleado */}
        <div className="form-group">
          <label htmlFor="origen_empleado">Origen del Empleado *</label>
          <select
            id="origen_empleado"
            name="origen_empleado"
            value={formData.origen_empleado}
            onChange={handleChange}
            className={errors.origen_empleado ? 'error' : ''}
          >
            <option value="">Seleccione...</option>
            {opcionesOrigen.map(opcion => (
              <option key={opcion} value={opcion}>{opcion}</option>
            ))}
          </select>
          {errors.origen_empleado && <span className="error-message">{errors.origen_empleado}</span>}
        </div>

        {/* Género */}
        <div className="form-group">
          <label htmlFor="genero">Género *</label>
          <select
            id="genero"
            name="genero"
            value={formData.genero}
            onChange={handleChange}
            className={errors.genero ? 'error' : ''}
          >
            <option value="">Seleccione...</option>
            {opcionesGenero.map(opcion => (
              <option key={opcion} value={opcion}>{opcion}</option>
            ))}
          </select>
          {errors.genero && <span className="error-message">{errors.genero}</span>}
        </div>

        {/* Nivel Educativo */}
        <div className="form-group">
          <label htmlFor="nivel_educativo">Nivel Educativo *</label>
          <select
            id="nivel_educativo"
            name="nivel_educativo"
            value={formData.nivel_educativo}
            onChange={handleChange}
            className={errors.nivel_educativo ? 'error' : ''}
          >
            <option value="">Seleccione...</option>
            {opcionesNivelEducativo.map(opcion => (
              <option key={opcion} value={opcion}>{opcion}</option>
            ))}
          </select>
          {errors.nivel_educativo && <span className="error-message">{errors.nivel_educativo}</span>}
        </div>

        {/* Jerarquía en la Empresa */}
        <div className="form-group">
          <label htmlFor="jerarquia_empresa">Jerarquía en la Empresa *</label>
          <select
            id="jerarquia_empresa"
            name="jerarquia_empresa"
            value={formData.jerarquia_empresa}
            onChange={handleChange}
            className={errors.jerarquia_empresa ? 'error' : ''}
          >
            <option value="">Seleccione...</option>
            {opcionesJerarquia.map(opcion => (
              <option key={opcion} value={opcion}>{opcion}</option>
            ))}
          </select>
          {errors.jerarquia_empresa && <span className="error-message">{errors.jerarquia_empresa}</span>}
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
            {loading ? 'Guardando...' : (empleadoId ? 'Actualizar' : 'Guardar')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EmpleadoForm;

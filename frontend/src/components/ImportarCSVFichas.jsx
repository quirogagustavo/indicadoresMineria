import React, { useState } from 'react';
import axios from 'axios';
import authService from '../services/authService';

function ImportarCSVFichas({ onImportComplete }) {
  const [archivo, setArchivo] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [errores, setErrores] = useState([]);
  const [mostrarAyuda, setMostrarAyuda] = useState(false);

  const handleArchivoChange = (e) => {
    const file = e.target.files[0];
    setArchivo(file);
    setMensaje('');
    setErrores([]);
  };

  const handleImportar = async (e) => {
    e.preventDefault();
    
    if (!archivo) {
      setMensaje('Por favor seleccione un archivo CSV');
      return;
    }

    setCargando(true);
    setMensaje('');
    setErrores([]);

    try {
      const token = authService.getToken();
      const formData = new FormData();
      formData.append('file', archivo);

      const response = await axios.post(
        'http://localhost:8001/api/fichas-accion/importar',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMensaje(response.data.message);
      
      if (response.data.errores && response.data.errores.length > 0) {
        setErrores(response.data.errores);
      }

      setArchivo(null);
      document.getElementById('file-input-fichas').value = '';

      if (onImportComplete) {
        onImportComplete();
      }
    } catch (error) {
      console.error('Error al importar CSV:', error);
      if (error.response?.data?.message) {
        setMensaje(error.response.data.message);
      } else {
        setMensaje('Error al importar el archivo');
      }
      
      if (error.response?.data?.errors) {
        const erroresValidacion = Object.values(error.response.data.errors).flat();
        setErrores(erroresValidacion.map(err => ({ errores: [err] })));
      }
    } finally {
      setCargando(false);
    }
  };

  const descargarPlantilla = () => {
    const csvContent = `titulo,rubro,actividad,area_responsable,responsable_nombre,responsable_cargo,responsable_email,responsable_telefono,descripcion,tiempo_ejecucion_meses,fecha_inicio,fecha_fin,metas_resultados,presupuesto_estimado,riesgos
Desarrollo de Proveedores Locales 2025,Servicios,Servicios de Salud,Compras y Desarrollo,Juan Pérez,Gerente de Compras,juan.perez@empresa.com,3815551234,Programa integral para el desarrollo de capacidades en proveedores locales,12,2025-01-01,2025-12-31,Incrementar la participación de proveedores locales en un 30%,"2.500.000,00",Disponibilidad de proveedores capacitados
Mejora de Infraestructura,Bienes,"Maquinaria Pesada, Equipos de Obra y Repuestos",Obras y Proyectos,María González,Jefa de Proyectos,maria.gonzalez@empresa.com,3815559876,Actualización de equipamiento y maquinaria para optimizar procesos,18,2025-03-01,2026-08-31,Reducir tiempos de operación en 25%,"15.000.000,50",Retrasos en importación de equipos`;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', 'plantilla_planes_accion.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const toggleAyuda = () => {
    setMostrarAyuda(!mostrarAyuda);
  };

  return (
    <div style={{ marginTop: '20px' }}>
      <div style={{
        backgroundColor: '#fff',
        padding: '20px',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      }}>
        <h3 style={{ marginTop: 0 }}>Importar Planes de Acción desde CSV</h3>
        
        <div style={{ marginBottom: '15px' }}>
          <button
            type="button"
            onClick={toggleAyuda}
            style={{
              padding: '8px 16px',
              backgroundColor: '#17a2b8',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              marginRight: '10px',
            }}
          >
            ℹ️ {mostrarAyuda ? 'Ocultar' : 'Ver'} Formato CSV
          </button>
          
          <button
            type="button"
            onClick={descargarPlantilla}
            style={{
              padding: '8px 16px',
              backgroundColor: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            📥 Descargar Plantilla
          </button>
        </div>

        {mostrarAyuda && (
          <div style={{
            backgroundColor: '#e7f3ff',
            padding: '15px',
            borderRadius: '4px',
            marginBottom: '20px',
            border: '1px solid #b3d9ff',
          }}>
            <h4 style={{ marginTop: 0 }}>Formato del archivo CSV</h4>
            <p><strong>Columnas requeridas (en este orden):</strong></p>
            <ol style={{ marginLeft: '20px', lineHeight: '1.8' }}>
              <li><strong>titulo:</strong> Título del plan de acción (texto)</li>
              <li><strong>rubro:</strong> Servicios o Bienes</li>
              <li><strong>actividad:</strong> Actividad específica del rubro</li>
              <li><strong>area_responsable:</strong> Área de la empresa responsable</li>
              <li><strong>responsable_nombre:</strong> Nombre del responsable</li>
              <li><strong>responsable_cargo:</strong> Cargo del responsable</li>
              <li><strong>responsable_email:</strong> Email del responsable</li>
              <li><strong>responsable_telefono:</strong> Teléfono del responsable</li>
              <li><strong>descripcion:</strong> Descripción detallada del plan</li>
              <li><strong>tiempo_ejecucion_meses:</strong> Duración en meses (número)</li>
              <li><strong>fecha_inicio:</strong> Fecha de inicio (YYYY-MM-DD)</li>
              <li><strong>fecha_fin:</strong> Fecha de fin (YYYY-MM-DD)</li>
              <li><strong>metas_resultados:</strong> Metas y resultados esperados</li>
              <li><strong>presupuesto_estimado:</strong> Presupuesto en formato argentino (punto para miles, coma para decimales)</li>
              <li><strong>riesgos:</strong> Riesgos identificados (opcional)</li>
            </ol>
            
            <p><strong>Notas importantes:</strong></p>
            <ul style={{ marginLeft: '20px' }}>
              <li>El archivo debe estar en formato CSV con codificación UTF-8</li>
              <li>La primera fila debe contener los nombres de las columnas</li>
              <li>Los valores de texto que contengan comas deben estar entre comillas dobles</li>
              <li>El presupuesto debe usar formato argentino: punto (.) para miles y coma (,) para decimales</li>
              <li>Las fechas deben estar en formato YYYY-MM-DD (ej: 2025-12-31)</li>
              <li>El rubro debe ser exactamente "Servicios" o "Bienes"</li>
            </ul>
          </div>
        )}

        <form onSubmit={handleImportar}>
          <div style={{ marginBottom: '15px' }}>
            <label
              htmlFor="file-input-fichas"
              style={{
                display: 'block',
                marginBottom: '5px',
                fontWeight: 'bold',
              }}
            >
              Seleccionar archivo CSV:
            </label>
            <input
              id="file-input-fichas"
              type="file"
              accept=".csv"
              onChange={handleArchivoChange}
              style={{
                padding: '8px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                width: '100%',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={!archivo || cargando}
            style={{
              padding: '10px 20px',
              backgroundColor: archivo && !cargando ? '#007bff' : '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: archivo && !cargando ? 'pointer' : 'not-allowed',
              fontSize: '16px',
              fontWeight: 'bold',
            }}
          >
            {cargando ? 'Importando...' : '📤 Importar Planes de Acción'}
          </button>
        </form>

        {mensaje && (
          <div
            style={{
              marginTop: '20px',
              padding: '15px',
              backgroundColor: errores.length > 0 ? '#fff3cd' : '#d4edda',
              border: `1px solid ${errores.length > 0 ? '#ffc107' : '#28a745'}`,
              borderRadius: '4px',
              color: errores.length > 0 ? '#856404' : '#155724',
            }}
          >
            {mensaje}
          </div>
        )}

        {errores.length > 0 && (
          <div style={{ marginTop: '20px' }}>
            <h4 style={{ color: '#dc3545' }}>Errores de validación:</h4>
            <div style={{
              maxHeight: '400px',
              overflowY: 'auto',
              backgroundColor: '#f8d7da',
              padding: '15px',
              borderRadius: '4px',
              border: '1px solid #f5c6cb',
            }}>
              {errores.map((error, index) => (
                <div
                  key={index}
                  style={{
                    marginBottom: '10px',
                    padding: '10px',
                    backgroundColor: 'white',
                    borderRadius: '4px',
                  }}
                >
                  <strong>Fila {error.fila || index + 1}:</strong>
                  <ul style={{ marginTop: '5px', marginBottom: 0 }}>
                    {Array.isArray(error.errores) ? (
                      error.errores.map((err, i) => (
                        <li key={i} style={{ color: '#721c24' }}>{err}</li>
                      ))
                    ) : (
                      <li style={{ color: '#721c24' }}>{error.errores || error}</li>
                    )}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ImportarCSVFichas;

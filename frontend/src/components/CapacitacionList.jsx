import React, { useState, useEffect } from 'react';
import { getCapacitaciones, deleteCapacitacion, descargarArchivo } from '../services/capacitacionService';
import './ProveedorList.css';

const CapacitacionList = ({ onNuevo, onEditar, isAuthenticated }) => {
  const [capacitaciones, setCapacitaciones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isAuthenticated) {
      cargarCapacitaciones();
    }
  }, [isAuthenticated]);

  const cargarCapacitaciones = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getCapacitaciones();
      setCapacitaciones(data.data || data);
    } catch (error) {
      console.error('Error al cargar capacitaciones:', error);
      setError('Error al cargar las capacitaciones');
    } finally {
      setLoading(false);
    }
  };

  const handleEliminar = async (id) => {
    if (window.confirm('¿Está seguro de que desea eliminar esta capacitación?')) {
      try {
        await deleteCapacitacion(id);
        cargarCapacitaciones();
      } catch (error) {
        console.error('Error al eliminar:', error);
        alert('Error al eliminar la capacitación');
      }
    }
  };

  const handleDescargar = async (id, archivo) => {
    try {
      const response = await descargarArchivo(id);
      
      // Crear un enlace temporal para descargar el archivo
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', archivo.split('/').pop());
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error al descargar archivo:', error);
      alert('Error al descargar el archivo');
    }
  };

  const renderBooleanValue = (value) => {
    return value ? (
      <span style={{ color: '#27ae60', fontWeight: 'bold' }}>✓ Sí</span>
    ) : (
      <span style={{ color: '#e74c3c', fontWeight: 'bold' }}>✗ No</span>
    );
  };

  if (!isAuthenticated) {
    return (
      <div className="proveedores-list-container">
        <div className="empty-state">
          <p>Por favor, inicie sesión para ver las capacitaciones.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="proveedores-list-container">
        <div className="loading">Cargando capacitaciones...</div>
      </div>
    );
  }

  return (
    <div className="proveedores-list-container">
      <div className="list-header">
        <h2>Política de Capacitación</h2>
        <button onClick={onNuevo} className="btn-nuevo">
          + NUEVA CAPACITACIÓN
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {capacitaciones.length === 0 ? (
        <div className="empty-state">
          <p>No hay capacitaciones registradas.</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="proveedores-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Temática</th>
                <th>Asistentes</th>
                <th>Horas</th>
                <th>Tipo</th>
                <th>Impartida Por</th>
                <th>Certificación</th>
                <th>Plan 12 Meses</th>
                <th>Acreditación Oficial</th>
                <th>Archivo</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {capacitaciones.map((capacitacion) => (
                <tr key={capacitacion.id}>
                  <td>{capacitacion.id}</td>
                  <td>
                    <strong>{capacitacion.tematica}</strong>
                  </td>
                  <td>{capacitacion.cantidad_asistentes}</td>
                  <td>{capacitacion.horas_capacitacion} hs</td>
                  <td>
                    <span className={`badge ${capacitacion.tipo_capacitacion === 'Obligatoria por norma' ? 'badge-warning' : 'badge-info'}`}>
                      {capacitacion.tipo_capacitacion}
                    </span>
                  </td>
                  <td>
                    <small>{capacitacion.impartida_por}</small>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    {renderBooleanValue(capacitacion.genera_certificacion)}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    {renderBooleanValue(capacitacion.plan_12_meses)}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    {renderBooleanValue(capacitacion.acreditacion_oficial)}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    {capacitacion.archivo_adjunto ? (
                      <button
                        onClick={() => handleDescargar(capacitacion.id, capacitacion.archivo_adjunto)}
                        className="btn-descargar"
                        title="Descargar archivo"
                      >
                        📥
                      </button>
                    ) : (
                      <span style={{ color: '#95a5a6' }}>-</span>
                    )}
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        onClick={() => onEditar(capacitacion.id)}
                        className="btn-editar"
                        title="Editar"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleEliminar(capacitacion.id)}
                        className="btn-eliminar"
                        title="Eliminar"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default CapacitacionList;

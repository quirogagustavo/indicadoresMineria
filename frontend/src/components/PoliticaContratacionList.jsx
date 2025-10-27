import React, { useState, useEffect } from 'react';
import politicaContratacionService from '../services/politicaContratacionService';
import authService from '../services/authService';
import './ProveedorList.css';

const PoliticaContratacionList = ({ onNuevo, onEditar, isAuthenticated: isAuthenticatedProp }) => {
  const [politicas, setPoliticas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const authenticated = isAuthenticatedProp !== undefined 
      ? isAuthenticatedProp 
      : authService.isAuthenticated();
    setIsAuthenticated(authenticated);
    
    if (authenticated) {
      loadPoliticas();
    } else {
      setLoading(false);
    }
  }, [isAuthenticatedProp]);

  const loadPoliticas = async () => {
    try {
      setLoading(true);
      const data = await politicaContratacionService.getPoliticas();
      setPoliticas(data);
    } catch (error) {
      console.error('Error al cargar políticas:', error);
      if (authService.isAuthenticated()) {
        alert('Error al cargar la lista de políticas de contratación');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Está seguro de eliminar esta política de contratación?')) {
      return;
    }

    try {
      await politicaContratacionService.deletePolitica(id);
      alert('Política de contratación eliminada exitosamente');
      loadPoliticas();
    } catch (error) {
      console.error('Error al eliminar política:', error);
      alert('Error al eliminar la política de contratación');
    }
  };

  const renderPoliticaValue = (valor) => {
    return valor ? (
      <span style={{ color: '#28a745', fontWeight: 'bold' }}>✓ Sí</span>
    ) : (
      <span style={{ color: '#dc3545', fontWeight: 'bold' }}>✗ No</span>
    );
  };

  if (loading) {
    return <div className="loading">Cargando políticas de contratación...</div>;
  }

  return (
    <div className="proveedor-list-container">
      {!isAuthenticated ? (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          margin: '20px 0'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '20px' }}>🔒</div>
          <h3 style={{ marginBottom: '15px', color: '#495057' }}>
            Inicia sesión para gestionar políticas de contratación
          </h3>
          <p style={{ color: '#6c757d', marginBottom: '25px' }}>
            Necesitas una cuenta para crear y gestionar políticas de contratación
          </p>
        </div>
      ) : (
        <>
          <div className="list-header">
            <h2>Políticas de Contratación</h2>
            <div style={{ display: 'flex', gap: '10px' }}>
              {onNuevo && (
                <button 
                  className="btn btn-primary"
                  onClick={onNuevo}
                >
                  + NUEVA POLÍTICA
                </button>
              )}
            </div>
          </div>

          {politicas.data && politicas.data.length > 0 ? (
            <div className="table-container">
              <table className="proveedores-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Igualdad de Género</th>
                    <th>Conciliación Trabajo/Familia</th>
                    <th>Lucha Discriminación</th>
                    <th>Profesionalización</th>
                    <th>Gestión/Compliance</th>
                    <th>Inclusión Zona Influencia</th>
                    <th>Fecha Registro</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {politicas.data.map(politica => (
                    <tr key={politica.id}>
                      <td>{politica.id}</td>
                      <td style={{ textAlign: 'center' }}>{renderPoliticaValue(politica.igualdad_genero)}</td>
                      <td style={{ textAlign: 'center' }}>{renderPoliticaValue(politica.conciliacion_trabajo_familia)}</td>
                      <td style={{ textAlign: 'center' }}>{renderPoliticaValue(politica.lucha_discriminacion)}</td>
                      <td style={{ textAlign: 'center' }}>{renderPoliticaValue(politica.profesionalizacion_capacitacion)}</td>
                      <td style={{ textAlign: 'center' }}>{renderPoliticaValue(politica.gestion_compliance)}</td>
                      <td style={{ textAlign: 'center' }}>{renderPoliticaValue(politica.inclusion_zona_influencia)}</td>
                      <td>
                        {new Date(politica.created_at).toLocaleDateString('es-AR')}
                      </td>
                      <td className="actions">
                        <button
                          className="btn-icon btn-edit"
                          onClick={() => onEditar && onEditar(politica)}
                          title="Editar"
                        >
                          ✏️
                        </button>
                        <button
                          className="btn-icon btn-delete"
                          onClick={() => handleDelete(politica.id)}
                          title="Eliminar"
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <p>No hay políticas de contratación registradas</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default PoliticaContratacionList;

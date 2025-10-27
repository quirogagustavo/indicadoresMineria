import React, { useState, useEffect } from 'react';
import fichaAccionService from '../services/fichaAccionService';
import authService from '../services/authService';
import FichaAccionForm from './FichaAccionForm';
import './ProveedorList.css'; // Reutilizamos estilos

const FichaAccionList = ({ onNuevo, onImportar, isAuthenticated: isAuthenticatedProp }) => {
  const [fichas, setFichas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [filters, setFilters] = useState({
    search: '',
    page: 1,
    per_page: 10
  });

  useEffect(() => {
    const authenticated = isAuthenticatedProp !== undefined 
      ? isAuthenticatedProp 
      : authService.isAuthenticated();
    setIsAuthenticated(authenticated);
    
    if (authenticated) {
      loadFichas();
    } else {
      setLoading(false);
    }
  }, [filters, isAuthenticatedProp]);

  const loadFichas = async () => {
    try {
      setLoading(true);
      const data = await fichaAccionService.getFichas(filters);
      setFichas(data);
    } catch (error) {
      console.error('Error al cargar fichas:', error);
      if (authService.isAuthenticated()) {
        alert('Error al cargar la lista de fichas de acción');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (id) => {
    setEditingId(id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Está seguro de eliminar esta ficha de acción?')) {
      return;
    }

    try {
      await fichaAccionService.deleteFicha(id);
      alert('Ficha de acción eliminada exitosamente');
      loadFichas();
    } catch (error) {
      console.error('Error al eliminar ficha:', error);
      alert('Error al eliminar la ficha de acción');
    }
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingId(null);
    loadFichas();
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value,
      page: 1
    }));
  };

  if (showForm) {
    return (
      <FichaAccionForm
        fichaId={editingId}
        onSuccess={handleFormSuccess}
        onCancel={() => {
          setShowForm(false);
          setEditingId(null);
        }}
      />
    );
  }

  return (
    <div className="proveedor-list-container">
      {isAuthenticated && (
        <>
          <div className="list-header">
            <h2>Planes de Acción</h2>
            <div style={{ display: 'flex', gap: '10px' }}>
              {onNuevo && (
                <button 
                  className="btn btn-primary"
                  onClick={onNuevo}
                >
                  + NUEVO PLAN DE ACCIÓN
                </button>
              )}
              {onImportar && (
                <button 
                  className="btn btn-secondary"
                  onClick={onImportar}
                  style={{
                    backgroundColor: '#28a745',
                    color: 'white'
                  }}
                >
                  📥 Importar CSV
                </button>
              )}
            </div>
          </div>

          <div className="filters">
            <input
              type="text"
              name="search"
              placeholder="Buscar por título, área o responsable..."
              value={filters.search}
              onChange={handleFilterChange}
              className="search-input"
            />
          </div>
        </>
      )}

      {loading ? (
        <div className="loading">Cargando fichas de acción...</div>
      ) : !isAuthenticated ? (
        <div className="login-message" style={{
          textAlign: 'center',
          padding: '60px 20px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          marginTop: '20px'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '20px' }}>🔒</div>
          <h3 style={{ marginBottom: '15px', color: '#495057' }}>
            Inicia sesión para gestionar planes de acción
          </h3>
          <p style={{ color: '#6c757d', marginBottom: '25px' }}>
            Necesitas una cuenta para crear y gestionar planes de acción
          </p>
        </div>
      ) : (
        <div className="table-container">
          <table className="proveedores-table">
            <thead>
              <tr>
                <th>Título</th>
                <th>Rubro / Actividad</th>
                <th>Área Responsable</th>
                <th>Responsable</th>
                <th>Duración (meses)</th>
                <th>Presupuesto</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {fichas.data?.length > 0 ? (
                fichas.data.map(ficha => (
                  <tr key={ficha.id}>
                    <td>
                      <strong>{ficha.titulo}</strong>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.9em' }}>
                        <strong>{ficha.rubro}</strong>
                      </div>
                      <div style={{ fontSize: '0.85em', color: '#6c757d' }}>
                        {ficha.actividad}
                      </div>
                    </td>
                    <td>{ficha.area_responsable}</td>
                    <td>
                      {ficha.responsable_nombre}
                      <div style={{ fontSize: '0.85em', color: '#6c757d' }}>
                        {ficha.responsable_cargo}
                      </div>
                    </td>
                    <td style={{ textAlign: 'center' }}>{ficha.tiempo_ejecucion_meses}</td>
                    <td style={{ textAlign: 'right' }}>
                      {fichaAccionService.formatearPresupuesto(ficha.presupuesto_estimado)}
                    </td>
                    <td>
                      {ficha.fecha_inicio && ficha.fecha_fin ? (
                        <span style={{ fontSize: '0.85em' }}>
                          {new Date(ficha.fecha_inicio).toLocaleDateString('es-AR')} - {' '}
                          {new Date(ficha.fecha_fin).toLocaleDateString('es-AR')}
                        </span>
                      ) : (
                        <span style={{ color: '#6c757d' }}>Sin fechas</span>
                      )}
                    </td>
                    <td className="actions">
                      <button
                        className="btn-icon btn-edit"
                        onClick={() => handleEdit(ficha.id)}
                        title="Editar"
                      >
                        ✏️
                      </button>
                      <button
                        className="btn-icon btn-delete"
                        onClick={() => handleDelete(ficha.id)}
                        title="Eliminar"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="no-data">
                    No has registrado fichas de acción aún
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {fichas.total > 0 && (
        <div className="pagination">
          <span>
            Mostrando {fichas.from} - {fichas.to} de {fichas.total}
          </span>
          <div className="pagination-buttons">
            <button
              disabled={!fichas.prev_page_url}
              onClick={() => setFilters(prev => ({ ...prev, page: prev.page - 1 }))}
            >
              Anterior
            </button>
            <span>Página {fichas.current_page} de {fichas.last_page}</span>
            <button
              disabled={!fichas.next_page_url}
              onClick={() => setFilters(prev => ({ ...prev, page: prev.page + 1 }))}
            >
              Siguiente
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FichaAccionList;

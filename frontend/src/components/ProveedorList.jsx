import React, { useState, useEffect } from 'react';
import proveedorService from '../services/proveedorService';
import authService from '../services/authService';
import ProveedorForm from './ProveedorForm';
import './ProveedorList.css';

const ProveedorList = ({ onNuevo, onImportar, onLogin, isAuthenticated: isAuthenticatedProp }) => {
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [filters, setFilters] = useState({
    search: '',
    localidad: '',
    page: 1,
    per_page: 10
  });

  useEffect(() => {
    const authenticated = isAuthenticatedProp !== undefined 
      ? isAuthenticatedProp 
      : authService.isAuthenticated();
    setIsAuthenticated(authenticated);
    
    // Solo cargar si está autenticado
    if (authenticated) {
      loadProveedores();
    } else {
      setLoading(false); // Detener loading si no está autenticado
    }
  }, [filters, isAuthenticatedProp]);

  const loadProveedores = async () => {
    try {
      setLoading(true);
      const data = await proveedorService.getProveedores(filters);
      setProveedores(data);
    } catch (error) {
      console.error('Error al cargar proveedores:', error);
      
      // Verificar si es error de empresa no activa
      if (error.estado_empresa) {
        const mensajes = {
          'pendiente_aprobacion': 'Su empresa está pendiente de aprobación. Por favor aguarde la verificación por parte del administrador.',
          'rechazado': `Su empresa fue rechazada. ${error.notas || 'Contacte al administrador para más información.'}`,
          'suspendido': `Su empresa está suspendida. ${error.notas || 'Contacte al administrador.'}`
        };
        alert(mensajes[error.estado_empresa] || error.message);
      } else if (authService.isAuthenticated()) {
        alert('Error al cargar la lista de proveedores');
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
    if (!window.confirm('¿Está seguro de eliminar este proveedor?')) {
      return;
    }

    try {
      await proveedorService.deleteProveedor(id);
      alert('Proveedor eliminado exitosamente');
      loadProveedores();
    } catch (error) {
      console.error('Error al eliminar proveedor:', error);
      
      // Verificar si es error de empresa no activa
      if (error.estado_empresa) {
        const mensajes = {
          'pendiente_aprobacion': 'Su empresa está pendiente de aprobación. No puede realizar esta acción.',
          'rechazado': `Su empresa fue rechazada. ${error.notas || 'Contacte al administrador.'}`,
          'suspendido': `Su empresa está suspendida. ${error.notas || 'Contacte al administrador.'}`
        };
        alert(mensajes[error.estado_empresa] || error.message);
      } else {
        alert(error.message || 'Error al eliminar el proveedor');
      }
    }
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingId(null);
    loadProveedores();
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value,
      page: 1 // Reset page when filtering
    }));
  };

  if (showForm) {
    return (
      <ProveedorForm
        proveedorId={editingId}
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
            <h2>Proveedores Locales</h2>
            <div style={{ display: 'flex', gap: '10px' }}>
              {onImportar && (
                <button 
                  className="btn btn-secondary"
                  onClick={onImportar}
                  style={{
                    backgroundColor: '#6c757d',
                    color: 'white',
                  }}
                >
                  📥 Importar CSV
                </button>
              )}
              {onNuevo && (
                <button 
                  className="btn btn-primary"
                  onClick={onNuevo}
                >
                  + Nuevo Proveedor
                </button>
              )}
            </div>
          </div>

          <div className="filters">
            <input
              type="text"
              name="search"
              placeholder="Buscar por razón social, CUIT o rubro..."
              value={filters.search}
              onChange={handleFilterChange}
              className="search-input"
            />
          </div>
        </>
      )}

      {loading ? (
        <div className="loading">Cargando proveedores...</div>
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
            Inicia sesión para ver tus proveedores
          </h3>
          <p style={{ color: '#6c757d', marginBottom: '25px' }}>
            Necesitas una cuenta para gestionar tus proveedores locales
          </p>
          <button 
            className="btn btn-primary"
            onClick={onLogin || (() => window.location.reload())}
            style={{
              padding: '12px 30px',
              fontSize: '16px',
              cursor: 'pointer'
            }}
          >
            Iniciar Sesión
          </button>
        </div>
      ) : (
        <div className="table-container">
          <table className="proveedores-table">
            <thead>
              <tr>
                <th>Razón Social</th>
                <th>CUIT</th>
                <th>Localidad de Proveedores</th>
                <th>Rubro</th>
                <th>Proveedor Principal</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {proveedores.data?.length > 0 ? (
                proveedores.data.map(proveedor => (
                  <tr key={proveedor.id}>
                    <td>{proveedor.razon_social}</td>
                    <td>{proveedorService.formatearCuit(proveedor.cuit)}</td>
                    <td>{proveedor.localidad}</td>
                    <td>{proveedor.rubro}</td>
                    <td>
                      <span className={`status-badge ${proveedor.proveedor_principal === 'si' ? 'status-principal' : ''}`}>
                        {proveedor.proveedor_principal === 'si' ? 'Sí' : 'No'}
                      </span>
                    </td>
                    <td className="actions">
                      <button
                        className="btn-icon btn-edit"
                        onClick={() => handleEdit(proveedor.id)}
                        title="Editar"
                      >
                        ✏️
                      </button>
                      <button
                        className="btn-icon btn-delete"
                        onClick={() => handleDelete(proveedor.id)}
                        title="Eliminar"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="no-data">
                    No has registrado proveedores aún
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {proveedores.total > 0 && (
        <div className="pagination">
          <span>
            Mostrando {proveedores.from} - {proveedores.to} de {proveedores.total}
          </span>
          <div className="pagination-buttons">
            <button
              disabled={!proveedores.prev_page_url}
              onClick={() => setFilters(prev => ({ ...prev, page: prev.page - 1 }))}
            >
              Anterior
            </button>
            <span>Página {proveedores.current_page} de {proveedores.last_page}</span>
            <button
              disabled={!proveedores.next_page_url}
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

export default ProveedorList;

import React, { useState, useEffect } from 'react';
import empresaMineraService from '../services/empresaMineraService';
import './EmpresaMineraList.css';

const EmpresaMineraList = ({ refreshKey, onEditar, onNuevo }) => {
  const [empresas, setEmpresas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [estadisticas, setEstadisticas] = useState({});
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    cargarEmpresas();
  }, [refreshKey, currentPage, searchTerm]);

  const cargarEmpresas = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = {
        page: currentPage,
        ...(searchTerm && { search: searchTerm })
      };

      const response = await empresaMineraService.getAll(params);
      
      setEmpresas(response.data || []);
      setPagination({
        current_page: response.current_page,
        last_page: response.last_page,
        total: response.total,
        per_page: response.per_page
      });
    } catch (error) {
      console.error('Error al cargar empresas:', error);
      setError('Error al cargar las empresas mineras');
    } finally {
      setLoading(false);
    }
  };

  const handleEliminar = async (id, nombre) => {
    if (window.confirm(`¿Está seguro de eliminar la empresa "${nombre}"?\n\nEsta acción eliminará todos los datos asociados (usuarios, proveedores, etc.).`)) {
      try {
        await empresaMineraService.delete(id);
        alert('Empresa eliminada correctamente');
        cargarEmpresas();
      } catch (error) {
        console.error('Error al eliminar:', error);
        alert(error.message || 'Error al eliminar la empresa');
      }
    }
  };

  const handleVerEstadisticas = async (id) => {
    if (expandedId === id) {
      setExpandedId(null);
      return;
    }

    try {
      const stats = await empresaMineraService.getEstadisticas(id);
      setEstadisticas(prev => ({
        ...prev,
        [id]: stats
      }));
      setExpandedId(id);
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
      alert('Error al cargar estadísticas');
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const formatCuit = (cuit) => {
    if (cuit && cuit.length === 11) {
      return `${cuit.slice(0, 2)}-${cuit.slice(2, 10)}-${cuit.slice(10)}`;
    }
    return cuit;
  };

  if (loading && empresas.length === 0) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Cargando empresas mineras...</p>
      </div>
    );
  }

  return (
    <div className="empresa-list-container">
      <div className="list-header">
        <div className="header-content">
          <h2>Empresas Mineras</h2>
          <button 
            onClick={onNuevo}
            className="btn btn-primary"
          >
            <span className="icon">+</span>
            Nueva Empresa
          </button>
        </div>

        <div className="search-bar">
          <input
            type="text"
            placeholder="Buscar por nombre, CUIT o localidad..."
            value={searchTerm}
            onChange={handleSearch}
            className="search-input"
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')}
              className="btn-clear-search"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="error-banner">
          <span className="error-icon">⚠️</span>
          {error}
        </div>
      )}

      {empresas.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🏢</div>
          <h3>No hay empresas registradas</h3>
          <p>Comienza agregando una nueva empresa minera</p>
          <button onClick={onNuevo} className="btn btn-primary">
            Agregar Primera Empresa
          </button>
        </div>
      ) : (
        <>
          <div className="empresa-grid">
            {empresas.map((empresa) => (
              <div key={empresa.id} className="empresa-card">
                <div className="card-header">
                  <h3>{empresa.nombre}</h3>
                  <div className="card-actions">
                    <button
                      onClick={() => handleVerEstadisticas(empresa.id)}
                      className="btn-icon"
                      title="Ver estadísticas"
                    >
                      📊
                    </button>
                    <button
                      onClick={() => onEditar(empresa)}
                      className="btn-icon"
                      title="Editar"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => handleEliminar(empresa.id, empresa.nombre)}
                      className="btn-icon btn-danger"
                      title="Eliminar"
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                <div className="card-body">
                  <div className="info-row">
                    <span className="label">CUIT:</span>
                    <span className="value">{formatCuit(empresa.cuit)}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">Domicilio:</span>
                    <span className="value">{empresa.domicilio}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">Localidad:</span>
                    <span className="value">{empresa.localidad}</span>
                  </div>
                  {empresa.telefono && (
                    <div className="info-row">
                      <span className="label">Teléfono:</span>
                      <span className="value">{empresa.telefono}</span>
                    </div>
                  )}
                  {empresa.email && (
                    <div className="info-row">
                      <span className="label">Email:</span>
                      <span className="value email">{empresa.email}</span>
                    </div>
                  )}
                </div>

                {expandedId === empresa.id && estadisticas[empresa.id] && (
                  <div className="card-stats">
                    <h4>Estadísticas</h4>
                    <div className="stats-grid">
                      <div className="stat-item">
                        <span className="stat-number">{estadisticas[empresa.id].usuarios}</span>
                        <span className="stat-label">Usuarios</span>
                      </div>
                      <div className="stat-item">
                        <span className="stat-number">{estadisticas[empresa.id].proveedores}</span>
                        <span className="stat-label">Proveedores</span>
                      </div>
                      <div className="stat-item">
                        <span className="stat-number">{estadisticas[empresa.id].fichas}</span>
                        <span className="stat-label">Fichas</span>
                      </div>
                      <div className="stat-item">
                        <span className="stat-number">{estadisticas[empresa.id].politicas}</span>
                        <span className="stat-label">Políticas</span>
                      </div>
                      <div className="stat-item">
                        <span className="stat-number">{estadisticas[empresa.id].capacitaciones}</span>
                        <span className="stat-label">Capacitaciones</span>
                      </div>
                      <div className="stat-item">
                        <span className="stat-number">{estadisticas[empresa.id].empleados}</span>
                        <span className="stat-label">Empleados</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {pagination && pagination.last_page > 1 && (
            <div className="pagination">
              <button
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1}
                className="btn-page"
              >
                ««
              </button>
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="btn-page"
              >
                «
              </button>
              <span className="page-info">
                Página {pagination.current_page} de {pagination.last_page}
                {' '}({pagination.total} empresas)
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(pagination.last_page, prev + 1))}
                disabled={currentPage === pagination.last_page}
                className="btn-page"
              >
                »
              </button>
              <button
                onClick={() => setCurrentPage(pagination.last_page)}
                disabled={currentPage === pagination.last_page}
                className="btn-page"
              >
                »»
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default EmpresaMineraList;

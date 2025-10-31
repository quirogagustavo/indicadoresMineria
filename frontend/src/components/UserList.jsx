import React, { useState, useEffect } from 'react';
import userService from '../services/userService';
import './UserList.css';

const UserList = ({ refreshKey, onEditar, onNuevo }) => {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRol, setFilterRol] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  useEffect(() => {
    cargarUsuarios();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey, currentPage, searchTerm, filterRol]);

  const cargarUsuarios = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = {
        page: currentPage,
        ...(searchTerm && { search: searchTerm }),
        ...(filterRol && { rol: filterRol })
      };

      const response = await userService.getAll(params);
      
      setUsuarios(response.data || []);
      setPagination({
        current_page: response.current_page,
        last_page: response.last_page,
        total: response.total,
        per_page: response.per_page
      });
    } catch (error) {
      console.error('Error al cargar usuarios:', error);
      setError('Error al cargar los usuarios');
    } finally {
      setLoading(false);
    }
  };

  const handleEliminar = async (id, nombre) => {
    if (window.confirm(`¿Está seguro de eliminar el usuario "${nombre}"?`)) {
      try {
        await userService.delete(id);
        alert('Usuario eliminado correctamente');
        cargarUsuarios();
      } catch (error) {
        console.error('Error al eliminar:', error);
        alert(error.response?.data?.message || 'Error al eliminar el usuario');
      }
    }
  };

  const getRolBadge = (rol) => {
    const badges = {
      super_admin: { text: 'Super Admin', class: 'badge-super-admin' },
      admin_empresa: { text: 'Admin Empresa', class: 'badge-admin-empresa' },
      usuario: { text: 'Usuario', class: 'badge-usuario' }
    };
    return badges[rol] || badges.usuario;
  };

  if (loading && usuarios.length === 0) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Cargando usuarios...</p>
      </div>
    );
  }

  return (
    <div className="user-list-container">
      <div className="list-header">
        <div className="header-content">
          <h2>Gestión de Usuarios</h2>
          <button 
            onClick={onNuevo}
            className="btn btn-primary"
          >
            <span className="icon">+</span>
            Nuevo Usuario
          </button>
        </div>

        <div className="filters-container">
          <div className="search-bar">
            <input
              type="text"
              placeholder="Buscar por nombre o email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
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

          <div className="filter-row">
            <select
              value={filterRol}
              onChange={(e) => setFilterRol(e.target.value)}
              className="filter-select"
            >
              <option value="">Todos los roles</option>
              <option value="super_admin">Super Admin</option>
              <option value="admin_empresa">Admin Empresa</option>
              <option value="usuario">Usuario</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="error-banner">
          <span className="error-icon">⚠️</span>
          {error}
        </div>
      )}

      {usuarios.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">👥</div>
          <h3>No hay usuarios registrados</h3>
          <p>Comienza agregando un nuevo usuario</p>
          <button onClick={onNuevo} className="btn btn-primary">
            Agregar Primer Usuario
          </button>
        </div>
      ) : (
        <>
          <div className="user-table-container">
            <table className="user-table">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Email</th>
                  <th>Empresa</th>
                  <th>Rol</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((usuario) => {
                  const rolBadge = getRolBadge(usuario.rol);
                  return (
                    <tr key={usuario.id}>
                      <td>
                        <div className="user-name">
                          <div className="user-avatar">
                            {usuario.name.charAt(0).toUpperCase()}
                          </div>
                          {usuario.name}
                        </div>
                      </td>
                      <td>{usuario.email}</td>
                      <td>
                        {usuario.empresa_minera ? (
                          <div className="empresa-cell">
                            <span className="empresa-nombre">
                              {usuario.empresa_minera.nombre}
                            </span>
                            <small className="empresa-localidad">
                              {usuario.empresa_minera.localidad}
                            </small>
                          </div>
                        ) : (
                          <span className="sin-empresa">Sin empresa</span>
                        )}
                      </td>
                      <td>
                        <span className={`badge ${rolBadge.class}`}>
                          {rolBadge.text}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            onClick={() => onEditar(usuario)}
                            className="btn-icon"
                            title="Editar"
                          >
                            ✏️
                          </button>
                          <button
                            onClick={() => handleEliminar(usuario.id, usuario.name)}
                            className="btn-icon btn-danger"
                            title="Eliminar"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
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
                {' '}({pagination.total} usuarios)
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

export default UserList;

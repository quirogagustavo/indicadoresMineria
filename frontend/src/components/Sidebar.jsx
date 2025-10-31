import React, { useState } from 'react';
import './Sidebar.css';

const Sidebar = ({ usuario, onLogout, vistaActual, onCambiarVista, collapsed, onToggle }) => {
  const [proveedoresOpen, setProveedoresOpen] = useState(true);
  const [empleoOpen, setEmpleoOpen] = useState(false);
  const [administracionOpen, setAdministracionOpen] = useState(false);

  // Verificar si el usuario es super_admin
  const isSuperAdmin = usuario?.rol === 'super_admin';

  const handleProveedoresClick = () => {
    setProveedoresOpen(!proveedoresOpen);
  };

  const handleEmpleoClick = () => {
    setEmpleoOpen(!empleoOpen);
  };

  const handleAdministracionClick = () => {
    setAdministracionOpen(!administracionOpen);
  };

  const handleSubMenuClick = (vista) => {
    onCambiarVista(vista);
  };

  return (
    <>
      <div className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <h2>📊 Indicadores</h2>
          <p>Socio Económicos</p>
        </div>

        <ul className="sidebar-menu">
          <li className="menu-item">
            <div 
              className={`menu-item-header ${proveedoresOpen ? 'active' : ''}`}
              onClick={handleProveedoresClick}
            >
              <span className="menu-item-icon">📦</span>
              <span className="menu-item-title">Proveedores</span>
              <span className={`menu-item-arrow ${proveedoresOpen ? 'open' : ''}`}>
                ▶
              </span>
            </div>
            
            <ul className={`submenu ${proveedoresOpen ? 'open' : ''}`}>
              <li 
                className={`submenu-item ${vistaActual === 'proveedores' ? 'active' : ''}`}
                onClick={() => handleSubMenuClick('proveedores')}
              >
                <span className="submenu-icon">👥</span>
                Proveedores Locales
              </li>
              <li 
                className={`submenu-item ${vistaActual === 'fichas' ? 'active' : ''}`}
                onClick={() => handleSubMenuClick('fichas')}
              >
                <span className="submenu-icon">📋</span>
                Planes de Acción
              </li>
            </ul>
          </li>

          <li className="menu-item">
            <div 
              className={`menu-item-header ${empleoOpen ? 'active' : ''}`}
              onClick={handleEmpleoClick}
            >
              <span className="menu-item-icon">💼</span>
              <span className="menu-item-title">Empleo</span>
              <span className={`menu-item-arrow ${empleoOpen ? 'open' : ''}`}>
                ▶
              </span>
            </div>
            
            <ul className={`submenu ${empleoOpen ? 'open' : ''}`}>
              <li 
                className={`submenu-item ${vistaActual === 'politica-contratacion' ? 'active' : ''}`}
                onClick={() => handleSubMenuClick('politica-contratacion')}
              >
                <span className="submenu-icon">📜</span>
                Política de Contratación
              </li>
              <li 
                className={`submenu-item ${vistaActual === 'capacitacion' ? 'active' : ''}`}
                onClick={() => handleSubMenuClick('capacitacion')}
              >
                <span className="submenu-icon">🎓</span>
                Política de Capacitación
              </li>
              <li 
                className={`submenu-item ${vistaActual === 'empleo-local' ? 'active' : ''}`}
                onClick={() => handleSubMenuClick('empleo-local')}
              >
                <span className="submenu-icon">👷</span>
                Empleo Local
              </li>
            </ul>
          </li>

          {/* Sección de Administración - Solo para super_admin */}
          {isSuperAdmin && (
            <li className="menu-item">
              <div 
                className={`menu-item-header ${administracionOpen ? 'active' : ''}`}
                onClick={handleAdministracionClick}
              >
                <span className="menu-item-icon">⚙️</span>
                <span className="menu-item-title">Administración</span>
                <span className={`menu-item-arrow ${administracionOpen ? 'open' : ''}`}>
                  ▶
                </span>
              </div>
              
              <ul className={`submenu ${administracionOpen ? 'open' : ''}`}>
                <li 
                  className={`submenu-item ${vistaActual === 'verificacion' ? 'active' : ''}`}
                  onClick={() => handleSubMenuClick('verificacion')}
                >
                  <span className="submenu-icon">🔍</span>
                  Verificar Empresas
                </li>
                <li 
                  className={`submenu-item ${vistaActual === 'empresas-mineras' ? 'active' : ''}`}
                  onClick={() => handleSubMenuClick('empresas-mineras')}
                >
                  <span className="submenu-icon">🏢</span>
                  Empresas Mineras
                </li>
                <li 
                  className={`submenu-item ${vistaActual === 'usuarios' ? 'active' : ''}`}
                  onClick={() => handleSubMenuClick('usuarios')}
                >
                  <span className="submenu-icon">👥</span>
                  Usuarios
                </li>
              </ul>
            </li>
          )}
        </ul>

        <div className="sidebar-footer">
          {usuario && (
            <>
              <div className="user-info-sidebar">
                <div className="user-avatar">
                  {usuario.name.charAt(0).toUpperCase()}
                </div>
                <div className="user-details">
                  <p className="user-name">{usuario.name}</p>
                  <p className="user-role">
                    {usuario.rol === 'super_admin' ? 'Super Admin' : 
                     usuario.rol === 'admin_empresa' ? 'Admin Empresa' : 
                     'Usuario'}
                  </p>
                  {usuario.empresa_minera && (
                    <p className="user-empresa">{usuario.empresa_minera.nombre}</p>
                  )}
                </div>
              </div>
              <button onClick={onLogout} className="btn-logout-sidebar">
                🚪 Cerrar Sesión
              </button>
            </>
          )}
        </div>
      </div>

      <button 
        className="sidebar-toggle"
        onClick={onToggle}
        title="Abrir menú"
      >
        ☰
      </button>
    </>
  );
};

export default Sidebar;

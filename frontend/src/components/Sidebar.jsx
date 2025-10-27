import React, { useState } from 'react';
import './Sidebar.css';

const Sidebar = ({ usuario, onLogout, vistaActual, onCambiarVista, collapsed, onToggle }) => {
  const [proveedoresOpen, setProveedoresOpen] = useState(true);
  const [empleoOpen, setEmpleoOpen] = useState(false);

  const handleProveedoresClick = () => {
    setProveedoresOpen(!proveedoresOpen);
  };

  const handleEmpleoClick = () => {
    setEmpleoOpen(!empleoOpen);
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
                  <p className="user-role">Administrador</p>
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

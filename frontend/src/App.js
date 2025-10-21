import React, { useState, useEffect } from 'react';
import ProveedorForm from './components/ProveedorForm';
import ProveedorList from './components/ProveedorList';
import Login from './components/Login';
import ImportarCSV from './components/ImportarCSV';
import proveedorService from './services/proveedorService';
import authService from './services/authService';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [proveedores, setProveedores] = useState([]);
  const [proveedorEditar, setProveedorEditar] = useState(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [mostrarImportar, setMostrarImportar] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Verificar si hay usuario autenticado al cargar
    const token = authService.getToken();
    if (token) {
      setIsAuthenticated(true);
      setCurrentUser(authService.getCurrentUser());
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      cargarProveedores();
    }
  }, [isAuthenticated]);

  const cargarProveedores = async (filtros = {}) => {
    try {
      setLoading(true);
      const data = await proveedorService.getProveedores(filtros);
      // La respuesta viene con paginación, extraemos el array de datos
      setProveedores(data.data || data);
    } catch (error) {
      console.error('Error al cargar proveedores:', error);
      alert('Error al cargar la lista de proveedores');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarProveedores();
  }, []);

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    setCurrentUser(authService.getCurrentUser());
    setMostrarFormulario(false); // Ir al listado después del login
    cargarProveedores();
  };

  const handleLogout = async () => {
    if (window.confirm('¿Está seguro de cerrar sesión?')) {
      await authService.logout();
      setIsAuthenticated(false);
      setCurrentUser(null);
      setProveedores([]);
      setMostrarFormulario(false);
    }
  };

  const handleGuardar = async (datos) => {
    try {
      if (proveedorEditar) {
        await proveedorService.updateProveedor(proveedorEditar.id, datos);
        alert('Proveedor actualizado correctamente');
      } else {
        await proveedorService.createProveedor(datos);
        alert('Proveedor creado correctamente');
      }
      
      setMostrarFormulario(false);
      setProveedorEditar(null);
      cargarProveedores();
    } catch (error) {
      console.error('Error al guardar:', error);
      throw error;
    }
  };

  const handleEditar = (proveedor) => {
    setProveedorEditar(proveedor);
    setMostrarFormulario(true);
  };

  const handleEliminar = async (id) => {
    if (window.confirm('¿Está seguro de eliminar este proveedor?')) {
      try {
        await proveedorService.deleteProveedor(id);
        alert('Proveedor eliminado correctamente');
        cargarProveedores();
      } catch (error) {
        console.error('Error al eliminar:', error);
        alert('Error al eliminar el proveedor');
      }
    }
  };

  const handleNuevo = () => {
    if (!isAuthenticated) {
      alert('Debes iniciar sesión para crear un proveedor');
      return;
    }
    setProveedorEditar(null);
    setMostrarFormulario(true);
  };

  const handleCancelar = () => {
    setProveedorEditar(null);
    setMostrarFormulario(false);
    setMostrarImportar(false);
  };

  const handleMostrarImportar = () => {
    if (!isAuthenticated) {
      alert('Debes iniciar sesión para importar proveedores');
      return;
    }
    setMostrarFormulario(false);
    setProveedorEditar(null);
    setMostrarImportar(true);
  };

  const handleImportComplete = () => {
    cargarProveedores();
  };

  const handleFiltrar = (filtros) => {
    cargarProveedores(filtros);
  };

  // Si está en el formulario y no está autenticado, redirigir
  if (mostrarFormulario && !isAuthenticated) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="App">
      <header className="App-header">
        <div className="header-content">
          <div>
            <h1>📊 Sistema de Indicadores Socioeconómicos</h1>
            <p>Gestión de Proveedores Locales</p>
          </div>
          <div className="user-info">
            {isAuthenticated ? (
              <>
                <span>👤 {currentUser?.name}</span>
                <button className="btn-logout" onClick={handleLogout}>
                  Cerrar Sesión
                </button>
              </>
            ) : (
              <button className="btn-login" onClick={() => setMostrarFormulario(true)}>
                Iniciar Sesión
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="App-main">
        {mostrarFormulario ? (
          <div className="formulario-container">
            <button 
              className="btn-volver"
              onClick={handleCancelar}
            >
              ← Volver al listado
            </button>
            <ProveedorForm
              proveedor={proveedorEditar}
              onGuardar={handleGuardar}
              onCancelar={handleCancelar}
            />
          </div>
        ) : mostrarImportar ? (
          <div className="formulario-container">
            <button 
              className="btn-volver"
              onClick={handleCancelar}
            >
              ← Volver al listado
            </button>
            <ImportarCSV onImportComplete={handleImportComplete} />
          </div>
        ) : (
          <div className="listado-container">
            {loading ? (
              <div className="loading">Cargando proveedores...</div>
            ) : (
              <ProveedorList
                proveedores={proveedores}
                onEditar={handleEditar}
                onEliminar={handleEliminar}
                onFiltrar={handleFiltrar}
                onNuevo={handleNuevo}
                onImportar={handleMostrarImportar}
                isAuthenticated={isAuthenticated}
              />
            )}
          </div>
        )}
      </main>

      <footer className="App-footer">
        <p>Sistema desarrollado con React + Laravel + PostgreSQL</p>
      </footer>
    </div>
  );
}

export default App;

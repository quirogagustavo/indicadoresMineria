import React, { useState, useEffect } from 'react';
import ProveedorForm from './components/ProveedorForm';
import ProveedorList from './components/ProveedorList';
import FichaAccionForm from './components/FichaAccionForm';
import FichaAccionList from './components/FichaAccionList';
import PoliticaContratacionForm from './components/PoliticaContratacionForm';
import PoliticaContratacionList from './components/PoliticaContratacionList';
import CapacitacionForm from './components/CapacitacionForm';
import CapacitacionList from './components/CapacitacionList';
import EmpleadoForm from './components/EmpleadoForm';
import EmpleadoList from './components/EmpleadoList';
import EmpresaMineraForm from './components/EmpresaMineraForm';
import EmpresaMineraList from './components/EmpresaMineraList';
import UserForm from './components/UserForm';
import UserList from './components/UserList';
import PendingCompanies from './components/PendingCompanies';
import Login from './components/Login';
import RegisterWithCompany from './components/RegisterWithCompany';
import Sidebar from './components/Sidebar';
import ImportarCSV from './components/ImportarCSV';
import ImportarCSVFichas from './components/ImportarCSVFichas';
import proveedorService from './services/proveedorService';
import empresaMineraService from './services/empresaMineraService';
import userService from './services/userService';
import authService from './services/authService';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [showRegisterWithCompany, setShowRegisterWithCompany] = useState(false);
  const [proveedorEditar, setProveedorEditar] = useState(null);
  const [fichaEditar, setFichaEditar] = useState(null);
  const [politicaEditar, setPoliticaEditar] = useState(null);
  const [capacitacionEditar, setCapacitacionEditar] = useState(null);
  const [empleadoEditar, setEmpleadoEditar] = useState(null);
  const [empresaEditar, setEmpresaEditar] = useState(null);
  const [usuarioEditar, setUsuarioEditar] = useState(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [mostrarImportar, setMostrarImportar] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [vistaActual, setVistaActual] = useState('proveedores'); // 'proveedores', 'fichas', 'politica-contratacion', 'capacitacion', 'empleo-local', 'empresas-mineras', 'usuarios'
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    // Verificar si hay usuario autenticado al cargar
    const token = authService.getToken();
    if (token) {
      setIsAuthenticated(true);
      setCurrentUser(authService.getCurrentUser());
    }
  }, []);

  // Función para forzar recarga del listado
  const recargarProveedores = () => {
    setRefreshKey(prev => prev + 1);
  };

  const recargarFichas = () => {
    setRefreshKey(prev => prev + 1);
  };

  const recargarPoliticas = () => {
    setRefreshKey(prev => prev + 1);
  };

  const recargarCapacitaciones = () => {
    setRefreshKey(prev => prev + 1);
  };

  const recargarEmpleados = () => {
    setRefreshKey(prev => prev + 1);
  };

  const recargarEmpresas = () => {
    setRefreshKey(prev => prev + 1);
  };

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    setCurrentUser(authService.getCurrentUser());
    setShowRegisterWithCompany(false);
    setMostrarFormulario(false); // Ir al listado después del login
    recargarProveedores();
  };

  const handleRegisterSuccess = (user, token) => {
    // Guardar en authService si no lo está ya
    if (!authService.getToken()) {
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
    }
    setIsAuthenticated(true);
    setCurrentUser(user);
    setShowRegisterWithCompany(false);
    setMostrarFormulario(false);
    recargarProveedores();
  };

  const handleShowRegisterWithCompany = () => {
    setShowRegisterWithCompany(true);
  };

  const handleBackToLogin = () => {
    setShowRegisterWithCompany(false);
  };

  const handleLogout = async () => {
    if (window.confirm('¿Está seguro de cerrar sesión?')) {
      await authService.logout();
      setIsAuthenticated(false);
      setCurrentUser(null);
      setMostrarFormulario(false);
      recargarProveedores();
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
      recargarProveedores();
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
        recargarProveedores();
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
    setFichaEditar(null);
    setMostrarFormulario(true);
  };

  const handleNuevaFicha = () => {
    if (!isAuthenticated) {
      alert('Debes iniciar sesión para crear una ficha de acción');
      return;
    }
    setProveedorEditar(null);
    setFichaEditar(null);
    setMostrarFormulario(true);
  };

  const handleCancelar = () => {
    setProveedorEditar(null);
    setFichaEditar(null);
    setPoliticaEditar(null);
    setCapacitacionEditar(null);
    setEmpleadoEditar(null);
    setMostrarFormulario(false);
    setMostrarImportar(false);
  };

  const handleMostrarImportar = () => {
    if (!isAuthenticated) {
      alert('Debes iniciar sesión para importar');
      return;
    }
    setMostrarFormulario(false);
    setProveedorEditar(null);
    setFichaEditar(null);
    setPoliticaEditar(null);
    setCapacitacionEditar(null);
    setEmpleadoEditar(null);
    setMostrarImportar(true);
  };

  const handleImportComplete = () => {
    if (vistaActual === 'proveedores') {
      recargarProveedores();
    } else if (vistaActual === 'fichas') {
      recargarFichas();
    }
  };

  const handleEditarFicha = (ficha) => {
    setFichaEditar(ficha);
    setProveedorEditar(null);
    setMostrarFormulario(true);
  };

  const handleGuardarFicha = async (datos) => {
    try {
      setMostrarFormulario(false);
      setFichaEditar(null);
      recargarFichas();
    } catch (error) {
      console.error('Error al guardar:', error);
      throw error;
    }
  };

  const handleNuevaPolitica = () => {
    if (!isAuthenticated) {
      alert('Debes iniciar sesión para crear una política de contratación');
      return;
    }
    setProveedorEditar(null);
    setFichaEditar(null);
    setPoliticaEditar(null);
    setMostrarFormulario(true);
  };

  const handleEditarPolitica = (politica) => {
    setPoliticaEditar(politica);
    setProveedorEditar(null);
    setFichaEditar(null);
    setMostrarFormulario(true);
  };

  const handleGuardarPolitica = async () => {
    try {
      setMostrarFormulario(false);
      setPoliticaEditar(null);
      recargarPoliticas();
    } catch (error) {
      console.error('Error al guardar:', error);
      throw error;
    }
  };

  const handleNuevaCapacitacion = () => {
    if (!isAuthenticated) {
      alert('Debes iniciar sesión para crear una capacitación');
      return;
    }
    setProveedorEditar(null);
    setFichaEditar(null);
    setPoliticaEditar(null);
    setCapacitacionEditar(null);
    setMostrarFormulario(true);
  };

  const handleEditarCapacitacion = (capacitacion) => {
    setCapacitacionEditar(capacitacion);
    setProveedorEditar(null);
    setFichaEditar(null);
    setPoliticaEditar(null);
    setMostrarFormulario(true);
  };

  const handleGuardarCapacitacion = async () => {
    try {
      setMostrarFormulario(false);
      setCapacitacionEditar(null);
      recargarCapacitaciones();
    } catch (error) {
      console.error('Error al guardar:', error);
      throw error;
    }
  };

  const handleNuevoEmpleado = () => {
    if (!isAuthenticated) {
      alert('Debes iniciar sesión para crear un empleado');
      return;
    }
    setProveedorEditar(null);
    setFichaEditar(null);
    setPoliticaEditar(null);
    setCapacitacionEditar(null);
    setEmpleadoEditar(null);
    setMostrarFormulario(true);
  };

  const handleEditarEmpleado = (empleado) => {
    setEmpleadoEditar(empleado);
    setProveedorEditar(null);
    setFichaEditar(null);
    setPoliticaEditar(null);
    setCapacitacionEditar(null);
    setMostrarFormulario(true);
  };

  const handleGuardarEmpleado = async () => {
    try {
      setMostrarFormulario(false);
      setEmpleadoEditar(null);
      recargarEmpleados();
    } catch (error) {
      console.error('Error al guardar:', error);
      throw error;
    }
  };

  // Handlers para empresas mineras
  const handleNuevaEmpresa = () => {
    if (!isAuthenticated) {
      alert('Debes iniciar sesión para crear una empresa minera');
      return;
    }
    // Verificar que sea super_admin
    if (currentUser?.rol !== 'super_admin') {
      alert('Solo los super administradores pueden gestionar empresas mineras');
      return;
    }
    setEmpresaEditar(null);
    setProveedorEditar(null);
    setFichaEditar(null);
    setPoliticaEditar(null);
    setCapacitacionEditar(null);
    setEmpleadoEditar(null);
    setMostrarFormulario(true);
  };

  const handleEditarEmpresa = (empresa) => {
    setEmpresaEditar(empresa);
    setProveedorEditar(null);
    setFichaEditar(null);
    setPoliticaEditar(null);
    setCapacitacionEditar(null);
    setEmpleadoEditar(null);
    setMostrarFormulario(true);
  };

  const handleGuardarEmpresa = async (datos) => {
    try {
      if (empresaEditar) {
        await empresaMineraService.update(empresaEditar.id, datos);
        alert('Empresa actualizada correctamente');
      } else {
        await empresaMineraService.create(datos);
        alert('Empresa creada correctamente');
      }
      
      setMostrarFormulario(false);
      setEmpresaEditar(null);
      recargarEmpresas();
    } catch (error) {
      console.error('Error al guardar:', error);
      throw error;
    }
  };

  // Handlers para usuarios
  const handleNuevoUsuario = () => {
    if (!isAuthenticated) {
      alert('Debes iniciar sesión para crear un usuario');
      return;
    }
    setUsuarioEditar(null);
    setProveedorEditar(null);
    setFichaEditar(null);
    setPoliticaEditar(null);
    setCapacitacionEditar(null);
    setEmpleadoEditar(null);
    setEmpresaEditar(null);
    setMostrarFormulario(true);
  };

  const handleEditarUsuario = (usuario) => {
    setUsuarioEditar(usuario);
    setProveedorEditar(null);
    setFichaEditar(null);
    setPoliticaEditar(null);
    setCapacitacionEditar(null);
    setEmpleadoEditar(null);
    setEmpresaEditar(null);
    setMostrarFormulario(true);
  };

  const handleGuardarUsuario = async (datos) => {
    try {
      if (usuarioEditar) {
        await userService.update(usuarioEditar.id, datos);
        alert('Usuario actualizado correctamente');
      } else {
        await userService.create(datos);
        alert('Usuario creado correctamente');
      }
      
      setMostrarFormulario(false);
      setUsuarioEditar(null);
      recargarEmpresas(); // Recargar para actualizar
    } catch (error) {
      console.error('Error al guardar:', error);
      throw error;
    }
  };

  // Si está en el formulario y no está autenticado, redirigir
  if (mostrarFormulario && !isAuthenticated) {
    if (showRegisterWithCompany) {
      return (
        <RegisterWithCompany 
          onSuccess={handleRegisterSuccess}
          onBackToLogin={handleBackToLogin}
        />
      );
    }
    return (
      <Login 
        onLoginSuccess={handleLoginSuccess}
        onShowRegisterWithCompany={handleShowRegisterWithCompany}
      />
    );
  }

  // Si no está autenticado, mostrar login o registro
  if (!isAuthenticated) {
    if (showRegisterWithCompany) {
      return (
        <RegisterWithCompany 
          onSuccess={handleRegisterSuccess}
          onBackToLogin={handleBackToLogin}
        />
      );
    }
    
    return (
      <div className="App">
        <header className="App-header">
          <div className="header-content">
            <div>
              <h1>📊 Sistema de Indicadores Socioeconómicos</h1>
              <p>Gestión de Proveedores Locales</p>
            </div>
          </div>
        </header>
        <main className="App-main">
          <div className="formulario-container">
            <Login 
              onLoginSuccess={handleLoginSuccess}
              onShowRegisterWithCompany={handleShowRegisterWithCompany}
            />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="App">
      <Sidebar
        usuario={currentUser}
        onLogout={handleLogout}
        vistaActual={vistaActual}
        onCambiarVista={(vista) => {
          setVistaActual(vista);
          setMostrarFormulario(false);
          setMostrarImportar(false);
        }}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <div className={`main-content ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <header className="App-header">
          <div className="header-content">
            <div>
              <h1>📊 Sistema de Indicadores Socioeconómicos</h1>
              <p>
                {vistaActual === 'proveedores' && 'Gestión de Proveedores Locales'}
                {vistaActual === 'fichas' && 'Planes de Acción'}
                {vistaActual === 'politica-contratacion' && 'Políticas de Contratación'}
                {vistaActual === 'capacitacion' && 'Política de Capacitación'}
                {vistaActual === 'empleo-local' && 'Empleo Local'}
                {vistaActual === 'verificacion' && 'Verificación de Empresas'}
                {vistaActual === 'empresas-mineras' && 'Gestión de Empresas Mineras'}
                {vistaActual === 'usuarios' && 'Gestión de Usuarios'}
              </p>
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
              {vistaActual === 'proveedores' ? (
                <ProveedorForm
                  proveedor={proveedorEditar}
                  onGuardar={handleGuardar}
                  onCancelar={handleCancelar}
                />
              ) : vistaActual === 'fichas' ? (
                <FichaAccionForm
                  fichaId={fichaEditar?.id}
                  onSuccess={handleGuardarFicha}
                  onCancel={handleCancelar}
                />
              ) : vistaActual === 'politica-contratacion' ? (
                <PoliticaContratacionForm
                  politicaId={politicaEditar?.id}
                  onSuccess={handleGuardarPolitica}
                  onCancel={handleCancelar}
                />
              ) : vistaActual === 'capacitacion' ? (
                <CapacitacionForm
                  capacitacionId={capacitacionEditar?.id}
                  onSuccess={handleGuardarCapacitacion}
                  onCancel={handleCancelar}
                />
              ) : vistaActual === 'empresas-mineras' ? (
                <EmpresaMineraForm
                  empresaEditar={empresaEditar}
                  onGuardar={handleGuardarEmpresa}
                  onCancelar={handleCancelar}
                />
              ) : vistaActual === 'usuarios' ? (
                <UserForm
                  userEditar={usuarioEditar}
                  onGuardar={handleGuardarUsuario}
                  onCancelar={handleCancelar}
                />
              ) : (
                <EmpleadoForm
                  empleadoId={empleadoEditar?.id}
                  onSuccess={handleGuardarEmpleado}
                  onCancel={handleCancelar}
                />
              )}
            </div>
          ) : mostrarImportar ? (
            <div className="formulario-container">
              <button 
                className="btn-volver"
                onClick={handleCancelar}
              >
                ← Volver al listado
              </button>
              {vistaActual === 'proveedores' ? (
                <ImportarCSV onImportComplete={handleImportComplete} />
              ) : (
                <ImportarCSVFichas onImportComplete={handleImportComplete} />
              )}
            </div>
          ) : (
            <div className="listado-container">
              {/* Contenido de la vista actual */}
              {vistaActual === 'proveedores' ? (
                <ProveedorList
                  key={refreshKey}
                  onEditar={handleEditar}
                  onEliminar={handleEliminar}
                  onNuevo={handleNuevo}
                  onImportar={handleMostrarImportar}
                  onLogin={() => setMostrarFormulario(true)}
                  isAuthenticated={isAuthenticated}
                />
              ) : vistaActual === 'fichas' ? (
                <FichaAccionList
                  key={refreshKey}
                  onNuevo={handleNuevaFicha}
                  onEditar={handleEditarFicha}
                  onImportar={handleMostrarImportar}
                  isAuthenticated={isAuthenticated}
                />
              ) : vistaActual === 'politica-contratacion' ? (
                <PoliticaContratacionList
                  key={refreshKey}
                  onNuevo={handleNuevaPolitica}
                  onEditar={handleEditarPolitica}
                  isAuthenticated={isAuthenticated}
                />
              ) : vistaActual === 'capacitacion' ? (
                <CapacitacionList
                  key={refreshKey}
                  onNuevo={handleNuevaCapacitacion}
                  onEditar={handleEditarCapacitacion}
                  isAuthenticated={isAuthenticated}
                />
              ) : vistaActual === 'empleo-local' ? (
                <EmpleadoList
                  key={refreshKey}
                  onNuevo={handleNuevoEmpleado}
                  onEditar={handleEditarEmpleado}
                  isAuthenticated={isAuthenticated}
                />
              ) : vistaActual === 'verificacion' ? (
                <PendingCompanies />
              ) : vistaActual === 'empresas-mineras' ? (
                <EmpresaMineraList
                  refreshKey={refreshKey}
                  onEditar={handleEditarEmpresa}
                  onNuevo={handleNuevaEmpresa}
                />
              ) : vistaActual === 'usuarios' ? (
                <UserList
                  refreshKey={refreshKey}
                  onEditar={handleEditarUsuario}
                  onNuevo={handleNuevoUsuario}
                />
              ) : null}
            </div>
          )}
        </main>

        <footer className="App-footer">
          <p>Sistema desarrollado con React + Laravel + PostgreSQL</p>
        </footer>
      </div>
    </div>
  );
}

export default App;

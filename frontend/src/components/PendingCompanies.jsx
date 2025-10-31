import React, { useState, useEffect } from 'react';
import './PendingCompanies.css';

const PendingCompanies = () => {
  const [empresas, setEmpresas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [procesando, setProcesando] = useState(null);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [empresaSeleccionada, setEmpresaSeleccionada] = useState(null);
  const [accion, setAccion] = useState(''); // 'aprobar' o 'rechazar'
  const [motivo, setMotivo] = useState('');
  const [notas, setNotas] = useState('');

  useEffect(() => {
    fetchPendientes();
  }, []);

  const fetchPendientes = async () => {
    try {
      setLoading(true);
      setError(''); // Limpiar error anterior
      const token = localStorage.getItem('token');
      
      if (!token) {
        setError('No hay sesión activa. Por favor, inicie sesión.');
        setLoading(false);
        return;
      }

      const response = await fetch('http://localhost:8001/api/verificacion/pendientes', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        }
      });

      if (response.status === 403) {
        setError('No tiene permisos para acceder a esta funcionalidad. Solo super administradores pueden verificar empresas.');
        setLoading(false);
        return;
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Error al comunicarse con el servidor');
      }

      const data = await response.json();
      setEmpresas(Array.isArray(data) ? data : []);
      setError('');
    } catch (err) {
      console.error('Error al cargar empresas:', err);
      setError(err.message || 'Error de conexión con el servidor. Verifique que el backend esté ejecutándose.');
    } finally {
      setLoading(false);
    }
  };

  const abrirModal = (empresa, tipoAccion) => {
    setEmpresaSeleccionada(empresa);
    setAccion(tipoAccion);
    setMostrarModal(true);
    setMotivo('');
    setNotas('');
  };

  const cerrarModal = () => {
    setMostrarModal(false);
    setEmpresaSeleccionada(null);
    setAccion('');
    setMotivo('');
    setNotas('');
  };

  const handleAprobar = async () => {
    if (!empresaSeleccionada) return;

    try {
      setProcesando(empresaSeleccionada.id);
      const token = localStorage.getItem('token');
      
      const response = await fetch(`http://localhost:8001/api/verificacion/${empresaSeleccionada.id}/aprobar`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ notas })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al aprobar');
      }

      alert('✅ Empresa aprobada exitosamente');
      cerrarModal();
      fetchPendientes();
    } catch (err) {
      console.error('Error:', err);
      alert('Error al aprobar la empresa: ' + err.message);
    } finally {
      setProcesando(null);
    }
  };

  const handleRechazar = async () => {
    if (!empresaSeleccionada) return;
    
    if (!motivo || motivo.length < 10) {
      alert('Debe especificar un motivo de al menos 10 caracteres');
      return;
    }

    try {
      setProcesando(empresaSeleccionada.id);
      const token = localStorage.getItem('token');
      
      const response = await fetch(`http://localhost:8001/api/verificacion/${empresaSeleccionada.id}/rechazar`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ motivo })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al rechazar');
      }

      alert('❌ Empresa rechazada');
      cerrarModal();
      fetchPendientes();
    } catch (err) {
      console.error('Error:', err);
      alert('Error al rechazar la empresa: ' + err.message);
    } finally {
      setProcesando(null);
    }
  };

  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-AR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="pending-companies">
        <div className="loading">
          <div className="spinner"></div>
          <p>Cargando empresas pendientes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pending-companies">
      <div className="header">
        <h2>🔍 Empresas Pendientes de Verificación</h2>
        <button onClick={fetchPendientes} className="btn-refresh">
          🔄 Actualizar
        </button>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {empresas.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">✅</div>
          <h3>No hay empresas pendientes</h3>
          <p>Todas las empresas han sido procesadas</p>
        </div>
      ) : (
        <div className="empresas-grid">
          {empresas.map((empresa) => (
            <div key={empresa.id} className="empresa-card">
              <div className="empresa-header">
                <h3>{empresa.nombre}</h3>
                <span className="badge badge-pending">Pendiente</span>
              </div>

              <div className="empresa-info">
                <div className="info-row">
                  <span className="label">CUIT:</span>
                  <span className="value">{empresa.cuit}</span>
                </div>
                
                {empresa.domicilio && (
                  <div className="info-row">
                    <span className="label">Domicilio:</span>
                    <span className="value">{empresa.domicilio}</span>
                  </div>
                )}
                
                {empresa.localidad && (
                  <div className="info-row">
                    <span className="label">Localidad:</span>
                    <span className="value">{empresa.localidad}</span>
                  </div>
                )}
                
                {empresa.telefono && (
                  <div className="info-row">
                    <span className="label">Teléfono:</span>
                    <span className="value">{empresa.telefono}</span>
                  </div>
                )}
                
                {empresa.email && (
                  <div className="info-row">
                    <span className="label">Email:</span>
                    <span className="value">{empresa.email}</span>
                  </div>
                )}

                <div className="info-row">
                  <span className="label">Registrado:</span>
                  <span className="value">{formatearFecha(empresa.created_at)}</span>
                </div>
              </div>

              {empresa.users && empresa.users.length > 0 && (
                <div className="usuario-info">
                  <h4>👤 Usuario Solicitante:</h4>
                  <div className="info-row">
                    <span className="label">Nombre:</span>
                    <span className="value">{empresa.users[0].name}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">Email:</span>
                    <span className="value">{empresa.users[0].email}</span>
                  </div>
                </div>
              )}

              <div className="empresa-actions">
                <button
                  onClick={() => abrirModal(empresa, 'aprobar')}
                  className="btn btn-success"
                  disabled={procesando === empresa.id}
                >
                  ✅ Aprobar
                </button>
                <button
                  onClick={() => abrirModal(empresa, 'rechazar')}
                  className="btn btn-danger"
                  disabled={procesando === empresa.id}
                >
                  ❌ Rechazar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal de confirmación */}
      {mostrarModal && (
        <div className="modal-overlay" onClick={cerrarModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                {accion === 'aprobar' ? '✅ Aprobar Empresa' : '❌ Rechazar Empresa'}
              </h3>
              <button className="btn-close" onClick={cerrarModal}>×</button>
            </div>

            <div className="modal-body">
              <p className="empresa-nombre">
                <strong>{empresaSeleccionada?.nombre}</strong>
              </p>
              <p className="empresa-cuit">CUIT: {empresaSeleccionada?.cuit}</p>

              {accion === 'aprobar' ? (
                <div className="form-group">
                  <label htmlFor="notas">Notas (opcional):</label>
                  <textarea
                    id="notas"
                    value={notas}
                    onChange={(e) => setNotas(e.target.value)}
                    placeholder="Agregue cualquier nota sobre la verificación..."
                    rows="4"
                  />
                </div>
              ) : (
                <div className="form-group">
                  <label htmlFor="motivo">
                    Motivo del rechazo: <span className="required">*</span>
                  </label>
                  <textarea
                    id="motivo"
                    value={motivo}
                    onChange={(e) => setMotivo(e.target.value)}
                    placeholder="Explique el motivo del rechazo (mínimo 10 caracteres)..."
                    rows="4"
                    required
                  />
                  {motivo.length > 0 && motivo.length < 10 && (
                    <span className="error-message">
                      Mínimo 10 caracteres ({motivo.length}/10)
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button
                onClick={cerrarModal}
                className="btn btn-secondary"
                disabled={procesando}
              >
                Cancelar
              </button>
              <button
                onClick={accion === 'aprobar' ? handleAprobar : handleRechazar}
                className={`btn ${accion === 'aprobar' ? 'btn-success' : 'btn-danger'}`}
                disabled={procesando || (accion === 'rechazar' && motivo.length < 10)}
              >
                {procesando ? 'Procesando...' : (accion === 'aprobar' ? 'Confirmar Aprobación' : 'Confirmar Rechazo')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PendingCompanies;

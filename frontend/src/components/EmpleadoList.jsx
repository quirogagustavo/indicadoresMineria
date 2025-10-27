import React, { useState, useEffect } from 'react';
import { getEmpleados, deleteEmpleado } from '../services/empleadoService';
import './ProveedorList.css';

const EmpleadoList = ({ onNuevo, onEditar, isAuthenticated }) => {
  const [empleados, setEmpleados] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isAuthenticated) {
      cargarEmpleados();
    }
  }, [isAuthenticated]);

  const cargarEmpleados = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getEmpleados();
      setEmpleados(data.data || data);
    } catch (error) {
      console.error('Error al cargar empleados:', error);
      setError('Error al cargar los empleados');
    } finally {
      setLoading(false);
    }
  };

  const handleEliminar = async (id) => {
    if (window.confirm('¿Está seguro de que desea eliminar este empleado?')) {
      try {
        await deleteEmpleado(id);
        cargarEmpleados();
      } catch (error) {
        console.error('Error al eliminar:', error);
        alert('Error al eliminar el empleado');
      }
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="proveedores-list-container">
        <div className="empty-state">
          <p>Por favor, inicie sesión para ver los empleados.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="proveedores-list-container">
        <div className="loading">Cargando empleados...</div>
      </div>
    );
  }

  return (
    <div className="proveedores-list-container">
      <div className="list-header">
        <h2>Empleo Local</h2>
        <button onClick={onNuevo} className="btn-nuevo">
          + NUEVO EMPLEADO
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {empleados.length === 0 ? (
        <div className="empty-state">
          <p>No hay empleados registrados.</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="proveedores-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>DNI</th>
                <th>CUIL</th>
                <th>Dirección</th>
                <th>C.P.</th>
                <th>Origen</th>
                <th>Género</th>
                <th>Nivel Educativo</th>
                <th>Jerarquía</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {empleados.map((empleado) => (
                <tr key={empleado.id}>
                  <td>{empleado.id}</td>
                  <td><strong>{empleado.dni}</strong></td>
                  <td>{empleado.cuil}</td>
                  <td>
                    <small>{empleado.direccion}</small>
                  </td>
                  <td>{empleado.codigo_postal}</td>
                  <td>
                    <span className="badge badge-info" style={{ fontSize: '11px' }}>
                      {empleado.origen_empleado}
                    </span>
                  </td>
                  <td>{empleado.genero}</td>
                  <td>
                    <small>{empleado.nivel_educativo}</small>
                  </td>
                  <td>
                    <small>{empleado.jerarquia_empresa}</small>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        onClick={() => onEditar(empleado.id)}
                        className="btn-editar"
                        title="Editar"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleEliminar(empleado.id)}
                        className="btn-eliminar"
                        title="Eliminar"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default EmpleadoList;

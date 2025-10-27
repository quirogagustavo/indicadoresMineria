import React, { useState } from 'react';
import axios from 'axios';
import authService from '../services/authService';

function ImportarCSV({ onImportComplete }) {
  const [archivo, setArchivo] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [errores, setErrores] = useState([]);
  const [mostrarAyuda, setMostrarAyuda] = useState(false);
  const [formatoCsv, setFormatoCsv] = useState(null);

  const cargarFormatoCsv = async () => {
    try {
      const token = authService.getToken();
      console.log('Cargando formato CSV con token:', token ? 'Token presente' : 'No hay token');
      
      if (!token) {
        alert('No se encontró token de autenticación. Por favor, inicia sesión nuevamente.');
        return;
      }
      
      const response = await axios.get('http://localhost:8001/api/proveedores-locales/csv-formato', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      console.log('Respuesta del servidor:', response.data);
      setFormatoCsv(response.data);
      setMostrarAyuda(true);
    } catch (error) {
      console.error('Error al cargar formato CSV:', error);
      console.error('Detalles del error:', error.response?.data);
      
      if (error.response?.status === 401) {
        alert('Sesión expirada. Por favor, inicia sesión nuevamente.');
      } else {
        alert('Error al cargar el formato del CSV: ' + (error.response?.data?.message || error.message));
      }
    }
  };

  const handleArchivoChange = (e) => {
    const file = e.target.files[0];
    setArchivo(file);
    setMensaje('');
    setErrores([]);
  };

  const handleImportar = async (e) => {
    e.preventDefault();
    
    if (!archivo) {
      setMensaje('Por favor seleccione un archivo CSV');
      return;
    }

    setCargando(true);
    setMensaje('');
    setErrores([]);

    try {
      const token = authService.getToken();
      const formData = new FormData();
      formData.append('file', archivo);

      const response = await axios.post(
        'http://localhost:8001/api/proveedores-locales/importar',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMensaje(response.data.message);
      
      if (response.data.errores && response.data.errores.length > 0) {
        setErrores(response.data.errores);
      }

      setArchivo(null);
      document.getElementById('file-input').value = '';

      if (onImportComplete) {
        onImportComplete();
      }
    } catch (error) {
      console.error('Error al importar CSV:', error);
      if (error.response?.data?.message) {
        setMensaje(error.response.data.message);
      } else {
        setMensaje('Error al importar el archivo');
      }
      
      if (error.response?.data?.errors) {
        const erroresValidacion = Object.values(error.response.data.errors).flat();
        setErrores(erroresValidacion.map(err => ({ errores: [err] })));
      }
    } finally {
      setCargando(false);
    }
  };

  const descargarPlantilla = () => {
    const csvContent = `razon_social,cuit,localidad,rubro,categoria,proveedor_principal,categoria_arca,facturacion_anual
Proveedor Ejemplo SA,20123456786,Proveedores Locales de la Comunidad,Servicios,Servicios de Salud,si,A,"1.500.000,00"
Otro Proveedor SRL,20987654326,Proveedores Locales Provinciales,Bienes,"Maquinaria Pesada, Equipos de Obra y Repuestos",no,B,"2.500.000,50"`;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', 'plantilla_proveedores.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div style={{ marginTop: '20px' }}>
      <div style={{
        backgroundColor: '#fff',
        padding: '20px',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      }}>
        <h3 style={{ marginTop: 0 }}>Importar Proveedores desde CSV</h3>
        
        <div style={{ marginBottom: '15px' }}>
          <button
            type="button"
            onClick={cargarFormatoCsv}
            style={{
              padding: '8px 16px',
              backgroundColor: '#17a2b8',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              marginRight: '10px',
            }}
          >
            ℹ️ Ver Formato CSV
          </button>
          
          <button
            type="button"
            onClick={descargarPlantilla}
            style={{
              padding: '8px 16px',
              backgroundColor: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            📥 Descargar Plantilla
          </button>
        </div>

        <form onSubmit={handleImportar}>
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Seleccionar archivo CSV:
            </label>
            <input
              id="file-input"
              type="file"
              accept=".csv"
              onChange={handleArchivoChange}
              style={{
                padding: '8px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                width: '100%',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={cargando || !archivo}
            style={{
              padding: '10px 20px',
              backgroundColor: cargando || !archivo ? '#ccc' : '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: cargando || !archivo ? 'not-allowed' : 'pointer',
              fontWeight: 'bold',
            }}
          >
            {cargando ? 'Importando...' : '📤 Importar Proveedores'}
          </button>
        </form>

        {mensaje && (
          <div style={{
            marginTop: '15px',
            padding: '10px',
            backgroundColor: errores.length > 0 ? '#fff3cd' : '#d4edda',
            border: `1px solid ${errores.length > 0 ? '#ffc107' : '#28a745'}`,
            borderRadius: '4px',
            color: errores.length > 0 ? '#856404' : '#155724',
          }}>
            {mensaje}
          </div>
        )}

        {errores.length > 0 && (
          <div style={{
            marginTop: '15px',
            padding: '10px',
            backgroundColor: '#f8d7da',
            border: '1px solid #dc3545',
            borderRadius: '4px',
            maxHeight: '200px',
            overflowY: 'auto',
          }}>
            <strong>Errores encontrados:</strong>
            <ul style={{ marginBottom: 0 }}>
              {errores.map((error, index) => (
                <li key={index}>
                  Línea {error.linea || 'N/A'}: {error.errores.join(', ')}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {mostrarAyuda && formatoCsv && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
          onClick={() => setMostrarAyuda(false)}
        >
          <div 
            style={{
              backgroundColor: '#fff',
              padding: '30px',
              borderRadius: '8px',
              maxWidth: '800px',
              maxHeight: '80vh',
              overflowY: 'auto',
              boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ marginTop: 0 }}>Formato del archivo CSV</h3>
            
            <div style={{ marginBottom: '20px' }}>
              <h4>Columnas requeridas:</h4>
              <code style={{
                display: 'block',
                padding: '10px',
                backgroundColor: '#f4f4f4',
                borderRadius: '4px',
                overflowX: 'auto',
              }}>
                {formatoCsv.encabezados?.join(',')}
              </code>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <h4>Ejemplo de fila:</h4>
              <code style={{
                display: 'block',
                padding: '10px',
                backgroundColor: '#f4f4f4',
                borderRadius: '4px',
                overflowX: 'auto',
                fontSize: '12px',
              }}>
                {formatoCsv.ejemplo && Object.values(formatoCsv.ejemplo).join(',')}
              </code>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <h4>Localidades válidas:</h4>
              <ul>
                {formatoCsv.localidades_validas?.map((loc, idx) => (
                  <li key={idx}>{loc}</li>
                ))}
              </ul>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <h4>Rubros válidos:</h4>
              <ul>
                {formatoCsv.rubros_validos?.map((rubro, idx) => (
                  <li key={idx}>{rubro}</li>
                ))}
              </ul>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <h4>Categorías de Bienes:</h4>
              <ul>
                {formatoCsv.categorias_bienes?.map((cat, idx) => (
                  <li key={idx}>{cat}</li>
                ))}
              </ul>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <h4>Categorías de Servicios:</h4>
              <ul>
                {formatoCsv.categorias_servicios?.map((cat, idx) => (
                  <li key={idx}>{cat}</li>
                ))}
              </ul>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <h4>Notas importantes:</h4>
              <ul>
                {formatoCsv.notas?.map((nota, idx) => (
                  <li key={idx}>{nota}</li>
                ))}
              </ul>
            </div>

            <button
              onClick={() => setMostrarAyuda(false)}
              style={{
                padding: '10px 20px',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 'bold',
              }}
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ImportarCSV;

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import './Posiciones.css';

function Posiciones() {
  const { makeAuthenticatedRequest } = useAuth();
  const [posiciones, setPosiciones] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // Cargar categorías
  useEffect(() => {
    const fetchCategorias = async () => {
      try {
        const response = await makeAuthenticatedRequest('/data/categorias');
        const data = await response.json();
        if (response.ok) {
          setCategorias(data);
          if (data.length > 0) setCategoriaSeleccionada(data[0].nombre);
          else setCargando(false);
        } else throw new Error(data.error || 'Error al cargar categorías');
      } catch (err) {
        setError(err.message);
        setCargando(false);
      }
    };
    fetchCategorias();
  }, [makeAuthenticatedRequest]);

  // Cargar posiciones según categoría
  useEffect(() => {
    if (!categoriaSeleccionada) return;
    const fetchPosiciones = async () => {
      setCargando(true);
      setError(null);
      try {
        const response = await makeAuthenticatedRequest(`/data/posiciones/${categoriaSeleccionada}`);
        const data = await response.json();
        if (response.ok) setPosiciones(data);
        else throw new Error(data.error || 'Error al cargar posiciones');
      } catch (err) {
        setError(err.message);
        setPosiciones([]);
      } finally {
        setCargando(false);
      }
    };
    fetchPosiciones();
  }, [categoriaSeleccionada, makeAuthenticatedRequest]);

  return (
    <div className="posiciones-container">
      <h1 className="posiciones-titulo">Tabla de Posiciones 🏟️</h1>

      {/* Selector */}
      <div className="categoria-selector">
        <label htmlFor="categoria-select-pos">Seleccionar Categoría:</label>
        <select
          id="categoria-select-pos"
          value={categoriaSeleccionada}
          onChange={(e) => setCategoriaSeleccionada(e.target.value)}
        >
          {categorias.length > 0 ? (
            categorias.map((cat) => (
              <option key={cat.id} value={cat.nombre}>
                {cat.nombre.toUpperCase()}
              </option>
            ))
          ) : (
            <option value="" disabled>No hay categorías</option>
          )}
        </select>
      </div>

      {/* Mensajes */}
      {cargando && <p className="mensaje-cargando">Cargando tabla de posiciones...</p>}
      {error && <p className="mensaje-error">Error: {error}</p>}

      {/* Tabla */}
      {!cargando && !error && (
        <div className="tabla-wrapper">
          <table className="tabla-posiciones">
            <thead>
              <tr>
                <th>Pos.</th>
                <th>Equipo</th>
                <th>PTS</th>
                <th>PJ</th>
                <th>PG</th>
                <th>PE</th>
                <th>PP</th>
                <th>GF</th>
                <th>GC</th>
                <th>DG</th>
              </tr>
            </thead>
            <tbody>
              {posiciones.length > 0 ? (
                posiciones.map((equipo, index) => (
                  <tr key={equipo.equipo_id}>
                    <td>{index + 1}</td>
                    <td>{equipo.equipo_nombre}</td>
                    <td className="col-pts">{equipo.puntos}</td>
                    <td>{equipo.pj}</td>
                    <td>{equipo.pg}</td>
                    <td>{equipo.pe}</td>
                    <td>{equipo.pp}</td>
                    <td>{equipo.gf}</td>
                    <td>{equipo.gc}</td>
                    <td className="col-dg">{equipo.dg}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="10" className="sin-datos">
                    No hay datos de posiciones para esta categoría.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Posiciones;

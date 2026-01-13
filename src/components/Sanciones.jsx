import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import './Sanciones.css'; // Importa los estilos

function Sanciones() {
  const { makeAuthenticatedRequest } = useAuth();
  const [sanciones, setSanciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // Cargar Sanciones (Ahora son jugadores con sanción activa)
  useEffect(() => {
    const fetchSanciones = async () => {
      setCargando(true);
      setError(null);
      try {
        const response = await makeAuthenticatedRequest('/data/sanciones');
        const data = await response.json();
        if (response.ok) {
          setSanciones(data);
        } else {
          throw new Error(data.error || 'Error al cargar sanciones');
        }
      } catch (err) {
        setError(err.message);
        setSanciones([]);
      } finally {
        setCargando(false);
      }
    };

    fetchSanciones();
  }, [makeAuthenticatedRequest]);

  return (
    <div className="sanciones-container">
      <h1 className="sanciones-titulo">Reporte de Jugadores Sancionados 🟥</h1>
      <p>Lista de jugadores que actualmente deben partidos de suspensión.</p>

      {cargando && <p className="mensaje-cargando">Cargando sanciones...</p>}
      {error && <p className="mensaje-error">Error: {error}</p>}

      {!cargando && !error && (
        <div className="tabla-wrapper">
          <table className="tabla-sanciones">
            <thead>
              <tr>
                <th>Jugador</th>
                <th>Equipo</th>
                <th>Partidos Restantes</th>
                <th>Amarillas Acumuladas</th>
              </tr>
            </thead>
            <tbody>
              {sanciones.length > 0 ? (
                sanciones.map((sancion, index) => (
                  <tr key={index}>
                    <td>{sancion.jugador_nombre || 'N/A'}</td>
                    <td>{sancion.equipo_nombre || 'N/A'}</td>
                    <td className="tipo-sancion">
                      {sancion.partidos_sancion_restantes}
                    </td>
                    <td>{sancion.amarillas_acumuladas} / 5</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="sin-datos">
                    No hay jugadores con sanciones vigentes.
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

export default Sanciones;
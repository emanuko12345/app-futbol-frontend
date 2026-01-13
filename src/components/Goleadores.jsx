import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import './Goleadores.css'; // ✅ Importa los estilos

function Goleadores() {
    const { makeAuthenticatedRequest } = useAuth();
    const [goleadores, setGoleadores] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('');
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchCategorias = async () => {
            try {
                const response = await makeAuthenticatedRequest('/data/categorias');
                const data = await response.json();
                if (response.ok) {
                    setCategorias(data);
                    if (data.length > 0) setCategoriaSeleccionada(data[0].nombre);
                } else {
                    throw new Error(data.error || 'Error al cargar categorías');
                }
            } catch (err) {
                setError(err.message);
                setCargando(false);
            }
        };
        fetchCategorias();
    }, [makeAuthenticatedRequest]);

    useEffect(() => {
        if (!categoriaSeleccionada) return;
        const fetchGoleadores = async () => {
            setCargando(true);
            setError(null);
            try {
                const response = await makeAuthenticatedRequest(`/data/goleadores/${categoriaSeleccionada}`);
                const data = await response.json();
                if (response.ok) setGoleadores(data);
                else throw new Error(data.error || 'Error al cargar goleadores');
            } catch (err) {
                setError(err.message);
                setGoleadores([]);
            } finally {
                setCargando(false);
            }
        };
        fetchGoleadores();
    }, [categoriaSeleccionada, makeAuthenticatedRequest]);

    return (
        <div className="goleadores-container">
            <h1 className="goleadores-title">Ranking de Goleadores 🏆</h1>

            <div className="categoria-box">
                <label htmlFor="categoria-select">Seleccionar Categoría:</label>
                <select
                    id="categoria-select"
                    value={categoriaSeleccionada}
                    onChange={(e) => setCategoriaSeleccionada(e.target.value)}
                >
                    {categorias.length > 0 ? (
                        categorias.map(cat => (
                            <option key={cat.id} value={cat.nombre}>
                                {cat.nombre.toUpperCase()}
                            </option>
                        ))
                    ) : (
                        <option value="" disabled>No hay categorías</option>
                    )}
                </select>
            </div>

            {cargando && <p className="mensaje-cargando">Cargando goleadores...</p>}
            {error && <p className="mensaje-error">Error: {error}</p>}

            {!cargando && !error && (
                <div className="tabla-container">
                    <table className="tabla-goleadores">
                        <thead>
                            <tr>
                                <th>Pos.</th>
                                <th>Jugador</th>
                                <th>Equipo</th>
                                <th>Goles</th>
                            </tr>
                        </thead>
                        <tbody>
                            {goleadores.length > 0 ? (
                                goleadores.map((jugador, index) => (
                                    <tr key={jugador.jugador_id}>
                                        <td>{index + 1}</td>
                                        <td>{jugador.nombre_completo}</td>
                                        <td>{jugador.equipo}</td>
                                        <td className="goles">{jugador.total_goles}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" className="sin-datos">
                                        No hay goleadores registrados para esta categoría.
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

export default Goleadores;
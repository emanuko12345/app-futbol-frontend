import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import './Fixture.css'; 

const Fixture = () => {
    const { makeAuthenticatedRequest } = useAuth();
    const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('');
    const [fixture, setFixture] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [categorias, setCategorias] = useState([]);

    useEffect(() => {
        const fetchCategorias = async () => {
            try {
                const response = await makeAuthenticatedRequest('/data/categorias');
                const data = await response.json();
                if (response.ok) {
                    setCategorias(data);
                    if (data.length > 0) {
                        setCategoriaSeleccionada(data[0].nombre);
                    }
                } else {
                    throw new Error(data.error || 'Error al cargar categorías');
                }
            } catch (err) {
                setError(err.message);
            }
        };
        fetchCategorias();
    }, [makeAuthenticatedRequest]);

    useEffect(() => {
        if (!categoriaSeleccionada) return;
        const fetchFixture = async () => {
            setCargando(true);
            setError('');
            try {
                // Esta ruta ahora devuelve TODOS los partidos (pendientes y jugados)
                const response = await makeAuthenticatedRequest(`/data/fixture/${categoriaSeleccionada}`);
                const data = await response.json();
                if (response.ok) {
                    setFixture(data);
                } else {
                    setError(data.error || `Error al cargar fixture`);
                }
            } catch (err) {
                setError('Error de conexión con el servidor.');
            } finally {
                setCargando(false);
            }
        };
        fetchFixture();
    }, [categoriaSeleccionada, makeAuthenticatedRequest]);

    const formatDate = (dateString) => {
        if (!dateString) return 'Fecha/Hora N/A';
        try {
            const date = new Date(dateString);
            // Mostrar fecha y hora, ejemplo: lunes 04 de diciembre, 10:30 a. m.
            return format(date, "EEEE dd 'de' MMMM, h:mm a", { locale: es });
        } catch {
            return dateString;
        }
    };

    // Filtrar los partidos en el frontend
    const partidosPendientes = fixture
        .filter(p => p.estado === 'pendiente')
        .sort((a, b) => new Date(a.fecha_hora) - new Date(b.fecha_hora)); // Próximos (ascendente)

    const partidosJugados = fixture
        .filter(p => p.estado === 'jugado')
        .sort((a, b) => new Date(b.fecha_hora) - new Date(a.fecha_hora)); // Resultados (más reciente primero)

    return (
        <div className="admin-panel">
            <h1 className="admin-title">📅 Fixture y Resultados</h1>

            <div className="tab-content">

                <div className="categoria-box">
                    <label htmlFor="categoria-select-fix">Seleccionar Categoría</label>
                    <select
                        id="categoria-select-fix"
                        value={categoriaSeleccionada}
                        onChange={(e) => setCategoriaSeleccionada(e.target.value)}
                    >
                        {categorias.map(cat => (
                            <option key={cat.id} value={cat.nombre}>
                                {cat.nombre.toUpperCase()}
                            </option>
                        ))}
                    </select>
                </div>

                {cargando ? (
                    <p className="mensaje info">Cargando datos...</p>
                ) : error ? (
                    <p className="mensaje error">{error}</p>
                ) : (
                    <>
                        {/* SECCIÓN 1: PRÓXIMOS PARTIDOS (PENDIENTES) */}
                        <h2 className="section-title-custom">Próximos Partidos ({partidosPendientes.length})</h2>
                        <div className="fixture-grid">
                            {partidosPendientes.length === 0 ? (
                                <p className="mensaje info">No hay partidos pendientes para el fixture.</p>
                            ) : (
                                partidosPendientes.map((partido) => (
                                    <div key={partido.partido_id} className="fixture-card-dark">
                                        <p className="fixture-lugar-dark">
                                            {partido.lugar || 'Cancha por definir'}
                                        </p>
                                        <div className="fixture-equipos-dark">
                                            <span>{partido.equipo_local}</span>
                                            <span className="vs-text-dark">VS</span>
                                            <span>{partido.equipo_visitante}</span>
                                        </div>
                                        <p className="fixture-fecha-dark">
                                            {formatDate(partido.fecha_hora)}
                                        </p>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* SECCIÓN 2: RESULTADOS FINALES (JUGADOS) */}
                        <h2 className="section-title-custom results-section">
                            Resultados Finales ({partidosJugados.length})
                        </h2>
                        <div className="fixture-grid">
                            {partidosJugados.length === 0 ? (
                                <p className="mensaje info">Aún no hay resultados registrados.</p>
                            ) : (
                                partidosJugados.map((partido) => (
                                    <div key={partido.partido_id} className="fixture-card-finalizado">
                                        <p className="fixture-lugar-finalizado">
                                            {formatDate(partido.fecha_hora)}
                                        </p>
                                        <div className="fixture-equipos-finalizado">
                                            <span>{partido.equipo_local}</span>
                                            <span className="vs-text-finalizado">
                                                <strong>{partido.goles_local} - {partido.goles_visitante}</strong>
                                            </span>
                                            <span>{partido.equipo_visitante}</span>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </>
                )}

            </div>
        </div>
    );
};

export default Fixture;
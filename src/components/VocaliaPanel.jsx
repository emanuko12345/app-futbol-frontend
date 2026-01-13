import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import './VocaliaPanel.css'; // (Necesitarás crear este archivo CSS)

// Componente para gestionar un partido específico
const GestionarPartido = ({ partido, makeAuthenticatedRequest, onVolver }) => {
    const [detalle, setDetalle] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [novedades, setNovedades] = useState('');
    const [golesLocal, setGolesLocal] = useState(0);
    const [golesVisitante, setGolesVisitante] = useState(0);
    const [eventos, setEventos] = useState([]); // Log de eventos

    useEffect(() => {
        const fetchDetalle = async () => {
            setCargando(true);
            try {
                const response = await makeAuthenticatedRequest(`/vocalia/partido/${partido.partido_id}`);
                const data = await response.json();
                if (response.ok) {
                    setDetalle(data);
                    setNovedades(data.partido.novedades || '');
                    setGolesLocal(data.partido.goles_local || 0);
                    setGolesVisitante(data.partido.goles_visitante || 0);
                } else {
                    throw new Error(data.error || 'Error al cargar detalle');
                }
            } catch (err) {
                setError(err.message);
            } finally {
                setCargando(false);
            }
        };
        fetchDetalle();
    }, [partido.partido_id, makeAuthenticatedRequest]);

    const handleRegistrarEvento = async (jugador_id, tipo_evento) => {
        if (!window.confirm(`¿Seguro que quieres registrar ${tipo_evento.toUpperCase()} para este jugador?`)) {
            return;
        }
        try {
            const response = await makeAuthenticatedRequest('/vocalia/evento', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    partido_id: partido.partido_id,
                    jugador_id: jugador_id,
                    tipo_evento: tipo_evento,
                    minuto: 0 // (Podrías añadir un campo para el minuto)
                })
            });
            const data = await response.json();
            if (response.ok) {
                alert('Evento registrado con éxito');
                setEventos([...eventos, { tipo: tipo_evento, jugador_id }]);
                if (tipo_evento === 'gol') {
                    // (Lógica para sumar goles... por ahora manual)
                    alert("Gol registrado. Por favor, actualiza el marcador manualmente abajo.");
                }
            } else {
                throw new Error(data.error || 'Error al registrar evento');
            }
        } catch (err) {
            alert(`Error: ${err.message}`);
        }
    };

    const handleFinalizarPartido = async () => {
        if (!window.confirm('¿Seguro que quieres finalizar este partido? No podrás revertirlo.')) {
            return;
        }
        try {
            const response = await makeAuthenticatedRequest(`/vocalia/partido/${partido.partido_id}/finalizar`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    goles_local: parseInt(golesLocal, 10),
                    goles_visitante: parseInt(golesVisitante, 10),
                    novedades: novedades
                })
            });
            if (response.ok) {
                alert('Partido finalizado con éxito.');
                onVolver();
            } else {
                const data = await response.json();
                throw new Error(data.error || 'Error al finalizar');
            }
        } catch (err) {
            alert(`Error: ${err.message}`);
        }
    };

    if (cargando) return <p>Cargando detalle del partido...</p>;
    if (error) return <p className="error">{error}</p>;
    if (!detalle) return null;

    return (
        <div className="gestionar-partido">
            <button onClick={onVolver} className="volver-btn">← Volver a la lista</button>
            <h2>{detalle.partido.equipo_local_id} vs {detalle.partido.equipo_visitante_id}</h2>
            
            <div className="equipos-container">
                <div className="equipo-col">
                    <h3>{partido.equipo_local}</h3>
                    <ul>
                        {detalle.jugadores_local.map(j => (
                            <li key={j.id}>
                                {j.apellido}, {j.nombre}
                                <div className="btn-group">
                                    <button onClick={() => handleRegistrarEvento(j.id, 'gol')} className="btn-gol">Gol</button>
                                    <button onClick={() => handleRegistrarEvento(j.id, 'amarilla')} className="btn-amarilla">A</button>
                                    <button onClick={() => handleRegistrarEvento(j.id, 'roja_directa')} className="btn-roja">R</button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="equipo-col">
                    <h3>{partido.equipo_visitante}</h3>
                    <ul>
                        {detalle.jugadores_visitante.map(j => (
                             <li key={j.id}>
                                {j.apellido}, {j.nombre}
                                <div className="btn-group">
                                    <button onClick={() => handleRegistrarEvento(j.id, 'gol')} className="btn-gol">Gol</button>
                                    <button onClick={() => handleRegistrarEvento(j.id, 'amarilla')} className="btn-amarilla">A</button>
                                    <button onClick={() => handleRegistrarEvento(j.id, 'roja_directa')} className="btn-roja">R</button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className="finalizar-form">
                <h3>Finalizar Partido</h3>
                <div className="marcador">
                    <label>{partido.equipo_local}</label>
                    <input type="number" value={golesLocal} onChange={(e) => setGolesLocal(e.target.value)} />
                    <span>-</span>
                    <input type="number" value={golesVisitante} onChange={(e) => setGolesVisitante(e.target.value)} />
                    <label>{partido.equipo_visitante}</label>
                </div>
                <div className="novedades">
                    <label>Novedades del Partido (requisito 4)</label>
                    <textarea 
                        value={novedades}
                        onChange={(e) => setNovedades(e.target.value)}
                        placeholder="Escriba aquí cualquier incidente, observación o novedad..."
                    />
                </div>
                <button onClick={handleFinalizarPartido} className="finalizar-btn">Finalizar y Guardar</button>
            </div>
        </div>
    );
};

// Componente Principal del Panel
const VocaliaPanel = () => {
    const { makeAuthenticatedRequest } = useAuth();
    const [partidos, setPartidos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [partidoSeleccionado, setPartidoSeleccionado] = useState(null);

    useEffect(() => {
        if (!partidoSeleccionado) {
            fetchPartidos();
        }
    }, [partidoSeleccionado]);

    const fetchPartidos = async () => {
        setCargando(true);
        try {
            const response = await makeAuthenticatedRequest('/vocalia/partidos-pendientes');
            const data = await response.json();
            if (response.ok) {
                setPartidos(data);
            } else {
                throw new Error(data.error || 'Error al cargar partidos');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setCargando(false);
        }
    };

    if (partidoSeleccionado) {
        return <GestionarPartido 
                    partido={partidoSeleccionado} 
                    makeAuthenticatedRequest={makeAuthenticatedRequest}
                    onVolver={() => setPartidoSeleccionado(null)}
                />;
    }

    return (
        <div className="vocalia-panel">
            <h1>Panel de Vocalía</h1>
            <p>Selecciona un partido pendiente para registrar eventos.</p>
            {cargando && <p>Cargando partidos...</p>}
            {error && <p className="error">{error}</p>}
            
            <div className="partido-lista">
                {partidos.map(p => (
                    <div key={p.partido_id} className="partido-card">
                        <div className="partido-info">
                            <strong>{p.equipo_local} vs {p.equipo_visitante}</strong>
                            <small>{new Date(p.fecha_hora).toLocaleString()}</small>
                        </div>
                        <button onClick={() => setPartidoSeleccionado(p)}>Gestionar</button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default VocaliaPanel;
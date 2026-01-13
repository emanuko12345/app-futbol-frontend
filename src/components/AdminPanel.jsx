import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import GenerarFixtureAdmin from './GenerarFixtureAdmin.jsx';
import './AdminPanel.css';

// --- COMPONENTE: Ver Todos los Jugadores ---
const TabTodosLosJugadores = ({ makeAuthenticatedRequest }) => {
    const [jugadores, setJugadores] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [cargando, setCargando] = useState(true);
    const IMAGE_BASE_URL = 'http://localhost:5000'; 

    useEffect(() => {
        const fetchJugadores = async () => {
            setCargando(true);
            try {
                const response = await makeAuthenticatedRequest('/admin/jugadores-todos');
                const data = await response.json();
                if (response.ok) {
                    setJugadores(data);
                }
            } catch (error) {
                console.error("Error al cargar todos los jugadores:", error);
            } finally {
                setCargando(false);
            }
        };
        fetchJugadores();
    }, [makeAuthenticatedRequest]);

    const jugadoresFiltrados = jugadores.filter(j => 
        `${j.nombre} ${j.apellido}`.toLowerCase().includes(busqueda.toLowerCase()) ||
        j.equipo_nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
        (j.numero_cedula && j.numero_cedula.includes(busqueda))
    );

    if (cargando) return <div className="loading">Cargando base de datos de jugadores...</div>;

    return (
        <div className="tab-content">
            <h3>Base de Datos Global de Jugadores</h3>
            <div className="search-container" style={{ marginBottom: '20px' }}>
                <input 
                    type="text" 
                    placeholder="Buscar por nombre, equipo o cédula..." 
                    className="admin-input-search"
                    style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ddd', background: '#1e293b', color: 'white' }}
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                />
            </div>
            <table className="admin-table">
                <thead>
                    <tr>
                        <th>Foto</th>
                        <th>Jugador</th>
                        <th>Cédula</th>
                        <th>Equipo</th>
                        <th>Categoría</th>
                        <th>Sanción</th>
                    </tr>
                </thead>
                <tbody>
                    {jugadoresFiltrados.map((j) => (
                        <tr key={j.id}>
                            <td>
                                {j.foto_url ? (
                                    <img src={`${IMAGE_BASE_URL}${j.foto_url}`} alt="Perfil" style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '1px solid #444' }} />
                                ) : (
                                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px' }}>N/A</div>
                                )}
                            </td>
                            <td>
                                <strong>{j.apellido}, {j.nombre}</strong><br/>
                                <small style={{ color: '#94a3b8' }}>{j.correo_electronico}</small>
                            </td>
                            <td>{j.numero_cedula || '---'}</td>
                            <td>{j.equipo_nombre}</td>
                            <td>{j.categoria_nombre}</td>
                            <td>
                                <span style={{ padding: '2px 8px', borderRadius: '4px', fontSize: '0.85em', background: j.partidos_sancion_restantes > 0 ? '#ef4444' : '#22c55e', color: 'white' }}>
                                    {j.partidos_sancion_restantes} par.
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

// --- COMPONENTE: Pestaña de Novedades ---
const TabNovedadesPartidos = ({ makeAuthenticatedRequest }) => {
    const [novedades, setNovedades] = useState([]);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        const fetchNovedades = async () => {
            setCargando(true);
            try {
                const response = await makeAuthenticatedRequest('/admin/novedades');
                const data = await response.json();
                if (response.ok) setNovedades(data);
            } catch (error) { console.error(error); } finally { setCargando(false); }
        };
        fetchNovedades();
    }, [makeAuthenticatedRequest]);

    if (cargando) return <div className="loading">Cargando novedades...</div>;

    return (
        <div className="tab-content">
            <h3>Novedades y Reportes de Vocalía</h3>
            {novedades.length === 0 ? <p>No hay novedades registradas.</p> : (
                <div style={{ display: 'grid', gap: '15px', marginTop: '15px' }}>
                    {novedades.map((n) => (
                        <div key={n.id} className="card-novedad">
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', marginBottom: '5px' }}>
                                <span>{n.equipo_local} ({n.goles_local}) vs ({n.goles_visitante}) {n.equipo_visitante}</span>
                                <small style={{ color: '#aaa' }}>{n.categoria}</small>
                            </div>
                            <small style={{ display: 'block', marginBottom: '10px', color: '#888' }}>Fecha: {new Date(n.fecha_hora).toLocaleString()}</small>
                            <div className="box-reporte"><strong>Reporte:</strong> {n.novedades}</div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

// --- COMPONENTE: Gestión de Tesorería ---
const TabGestionSanciones = ({ makeAuthenticatedRequest, handleMessage }) => {
    const [equipos, setEquipos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [montoInput, setMontoInput] = useState({}); 

    const fetchDatos = useCallback(async () => {
        setCargando(true);
        try {
            const response = await makeAuthenticatedRequest('/admin/sanciones-gestion'); 
            const data = await response.json();
            if (response.ok) {
                // Al quitar el WHERE en el backend, aquí recibiremos TODOS los equipos
                const unicos = data.reduce((acc, current) => {
                    const exists = acc.find(item => item.equipo_id === current.equipo_id);
                    if (!exists) {
                        acc.push({
                            equipo_id: current.equipo_id,
                            equipo_nombre: current.equipo_nombre,
                            deuda_sanciones: current.deuda_sanciones
                        });
                    }
                    return acc;
                }, []);
                setEquipos(unicos);
            }
        } catch (error) {
            handleMessage('error', 'Error al cargar tesorería.');
        } finally {
            setCargando(false);
        }
    }, [makeAuthenticatedRequest, handleMessage]);

    useEffect(() => {
        fetchDatos();
    }, [fetchDatos]);

    const handleDinero = async (equipoId, accion) => {
        const valorInput = parseFloat(montoInput[equipoId]);
        if (!valorInput || isNaN(valorInput) || valorInput <= 0) return alert("Ingrese un monto válido.");
        const montoFinal = accion === 'cobrar' ? -valorInput : valorInput;
        if (!window.confirm(`¿Confirmas la operación por $${valorInput}?`)) return;

        try {
            const response = await makeAuthenticatedRequest(`/admin/equipos/${equipoId}/multa`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ monto: montoFinal })
            });
            if (response.ok) {
                handleMessage('success', 'Tesorería actualizada.');
                setMontoInput(prev => ({ ...prev, [equipoId]: '' })); 
                fetchDatos();
            }
        } catch (error) { handleMessage('error', 'Error al actualizar.'); }
    };

    if (cargando) return <div className="loading">Cargando tesorería...</div>;

    return (
        <div className="tab-content">
            <h3>Gestión de Sanciones y Tesorería</h3>
            <table className="admin-table">
                <thead>
                    <tr>
                        <th>Equipo</th>
                        <th>Deuda Actual</th>
                        <th>Gestión Financiera</th>
                    </tr>
                </thead>
                <tbody>
                    {equipos.map((eq) => (
                        <tr key={eq.equipo_id}>
                            <td><strong>{eq.equipo_nombre}</strong></td>
                            <td>
                                <span style={{ fontWeight: 'bold', color: eq.deuda_sanciones > 0 ? '#ef4444' : '#22c55e' }}>
                                    ${parseFloat(eq.deuda_sanciones || 0).toFixed(2)}
                                </span>
                            </td>
                            <td>
                                <div style={{ display: 'flex', gap: '5px' }}>
                                    <input type="number" placeholder="0.00" className="input-money-small" value={montoInput[eq.equipo_id] || ''} onChange={(e) => setMontoInput({ ...montoInput, [eq.equipo_id]: e.target.value })} />
                                    <button className="btn-accion multar" onClick={() => handleDinero(eq.equipo_id, 'multar')}>Multar</button>
                                    <button className="btn-accion cobrar" onClick={() => handleDinero(eq.equipo_id, 'cobrar')}>Cobrar</button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

// --- COMPONENTE: Gestión de Pagos de Inscripción ---
const TabEquiposPagos = ({ makeAuthenticatedRequest, handleMessage, admiequipoUsers = [] }) => {
    const [equipos, setEquipos] = useState([]);
    const [cargando, setCargando] = useState(true);

    const fetchEquiposPago = useCallback(async () => {
        setCargando(true);
        try {
            const response = await makeAuthenticatedRequest('/admin/equipos-pago');
            const data = await response.json();
            if (response.ok) setEquipos(data);
        } catch (error) { handleMessage('error', error.message); } finally { setCargando(false); }
    }, [makeAuthenticatedRequest, handleMessage]);

    useEffect(() => { fetchEquiposPago(); }, [fetchEquiposPago]);

    const handleTogglePago = async (equipoId, estadoActual) => {
        const nuevoEstado = estadoActual === 'pagado' ? 'no_pagado' : 'pagado';
        try {
            const response = await makeAuthenticatedRequest(`/admin/equipos/${equipoId}/pago`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ estado_pago: nuevoEstado }),
            });
            if (response.ok) { handleMessage('success', 'Pago actualizado.'); fetchEquiposPago(); }
        } catch (error) { handleMessage('error', error.message); }
    };

    const handleAsignarAdmin = async (equipoId, nuevoAdmiequipoId) => {
        const adminId = nuevoAdmiequipoId === "" ? null : parseInt(nuevoAdmiequipoId, 10);
        try {
            const response = await makeAuthenticatedRequest(`/admin/equipos/${equipoId}/asignar-admin`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ admiequipo_id: adminId }),
            });
            if (response.ok) { handleMessage('success', 'Admin asignado.'); fetchEquiposPago(); }
        } catch (error) { handleMessage('error', error.message); }
    };

    if (cargando) return <div className="loading">Cargando...</div>;

    return (
        <div className="tab-content">
            <h3>Gestión de Pagos y Asignaciones</h3>
            <table className="admin-table">
                <thead>
                    <tr>
                        <th>Equipo</th>
                        <th>Categoría</th>
                        <th>Admin Asignado</th>
                        <th>Estado Pago</th>
                        <th>Acción</th>
                    </tr>
                </thead>
                <tbody>
                    {equipos.map(e => (
                        <tr key={e.id}>
                            <td>{e.nombre}</td>
                            <td>{e.categoria}</td>
                            <td>
                                <select value={e.admiequipo_id || ""} onChange={(evt) => handleAsignarAdmin(e.id, evt.target.value)}>
                                    <option value="">-- Sin Asignar --</option>
                                    {admiequipoUsers.map(u => <option key={u.id} value={u.id}>{u.apellido}, {u.nombre}</option>)}
                                </select>
                            </td>
                            <td><span className={`pago-status ${e.estado_pago}`}>{e.estado_pago}</span></td>
                            <td><button onClick={() => handleTogglePago(e.id, e.estado_pago)} className="pago-toggle-btn">Cambiar</button></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

// --- COMPONENTE PRINCIPAL ---
const AdminPanel = () => {
    const { makeAuthenticatedRequest, usuarioLogeado } = useAuth();
    const [activeTab, setActiveTab] = useState('pagos');
    const [mensaje, setMensaje] = useState({ type: '', text: '' });
    const [categorias, setCategorias] = useState([]);
    const [equipos, setEquipos] = useState([]);
    const [admiequipoUsers, setAdmiequipoUsers] = useState([]); 
    const [formEquipo, setFormEquipo] = useState({ nombre: '', categoria_id: '' });
    const [formPartido, setFormPartido] = useState({ categoria_id: '', equipo_local_id: '', equipo_visitante_id: '', fecha_hora: '' });

    const handleMessage = useCallback((type, text) => {
        setMensaje({ type, text });
        setTimeout(() => setMensaje({ type: '', text: '' }), 5000);
    }, []);

    const fetchInitialData = useCallback(async () => {
        try {
            const catResponse = await makeAuthenticatedRequest('/admin/categorias');
            const catData = await catResponse.json();
            setCategorias(catData);
            const teamsResponse = await makeAuthenticatedRequest('/data/equipos');
            const teamsData = await teamsResponse.json();
            setEquipos(teamsData);
            const adminsResponse = await makeAuthenticatedRequest('/admin/lista-admiequipos');
            const adminsData = await adminsResponse.json();
            setAdmiequipoUsers(adminsData);

            if (catData.length > 0) {
                setFormEquipo(prev => ({ ...prev, categoria_id: catData[0].id.toString() }));
                setFormPartido(prev => ({ ...prev, categoria_id: catData[0].id.toString() }));
            }
        } catch (error) { console.error(error); }
    }, [makeAuthenticatedRequest]); 

    useEffect(() => {
        if (usuarioLogeado?.rol === 'admin') fetchInitialData();
    }, [usuarioLogeado, fetchInitialData]);

    const handleAddTeam = async (e) => {
        e.preventDefault();
        const response = await makeAuthenticatedRequest('/admin/equipos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...formEquipo, categoria_id: parseInt(formEquipo.categoria_id) }),
        });
        if (response.ok) { handleMessage('success', `Equipo añadido.`); setFormEquipo({ ...formEquipo, nombre: '' }); fetchInitialData(); }
    };

    const handleAddMatch = async (e) => {
        e.preventDefault();
        const response = await makeAuthenticatedRequest('/admin/partidos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...formPartido, categoria_id: parseInt(formPartido.categoria_id), equipo_local_id: parseInt(formPartido.equipo_local_id), equipo_visitante_id: parseInt(formPartido.equipo_visitante_id) }),
        });
        if (response.ok) { handleMessage('success', 'Partido añadido.'); setFormPartido({ ...formPartido, fecha_hora: '' }); }
    };

    const equiposFiltrados = equipos.filter(e => e.categoria_id.toString() === formPartido.categoria_id);

    return (
        <div className="admin-panel">
            <h1 className="admin-title">Panel de Administración del Torneo</h1>
            {mensaje.text && <div className={`mensaje ${mensaje.type}`}>{mensaje.text}</div>}

            <div className="tabs">
                <button onClick={() => setActiveTab('pagos')} className={activeTab === 'pagos' ? 'active' : ''}>Pagos y Asignaciones</button>
                <button onClick={() => setActiveTab('todos_jugadores')} className={activeTab === 'todos_jugadores' ? 'active' : ''}>Jugadores Registrados</button>
                <button onClick={() => setActiveTab('novedades')} className={activeTab === 'novedades' ? 'active' : ''}>Novedades de Partidos</button>
                <button onClick={() => setActiveTab('sanciones')} className={activeTab === 'sanciones' ? 'active' : ''}>Sanciones & Tesorería</button>
                <button onClick={() => setActiveTab('equipos')} className={activeTab === 'equipos' ? 'active' : ''}>Añadir Equipos</button>
                <button onClick={() => setActiveTab('fixture')} className={activeTab === 'fixture' ? 'active' : ''}>Gestión de Partidos</button>
            </div>

            <div>
                {activeTab === 'pagos' && <TabEquiposPagos makeAuthenticatedRequest={makeAuthenticatedRequest} handleMessage={handleMessage} admiequipoUsers={admiequipoUsers} />}
                {activeTab === 'todos_jugadores' && <TabTodosLosJugadores makeAuthenticatedRequest={makeAuthenticatedRequest} />}
                {activeTab === 'novedades' && <TabNovedadesPartidos makeAuthenticatedRequest={makeAuthenticatedRequest} />}
                {activeTab === 'sanciones' && <TabGestionSanciones makeAuthenticatedRequest={makeAuthenticatedRequest} handleMessage={handleMessage} />}
                {activeTab === 'equipos' && (
                    <div className="tab-content">
                        <h3>Añadir Nuevo Equipo</h3>
                        <form onSubmit={handleAddTeam} className="admin-form">
                            <input type="text" placeholder="Nombre del equipo" value={formEquipo.nombre} onChange={(e) => setFormEquipo({ ...formEquipo, nombre: e.target.value })} required />
                            <select value={formEquipo.categoria_id} onChange={(e) => setFormEquipo({ ...formEquipo, categoria_id: e.target.value })} required>
                                {categorias.map(cat => <option key={cat.id} value={cat.id}>{cat.nombre}</option>)}
                            </select>
                            <button type="submit">Añadir Equipo</button>
                        </form>
                    </div>
                )}
                {activeTab === 'fixture' && (
                    <div className="tab-content">
                        <h3>Añadir Partido Manualmente</h3>
                        <form onSubmit={handleAddMatch} className="admin-form">
                            <label>Categoría:</label>
                            <select value={formPartido.categoria_id} onChange={(e) => setFormPartido({ ...formPartido, categoria_id: e.target.value })} required>
                                {categorias.map(cat => <option key={cat.id} value={cat.id}>{cat.nombre}</option>)}
                            </select>
                            <label>Equipo Local:</label>
                            <select value={formPartido.equipo_local_id} onChange={(e) => setFormPartido({ ...formPartido, equipo_local_id: e.target.value })} required>
                                {equiposFiltrados.map(eq => <option key={eq.id} value={eq.id}>{eq.nombre}</option>)}
                            </select>
                            <label>Equipo Visitante:</label>
                            <select value={formPartido.equipo_visitante_id} onChange={(e) => setFormPartido({ ...formPartido, equipo_visitante_id: e.target.value })} required>
                                {equiposFiltrados.map(eq => <option key={eq.id} value={eq.id}>{eq.nombre}</option>)}
                            </select>
                            <label>Fecha y Hora:</label>
                            <input type="datetime-local" value={formPartido.fecha_hora} onChange={(e) => setFormPartido({ ...formPartido, fecha_hora: e.target.value })} required />
                            <button type="submit">Añadir Partido</button>
                        </form>
                        <hr className="admin-divider" />
                        <GenerarFixtureAdmin categorias={categorias} />
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminPanel;
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import './AdmiequipoPanel.css'; 

const AdmiequipoPanel = () => {
    const { makeAuthenticatedRequest, usuarioLogeado } = useAuth();
    const [equipo, setEquipo] = useState(null);
    const [jugadores, setJugadores] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');

    // URL base de tu backend para mostrar las imágenes guardadas
    const API_URL = 'http://localhost:5000'; 

    const [formJugador, setFormJugador] = useState({
        nombre: '',
        apellido: '',
        posicion: '',
        correo_electronico: '',
        numero: '',
        numero_cedula: '',
        foto: null // 1. CAMBIO: Agregado para el archivo
    });

    const fetchMiEquipo = React.useCallback(async () => {
        setCargando(true);
        try {
            const response = await makeAuthenticatedRequest('/admiequipo/mi-equipo');
            const data = await response.json();
            if (response.ok) {
                setEquipo(data);
                fetchMisJugadores(data.id);
            } else {
                throw new Error(data.error || 'Error al cargar equipo');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setCargando(false);
        }
    }, [makeAuthenticatedRequest]);

    const fetchMisJugadores = async (equipoId) => {
        try {
            const response = await makeAuthenticatedRequest(`/admiequipo/mis-jugadores/${equipoId}`);
            const data = await response.json();
            if (response.ok) {
                setJugadores(data);
            } else {
                throw new Error(data.error || 'Error al cargar jugadores');
            }
        } catch (err) {
            setError(err.message);
        }
    };

    useEffect(() => {
        fetchMiEquipo();
    }, [fetchMiEquipo]);

    const handleFormChange = (e) => {
        setFormJugador({
            ...formJugador,
            [e.target.name]: e.target.value
        });
    };

    // 2. CAMBIO: Manejador para el archivo de imagen
    const handleFileChange = (e) => {
        setFormJugador({
            ...formJugador,
            foto: e.target.files[0]
        });
    };

    const handleAddPlayer = async (e) => {
        e.preventDefault();
        if (!equipo) return;

        // 3. CAMBIO: Usar FormData en lugar de JSON para poder enviar el archivo
        const formData = new FormData();
        formData.append('nombre', formJugador.nombre);
        formData.append('apellido', formJugador.apellido);
        formData.append('posicion', formJugador.posicion);
        formData.append('correo_electronico', formJugador.correo_electronico);
        formData.append('numero', formJugador.numero);
        formData.append('numero_cedula', formJugador.numero_cedula);
        formData.append('equipo_id', equipo.id);
        
        if (formJugador.foto) {
            formData.append('foto', formJugador.foto);
        }

        try {
            const response = await makeAuthenticatedRequest('/admiequipo/jugadores', {
                method: 'POST',
                // IMPORTANTE: Al enviar FormData, NO se debe poner el header 'Content-Type'
                body: formData 
            });
            const data = await response.json();
            if (response.ok) {
                setMensaje(`Jugador '${data.nombre}' añadido con éxito.`);
                setFormJugador({ 
                    nombre: '', 
                    apellido: '', 
                    posicion: '', 
                    correo_electronico: '',
                    numero: '',
                    numero_cedula: '',
                    foto: null 
                });
                fetchMisJugadores(equipo.id); 
            } else {
                throw new Error(data.error || 'Fallo al añadir jugador');
            }
        } catch (err) {
            setError(err.message);
        }
    };

    if (cargando) return <p>Cargando datos del equipo...</p>;
    if (error) return <p className="error">Error: {error}</p>;
    if (!equipo) return <p className="error">No se encontró equipo asignado. Contacta al administrador.</p>;

    return (
        <div className="admiequipo-panel">
            <h1>Panel de {equipo.nombre}</h1>
            {mensaje && <p className="success">{mensaje}</p>}
            
            <div className="info-equipo">
                <h2>Estado del Equipo</h2>
                <div className="stats">
                    <div>
                        <span>Estado de Inscripción</span>
                        <strong className={equipo.estado_pago}>{equipo.estado_pago}</strong>
                    </div>
                    <div>
                        <span>Deuda por Sanciones</span>
                        <strong>${parseFloat(equipo.deuda_sanciones).toFixed(2)}</strong>
                    </div>
                </div>
            </div>

            <div className="gestion-jugadores">
                <div className="lista-jugadores">
                    <h2>Mis Jugadores</h2>
                    <table>
                        <thead>
                            <tr>
                                <th>Foto</th> {/* <--- ¡COLUMNA AÑADIDA! */}
                                <th>#</th>
                                <th>Jugador</th>
                                <th>Email</th>
                                <th>Cédula</th>
                                <th>Amarillas</th>
                                <th>Rojas</th>
                                <th>Sanción (Partidos)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {jugadores.map(j => (
                                <tr key={j.id} className={j.partidos_sancion_restantes > 0 ? 'sancionado' : ''}>
                                    {/* Mostrar foto si existe */}
                                    <td>
                                        {j.foto_url ? (
                                            <img src={`${API_URL}${j.foto_url}`} alt="foto" style={{width: '40px', borderRadius: '50%'}} />
                                        ) : '—'}
                                    </td>
                                    <td>{j.numero || '-'}</td>
                                    <td>{j.apellido}, {j.nombre}</td>
                                    <td>{j.correo_electronico}</td>
                                    <td>{j.numero_cedula || '-'}</td>
                                    <td>{j.amarillas_acumuladas}</td>
                                    <td>{j.rojas_acumuladas || 0}</td> 
                                    <td>{j.partidos_sancion_restantes}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="form-jugador">
                    <h2>Añadir Jugador</h2>
                    <form onSubmit={handleAddPlayer}>
                        <input type="text" name="nombre" value={formJugador.nombre} onChange={handleFormChange} placeholder="Nombre" required />
                        <input type="text" name="apellido" value={formJugador.apellido} onChange={handleFormChange} placeholder="Apellido" required />
                        <input type="email" name="correo_electronico" value={formJugador.correo_electronico} onChange={handleFormChange} placeholder="Correo Electrónico" required />
                        <input type="text" name="posicion" value={formJugador.posicion} onChange={handleFormChange} placeholder="Posición" />
                        
                        <input 
                            type="number" 
                            name="numero" 
                            value={formJugador.numero} 
                            onChange={handleFormChange} 
                            placeholder="Número Camiseta" 
                            min="1" 
                            max="99" 
                        />
                        
                        <input 
                            type="text" 
                            name="numero_cedula" 
                            value={formJugador.numero_cedula} 
                            onChange={handleFormChange} 
                            placeholder="Cédula" 
                            maxLength="10"
                            required 
                        />

                        {/* 4. CAMBIO: Input de archivo */}
                        <div className="file-input-container">
                            <label>Foto del jugador:</label>
                            <input 
                                type="file" 
                                name="foto" 
                                accept="image/*" 
                                onChange={handleFileChange} 
                            />
                        </div>

                        <button type="submit">Añadir Jugador</button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AdmiequipoPanel;
import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AuthPage.css';

function AuthPage() {
    const { login, registro, usuarioLogeado } = useAuth();
    const [esLogin, setEsLogin] = useState(true);
    const [mensaje, setMensaje] = useState('');
    const [error, setError] = useState('');

    const [loginForm, setLoginForm] = useState({ email: '', contrasena: '' });
    const [registroForm, setRegistroForm] = useState({
        nombre: '', apellido: '', email: '', contrasena: '', rol: 'jugador'
    });

    if (usuarioLogeado) return <Navigate to="/dashboard" replace />;

    const handleChange = (e, formType) => {
        const { name, value } = e.target;
        if (formType === 'login') setLoginForm({ ...loginForm, [name]: value });
        else setRegistroForm({ ...registroForm, [name]: value });
        setMensaje('');
        setError('');
    };

    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        const result = await login(loginForm.email, loginForm.contrasena);
        result.success ? setMensaje(result.message) : setError(result.message);
    };

    const handleRegistroSubmit = async (e) => {
        e.preventDefault();
        const result = await registro(registroForm);
        result.success ? setMensaje(result.message) : setError(result.message);
    };

    return (
        <div className="auth-wrapper">
            <div className="auth-card">
                <h1 className="auth-title">⚽ Liga Barrial German Avila Sa</h1>
                
                {(mensaje || error) && (
                    <div className={`auth-alert ${error ? 'error' : 'success'}`}>
                        {error || mensaje}
                    </div>
                )}

                <div className="auth-tabs">
                    <button onClick={() => setEsLogin(true)} className={esLogin ? 'active' : ''}>
                        Iniciar Sesión
                    </button>
                    <button onClick={() => setEsLogin(false)} className={!esLogin ? 'active' : ''}>
                        Registrarse
                    </button>
                </div>

                {esLogin ? (
                    <form onSubmit={handleLoginSubmit} className="auth-form">
                        <label>Email:</label>
                        <input type="email" name="email" value={loginForm.email}
                            onChange={(e) => handleChange(e, 'login')} required />

                        <label>Contraseña:</label>
                        <input type="password" name="contrasena" value={loginForm.contrasena}
                            onChange={(e) => handleChange(e, 'login')} required />

                        <button type="submit" className="btn-green">Iniciar Sesión</button>
                    </form>
                ) : (
                    <form onSubmit={handleRegistroSubmit} className="auth-form">
                        <div className="auth-grid">
                            <div>
                                <label>Nombre:</label>
                                <input type="text" name="nombre" value={registroForm.nombre}
                                    onChange={(e) => handleChange(e, 'registro')} required />
                            </div>
                            <div>
                                <label>Apellido:</label>
                                <input type="text" name="apellido" value={registroForm.apellido}
                                    onChange={(e) => handleChange(e, 'registro')} required />
                            </div>
                        </div>

                        <label>Email:</label>
                        <input type="email" name="email" value={registroForm.email}
                            onChange={(e) => handleChange(e, 'registro')} required />

                        <label>Contraseña:</label>
                        <input type="password" name="contrasena" value={registroForm.contrasena}
                            onChange={(e) => handleChange(e, 'registro')} required />

                        {/* --- INICIO DE LA CORRECCIÓN --- */}
                        <label>Rol:</label>
                        <select name="rol" value={registroForm.rol}
                            onChange={(e) => handleChange(e, 'registro')}>
                            <option value="jugador">Jugador</option>
                            <option value="admin">Administrador</option>
                            <option value="admiequipo">Admin de Equipo</option>
                            <option value="vocalia">Vocalía</option>
                        </select>
                        {/* --- FIN DE LA CORRECCIÓN --- */}

                        <button type="submit" className="btn-blue">Registrar Usuario</button>
                    </form>
                )}
            </div>
        </div>
    );
}

export default AuthPage;
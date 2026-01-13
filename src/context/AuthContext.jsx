import React, { createContext, useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// URL base del backend
const API_URL = 'http://localhost:5000/api';

export const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [usuarioLogeado, setUsuarioLogeado] = useState(null);
    const [cargando, setCargando] = useState(true); 
    const navigate = useNavigate();

    useEffect(() => {
        const verificarToken = () => {
            try {
                const token = localStorage.getItem('token');
                const usuario = localStorage.getItem('usuario');
                
                if (token && usuario) {
                    setUsuarioLogeado(JSON.parse(usuario));
                }
            } catch (error) {
                console.error("Error al cargar datos de sesión:", error);
                logout(); 
            } finally {
                setCargando(false);
            }
        };
        verificarToken();
    }, []);

    const registro = async (formData) => {
        try {
            const response = await fetch(`${API_URL}/auth/registro`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Error en el registro');
            }
            
            return { success: true, message: data.message || '¡Registro exitoso!' };
            
        } catch (error) {
            console.error('Error de registro:', error);
            return { success: false, message: error.message || 'Error de red.' };
        }
    };

    const login = async (email, contrasena) => {
        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, contrasena }),
            });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Credenciales inválidas');
            }

            localStorage.setItem('token', data.token);
            localStorage.setItem('usuario', JSON.stringify(data.usuario));

            setUsuarioLogeado(data.usuario);
            navigate('/dashboard'); 
            return { success: true, message: `Bienvenido, ${data.usuario.nombre}` };

        } catch (error) {
            console.error('Error de login:', error);
            return { success: false, message: error.message || 'Error de red.' };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        setUsuarioLogeado(null);
        navigate('/');
    };

    // --- FUNCIÓN CORREGIDA ---
    const makeAuthenticatedRequest = async (endpoint, options = {}) => {
        const token = localStorage.getItem('token');
        
        if (!options.headers) {
            options.headers = {};
        }

        if (token) {
            options.headers['Authorization'] = `Bearer ${token}`;
        }

        // Lógica inteligente para el Content-Type
        if (options.body) {
            if (options.body instanceof FormData) {
                // Si enviamos una foto, eliminamos el Content-Type manual
                // El navegador añadirá automáticamente 'multipart/form-data' con el boundary
                delete options.headers['Content-Type'];
            } else {
                // Para datos normales (JSON), mantenemos el encabezado
                if (!options.headers['Content-Type']) {
                    options.headers['Content-Type'] = 'application/json';
                }
            }
        }

        try {
            const response = await fetch(`${API_URL}${endpoint}`, options);

            if (response.status === 401 || response.status === 403) {
                logout();
                throw new Error('Sesión expirada o inválida.');
            }
            
            return response;

        } catch (error) {
            console.error(`Error en petición autenticada a ${endpoint}:`, error);
            throw error; 
        }
    };

    const value = {
        usuarioLogeado,
        cargando,
        login,
        logout,
        registro,
        makeAuthenticatedRequest,
        API_URL 
    };

    return (
        <AuthContext.Provider value={value}>
            {!cargando && children}
        </AuthContext.Provider>
    );
};
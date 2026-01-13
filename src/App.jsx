import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './components/AuthPage';
import Dashboard from './components/Dashboard';
import AdminPanel from './components/AdminPanel';
import Posiciones from './components/Posiciones';
import Fixture from './components/Fixture';
import Sanciones from './components/Sanciones';
import Goleadores from './components/Goleadores';

// ¡NUEVOS PANELES!
import VocaliaPanel from './components/VocaliaPanel';
import AdmiequipoPanel from './components/AdmiequipoPanel';

import './index.css';

// Componente para proteger rutas (CORREGIDO PARA EVITAR BUCLE INFINITO)
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { usuarioLogeado, cargandoAuth } = useAuth();

  if (cargandoAuth) {
    return <div className="text-center p-8 text-gray-700">Cargando sesión...</div>;
  }

  // 1. Si no hay usuario, mandar al login
  if (!usuarioLogeado) {
    return <Navigate to="/" replace />;
  }

  // 2. Validación de ROLES (Solución al Bucle)
  if (allowedRoles.length > 0) {
    // Normalizamos a minúsculas para evitar errores (ej: "Admin" vs "admin")
    const rolUsuario = usuarioLogeado.rol ? usuarioLogeado.rol.toLowerCase() : '';
    const rolesPermitidos = allowedRoles.map(r => r.toLowerCase());

    if (!rolesPermitidos.includes(rolUsuario)) {
      // Si el usuario NO tiene permiso, lo mandamos al Dashboard.
      // (El bucle ocurría porque el sistema no reconocía el rol y te mandaba aquí, 
      // y si el dashboard te intentaba mandar al admin de nuevo, se repetía).
      return <Navigate to="/dashboard" replace />;
    }
  }

  return children;
};

// Componente de Navegación (Header)
const NavigationHeader = () => {
    const { usuarioLogeado } = useAuth();
    if (!usuarioLogeado) return null;

    return (
        <header className="fixed top-0 left-0 right-0 bg-gray-900 text-white shadow-xl z-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center">
                <Link to="/dashboard" className="text-2xl font-bold tracking-tight text-yellow-400">
                    ⚽ 
                </Link>
                <nav className="flex items-center space-x-4">
                {/* Links condicionales en el Dashboard */}
                </nav>
            </div>
        </header>
    );
};

// Componente de Contenedor para el Contenido Principal
const MainLayout = () => {
    // El padding-top se ajusta al header fixed
    return (
        <div className="min-h-screen bg-gray-100 pt-20 pb-8 font-sans">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <Outlet />
            </div>
        </div>
    );
};


function App() {
  return (
    <div className="font-inter">
      <NavigationHeader />
      <Routes>
        {/* Ruta Pública - Autenticación */}
        <Route path="/" element={<AuthPage />} />

        {/* Rutas Protegidas - Jugador/Admin */}
        {/* Estas rutas usan MainLayout para incluir el header y el padding */}
        <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/posiciones" element={<Posiciones />} />
            <Route path="/fixture" element={<Fixture />} />
            <Route path="/goleadores" element={<Goleadores />} />
            <Route path="/sanciones" element={<Sanciones />} />
            
            {/* Rutas Protegidas Específicas por ROL */}
            <Route 
                path="/admin" 
                element={<ProtectedRoute allowedRoles={['admin']}><AdminPanel /></ProtectedRoute>} 
            />
            <Route 
                path="/vocalia" 
                element={<ProtectedRoute allowedRoles={['vocalia']}><VocaliaPanel /></ProtectedRoute>} 
            />
            <Route 
                path="/admiequipo" 
                element={<ProtectedRoute allowedRoles={['admiequipo']}><AdmiequipoPanel /></ProtectedRoute>} 
            />
        </Route>
        
        {/* Ruta Catch-all (404) */}
        <Route
          path="*"
          element={
            <div className="min-h-screen flex flex-col items-center justify-center text-center p-8 bg-white rounded-lg shadow-lg">
              <h2 className="text-3xl font-bold text-red-600">404 - Página no encontrada</h2>
              <Link to="/" className="mt-6 inline-block bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-md">
                    Volver al Inicio
              </Link>
            </div>
          }
        />
      </Routes>
    </div>
  );
}

// Envuelve la aplicación con el Router y el AuthProvider
export default function AppWrapper() {
  return (
    <Router>
      <AuthProvider>
        <App />
      </AuthProvider>
    </Router>
  );
}
